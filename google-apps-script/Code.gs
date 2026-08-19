/**
 * ==========================================================================
 * MUTTS & NUTTS — Booking intake → Google Sheets
 * ==========================================================================
 *
 * SETUP (≈5 minutes):
 *  1. Create a Google Sheet (any name, e.g. "Mutts & Nutts Bookings").
 *  2. Extensions → Apps Script. Delete the default code, paste this file.
 *  2b. Set SPREADSHEET_ID below to the id in that sheet's URL, so rows always
 *      land in the intended file even if the script is bound elsewhere.
 *  3. (Optional) Set DRIVE_FOLDER_NAME below — uploaded pet photos and
 *     vaccination certificates are saved there and linked from the sheet.
 *  4. Deploy → New deployment → type "Web app":
 *       - Execute as:  Me
 *       - Who has access:  Anyone
 *  5. Copy the Web app URL and paste it into APPS_SCRIPT_URL
 *     at the top of /js/booking.js.
 *
 * The first submission automatically creates the header row.
 * Bookings land in the "Bookings" tab; contact messages in "Messages".
 */

// The target spreadsheet, pinned by ID so writes always land in the same file
// regardless of which sheet the script happens to be bound to.
// (From the sheet URL: /spreadsheets/d/<THIS PART>/edit)
const SPREADSHEET_ID = '1_kWOFxb9MC3Q6NKZsvs81lK7TT3-zwz9u3J5NgAnf6w';

const SHEET_BOOKINGS = 'Bookings';
const SHEET_MESSAGES = 'Messages';
const DRIVE_FOLDER_NAME = 'Mutts & Nutts Uploads';

const HEADERS = [
  'Timestamp',
  'Booking ID',
  'Owner Name',
  'Phone',
  'Email',
  'Address',
  'Pet Name',
  'Breed',
  'Age',
  'Gender',
  'Weight (kg)',
  'Vaccination',
  'Medical Notes',
  'Medication',
  'Food Preference',
  'Temperament',
  'Emergency Contact',
  'Veterinarian',
  'Selected Service',
  'Booking Date',
  'Booking Time',
  'Special Instructions',
  'Pet Photo',
  'Vaccination Certificate',
  'Booking Status',
  'Payment Status',
  'Internal Notes',
];

/**
 * Web app entry point. The site POSTs JSON as text/plain
 * (a CORS "simple request", so no preflight is needed).
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const bookingId = data.bookingId || generateBookingId();

    if (data.formType === 'contact') {
      appendMessage(data, bookingId);
    } else {
      appendBooking(data, bookingId);
    }

    return jsonResponse({ status: 'ok', bookingId: bookingId });
  } catch (err) {
    return jsonResponse({ status: 'error', message: String(err) });
  }
}

/** Simple GET so you can sanity-check the deployment in a browser. */
function doGet() {
  return jsonResponse({ status: 'ok', service: 'Mutts & Nutts booking endpoint' });
}

/* ------------------------------------------------------------------ */

function appendBooking(data, bookingId) {
  const sheet = getSheet(SHEET_BOOKINGS, HEADERS);

  const photoLink = saveUpload(data.petPhoto, bookingId + '-photo');
  const certLink = saveUpload(data.vaccinationCertificate, bookingId + '-vaccination');

  sheet.appendRow([
    new Date(),
    bookingId,
    data.ownerName || '',
    normalizePhone(data.phone),
    data.email || '',
    data.address || '',
    data.petName || '',
    data.breed || '',
    data.age || '',
    data.gender || '',
    data.weight || '',
    data.vaccinationStatus || '',
    data.medicalConditions || '',
    data.medication || '',
    data.foodPreference || '',
    data.temperament || '',
    normalizePhone(data.emergencyContact),
    data.veterinarian || '',
    data.service || '',
    data.bookingDate || '',
    data.bookingTime || '',
    data.specialInstructions || '',
    photoLink,
    certLink,
    'New',       // Booking Status — update by hand or with a dropdown
    'Unpaid',    // Payment Status
    '',          // Internal Notes
  ]);
}

function appendMessage(data, bookingId) {
  const sheet = getSheet(SHEET_MESSAGES, [
    'Timestamp', 'Reference', 'Name', 'Phone', 'Email', 'Topic', 'Message', 'Status',
  ]);
  sheet.appendRow([
    new Date(),
    bookingId,
    data.ownerName || '',
    normalizePhone(data.phone),
    data.email || '',
    data.service || '',
    data.specialInstructions || '',
    'New',
  ]);
}

/* ------------------------------------------------------------------ */

function getSheet(name, headers) {
  const ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#22392B')
      .setFontColor('#FAF7F0');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Saves a base64 upload ({name, mimeType, data}) to Drive and returns
 * a shareable link, or '' when nothing was uploaded.
 */
function saveUpload(file, label) {
  if (!file || !file.data) return '';
  try {
    const folder = getOrCreateFolder(DRIVE_FOLDER_NAME);
    const blob = Utilities.newBlob(
      Utilities.base64Decode(file.data),
      file.mimeType || 'application/octet-stream',
      label + '-' + (file.name || 'upload')
    );
    const saved = folder.createFile(blob);
    saved.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return saved.getUrl();
  } catch (err) {
    return 'Upload failed: ' + err;
  }
}

function getOrCreateFolder(name) {
  const it = DriveApp.getFoldersByName(name);
  return it.hasNext() ? it.next() : DriveApp.createFolder(name);
}

function generateBookingId() {
  const d = new Date();
  const ymd = Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyyMMdd');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return 'MN-' + ymd + '-' + rand;
}

/** Prefix phone-like values so Sheets keeps them as text (leading + intact). */
function normalizePhone(value) {
  return value ? String(value) : '';
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
