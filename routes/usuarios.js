const express = require("express");
const router = express.Router();

const usuarioController = require("../controllers/usuarioController");

router.post("/cadastro", usuarioController.cadastrar);

router.post("/login", usuarioController.entrar);

router.get("/teste", (req, res) => {
    res.send("Rota de usuários funcionando!");
});

router.post("/sair", usuarioController.sair);

router.get("/verificar", usuarioController.verificarLogin);

module.exports = router;
