const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pedido = sequelize.define('Pedido', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    utilizador_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    tipo_evento: {
        type: DataTypes.STRING, // Casamento, Show, etc.
        allowNull: false
    },
    data_evento: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    hora_inicio: {
        type: DataTypes.TIME,
        allowNull: true
    },
    hora_fim: {
        type: DataTypes.TIME,
        allowNull: true
    },
    localizacao: {
        type: DataTypes.STRING,
        allowNull: false
    },
    publico_estimado: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    observacoes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('pendente', 'aprovado', 'recusado', 'concluido'),
        defaultValue: 'pendente'
    }
}, {
    tableName: 'pedidos',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

module.exports = Pedido;