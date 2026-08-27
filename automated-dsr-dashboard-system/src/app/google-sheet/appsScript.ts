export const APPS_SCRIPT_CODE = `// ---------------------------------------------------------------
// DSR Portal  ->  Google Sheet bridge
// 1. Open your Google Sheet: DSR_Master_Database_2026
// 2. Extensions > Apps Script > paste this code > Save
// 3. Deploy > New deployment > Web app
//      Execute as: Me      Who has access: Anyone
// 4. Copy the /exec URL and set it as GOOGLE_SHEETS_WEBHOOK_URL
// ---------------------------------------------------------------

var SHARED_SECRET = ''; // optional, must match GOOGLE_SHEETS_SECRET

function doGet(e) {
  // ?action=export returns every row so the portal can restore its database.
  var action = (e && e.parameter && e.parameter.action) || '';
  if (action === 'export') {
    if (SHARED_SECRET && (!e.parameter || e.parameter.secret !== SHARED_SECRET)) {
      return json({ ok: false, error: 'bad secret' });
    }
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('All_DSR_Master');
    if (!sheet || sheet.getLastRow() < 2) return json({ ok: true, rows: [] });
    var values = sheet.getDataRange().getValues();
    var rows = [];
    for (var i = 1; i < values.length; i++) {
      rows.push({
        timestamp: String(values[i][0]),
        date: formatDate(values[i][1]),
        name: String(values[i][2]),
        department: String(values[i][3]),
        status: String(values[i][4]),
        question: String(values[i][5]),
        answer: String(values[i][6])
      });
    }
    return json({ ok: true, rows: rows });
  }
  return json({ ok: true, message: 'DSR bridge is live' });
}

function formatDate(value) {
  if (value instanceof Date) {
    return Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(value);
}

function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  if (SHARED_SECRET && data.secret !== SHARED_SECRET) {
    return json({ ok: false, error: 'bad secret' });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  writeRow(ss, data.tab, data.headers, data.row);
  writeMaster(ss, data);
  return json({ ok: true });
}

function writeRow(ss, tabName, headers, row) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) sheet = ss.insertSheet(tabName);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  // Upsert: same DSR Date (col 2) + Employee Name (col 3) is replaced
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][1]) === String(row[1]) && String(values[i][2]) === String(row[2])) {
      sheet.getRange(i + 1, 1, 1, row.length).setValues([row]);
      return;
    }
  }
  sheet.appendRow(row);
}

function writeMaster(ss, data) {
  var headers = ['Timestamp', 'DSR Date', 'Employee Name', 'Department', 'Submission Status', 'Question', 'Answer'];
  var sheet = ss.getSheetByName('All_DSR_Master');
  if (!sheet) sheet = ss.insertSheet('All_DSR_Master');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }

  // Remove the previous version of this DSR so a correction never duplicates rows.
  var values = sheet.getDataRange().getValues();
  for (var r = values.length - 1; r >= 1; r--) {
    if (String(values[r][1]) === String(data.row[1]) && String(values[r][2]) === String(data.row[2])) {
      sheet.deleteRow(r + 1);
    }
  }

  var fixed = 5; // first 5 columns are the common ones
  var rows = [];
  for (var c = fixed; c < data.headers.length; c++) {
    rows.push([data.row[0], data.row[1], data.row[2], data.row[3], data.row[4], data.headers[c], data.row[c]]);
  }
  if (rows.length) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows);
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
`;
