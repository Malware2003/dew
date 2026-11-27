const formulario = document.querySelector("#formularioAcademico");
const campoNome = document.querySelector("#nome");
const campoNotaUm = document.querySelector("#notaUm");
const campoNotaDois = document.querySelector("#notaDois");
const resultados = document.querySelector("#resultados");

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
    return mediaCalculada >= 6;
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

    resultados.classList.remove("is-approved", "is-failed");
    resultados.classList.add(aprovado ? "is-approved" : "is-failed");
    resultados.textContent = `${nome}, sua média foi ${formatadorNota.format(mediaCalculada)} — ${status}.`;
});

formulario.addEventListener("reset", () => {
    camposConfig.forEach((campo) => exibirErroCampo(campo, ""));
    resultados.classList.remove("is-approved", "is-failed");
    resultados.textContent = "...";
});
