const User = require('./User');
const Equipamento = require('./Equipamento');
const Pedido = require('./Pedido');
const PedidoItem = require('./PedidoItem');

// Relação: Um Utilizador tem muitos Pedidos
User.hasMany(Pedido, { foreignKey: 'utilizador_id' });
Pedido.belongsTo(User, { foreignKey: 'utilizador_id' });

// Relação: Um Pedido tem muitos Equipamentos (através da tabela PedidoItem)
Pedido.belongsToMany(Equipamento, { through: PedidoItem, foreignKey: 'pedido_id' });
Equipamento.belongsToMany(Pedido, { through: PedidoItem, foreignKey: 'equipamento_id' });

module.exports = {
    User,
    Equipamento,
    Pedido,
    PedidoItem
};