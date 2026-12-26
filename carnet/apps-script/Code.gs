/**
 * Réception du carnet de diagnostic YOKK (Google Apps Script, gratuit).
 * Chaque envoi est ajouté au Google Sheet et vous est envoyé par e-mail.
 * Installation : voir LISEZMOI.md.
 */
function doGet() {
  return out_({ ok: true, service: "Carnet YOKK" });
}

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    const nom = String(b.nom || "Sans nom").slice(0, 80);
    const tel = String(b.tel || "").slice(0, 40);
    const texte = String(b.texte || "").slice(0, 45000);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName("reponses");
    if (!sh) {
      sh = ss.insertSheet("reponses");
      sh.appendRow(["Reçu le", "Nom", "WhatsApp", "Réponses (texte)", "Réponses (données)"]);
      sh.setFrozenRows(1);
    }
    sh.appendRow([new Date(), nom, tel, texte, JSON.stringify(b.reponses || {}).slice(0, 45000)]);

    const moi = Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({
      to: moi,
      subject: "Carnet de diagnostic : réponses de " + nom,
      body: texte + "\n\n---\nAussi enregistré dans le Google Sheet : " + ss.getUrl()
    });
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
