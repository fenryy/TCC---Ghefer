const express = require("express");
const router = express.Router();

const pedidoController = require("../controllers/pedidoController");

router.post("/", pedidoController.cadastrarPedido);
router.get("/", pedidoController.listarPedidos);

module.exports = router;
