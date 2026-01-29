// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = (req, res, next) => {
    // 1. Tentar ler o token do cabeçalho da requisição (Header)
    const authHeader = req.headers.authorization;

    // O formato esperado é: "Bearer <token>"
    if (!authHeader) {
        return res.status(401).json({ message: 'Acesso negado. Token não fornecido.' });
    }

    // Separar a palavra "Bearer" do token em si
    const parts = authHeader.split(' ');
    if (parts.length !== 2) {
        return res.status(401).json({ message: 'Erro no Token. Formato inválido.' });
    }

    const [scheme, token] = parts;

    if (!/^Bearer$/i.test(scheme)) {
        return res.status(401).json({ message: 'Token malformatado.' });
    }

    // 2. Verificar a validade do Token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Se for válido, guardamos os dados do utilizador na requisição (req.user)
        // Assim, as próximas funções sabem quem é que está a pedir!
        req.user = decoded; 
        
        next(); // Pode passar!
    } catch (error) {
        return res.status(401).json({ message: 'Token inválido ou expirado.' });
    }
};