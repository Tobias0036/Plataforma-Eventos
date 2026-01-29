// config/database.js
const Sequelize = require('sequelize');
require('dotenv').config(); // Carregar variáveis de ambiente

// Criação da instância do Sequelize
const sequelize = new Sequelize(
    process.env.DB_NAME,     // Nome da Base de Dados
    process.env.DB_USER,     // Utilizador
    process.env.DB_PASS,     // Senha
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        timezone: '+02:00', // Ajuste para fuso horário de Moçambique/Maputo se necessário
        logging: false,      // Defina como 'true' se quiser ver o SQL no terminal
    }
);

module.exports = sequelize;