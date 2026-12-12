const API_URL = "http://127.0.0.1:5000/api/raizes";

const form = document.getElementById("bisection-form");
const coefInput = document.getElementById("coeficientes");
const menorInput = document.getElementById("intervalo-menor");
const maiorInput = document.getElementById("intervalo-maior");
const tolInput = document.getElementById("tolerancia");
const fillExampleBtn = document.getElementById("fill-example");
const polyPreview = document.getElementById("poly-preview");
const formError = document.getElementById("form-error");
const outputSummary = document.getElementById("output-summary");
const outputDetails = document.getElementById("output-details");
const calcBtn = document.getElementById("btn-calcular");
const calcBtnText = calcBtn.querySelector(".btn-calculate__text");

/**
 * Converte texto de número (aceitando vírgula decimal e notação científica) em float.
 */
function parseNumber(raw) {
  if (typeof raw !== "string") return NaN;
  const cleaned = raw.trim().replace(",", ".");
  if (!cleaned) return NaN;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : NaN;
}

/**
 * Faz o parse da lista de coeficientes.
 * Aceita formatos como: "1 0 -9 3", "[1 0 -9 3]", "1, 0, -9, 3", "1,5 0 -2,5".
 */
function parseCoeficientes(raw) {
  const cleaned = raw.trim().replace(/^\[/, "").replace(/\]$/, "").trim();
  if (!cleaned) {
    throw new Error("Digite os coeficientes da função.");
  }

  let tokens;
  if (cleaned.includes(";")) {
    tokens = cleaned.split(/\s*;\s*/).filter(Boolean);
  } else if (/,\s+/.test(cleaned)) {
    tokens = cleaned.split(/,\s+/).filter(Boolean);
  } else if (!/\s/.test(cleaned) && cleaned.includes(",")) {
    tokens = cleaned.split(",").filter(Boolean);
  } else {
    tokens = cleaned.split(/\s+/).filter(Boolean);
  }

  const nums = tokens.map((token) => parseNumber(token));
  if (nums.some((n) => Number.isNaN(n))) {
    throw new Error("Os coeficientes devem conter apenas números válidos.");
  }
  if (nums.length < 2) {
    throw new Error("Informe pelo menos dois coeficientes.");
  }
  if (nums.length > 10) {
    throw new Error("Informe no máximo 10 coeficientes.");
  }
  if (nums[0] === 0) {
    throw new Error("O coeficiente do termo de maior grau não pode ser zero.");
  }
  if (nums.some((c) => Math.abs(c) > 1e6)) {
    throw new Error("Os coeficientes devem ter valor absoluto menor ou igual a 1e6.");
  }

  return nums;
}

/**
 * Formata uma lista de coeficientes como expressão legível f(x) = ...
 */
function formatPolynomial(coefs) {
  const degree = coefs.length - 1;
  const parts = [];

  coefs.forEach((c, index) => {
    if (c === 0) return;
    const exp = degree - index;
    const absVal = Math.abs(c);
    const sign = c < 0 ? "−" : "+";

    let coeffStr = "";
    if (exp === 0 || absVal !== 1) {
      coeffStr = Number.isInteger(absVal) ? String(absVal) : String(absVal);
    }

    let varStr = "";
    if (exp === 1) {
      varStr = "x";
    } else if (exp > 1) {
      varStr = `x${toSuperscript(exp)}`;
    }

    const term = `${coeffStr}${varStr}`;
    if (parts.length === 0) {
      parts.push(c < 0 ? `−${term}` : term);
    } else {
      parts.push(`${sign} ${term}`);
    }
  });

  return parts.length ? `f(x) = ${parts.join(" ")}` : "f(x) = 0";
}

function toSuperscript(num) {
  const map = {
    "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
    "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
  };
  return String(num)
    .split("")
    .map((ch) => map[ch] || ch)
    .join("");
}

function toSubscript(num) {
  const map = {
    "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
    "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
  };
  return String(num)
    .split("")
    .map((ch) => map[ch] || ch)
    .join("");
}

function formatRootValue(val) {
  if (Math.abs(val) < 1e-12) return "0";
  return Number(val.toPrecision(10)).toString();
}

function formatIntervalBound(val) {
  return Number(val.toFixed(6)).toString();
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
}

function clearError() {
  formError.textContent = "";
  formError.hidden = true;
}

function setLoading(isLoading) {
  calcBtn.disabled = isLoading;
  calcBtn.classList.toggle("is-loading", isLoading);
  calcBtnText.textContent = isLoading ? "Calculando..." : "Calcular";
}

function renderOutputError(message) {
  outputSummary.className = "output-display output-display--error";
  outputSummary.textContent = "Não foi possível calcular";

  outputDetails.innerHTML = "";
  const p = document.createElement("p");
  p.className = "output-hint";
  p.textContent = message;
  outputDetails.appendChild(p);
}

function renderResults(data, coefs, a, b) {
  const { quantidade, raizes } = data;

  outputSummary.className = "output-display";
  outputDetails.innerHTML = "";

  const fnTag = document.createElement("div");
  fnTag.className = "output-fn-tag";
  fnTag.textContent = `${formatPolynomial(coefs)} em [${a}, ${b}]`;
  outputDetails.appendChild(fnTag);

  if (!raizes || quantidade === 0) {
    outputSummary.textContent = "Nenhuma raiz encontrada";
    const emptyMsg = document.createElement("p");
    emptyMsg.className = "output-hint";
    emptyMsg.textContent =
      "Não foi detectada troca de sinal ou raiz exata no intervalo informado.";
    outputDetails.appendChild(emptyMsg);
    return;
  }

  if (quantidade === 1) {
    const r = raizes[0];
    const eqSymbol = r.tipo === "Raiz exata" ? "=" : "≈";
    outputSummary.textContent = `x ${eqSymbol} ${formatRootValue(r.raiz)}`;
  } else {
    outputSummary.textContent = `${quantidade} raízes encontradas`;
  }

  const list = document.createElement("ul");
  list.className = "root-list";

  raizes.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "root-item";

    const top = document.createElement("div");
    top.className = "root-item__top";

    const valueEl = document.createElement("span");
    valueEl.className = "root-item__value";
    const eqSymbol = item.tipo === "Raiz exata" ? "=" : "≈";
    valueEl.textContent = `x${toSubscript(index + 1)} ${eqSymbol} ${formatRootValue(item.raiz)}`;

    const badge = document.createElement("span");
    badge.className =
      item.tipo === "Raiz exata"
        ? "root-item__badge root-item__badge--exact"
        : "root-item__badge";
    badge.textContent = item.tipo;

    top.append(valueEl, badge);

    const meta = document.createElement("div");
    meta.className = "root-item__meta";

    const iterText =
      item.iteracoes === 1 ? "1 iteração" : `${item.iteracoes} iterações`;
    const intervalText = `Intervalo: [${formatIntervalBound(item.intervalo[0])}, ${formatIntervalBound(item.intervalo[1])}]`;

    const iterSpan = document.createElement("span");
    iterSpan.textContent = iterText;

    const intSpan = document.createElement("span");
    intSpan.textContent = intervalText;

    meta.append(iterSpan, intSpan);
    li.append(top, meta);
    list.appendChild(li);
  });

  outputDetails.appendChild(list);
}

/* Atualiza a prévia do polinômio conforme o usuário digita */
function updatePolyPreview() {
  const raw = coefInput.value.trim();
  if (!raw) {
    polyPreview.textContent = "";
    return;
  }
  try {
    const coefs = parseCoeficientes(raw);
    polyPreview.textContent = formatPolynomial(coefs);
  } catch {
    polyPreview.textContent = "";
  }
}

coefInput.addEventListener("input", () => {
  clearError();
  updatePolyPreview();
});

[menorInput, maiorInput, tolInput].forEach((input) => {
  input.addEventListener("input", clearError);
});

/* Preenchimento rápido ao clicar no exemplo do Figma */
fillExampleBtn.addEventListener("click", () => {
  coefInput.value = "1 0 -9 3";
  menorInput.value = "-5";
  maiorInput.value = "5";
  tolInput.value = "0.0001";
  clearError();
  updatePolyPreview();
  coefInput.focus();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearError();

  let coeficientes;
  try {
    coeficientes = parseCoeficientes(coefInput.value);
  } catch (err) {
    showError(err.message);
    coefInput.focus();
    return;
  }

  const a = parseNumber(menorInput.value);
  const b = parseNumber(maiorInput.value);
  if (Number.isNaN(a) || Number.isNaN(b)) {
    showError("Informe dois números válidos para o intervalo de busca.");
    (Number.isNaN(a) ? menorInput : maiorInput).focus();
    return;
  }
  if (a >= b) {
    showError("O valor menor do intervalo deve ser estritamente menor que o maior.");
    menorInput.focus();
    return;
  }
  if (Math.abs(a) > 1e6 || Math.abs(b) > 1e6) {
    showError("O intervalo deve estar entre -1e6 e 1e6.");
    menorInput.focus();
    return;
  }

  const tolerancia = parseNumber(tolInput.value);
  if (Number.isNaN(tolerancia) || tolerancia <= 0) {
    showError("O critério de parada (tolerância) deve ser um número positivo.");
    tolInput.focus();
    return;
  }
  if (tolerancia < 1e-12) {
    showError("A tolerância deve ser maior ou igual a 1e-12.");
    tolInput.focus();
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coeficientes, a, b, tolerancia }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const msg = data?.erro || `Erro no servidor (HTTP ${response.status}).`;
      showError(msg);
      renderOutputError(msg);
      return;
    }

    renderResults(data, coeficientes, a, b);

    // Em telas menores, rola suavemente até o resultado
    if (window.innerWidth < 860) {
      document.getElementById("heading-saida").scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  } catch {
    const msg =
      "Não foi possível conectar à API em http://127.0.0.1:5000. Inicie o backend com 'python app.py' e tente novamente.";
    showError(msg);
    renderOutputError(msg);
  } finally {
    setLoading(false);
  }
});
