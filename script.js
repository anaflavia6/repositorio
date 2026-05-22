async function carregarUsuarios() {
    const response = await fetch('http://localhost:3000/usuarios');
    const { data } = await response.json();

    const lista = document.getElementById('lista');
    lista.innerHTML = '';

    data.forEach(user => {
        const item = document.createElement('li');
        item.textContent = `${user.nome} - ${user.email}`;

        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';

        btnExcluir.onclick = async () => {
            await fetch(`http://localhost:3000/usuarios/${user.id}`, {
                method: 'DELETE'
            });

            carregarUsuarios();
        };

        item.appendChild(btnExcluir);
        lista.appendChild(item);
    });
}

window.onload = carregarUsuarios;