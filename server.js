
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const session = require("express-session");

const conexao = require("./config/database");

const produtos = require("./routes/produtos");
const usuarios = require("./routes/usuarios");
const pedidos = require("./routes/pedidos");

const app = express();

app.use(cors({
    origin: true,
    credentials: true
}));

app.use(express.json());
app.use(express.static("frontend"));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        httpOnly: true,
        sameSite: "lax"
    }
}));

app.use("/api/produtos", produtos);
app.use("/api/usuarios", usuarios);
console.log("Rotas de usuários carregadas:", usuarios.stack.map(r => r.route?.path));
app.get("/teste-geral", (req, res) => {
    res.send("Servidor reconhecendo a rota!");
});
app.use("/api/pedidos", pedidos);

app.get("/api/usuarios/teste", (req, res) => {
    res.send("Servidor reconhecendo a rota!");
});

app.get("/", (req, res) => {
    res.send("SERVIDOR ATUALIZADO 123");
});

app.get("/api/status-banco", async (req, res) => {
    try {
        const [resultado] = await conexao.query("SELECT DATABASE() AS banco");

        res.json({
            mensagem: "Banco conectado!",
            banco: resultado[0].banco
        });

    } catch (erro) {
        console.log(erro);
        res.status(500).json({
            mensagem: "Erro ao conectar com o banco."
        });
    }
});

const PORTA = process.env.PORT || 3333;

app.listen(PORTA, "0.0.0.0", () => {
    console.log("Servidor funcionando na porta " + PORTA);
});