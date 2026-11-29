const formulario = document.querySelector("#formularioAcademico");
const campoNome = document.querySelector("#nome");
const campoNotaUm = document.querySelector("#notaUm");
const campoNotaDois = document.querySelector("#notaDois");
const resultados = document.querySelector("#resultados");
const historicoLista = document.querySelector("#historico-lista");
const historicoVazio = document.querySelector("#historico-vazio");
const btnLimparHistorico = document.querySelector("#btnLimparHistorico");

const STORAGE_KEY = "dew:historico-medias";
const MAX_HISTORICO = 5;
const MEDIA_MINIMA = 6;

const formatadorNota = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
});

const camposConfig = [
    {
        input: campoNome,
        erro: document.querySelector("#nome-erro"),
        validar: validarNome,
    },
    {
        input: campoNotaUm,
        erro: document.querySelector("#notaUm-erro"),
        validar: validarNota,
    },
    {
        input: campoNotaDois,
        erro: document.querySelector("#notaDois-erro"),
        validar: validarNota,
    },
];

let historico = carregarHistorico();

function carregarHistorico() {
    try {
        const salvo = globalThis.localStorage?.getItem(STORAGE_KEY);
        if (!salvo) return [];
        const parsed = JSON.parse(salvo);
        return Array.isArray(parsed) ? parsed.slice(0, MAX_HISTORICO) : [];
    } catch {
        return [];
    }
}

function salvarHistorico(lista) {
    try {
        globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(lista));
    } catch {
        // Ignora indisponibilidade de storage (ex.: modo privado restrito)
    }
}

function renderizarHistorico() {
    if (!historicoLista || !historicoVazio || !btnLimparHistorico) return;

    const itens = historico.map((registro) => {
        const li = document.createElement("li");
        li.textContent = `${registro.nome} — Média ${formatadorNota.format(registro.media)} (${registro.status})`;
        return li;
    });

    historicoLista.replaceChildren(...itens);
    const temItens = itens.length > 0;
    historicoVazio.hidden = temItens;
    btnLimparHistorico.hidden = !temItens;
}

function validarNome(input) {
    if (input.value.trim() === "") {
        return "Informe seu nome.";
    }
    return "";
}

function validarNota(input) {
    if (input.validity.badInput) {
        return "Informe um número válido entre 0 e 10.";
    }
    if (input.value.trim() === "") {
        return "Informe uma nota entre 0 e 10.";
    }
    const valor = Number(input.value);
    if (!Number.isFinite(valor) || valor < 0 || valor > 10) {
        return "A nota deve estar entre 0 e 10.";
    }
    return "";
}

function exibirErroCampo(campo, mensagem) {
    if (mensagem) {
        campo.input.setAttribute("aria-invalid", "true");
        campo.erro.textContent = mensagem;
        campo.erro.hidden = false;
        return false;
    }

    campo.input.removeAttribute("aria-invalid");
    campo.erro.textContent = "";
    campo.erro.hidden = true;
    return true;
}

function calcularMedia(valorNotaUm, valorNotaDois) {
    return (valorNotaUm + valorNotaDois) / 2;
}

function verificarAprovacao(mediaCalculada) {
    return mediaCalculada >= MEDIA_MINIMA;
}

function mensagemAprovacao(aprovado) {
    return aprovado ? "Aprovado" : "Reprovado";
}

camposConfig.forEach((campo) => {
    let editado = false;

    campo.input.addEventListener("input", () => {
        editado = true;
        if (campo.input.getAttribute("aria-invalid") === "true") {
            exibirErroCampo(campo, campo.validar(campo.input));
        }
    });

    campo.input.addEventListener("blur", () => {
        if (editado) {
            exibirErroCampo(campo, campo.validar(campo.input));
        }
    });
});

formulario.addEventListener("submit", (event) => {
    event.preventDefault();

    let primeiroCampoInvalido = null;

    camposConfig.forEach((campo) => {
        const mensagemErro = campo.validar(campo.input);
        const valido = exibirErroCampo(campo, mensagemErro);
        if (!valido && !primeiroCampoInvalido) {
            primeiroCampoInvalido = campo.input;
        }
    });

    if (primeiroCampoInvalido) {
        primeiroCampoInvalido.focus();
        return;
    }

    const nome = campoNome.value.trim();
    const valorNotaUm = Number(campoNotaUm.value);
    const valorNotaDois = Number(campoNotaDois.value);
    const mediaCalculada = calcularMedia(valorNotaUm, valorNotaDois);
    const aprovado = verificarAprovacao(mediaCalculada);
    const status = mensagemAprovacao(aprovado);

    const detalhe = aprovado
        ? "Parabéns!"
        : `Faltaram ${formatadorNota.format(MEDIA_MINIMA - mediaCalculada)} ponto(s) para a média ${formatadorNota.format(MEDIA_MINIMA)}.`;

    resultados.classList.remove("is-approved", "is-failed");
    resultados.classList.add(aprovado ? "is-approved" : "is-failed");
    resultados.textContent = `${nome}, sua média foi ${formatadorNota.format(mediaCalculada)} — ${status}. ${detalhe}`;

    historico = [{ nome, media: mediaCalculada, status }, ...historico].slice(0, MAX_HISTORICO);
    salvarHistorico(historico);
    renderizarHistorico();
});

formulario.addEventListener("reset", () => {
    camposConfig.forEach((campo) => exibirErroCampo(campo, ""));
    resultados.classList.remove("is-approved", "is-failed");
    resultados.textContent = "...";
});

btnLimparHistorico?.addEventListener("click", () => {
    historico = [];
    salvarHistorico(historico);
    renderizarHistorico();
});

renderizarHistorico();
