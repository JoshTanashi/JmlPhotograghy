/* ═══════════════════════════════════════════════════════════
   JML — shared WhatsApp + email enquiry helper
   Number: 0699384562  →  intl +27 69 938 4562  →  wa.me/27699384562
   ═══════════════════════════════════════════════════════════ */
(function (w) {
  "use strict";

  w.JML = w.JML || {};
  w.JML.WHATSAPP = "27699384562";
  w.JML.EMAIL = "jmlphotography24@gmail.com";

  function buildBody(title, fields) {
    const lines = fields
      .filter(([, v]) => v && String(v).trim() !== "")
      .map(([k, v]) => `${k}: ${v}`);
    return `${title}\n\n${lines.join("\n")}`;
  }

  /* Open WhatsApp chat pre-filled with the enquiry */
  w.JML.toWhatsApp = function (title, fields) {
    const body = buildBody(title, fields);
    const url = `https://wa.me/${w.JML.WHATSAPP}?text=${encodeURIComponent(body)}`;
    w.open(url, "_blank", "noopener");
  };

  /* Open the user's mail app pre-filled with the enquiry */
  w.JML.toEmail = function (subject, title, fields) {
    const body = buildBody(title, fields);
    w.location.href = `mailto:${w.JML.EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  /* Plain "start a chat" link (floating button etc.) */
  w.JML.waHref = function (message) {
    const base = `https://wa.me/${w.JML.WHATSAPP}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
  };
})(window);
