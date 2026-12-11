const USUARIO_CORRETO = "admin";
const SENHA_CORRETA = "sesi123";
const CHAVE_STORAGE = "rank_sesi_2b_alunos_final";

const NOMES_INICIAIS = [
    "Alexandre",
    "Gabriel Pacheco Borges",
    "Luisa",
    "Mi",
    "V",
    "helo andrade",
    "Arthur Antonio Perussolo dos Santos",
    "Julia Bonato",
    "Endrio Cardozzo",
    "Luisa Carloto",
    "Felipe Ceciliano",
    "Ticiane Cheva",
    "Lucas Gabriel",
    "Ester Gabriela da silva",
    "Iara Garrett",
    "gabriely garvao",
    "Leticia Kuchaki",
    "Vitor Loffler",
    "iara maria",
    "Caio Matos",
    "Enzo Maurício",
    "Lucas Mello",
    "Kaio Mocellin",
    "Daniel Nunes",
    "Camille Oliveira",
    "Leonardo Paizani",
    "Paula Pereira corá",
    "Mateus Perin",
    "giulia portella veiga",
    "Davi Robes",
    "BEATRIZ SUNTAK FERREIRA",
    "Guilherme Timoteo da Silva",
    "Nikolas Vkz",
    "Isabella Wojakevicz",
    "luiz felipe zampier"
];

let alunoAbertoId = null;

function criarTagPadrao(nome) {
    const slug = String(nome || "aluno")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, ".")
        .replace(/^\.+|\.+$/g, "");
    return `@${slug || "aluno"}.2b`;
}

function criarAlunosIniciais() {
    return NOMES_INICIAIS.map((nome, index) => ({
        id: index + 1,
        nome,
        tag: criarTagPadrao(nome),
        bio: "Aluno(a) do Colégio SESI - 2ª SÉRIE B",
        foto: "🎓",
        banner: "azul-marinho",
        desempenho: 0,
        caraSesi: 0,
        comportamento: 0
    }));
}

function carregarAlunos() {
    try {
        const salvo = localStorage.getItem(CHAVE_STORAGE);
        if (salvo) {
            const parsed = JSON.parse(salvo);
            if (Array.isArray(parsed)) {
                return parsed;
            }
        }
    } catch (erro) {
        // Segue com a lista inicial se o armazenamento local estiver bloqueado
    }
    return criarAlunosIniciais();
}

let alunos = carregarAlunos();

function salvarAlunos() {
    try {
        localStorage.setItem(CHAVE_STORAGE, JSON.stringify(alunos));
    } catch (erro) {
        // Ignora erro de quota ou bloqueio de armazenamento
    }
}

function fazerLogin(event) {
    event.preventDefault();

    const usuario = document.getElementById("usuario").value.trim();
    const senha = document.getElementById("senha").value;
    const erroLogin = document.getElementById("erro-login");

    if (usuario === USUARIO_CORRETO && senha === SENHA_CORRETA) {
        erroLogin.style.display = "none";
        document.getElementById("login-section").style.display = "none";
        document.getElementById("ranking-section").style.display = "block";
        document.getElementById("btn-sair").style.display = "inline-block";
        renderizarRanking();
    } else {
        erroLogin.style.display = "block";
    }
}

function sair() {
    fecharModalAluno();
    document.getElementById("ranking-section").style.display = "none";
    document.getElementById("btn-sair").style.display = "none";
    document.getElementById("login-section").style.display = "block";
    document.getElementById("usuario").value = "";
    document.getElementById("senha").value = "";
}

function calcularMedia(aluno) {
    const soma = Number(aluno.desempenho || 0) + Number(aluno.caraSesi || 0) + Number(aluno.comportamento || 0);
    return Number((soma / 3).toFixed(1));
}

function adicionarAluno(event) {
    event.preventDefault();

    const nomeInput = document.getElementById("nome-aluno");
    const tagInput = document.getElementById("tag-aluno");
    const bioInput = document.getElementById("bio-aluno");

    const nomeLimpo = nomeInput.value.trim();
    if (!nomeLimpo) return;

    const tagBruta = tagInput.value.trim();
    const tagFormatada = tagBruta
        ? (tagBruta.startsWith("@") ? tagBruta : `@${tagBruta}`)
        : criarTagPadrao(nomeLimpo);

    const novoAluno = {
        id: Date.now(),
        nome: nomeLimpo,
        tag: tagFormatada,
        bio: bioInput.value.trim() || "Aluno(a) do Colégio SESI - 2ª SÉRIE B",
        foto: "🎓",
        banner: "azul-marinho",
        desempenho: 0,
        caraSesi: 0,
        comportamento: 0
    };

    alunos.push(novoAluno);
    salvarAlunos();
    renderizarRanking();
    event.target.reset();
}

function excluirAluno(event, id) {
    event.stopPropagation();
    alunos = alunos.filter((aluno) => aluno.id !== id);
    if (alunoAbertoId === id) {
        fecharModalAluno();
    }
    salvarAlunos();
    renderizarRanking();
}

function escaparHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function renderizarAvatar(valorFoto, altTexto) {
    const texto = String(valorFoto || "🎓").trim();
    const pareceUrl = /^https?:\/\//i.test(texto) || texto.startsWith("./") || texto.startsWith("../") || /\.(png|jpe?g|gif|webp)$/i.test(texto);

    if (pareceUrl) {
        return `<img src="${escaparHtml(texto)}" alt="${escaparHtml(altTexto)}">`;
    }
    return escaparHtml(texto);
}

function renderizarRanking() {
    const grid = document.getElementById("cards-grid");
    const totalAlunosEl = document.getElementById("total-alunos");
    const liderNomeEl = document.getElementById("lider-nome");

    const ordenados = alunos
        .map((aluno) => ({
            ...aluno,
            media: calcularMedia(aluno)
        }))
        .sort((a, b) => b.media - a.media);

    totalAlunosEl.textContent = ordenados.length;
    liderNomeEl.textContent = ordenados.length > 0 ? ordenados[0].nome : "-";

    grid.innerHTML = "";

    if (ordenados.length === 0) {
        grid.innerHTML = `
            <div class="card">
                <div class="card-icon">📋</div>
                <h3>Nenhum aluno no rank</h3>
                <p class="status">Use o formulário acima para adicionar alunos.</p>
            </div>
        `;
        return;
    }

    ordenados.forEach((aluno, indice) => {
        const posicao = indice + 1;
        const classeTop = posicao <= 3 ? `top-${posicao}` : "";

        const card = document.createElement("article");
        card.className = `card aluno-card ${classeTop}`;

        card.innerHTML = `
            <div>
                <div class="card-topo-rank">
                    <span class="posicao-badge">#${posicao}</span>
                    <button type="button" class="btn-excluir" title="Excluir aluno">✕</button>
                </div>

                <div class="overall-box">
                    <div class="overall-valor">${aluno.media}</div>
                    <div class="overall-rotulo">Média Geral</div>
                </div>

                <div class="card-icon">${renderizarAvatar(aluno.foto, aluno.nome)}</div>
                <h3>${escaparHtml(aluno.nome)}</h3>
                <div class="card-tag-mini">${escaparHtml(aluno.tag || "@aluno")}</div>
                <p class="card-bio-mini">${escaparHtml(aluno.bio || "")}</p>
            </div>

            <div>
                <div class="atributos-grid">
                    <div class="atributo-item">
                        <span class="atributo-nota">${aluno.desempenho}</span>
                        <span class="atributo-nome">DESEMP.</span>
                    </div>
                    <div class="atributo-item">
                        <span class="atributo-nota">${aluno.caraSesi}</span>
                        <span class="atributo-nome">CARA SESI</span>
                    </div>
                    <div class="atributo-item">
                        <span class="atributo-nota">${aluno.comportamento}</span>
                        <span class="atributo-nome">COMPORT.</span>
                    </div>
                </div>

                <button type="button" class="btn btn-abrir-card">Abrir Perfil e Avaliar</button>
            </div>
        `;

        card.addEventListener("click", () => abrirModalAluno(aluno.id));

        const btnExcluir = card.querySelector(".btn-excluir");
        btnExcluir.addEventListener("click", (evento) => excluirAluno(evento, aluno.id));

        const btnAbrir = card.querySelector(".btn-abrir-card");
        btnAbrir.addEventListener("click", (evento) => {
            evento.stopPropagation();
            abrirModalAluno(aluno.id);
        });

        grid.appendChild(card);
    });
}

function abrirModalAluno(id) {
    const aluno = alunos.find((item) => item.id === id);
    if (!aluno) return;

    alunoAbertoId = id;

    ["desempenho", "caraSesi", "comportamento"].forEach((aspecto) => {
        const flipEl = document.getElementById(`flip-${aspecto}`);
        if (flipEl) {
            flipEl.classList.remove("virado");
        }
    });

    document.getElementById("edit-tag").value = aluno.tag || "";
    document.getElementById("edit-bio").value = aluno.bio || "";
    document.getElementById("edit-foto").value = aluno.foto || "🎓";
    document.getElementById("edit-banner").value = aluno.banner || "azul-marinho";

    atualizarConteudoModal(aluno);
    document.getElementById("modal-aluno").style.display = "flex";
}

function atualizarConteudoModal(aluno) {
    const media = calcularMedia(aluno);

    document.getElementById("perfil-nome-exibido").textContent = aluno.nome;
    document.getElementById("perfil-tag-exibido").textContent = aluno.tag || "@aluno";
    document.getElementById("perfil-bio-exibido").textContent = aluno.bio || "";
    document.getElementById("perfil-avatar").innerHTML = renderizarAvatar(aluno.foto, aluno.nome);
    document.getElementById("perfil-media-valor").textContent = media;

    const bannerEl = document.getElementById("perfil-banner");
    bannerEl.className = `perfil-banner tema-${aluno.banner || "azul-marinho"}`;

    document.getElementById("valor-frente-desempenho").textContent = aluno.desempenho;
    document.getElementById("valor-frente-caraSesi").textContent = aluno.caraSesi;
    document.getElementById("valor-frente-comportamento").textContent = aluno.comportamento;

    document.getElementById("input-desempenho").value = aluno.desempenho;
    document.getElementById("input-caraSesi").value = aluno.caraSesi;
    document.getElementById("input-comportamento").value = aluno.comportamento;
}

function virarCard(aspecto, forcarEstado = null) {
    const cardEl = document.getElementById(`flip-${aspecto}`);
    if (!cardEl) return;

    if (typeof forcarEstado === "boolean") {
        cardEl.classList.toggle("virado", forcarEstado);
    } else {
        cardEl.classList.toggle("virado");
    }
}

function salvarAspecto(aspecto) {
    if (alunoAbertoId === null) return;

    const inputEl = document.getElementById(`input-${aspecto}`);
    let nota = Number(inputEl.value);

    if (Number.isNaN(nota)) nota = 0;
    if (nota < 0) nota = 0;
    if (nota > 100) nota = 100;

    const aluno = alunos.find((item) => item.id === alunoAbertoId);
    if (!aluno) return;

    aluno[aspecto] = nota;
    salvarAlunos();
    atualizarConteudoModal(aluno);
    renderizarRanking();
    virarCard(aspecto, false);
}

function salvarPersonalizacao() {
    if (alunoAbertoId === null) return;

    const aluno = alunos.find((item) => item.id === alunoAbertoId);
    if (!aluno) return;

    const tagDigitada = document.getElementById("edit-tag").value.trim();
    const bioDigitada = document.getElementById("edit-bio").value.trim();
    const fotoDigitada = document.getElementById("edit-foto").value.trim();
    const bannerSelecionado = document.getElementById("edit-banner").value;

    aluno.tag = tagDigitada
        ? (tagDigitada.startsWith("@") ? tagDigitada : `@${tagDigitada}`)
        : "@aluno";
    aluno.bio = bioDigitada;
    aluno.foto = fotoDigitada || "🎓";
    aluno.banner = bannerSelecionado;

    salvarAlunos();
    atualizarConteudoModal(aluno);
    renderizarRanking();
}

function fecharModalAluno() {
    document.getElementById("modal-aluno").style.display = "none";
    alunoAbertoId = null;
}

function inicializarEventos() {
    document.getElementById("login-form").addEventListener("submit", fazerLogin);
    document.getElementById("btn-sair").addEventListener("click", sair);
    document.getElementById("cadastro-form").addEventListener("submit", adicionarAluno);
    document.getElementById("btn-fechar-modal").addEventListener("click", fecharModalAluno);
    document.getElementById("btn-salvar-perfil").addEventListener("click", salvarPersonalizacao);

    document.getElementById("modal-aluno").addEventListener("click", (evento) => {
        if (evento.target.id === "modal-aluno") {
            fecharModalAluno();
        }
    });

    document.querySelectorAll(".flip-card").forEach((cardEl) => {
        const aspecto = cardEl.dataset.aspecto;
        cardEl.addEventListener("click", () => virarCard(aspecto));
    });

    document.querySelectorAll(".flip-back").forEach((backEl) => {
        backEl.addEventListener("click", (evento) => evento.stopPropagation());
    });

    document.querySelectorAll(".btn-salvar-aspecto").forEach((btnEl) => {
        btnEl.addEventListener("click", (evento) => {
            evento.stopPropagation();
            salvarAspecto(btnEl.dataset.aspecto);
        });
    });

    document.querySelectorAll(".btn-virar-aspecto").forEach((btnEl) => {
        btnEl.addEventListener("click", (evento) => {
            evento.stopPropagation();
            virarCard(btnEl.dataset.aspecto);
        });
    });
}

document.addEventListener("DOMContentLoaded", inicializarEventos);