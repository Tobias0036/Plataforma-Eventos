// server.js
const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const shopRoutes = require('./routes/shopRoutes');
require('dotenv').config();

const app = express();

// --- 1. Middlewares ---
app.use(cors()); // Permite que o Frontend acesse a API
app.use(express.json()); // Permite receber JSON no corpo das requisições (POST/PUT)
app.use(express.urlencoded({ extended: true })); // Permite receber dados de formulários

// Servir arquivos estáticos (Frontend) - Será útil quando colocar o HTML na pasta public
app.use(express.static('public'));

// --- 2. Rotas de Teste ---
app.get('/', (req, res) => {
    res.send('API da Plataforma de Eventos está a funcionar! 🚀');
});

app.use('/api/auth', authRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/shop', shopRoutes); 

// --- 3. Conexão com a Base de Dados e Arranque ---
// A função 'sync' verifica se as tabelas existem. 
// Em produção, não usamos { force: true } pois apaga os dados!
sequelize.authenticate()
    .then(() => {
        console.log('✅ Conexão com MySQL estabelecida com sucesso.');
        
        // Iniciar o servidor apenas se a base de dados conectar
        const PORT = process.env.PORT || 3000;
        app.listen(PORT, () => {
            console.log(`📡 Servidor a correr na porta: http://localhost:${PORT}`);
        });
    })
    .catch(err => {
        console.error('❌ Não foi possível conectar à base de dados:', err);
    });