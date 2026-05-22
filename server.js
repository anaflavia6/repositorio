const express = require('express');
const app = express();
const PORT = 3000;
const sqlite3 = require('sqlite3').verbose();

app.use(express.json());

const db = new sqlite3.Database('./meubanco.db', (err) => {
    if (err) {
        console.error("Erro ao conectar ao banco:", err.message);
    } else {
        console.log("Conectado ao banco de dados SQLite!");
    }
});

const sql = `CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL
)`;

db.run(sql, (err) => {
    if (err) console.error("Erro ao criar tabela:", err.message);
    else console.log("Tabela 'usuarios' pronta para uso!");
});

app.get('/', (req, res) => {
    res.send("servidor ativo e operante!");
});

app.get('/usuarios', (req, res) => {
    const sql = "SELECT * FROM usuarios";

    db.all(sql, (err, rows) => {
        if (err) {
            return res.status(500).json({ erro: err.message });
        }

        res.json({ data: rows });
    });
});

app.post('/usuarios', (req, res) => {
    const { nome, email } = req.body;
    const sql = 'INSERT INTO usuarios (nome, email) VALUES (?, ?)';

    db.run(sql, [nome, email], function (err) {
        if (err) {
            return res.status(400).json({ erro: err.message });
        }

        res.json({ id: this.lastID, mensagem: "Usuário cadastrado!" });
    });
});

app.put('/usuarios/:id', (req, res) => {
    const id = req.params.id;
    const { nome, email } = req.body;
    const sql = 'UPDATE usuarios SET nome = ?, email = ? WHERE id = ?';

    db.run(sql, [nome, email, id], function (err) {
        if (err) {
            return res.status(500).json({ erro: err.message });
        }

        res.json({ mensagem: "Usuário atualizado!", linhasAfetadas: this.changes });
    });
});

app.delete('/usuarios/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'DELETE FROM usuarios WHERE id = ?';

    db.run(sql, [id], function (err) {
        if (err) {
            return res.status(500).json({ erro: err.message });
        }

        res.json({ mensagem: "Removido!", linhasAfetadas: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});