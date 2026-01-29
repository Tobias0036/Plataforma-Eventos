const { Equipamento, Pedido, PedidoItem } = require('../models'); // Importa do index.js que criámos

exports.getEquipamentos = async (req, res) => {
    try {
        const { categoria } = req.query;
        let whereClause = { ativo: true };

        // Se o frontend pedir uma categoria específica (ex: ?categoria=som)
        if (categoria && categoria !== 'todos') {
            whereClause.categoria = categoria;
        }

        const equipamentos = await Equipamento.findAll({
            where: whereClause
        });

        res.json(equipamentos);
    } catch (error) {
        console.error('Erro ao buscar equipamentos:', error);
        res.status(500).json({ message: 'Erro ao carregar catálogo.' });
    }
};

exports.createPedido = async (req, res) => {
    try {
        // Dados que vêm do Frontend
        const { 
            tipo_evento, data_evento, hora_inicio, hora_fim, 
            localizacao, publico_estimado, observacoes, itens 
        } = req.body;

        const utilizador_id = req.user.id; // Vem do Token JWT (AuthMiddleware)

        if (!itens || itens.length === 0) {
            return res.status(400).json({ message: 'O carrinho está vazio.' });
        }

        // 1. Criar o Pedido (Cabeçalho)
        const novoPedido = await Pedido.create({
            utilizador_id,
            tipo_evento,
            data_evento,
            hora_inicio,
            hora_fim,
            localizacao,
            publico_estimado,
            observacoes,
            status: 'pendente'
        });

        // 2. Preparar os itens para gravar
        // O frontend manda: [{ id: 1 }, { id: 5 }]
        // Nós transformamos em: [{ pedido_id: 10, equipamento_id: 1 }, ...]
        const itensParaGravar = itens.map(item => ({
            pedido_id: novoPedido.id,
            equipamento_id: item.id,
            quantidade: 1 // Por enquanto assumimos 1 de cada, depois podemos melhorar
        }));

        // 3. Gravar todos os itens de uma vez (Bulk Create)
        await PedidoItem.bulkCreate(itensParaGravar);

        res.status(201).json({ 
            message: 'Pedido solicitado com sucesso!', 
            pedidoId: novoPedido.id 
        });

    } catch (error) {
        console.error('Erro ao criar pedido:', error);
        res.status(500).json({ message: 'Erro ao processar o pedido.' });
    }
};

/*exports.getMeusPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.findAll({
            where: { utilizador_id: req.user.id },
            include: [
                {
                    model: Equipamento, // Traz também os equipamentos deste pedido
                    attributes: ['nome'],
                    through: { attributes: [] } // Não precisamos dos dados da tabela pivô
                }
            ],
            order: [['created_at', 'DESC']]
        });
        res.json(pedidos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar histórico.' });
    }
};*/

exports.getMeusPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.findAll({
            where: { utilizador_id: req.user.id }, // Só os pedidos DESTE utilizador
            include: [
                {
                    model: Equipamento, // Traz os nomes dos equipamentos
                    attributes: ['nome'],
                    through: { attributes: [] } // Esconde dados técnicos da ligação
                }
            ],
            order: [['created_at', 'DESC']] // Mais recentes primeiro
        });
        res.json(pedidos);
    } catch (error) {
        console.error('Erro ao buscar pedidos:', error);
        res.status(500).json({ message: 'Erro ao carregar histórico.' });
    }
};

exports.getPedidoDetalhes = async (req, res) => {
    try {
        const pedidoId = req.params.id;
        const userId = req.user.id; // ID do utilizador logado

        const pedido = await Pedido.findOne({
            where: {
                id: pedidoId,
                utilizador_id: userId // Segurança: só o dono pode ver!
            },
            include: [
                {
                    model: Equipamento, // Traz os equipamentos
                    attributes: ['id', 'nome', 'categoria', 'imagem_url'],
                    through: { 
                        attributes: ['quantidade'] // Traz a quantidade da tabela de ligação
                    } 
                }
            ]
        });

        if (!pedido) {
            return res.status(404).json({ message: 'Pedido não encontrado.' });
        }

        res.json(pedido);
    } catch (error) {
        console.error('Erro ao buscar detalhes do pedido:', error);
        res.status(500).json({ message: 'Erro ao carregar detalhes.' });
    }
};

