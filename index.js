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
    res.send(`
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>Usuários</title>
        </head>
        <body>
            <h1>Cadastro de Usuários</h1>

            <form id="formUsuario">
                <input type="text" id="nome" placeholder="Nome" required>
                <input type="email" id="email" placeholder="Email" required>
                <button type="submit">Salvar</button>
            </form>

            <h2>Lista de Usuários</h2>
            <ul id="lista"></ul>

            <script>
                let idEdicao = null;

                async function carregarUsuarios() {
                    try {
                        const response = await fetch('/usuarios');

                        if (!response.ok) {
                            throw new Error("Falha na comunicação");
                        }

                        const { data } = await response.json();
                        const lista = document.getElementById('lista');

                        lista.innerHTML = '';

                        data.forEach(user => {
                            const item = document.createElement('li');
                            item.textContent = user.nome + ' - ' + user.email + ' ';

                            const btnEditar = document.createElement('button');
                            btnEditar.textContent = 'Editar';

                            btnEditar.onclick = () => {
                                prepararEdicao(user);
                            };

                            const btnExcluir = document.createElement('button');
                            btnExcluir.textContent = 'Excluir';

                            btnExcluir.onclick = async () => {
                                try {
                                    const res = await fetch('/usuarios/' + user.id, {
                                        method: 'DELETE'
                                    });

                                    if (!res.ok) {
                                        throw new Error("Falha na comunicação");
                                    }

                                    carregarUsuarios();
                                } catch (erro) {
                                    console.error("Erro capturado", erro.message);
                                    alert("Não foi possível conectar ao servidor.");
                                }
                            };

                            item.appendChild(btnEditar);
                            item.appendChild(btnExcluir);
                            lista.appendChild(item);
                        });
                    } catch (erro) {
                        console.error("Erro capturado", erro.message);
                        alert("Não foi possível conectar ao servidor.");
                    }
                }

                function prepararEdicao(user) {
                    document.getElementById('nome').value = user.nome;
                    document.getElementById('email').value = user.email;
                    idEdicao = user.id;
                }

                document.getElementById('formUsuario').addEventListener('submit', async (event) => {
                    event.preventDefault();

                    const nome = document.getElementById('nome').value;
                    const email = document.getElementById('email').value;

                    try {
                        let res;

                        if (idEdicao) {
                            res = await fetch('/usuarios/' + idEdicao, {
                                method: 'PUT',
                                headers: {
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({ nome, email })
                            });
                        } else {
                            res = await fetch('/usuarios', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify({ nome, email })
                            });
                        }

                        if (!res.ok) {
                            throw new Error("Falha na comunicação");
                        }

                        idEdicao = null;
                        document.getElementById('formUsuario').reset();
                        carregarUsuarios();
                    } catch (erro) {
                        console.error("Erro capturado", erro.message);
                        alert("Não foi possível conectar ao servidor.");
                    }
                });

                window.onload = carregarUsuarios;
            </script>
        </body>
        </html>
    `);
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