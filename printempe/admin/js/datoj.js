// Montri la datojn ĉiam laŭ tt.mm.jjjj, sendepende de la retumila lingvo.
"use strict";

for (const control of document.querySelectorAll(".date-control")) {
  const text = control.querySelector('input[type="text"]');
  const native = control.querySelector('input[type="date"]');
  const button = control.querySelector(".date-picker-button");

  if (!text || !native || !button || native.type !== "date") continue;

  function syncToPicker() {
    const parts = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(text.value.trim());
    native.value = parts ? `${parts[3]}-${parts[2]}-${parts[1]}` : "";
  }

  function syncFromPicker() {
    const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(native.value);
    text.value = parts ? `${parts[3]}.${parts[2]}.${parts[1]}` : "";
    text.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function showFallback() {
    // Se la retumilo ne havas showPicker(), la aparta datoselektilo
    // fariĝas videbla; la ĉefa kampo plu uzas tt.mm.jjjj.
    control.classList.add("date-fallback");
    native.removeAttribute("aria-hidden");
    native.tabIndex = 0;
    native.focus();
  }

  button.hidden = false;
  text.addEventListener("input", syncToPicker);
  native.addEventListener("change", syncFromPicker);
  button.addEventListener("click", () => {
    syncToPicker();
    if (typeof native.showPicker === "function") {
      try {
        native.showPicker();
        return;
      } catch {
        // La retumilo eble ne permesas programan malfermon.
      }
    }
    showFallback();
  });
}
