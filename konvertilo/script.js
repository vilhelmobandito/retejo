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

// const ekzemplo = `Cxi tiu teksto estas skribita per x-sistemo.
// Gxi konvertigxos al plena Esperanto.
// Jxauxde sxangxigxas la ehxo.`;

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
