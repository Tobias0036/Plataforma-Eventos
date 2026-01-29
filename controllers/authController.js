const User = require('../models/User');
const transporter = require('../config/mailer'); 
const crypto = require('crypto'); 
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize'); // <--- A CORREÇÃO ESTÁ AQUI (Importar Operadores)

// Função auxiliar de validação (Regex)
function isPasswordStrong(password) {
    // Regex: Mínimo 8 chars, 1 maiúscula, 1 minúscula, 1 número, 1 símbolo
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return regex.test(password);
}

exports.register = async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        // 1. Validação de Segurança da Senha
        if (!isPasswordStrong(senha)) {
            return res.status(400).json({ 
                message: 'A senha é muito fraca. Deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula, número e símbolo.' 
            });
        }

        const userExists = await User.findOne({ where: { email } });
        if (userExists) {
            return res.status(400).json({ message: 'Este email já está registado.' });
        }

        // 3. Encriptar senha
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(senha, salt);

        // 4. GERAR OTP PARA ATIVAÇÃO
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expireDate = new Date();
        expireDate.setMinutes(expireDate.getMinutes() + 15); // 15 min validade

        // 5. Criar utilizador como BLOQUEADO
        await User.create({
            nome,
            email,
            palavra_passe: hashedPassword,
            perfil_id: 2, // Cliente
            estado: 'BLOQUEADO',
            otp_code: otp,
            otp_expires_at: expireDate
        });

        // 6. Enviar Email com o Código
        const mailOptions = {
            from: `"Estudio Canx" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Ative a sua conta - Estudio Canx',
            html: `
                <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px;">
                    <div style="background-color: #d99f07; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                        <h2 style="color: white; margin: 0;">Bem-vindo!</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>Olá <strong>${nome}</strong>,</p>
                        <p>Obrigado por se registar. Para ativar a sua conta, use o código abaixo:</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #d99f07; background: #fffbf0; padding: 10px 20px; border: 1px dashed #d99f07; border-radius: 8px;">
                                ${otp}
                            </span>
                        </div>
                        <p style="font-size: 12px; color: #666;">Este código expira em 15 minutos.</p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        res.status(201).json({ 
            message: 'Conta criada! Verifique o seu email para ativar.',
            email: email 
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao registar utilizador.' });
    }
};

exports.confirmAccount = async (req, res) => {
    try {
        const { email, code } = req.body;

        // Procura user, verifica código e validade
        const user = await User.findOne({
            where: {
                email: email,
                otp_code: code,
                otp_expires_at: { [Op.gt]: new Date() } // USANDO Op IMPORTADO
            }
        });

        if (!user) {
            return res.status(400).json({ message: 'Código inválido ou expirado.' });
        }

        // ATIVA A CONTA e limpa o OTP
        user.estado = 'ATIVO';
        user.otp_code = null;
        user.otp_expires_at = null;
        await user.save();

        res.json({ message: 'Conta ativada com sucesso! Pode fazer login.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao ativar conta.' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        const isMatch = await bcrypt.compare(senha, user.palavra_passe);
        if (!isMatch) {
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        if (user.estado !== 'ATIVO') {
            return res.status(403).json({ message: 'A sua conta está bloqueada ou inativa.' });
        }

        const token = jwt.sign(
            { id: user.id, perfil: user.perfil_id, nome: user.nome },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.status(200).json({
            message: 'Login efetuado com sucesso!',
            token: token,
            user: {
                id: user.id,
                nome: user.nome,
                email: user.email,
                perfil_id: user.perfil_id
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro no servidor ao fazer login.' });
    }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: ['id', 'nome', 'email', 'perfil_id', 'estado']
        });

        if (!user) {
            return res.status(404).json({ message: 'Utilizador não encontrado.' });
        }

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar perfil.' });
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: 'Email não encontrado.' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        const expireDate = new Date();
        expireDate.setMinutes(expireDate.getMinutes() + 15);

        user.otp_code = otp;
        user.otp_expires_at = expireDate;
        await user.save();

        const mailOptions = {
            from: `"Estudio Canx" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Código de Recuperação - Estudio Canx',
            html: `
                <div style="font-family: sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px;">
                    <div style="background-color: #d99f07; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
                        <h2 style="color: white; margin: 0;">Estudio Canx</h2>
                    </div>
                    <div style="padding: 20px;">
                        <p>Olá <strong>${user.nome}</strong>,</p>
                        <p>Recebemos um pedido para redefinir a sua senha.</p>
                        <p>O seu código de verificação é:</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #d99f07; background: #fffbf0; padding: 10px 20px; border: 1px dashed #d99f07; border-radius: 8px;">
                                ${otp}
                            </span>
                        </div>
                        <p style="font-size: 12px; color: #666;">Este código expira em 15 minutos.</p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        res.json({ message: 'Código enviado para o email.' });

    } catch (error) {
        console.error('Erro no forgotPassword:', error);
        res.status(500).json({ message: 'Erro ao enviar código.' });
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { email, code } = req.body;

        // 
        // Verifica código E validade
        const user = await User.findOne({
            where: {
                email: email,
                otp_code: code,
                otp_expires_at: { [Op.gt]: new Date() } // USANDO Op IMPORTADO
            }
        });

        if (!user) {
            return res.status(400).json({ message: 'Código inválido ou expirado.' });
        }

        res.json({ message: 'Código verificado com sucesso.' });

    } catch (error) {
        console.error('Erro no verifyOTP:', error); // Isto vai mostrar o erro exato no terminal
        res.status(500).json({ message: 'Erro ao verificar código.' });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;

        if (!email || !newPassword) {
            return res.status(400).json({ message: 'Email e nova senha são obrigatórios.' });
        }

        if (!isPasswordStrong(newPassword)) {
            return res.status(400).json({ 
                message: 'A nova senha é muito fraca. Deve ter min. 8 caracteres, maiúscula, número e símbolo.' 
            });
        }

        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).json({ message: 'Utilizador não encontrado.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.palavra_passe = hashedPassword;
        user.otp_code = null;
        user.otp_expires_at = null;

        await user.save();

        res.status(200).json({ message: 'Senha alterada com sucesso! Pode fazer login.' });

    } catch (error) {
        console.error('Erro no resetPassword:', error);
        res.status(500).json({ message: 'Erro interno ao redefinir a senha.' });
    }
};

exports.resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Email é obrigatório.' });
        }

        const user = await User.findOne({ where: { email } });

        if (!user) {
            return res.status(404).json({ message: 'Utilizador não encontrado.' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expireDate = new Date(Date.now() + 15 * 60000); 

        user.otp_code = otp;
        user.otp_expires_at = expireDate;
        await user.save();

        const mailOptions = {
            from: `"Estudio Canx" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Novo Código de Verificação',
            html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px;">
                    <div style="background-color: #d99f07; padding: 20px; text-align: center;">
                        <h2 style="color: white; margin: 0;">Novo Código</h2>
                    </div>
                    <div style="padding: 20px; text-align: center;">
                        <p>Solicitou um novo código de verificação.</p>
                        <div style="margin: 30px 0;">
                            <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #d99f07; background: #fffbf0; padding: 10px 20px; border: 1px dashed #d99f07; border-radius: 8px;">
                                ${otp}
                            </span>
                        </div>
                        <p style="font-size: 12px; color: #666;">Válido por 15 minutos.</p>
                    </div>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);

        res.json({ message: 'Novo código enviado com sucesso.' });

    } catch (error) {
        console.error('Erro no resendOTP:', error);
        res.status(500).json({ message: 'Erro ao reenviar código.' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id; // Vem do Middleware de Autenticação (JWT)
        const { nome, senha } = req.body;

        // 1. Procurar o utilizador
        const user = await User.findByPk(userId);

        if (!user) {
            return res.status(404).json({ message: 'Utilizador não encontrado.' });
        }

        // 2. Atualizar Nome (se enviado)
        if (nome) {
            user.nome = nome;
        }

        // 3. Atualizar Senha (apenas se enviada e não vazia)
        if (senha && senha.trim() !== '') {
            // Reutiliza a função de validação que já criámos
            if (!isPasswordStrong(senha)) {
                return res.status(400).json({ 
                    message: 'A nova senha é fraca. Deve ter mín. 8 caracteres, maiúscula, número e símbolo.' 
                });
            }

            const salt = await bcrypt.genSalt(10);
            user.palavra_passe = await bcrypt.hash(senha, salt);
        }

        // 4. Salvar na Base de Dados
        await user.save();

        res.json({ message: 'Perfil atualizado com sucesso!' });

    } catch (error) {
        console.error('Erro no updateProfile:', error);
        res.status(500).json({ message: 'Erro ao atualizar perfil.' });
    }
};