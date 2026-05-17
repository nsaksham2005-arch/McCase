const CONFIG = {
  SHEET_ID: "193jO6oW3ca3YtAYfGTSGj2EmgyUusw8OJoB4qlAdakY"
};

function doGet(e) {
  try {
    const mode = e && e.parameter ? e.parameter.mode : "catalog";

    if (mode === "catalog") {
      return jsonOrJsonp({ ok: true, items: readCatalogItems() }, e);
    }

    if (mode === "save") {
      const entry = {
        rowId: e.parameter.rowId,
        college: e.parameter.college,
        year: e.parameter.year,
        title: e.parameter.title,
        description: e.parameter.description,
        tags: String(e.parameter.tags || "")
          .split(",")
          .map(function(tag) { return tag.trim(); })
          .filter(Boolean),
        fileType: "PDF",
        downloadUrl: e.parameter.downloadUrl
      };

      validatePayload(entry);
      entry.rowId = String(saveCatalogRow(entry));
      return jsonOrJsonp({ ok: true, entry: entry }, e);
    }

    return jsonOrJsonp({
      ok: true,
      message: "McCase Apps Script is running.",
      endpoints: {
        catalog: "?mode=catalog",
        save: "?mode=save"
      }
    }, e);
  } catch (error) {
    return jsonOrJsonp({ ok: false, error: error.message, where: "doGet" }, e);
  }
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || "{}");
    validatePayload(payload);

    const entry = {
      rowId: payload.rowId,
      college: payload.college,
      year: payload.year,
      title: payload.title,
      description: payload.description,
      tags: payload.tags || [],
      fileType: "PDF",
      downloadUrl: payload.downloadUrl
    };

    entry.rowId = String(saveCatalogRow(entry));
    return jsonResponse({ ok: true, entry: entry });
  } catch (error) {
    return jsonResponse({ ok: false, error: error.message, where: "doPost" });
  }
}

function readCatalogItems() {
  const sheet = SpreadsheetApp.openById(CONFIG.SHEET_ID).getSheets()[0];
  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();

  if (lastRow === 0 || lastColumn === 0) {
    ensureHeaders(sheet);
    return [];
  }

  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) {
    return [];
  }

  const headers = rows[0];
  return rows
    .slice(1)
    .map(function(row, index) {
      return { row: row, rowId: index + 2 };
    })
    .filter(function(entry) { return entry.row.some(Boolean); })
    .map(function(entry) {
      const row = entry.row;
      const record = {};
      headers.forEach(function(header, index) {
        record[header] = row[index];
      });

      return {
        rowId: String(entry.rowId),
        title: record.title || "",
        college: record.college || "",
        year: String(record.year || ""),
        description: record.description || "",
        tags: String(record.tags || "")
          .split(",")
          .map(function(tag) { return tag.trim(); })
          .filter(Boolean),
        fileType: record.fileType || "PDF",
        downloadUrl: record.downloadUrl || ""
      };
    });
}

function saveCatalogRow(entry) {
  const sheet = SpreadsheetApp.openById(CONFIG.SHEET_ID).getSheets()[0];
  ensureHeaders(sheet);
  const values = [[
    entry.title || "",
    entry.college || "",
    entry.year || "",
    entry.description || "",
    (entry.tags || []).join(", "),
    entry.fileType || "PDF",
    entry.downloadUrl || ""
  ]];
  const rowId = Number(entry.rowId);
  const lastRow = sheet.getLastRow();

  if (rowId && rowId > 1 && rowId <= lastRow) {
    sheet.getRange(rowId, 1, 1, values[0].length).setValues(values);
    return rowId;
  }

  sheet.appendRow(values[0]);
  return sheet.getLastRow();
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["title", "college", "year", "description", "tags", "fileType", "downloadUrl"]);
  }
}

function validatePayload(payload) {
  ["college", "year", "title", "description", "downloadUrl"].forEach(function(field) {
    if (!payload[field]) {
      throw new Error("Missing field: " + field);
    }
  });
}

function jsonOrJsonp(data, e) {
  const callback = e && e.parameter ? e.parameter.callback : "";
  if (callback) {
    return ContentService
      .createTextOutput(callback + "(" + JSON.stringify(data) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return jsonResponse(data);
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
