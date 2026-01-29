// config/mailer.js
require('dotenv').config(); // Carrega as variáveis do .env
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail', 
    auth: {
        user: process.env.EMAIL_USER, // Lê do .env
        pass: process.env.EMAIL_PASS  // Lê do .env
    }
});

// Verifica se a conexão está a funcionar ao iniciar (Opcional, bom para debug)
transporter.verify(function (error, success) {
    if (error) {
        console.log('Erro na configuração do Email:', error);
    } else {
        console.log('Servidor de Email pronto para enviar mensagens.');
    }
});

module.exports = transporter;