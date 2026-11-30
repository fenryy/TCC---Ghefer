
const conexao = require("../config/database");

async function listarProdutos(req, res) {
    try {
        const [produtos] = await conexao.query("SELECT * FROM produtos");
        res.json(produtos);
    } catch (erro) {
        res.status(500).send("Erro ao buscar produtos.");
    }
}

module.exports = { listarProdutos };