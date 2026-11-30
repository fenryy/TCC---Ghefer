const conexao = require("../config/database");
const bcrypt = require("bcryptjs");

async function cadastrar(req, res) {
    const { nome, sobrenome, email, senha } = req.body;

    if (!nome || !sobrenome || !email || !senha) {
        return res.status(400).send("Preencha todos os campos.");
    }

    try {
        const [usuarios] = await conexao.query(
            "SELECT id FROM usuarios WHERE email = ?",
            [email]
        );

        if (usuarios.length > 0) {
            return res.status(400).send("Esse e-mail já está cadastrado.");
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        await conexao.query(
            "INSERT INTO usuarios (nome, sobrenome, email, senha_hash) VALUES (?, ?, ?, ?)",
            [nome, sobrenome, email, senhaHash]
        );

        res.send("Cadastro realizado com sucesso!");

    } catch (erro) {
        res.status(500).send("Erro ao realizar cadastro.");
    }
}

async function entrar(req, res) {
    const { email, senha } = req.body;

    try {
        const [usuarios] = await conexao.query(
            "SELECT * FROM usuarios WHERE email = ?",
            [email]
        );

        if (usuarios.length === 0) {
            return res.status(400).send("E-mail ou senha incorretos.");
        }

        const usuario = usuarios[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha_hash
        );

        if (!senhaCorreta) {
            return res.status(400).send("E-mail ou senha incorretos.");
        }

        req.session.usuarioId = usuario.id;

        res.send("Login realizado com sucesso!");

    } catch (erro) {
        res.status(500).send("Erro ao fazer login.");
    }
}

function sair(req, res) {
    req.session.destroy(function() {
        res.send("Você saiu da sua conta.");
    });
}

// Verificar se está conectado
function verificarLogin(req, res) {
    if (!req.session.usuarioId) {
        return res.status(401).send("Faça login para continuar.");
    }

    res.json({ conectado: true });
}

module.exports = {
    cadastrar,
    entrar,
    sair,
    verificarLogin
};
