const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const authMiddleware = require('../middleware/authMiddleware');

// Rota Pública: Qualquer um pode ver o catálogo
router.get('/equipamentos', shopController.getEquipamentos);

// Rotas Protegidas: Só clientes logados podem pedir
router.post('/pedidos', authMiddleware, shopController.createPedido);
router.get('/pedidos', authMiddleware, shopController.getMeusPedidos);

router.get('/pedidos/:id', authMiddleware, shopController.getPedidoDetalhes);

module.exports = router;