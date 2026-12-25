"use strict";

// Nada aqui faz requisição de rede nem grava dados no navegador.
const RECIPIENT = "vinicius@vipoliveira.xyz";
const ROLE_LABELS = {
  perguntar: "Quem pergunta",
  criador: "Criador ou especialista",
};

const form = document.getElementById("waitlist-form");
const result = document.getElementById("result");
const resultTitle = document.getElementById("result-title");
const mailLink = document.getElementById("mail-link");
const preview = document.getElementById("preview");
const copyButton = document.getElementById("copy-button");
const editButton = document.getElementById("edit-button");
const copyStatus = document.getElementById("copy-status");
const requiredInputs = [form.elements.nome, form.elements.email];

function getErrorMessage(input) {
  if (input.value.trim() === "") {
    return input.name === "nome" ? "Informe seu nome." : "Informe seu e-mail.";
  }
  if (!input.validity.valid) {
    return "Confira o e-mail. Exemplo: nome@dominio.com";
  }
  return "";
}

function validateInput(input) {
  const message = getErrorMessage(input);
  const error = document.getElementById(`${input.id}-erro`);
  error.textContent = message;
  error.hidden = message === "";
  input.setAttribute("aria-invalid", String(message !== ""));
  return message === "";
}

function buildMessage(data) {
  const role = ROLE_LABELS[data.get("perfil")];
  const topic = data.get("tema").trim();
  const lines = [
    "Olá! Quero entrar na lista de espera do PingMe.",
    "",
    `Nome: ${data.get("nome").trim()}`,
    `E-mail: ${data.get("email").trim()}`,
    `Perfil: ${role}`,
  ];
  if (topic) lines.push(`Assunto de interesse: ${topic}`);

  return { subject: `Lista de espera PingMe: ${role}`, lines };
}

function buildMailto({ subject, lines }) {
  const body = lines.join("\r\n");
  return `mailto:${RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

async function copyPreview() {
  try {
    await navigator.clipboard.writeText(preview.value);
    copyStatus.textContent = "Mensagem copiada. Agora é só colar e enviar.";
  } catch {
    // Sem permissão ou fora de HTTPS: deixa o texto selecionado para cópia manual.
    preview.focus();
    preview.select();
    copyStatus.textContent = "Não foi possível copiar. O texto está selecionado para você copiar manualmente.";
  }
}

form.noValidate = true;

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const invalidInputs = requiredInputs.filter((input) => !validateInput(input));
  if (invalidInputs.length > 0) {
    invalidInputs[0].focus();
    return;
  }

  const message = buildMessage(new FormData(form));
  mailLink.href = buildMailto(message);
  preview.value = [`Para: ${RECIPIENT}`, `Assunto: ${message.subject}`, "", ...message.lines].join("\n");
  copyStatus.textContent = "";

  form.hidden = true;
  result.hidden = false;
  resultTitle.focus();
});

requiredInputs.forEach((input) => {
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") validateInput(input);
  });
});

function showForm() {
  result.hidden = true;
  form.hidden = false;
}

copyButton.addEventListener("click", copyPreview);

editButton.addEventListener("click", () => {
  showForm();
  form.elements.nome.focus();
});

// Os CTAs já marcam o perfil correspondente no formulário.
document.querySelectorAll("a[data-role]").forEach((link) => {
  link.addEventListener("click", () => {
    showForm();
    form.elements.perfil.value = link.dataset.role;
  });
});
