
const conexao = require("../config/database");

async function cadastrarPedido(req, res) {
    const {
        nome,
        telefone,
        endereco,
        numero,
        complemento,
        observacoes,
        pagamento,
        produtos
    } = req.body;

    const usuarioId = req.session.usuarioId;

    if (!usuarioId) {
        return res.status(401).send("Faça login para realizar um pedido.");
    }

    if (!nome || !telefone || !endereco || !numero ||
        !pagamento || !Array.isArray(produtos) || produtos.length === 0) {
        return res.status(400).send("Preencha os dados corretamente.");
    }

    const conexaoPedido = await conexao.getConnection();

    try {
        await conexaoPedido.beginTransaction();

        let total = 0;
        let itens = [];

        for (const item of produtos) {
            if (item.personalizado) {
                const preco = Number(item.preco);
                const quantidade = Number(item.quantidade);

                if (!Number.isFinite(preco) || preco < 0 ||
                    !Number.isInteger(quantidade) || quantidade < 1) {
                    throw new Error("Item personalizado inválido.");
                }

                total += preco * quantidade;

                itens.push({
                    produto_id: null,
                    nome: item.nome,
                    quantidade,
                    preco,
                    detalhes: JSON.stringify(item.escolhas || {})
                });

            } else {
                const quantidade = Number(item.quantidade);

                if (!Number.isInteger(quantidade) || quantidade < 1) {
                    throw new Error("Quantidade inválida.");
                }

                const [resultado] = await conexaoPedido.query(
                    "SELECT id, nome, preco FROM produtos WHERE id = ?",
                    [item.id]
                );

                if (resultado.length === 0) {
                    throw new Error("Produto não encontrado.");
                }

                const produto = resultado[0];
                const preco = Number(produto.preco);

                total += preco * quantidade;

                itens.push({
                    produto_id: produto.id,
                    nome: produto.nome,
                    quantidade,
                    preco,
                    detalhes: null
                });
            }
        }

        const [pedido] = await conexaoPedido.query(
            `INSERT INTO pedidos
            (usuario_id, valor_total, nome_cliente, telefone, endereco,
            numero, complemento, observacoes, forma_pagamento)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                usuarioId,
                total,
                nome,
                telefone,
                endereco,
                numero,
                complemento || null,
                observacoes || null,
                pagamento
            ]
        );

        for (const item of itens) {
            await conexaoPedido.query(
                `INSERT INTO itens_pedido
                (pedido_id, produto_id, nome_item, quantidade,
                preco_unitario, detalhes_personalizado)
                VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    pedido.insertId,
                    item.produto_id,
                    item.nome,
                    item.quantidade,
                    item.preco,
                    item.detalhes
                ]
            );
        }

        await conexaoPedido.commit();

        res.status(201).json({
            mensagem: "Pedido realizado com sucesso!",
            pedidoId: pedido.insertId
        });

    } catch (erro) {
        await conexaoPedido.rollback();
        console.log(erro);
        res.status(500).send("Erro ao salvar o pedido.");

    } finally {
        conexaoPedido.release();
    }
}

async function listarPedidos(req, res) {
    try {
        const [pedidos] = await conexao.query(
            "SELECT * FROM pedidos WHERE usuario_id = ? ORDER BY data_pedido DESC",
            [req.session.usuarioId]
        );

        for (let pedido of pedidos) {
            const [itens] = await conexao.query(
                `SELECT nome_item AS nome, quantidade, preco_unitario,
                detalhes_personalizado
                FROM itens_pedido
                WHERE pedido_id = ?`,
                [pedido.id]
            );

            pedido.itens = itens;
        }

        res.json(pedidos);

    } catch (erro) {
        console.log(erro);
        res.status(500).send("Erro ao buscar pedidos.");
    }
}

module.exports = {
    cadastrarPedido,
    listarPedidos
};