const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PedidoItem = sequelize.define('PedidoItem', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    pedido_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    equipamento_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    quantidade: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    }
}, {
    tableName: 'pedido_itens',
    timestamps: false // Esta tabela não precisa de created_at/updated_at no script SQL
});

module.exports = PedidoItem;