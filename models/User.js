// models/User.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    // ... (Mantenha os campos id, nome, email, palavra_passe, perfil_id, estado iguais) ...
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nome: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    palavra_passe: { type: DataTypes.STRING, allowNull: false },
    perfil_id: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 2 },
    estado: { type: DataTypes.ENUM('ATIVO', 'BLOQUEADO'), defaultValue: 'ATIVO' },

    // NOVOS CAMPOS PARA O OTP
    otp_code: {
        type: DataTypes.STRING(6),
        allowNull: true,
        defaultValue: null
    },
    otp_expires_at: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: null
    }

}, {
    tableName: 'utilizadores',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = User;