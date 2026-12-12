// Google Apps Script web app that stores RSVPs in the bound Google Sheet.
// Setup: see docs/RSVP-SETUP.md
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var name = String(d.name || '').trim().slice(0, 80);
    if (!name) return out({ ok: false, error: 'name required' });
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(['Time', 'Name', 'Attending', 'Guests', 'Language']);
    var attend = d.attend === 'yes' ? 'Yes' : 'No';
    var guests = attend === 'Yes' ? Math.min(10, Math.max(1, Number(d.guests) || 1)) : 0;
    // prefix with ' so names like "=cmd" are stored as text, not formulas
    sheet.appendRow([new Date(), "'" + name, attend, guests, d.lang === 'en' ? 'EN' : 'SI']);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
