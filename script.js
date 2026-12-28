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

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const missing = [];
    if (!service.value) missing.push("Fahrtart");
    if (!date.value) missing.push("Datum");
    if (!document.getElementById("time").value) missing.push("Uhrzeit");
    if (!field("from")) missing.push("Abfahrt");
    if (!field("to")) missing.push("Ziel");
    if (!field("name")) missing.push("Name");
    if (!field("phone")) missing.push("Rückrufnummer");

    if (missing.length) {
      errorBox.hidden = false;
      errorBox.textContent = "Bitte noch ausfüllen: " + missing.join(", ") + ".";
      summary.textContent = "";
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