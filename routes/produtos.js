
const express = require("express");
const router = express.Router();

const conexao = require("../config/database");

router.get("/", async (req, res) => {
    try {
        const [produtos] = await conexao.query(
            "SELECT * FROM produtos ORDER BY id"
        );

        res.json(produtos);

    } catch (erro) {
        console.log(erro);

        res.status(500).json({
            mensagem: "Erro ao buscar produtos."
        });
    }
});

module.exports = router;
