/**
 * BMS Live — Google Sheets Webhook
 * Deploy this as a Web App in Google Apps Script:
 *
 * 1. Open https://script.google.com  →  New project
 * 2. Paste this entire file, replacing the default code
 * 3. Click Deploy → New deployment → Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Authorize → Copy the Web App URL
 * 5. In Vercel dashboard → bmslive project → Settings → Environment Variables
 *    Add:  VITE_SHEETS_WEBHOOK_URL  =  <paste Web App URL>
 * 6. Redeploy from Vercel dashboard (or run: npx vercel --yes --name bmslive --prod)
 */

var SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID';
var SHEET_GID = 1704317171;

function getTargetSheet() {
  var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  var sheets = ss.getSheets();
  for (var i = 0; i < sheets.length; i++) {
    if (sheets[i].getSheetId() === SHEET_GID) {
      return sheets[i];
    }
  }
  // Fallback: first sheet
  return ss.getSheets()[0];
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var sheet = getTargetSheet();

    // Add header row if sheet is empty
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'Name', 'Email', 'Score', 'Tier', 'Opted In']);
      sheet.getRange(1, 1, 1, 6).setFontWeight('bold');
    }

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.name || '',
      data.email || '',
      data.score !== undefined ? data.score : '',
      data.tier || '',
      data.opted_in ? 'Yes' : 'No',
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: err.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Test via browser: GET request logs a test row
function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'BMS Sheets webhook is live' }))
    .setMimeType(ContentService.MimeType.JSON);
}
