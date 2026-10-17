const button = document.getElementById("theme-toggle");

// 1. Difini SVG hela malhela
const SVG_SUN = `
<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" xmlns="http://www.w3.org/2000/svg">
<circle cx="12" cy="12" r="5" fill="currentColor"/>
<line x1="12" y1="1" x2="12" y2="4" stroke-width="2" stroke-linecap="round"/>
<line x1="12" y1="20" x2="12" y2="23" stroke-width="2" stroke-linecap="round"/>
<line x1="4.22" y1="4.22" x2="6.34" y2="6.34" stroke-width="2" stroke-linecap="round"/>
<line x1="17.66" y1="17.66" x2="19.78" y2="19.78" stroke-width="2" stroke-linecap="round"/>
<line x1="1" y1="12" x2="4" y2="12" stroke-width="2" stroke-linecap="round"/>
<line x1="20" y1="12" x2="23" y2="12" stroke-width="2" stroke-linecap="round"/>
<line x1="4.22" y1="19.78" x2="6.34" y2="17.66" stroke-width="2" stroke-linecap="round"/>
<line x1="17.66" y1="6.34" x2="19.78" y2="4.22" stroke-width="2" stroke-linecap="round"/>
</svg>`;

const SVG_MOON = `
<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
</svg>`;

// 2. Difini la funkcion, kiun uzos la svg ikonoj
function updateButtonText(theme) {
  if (!button) return;
  button.innerHTML = theme === "dark" ? SVG_SUN : SVG_MOON;
}

// 3. Plenumi komencan logikon
const currentTheme = document.documentElement.dataset.theme;
updateButtonText(currentTheme);

// 4. Agordo de la klaka evento
button.addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme;
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  document.documentElement.dataset.theme = newTheme;
  localStorage.setItem("theme", newTheme);

  updateButtonText(newTheme);
});

// Detekti ŝanĝojn en la sistema prefero
const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
mediaQuery.addEventListener("change", (e) => {
  if (!localStorage.getItem("theme")) {
    const newTheme = e.matches ? "dark" : "light";
    document.documentElement.dataset.theme = newTheme;
    updateButtonText(newTheme);
  }
});

const mapo = {
  cx: "ĉ",
  gx: "ĝ",
  hx: "ĥ",
  jx: "ĵ",
  sx: "ŝ",
  ux: "ŭ",
  Cx: "Ĉ",
  Gx: "Ĝ",
  Hx: "Ĥ",
  Jx: "Ĵ",
  Sx: "Ŝ",
  Ux: "Ŭ",
};

const eniro = document.getElementById("eniro");
const eliro = document.getElementById("eliro");
const charCountInput = document.getElementById("charCountInput");
const charCountOutput = document.getElementById("charCountOutput");
const kopiiBtn = document.getElementById("kopii");
const malplenigiBtn = document.getElementById("malplenigi");

function konvertiTekston() {
  let teksto = eniro.value;

  for (let [x, litero] of Object.entries(mapo)) {
    teksto = teksto.replace(new RegExp(x, "g"), litero);
  }

  eliro.value = teksto;

  charCountInput.textContent = eniro.value.length;
  charCountOutput.textContent = teksto.length;
}

function kopiiTekston() {
  if (eliro.value.trim() === "") {
    alert("Nenio por kopii! Unue enmetu tekston.");
    return;
  }

  eliro.select();
  eliro.setSelectionRange(0, 99999);

  try {
    navigator.clipboard.writeText(eliro.value);

    const originalText = kopiiBtn.innerHTML;
    kopiiBtn.innerHTML = '<i class="fas fa-check"></i> Kopiita!';
    kopiiBtn.style.background = "linear-gradient(to right, #00b09b, #96c93d)";

    setTimeout(() => {
      kopiiBtn.innerHTML = originalText;
      kopiiBtn.style.background = "linear-gradient(to right, #00b09b, #96c93d)";
    }, 2000);
  } catch (err) {
    alert("Eraro dum kopiado. Bonvolu kopii mane.");
  }
}

function malplenigiTekston() {
  eniro.value = "";
  eliro.value = "";
  charCountInput.textContent = "0";
  charCountOutput.textContent = "0";
  eniro.focus();
}

eniro.addEventListener("input", konvertiTekston);
kopiiBtn.addEventListener("click", kopiiTekston);
malplenigiBtn.addEventListener("click", malplenigiTekston);

eniro.addEventListener("keydown", function (e) {
  if (e.ctrlKey && e.key === "Enter") {
    malplenigiTekston();
  }
});

document.addEventListener("DOMContentLoaded", function () {
  charCountInput.textContent = eniro.value.length;
  charCountOutput.textContent = eliro.value.length;
});

setTimeout(() => {
  if (eniro.value.trim() === "") {
    eniro.value = ekzemplo;
    konvertiTekston();
  }
}, 500);
