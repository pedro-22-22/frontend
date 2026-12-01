
const API = 'https://backend-gamma-eight-12.vercel.app/musicas';

const lista = document.getElementById('lista');
const form = document.getElementById('form');
const busca = document.getElementById('busca');
const status = document.getElementById('status');

let musicas = [];
let editando = null;

function mensagem(texto, erro = false) {
    status.textContent = texto;
    status.style.color = erro ? '#ff8585' : '#1ed760';
}

async function requisicao(url, opcoes = {}) {
    const resposta = await fetch(url, opcoes);
    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.erro || 'Erro na operação');
    }

    return dados;
}

async function carregar() {
    try {
        musicas = await requisicao(API);
        atualizarEstatisticas();
        renderizar();
    } catch (erro) {
        mensagem('Erro ao carregar músicas.', true);
    }
}

function atualizarEstatisticas() {
    document.getElementById('total').textContent =
        musicas.length;

    document.getElementById('total-artistas').textContent =
        new Set(musicas.map(m => m.artista.toLowerCase())).size;

    document.getElementById('total-generos').textContent =
        new Set(musicas.map(m => m.genero.toLowerCase())).size;
}

function renderizar() {
    const pesquisa = busca.value.toLowerCase().trim();

    const filtradas = musicas.filter(m =>
        `${m.titulo} ${m.artista} ${m.genero} ${m.ano}`
            .toLowerCase()
            .includes(pesquisa)
    );

    lista.replaceChildren();

    if (filtradas.length === 0) {
        const linha = lista.insertRow();
        const celula = linha.insertCell();

        celula.colSpan = 7;
        celula.className = 'empty';
        celula.textContent = 'Nenhuma música encontrada.';
        return;
    }

    filtradas.forEach((musica, indice) => {
        const linha = lista.insertRow();

        const valores = [
            indice + 1,
            musica.titulo,
            musica.artista,
            musica.genero,
            musica.ano,
            musica.duracao
        ];

        valores.forEach(valor => {
            linha.insertCell().textContent = valor;
        });

        const acoes = linha.insertCell();

        const editar = document.createElement('button');
        editar.textContent = 'Editar';
        editar.onclick = () => editarMusica(musica);

        const excluir = document.createElement('button');
        excluir.textContent = 'Excluir';
        excluir.className = 'danger';
        excluir.onclick = () => excluirMusica(musica.id);

        acoes.append(editar, excluir);
    });
}

form.addEventListener('submit', async evento => {
    evento.preventDefault();

    const musica = {
        titulo: document.getElementById('titulo').value.trim(),
        artista: document.getElementById('artista').value.trim(),
        genero: document.getElementById('genero').value.trim(),
        ano: Number(document.getElementById('ano').value),
        duracao: Number(document.getElementById('duracao').value)
    };

    const atualizando = editando !== null;

    try {
        await requisicao(
            atualizando ? `${API}/${editando}` : API,
            {
                method: atualizando ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(musica)
            }
        );

        limparFormulario();
        await carregar();

        mensagem(
            atualizando
                ? 'Música atualizada com sucesso!'
                : 'Música cadastrada com sucesso!'
        );

        document.getElementById('biblioteca')
            .scrollIntoView({ behavior: 'smooth' });

    } catch (erro) {
        mensagem(erro.message, true);
        alert(erro.message);
    }
});

function editarMusica(musica) {
    editando = musica.id;

    document.getElementById('titulo').value = musica.titulo;
    document.getElementById('artista').value = musica.artista;
    document.getElementById('genero').value = musica.genero;
    document.getElementById('ano').value = musica.ano;
    document.getElementById('duracao').value = musica.duracao;

    document.getElementById('form-title').textContent =
        'Editar música';

    document.getElementById('submit').textContent =
        'Salvar alterações';

    document.getElementById('cancel').hidden = false;

    document.getElementById('cadastro')
        .scrollIntoView({ behavior: 'smooth' });
}

async function excluirMusica(id) {
    if (!confirm('Deseja realmente excluir esta música?')) {
        return;
    }

    try {
        await requisicao(`${API}/${id}`, {
            method: 'DELETE'
        });

        if (editando === id) {
            limparFormulario();
        }

        await carregar();
        mensagem('Música excluída com sucesso!');

    } catch (erro) {
        mensagem(erro.message, true);
    }
}

function limparFormulario() {
    editando = null;
    form.reset();

    document.getElementById('form-title').textContent =
        'Adicionar nova música';

    document.getElementById('submit').textContent =
        'Salvar música';

    document.getElementById('cancel').hidden = true;
}

document.getElementById('cancel')
    .addEventListener('click', limparFormulario);

busca.addEventListener('input', renderizar);

carregar();
