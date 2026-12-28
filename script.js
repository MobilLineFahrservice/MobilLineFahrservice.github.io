document.getElementById("year").textContent = new Date().getFullYear();

// Buchungsformular existiert nur auf der Startseite — Subseiten überspringen.
const form = document.getElementById("booking-form");
if (form) {
  const service = document.getElementById("service");
  const date = document.getElementById("date");
  const flightField = document.getElementById("flight-field");
  const hint = document.getElementById("service-hint");
  const errorBox = document.getElementById("form-error");
  const summary = document.getElementById("form-summary");

  date.min = new Date().toISOString().slice(0, 10);

  const hints = {
    "Flughafentransfer": "Flugnummer hilft, Verspätungen richtig einzuplanen. Abholung direkt am Terminal.",
    "Krankenfahrt": "Bitte geben Sie an, ob ein genehmigter Krankentransportschein vorliegt. Abrechnung mit der Krankenkasse möglich.",
    "Kurierdienst": "Bitte geben Sie Empfänger, Ort und gewünschte Uhrzeit an.",
    "Shoppingtour": "Bitte geben Sie Ihre Einkaufsliste oder das gewünschte Ziel an."
  };

  function updateServiceHints() {
    flightField.hidden = service.value !== "Flughafentransfer";
    hint.textContent = hints[service.value] || "";
  }
  service.addEventListener("change", updateServiceHints);

  document.querySelectorAll("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      service.value = link.dataset.service;
      updateServiceHints();
    });
  });

  function field(id) { return document.getElementById(id).value.trim(); }

  // Pflichtfelder mit Label-Text für die Sammelmeldung
  const required = [
    ["service", "Fahrtart"], ["date", "Datum"], ["time", "Uhrzeit"],
    ["from", "Abfahrt"], ["to", "Ziel"], ["name", "Name"], ["phone", "Rückrufnummer"],
  ];

  function validate() {
    const missing = [];
    let first = null;
    for (const [id, label] of required) {
      const el = document.getElementById(id);
      const ok = el.value.trim() !== "";
      const box = el.closest("label");
      box.classList.toggle("invalid", !ok);
      el.setAttribute("aria-invalid", String(!ok));
      const note = box.querySelector(".field-error");
      if (note) note.hidden = ok;
      if (!ok) { missing.push(label); first = first || el; }
    }
    return { missing, first };
  }

  // Fehler verschwinden, sobald das Feld einen Inhalt hat
  form.addEventListener("input", (event) => {
    const box = event.target.closest("label.invalid");
    if (box && event.target.value.trim() !== "") {
      box.classList.remove("invalid");
      event.target.setAttribute("aria-invalid", "false");
      const note = box.querySelector(".field-error");
      if (note) note.hidden = true;
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { missing, first } = validate();

    if (missing.length) {
      errorBox.hidden = false;
      errorBox.textContent = "Bitte noch ausfüllen: " + missing.join(", ") + ".";
      summary.textContent = "";
      if (first) first.focus();
      return;
    }
    errorBox.hidden = true;

    const lines = [
      "Fahrtart: " + service.value,
      "Datum: " + date.value,
      "Uhrzeit: " + document.getElementById("time").value,
      "Personen: " + document.getElementById("persons").value,
      "Abfahrt: " + field("from"),
      "Ziel: " + field("to"),
    ];
    if (service.value === "Flughafentransfer" && field("flight")) lines.push("Flugnummer: " + field("flight"));
    lines.push("Name: " + field("name"), "Rückrufnummer: " + field("phone"));
    if (field("notes")) lines.push("Anmerkungen: " + field("notes"));

    summary.textContent = "Ihre Anfrage wird jetzt im E-Mail-Programm geöffnet — bitte dort mit „Senden“ abschließen. Alternativ: 0176 / 66 69 70 54 anrufen.";
    const subject = encodeURIComponent("Fahrtanfrage: " + service.value + " am " + date.value);
    window.location.href = "mailto:info@mobil-line-fahrservice.de?subject=" + subject +
      "&body=" + encodeURIComponent(lines.join("\n"));
  });
}