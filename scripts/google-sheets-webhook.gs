/**
 * Google Apps Script — Webhook de captura de alertas de tasas (FocoFinanciero US)
 */

function doPost(e) {
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var data = JSON.parse(rawBody);

    var email = String(data.email || '').trim().toLowerCase();
    var interes = String(data.interes || 'Ahorro e Inversión').trim();
    var pais = String(data.pais || 'US').trim().toUpperCase();
    var origen = String(data.origen || '/').trim();

    if (!email || email.indexOf('@') === -1) {
      return ContentService.createTextOutput(
        JSON.stringify({ ok: false, error: 'Email inválido' })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(pais);
    if (!sheet) {
      sheet = ss.insertSheet(pais);
      sheet.appendRow(['Fecha (UTC)', 'Email', 'Interés', 'País', 'Origen']);
    }

    sheet.appendRow([new Date().toISOString(), email, interes, pais, origen]);

    return ContentService.createTextOutput(
      JSON.stringify({ ok: true })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
