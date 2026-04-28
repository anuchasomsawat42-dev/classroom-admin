function doPost(e) {
  try {
    var payload = JSON.parse((e && e.postData && e.postData.contents) || "{}");

    if (payload.action === "saveHomeroomFromNext") {
      return jsonOutput_(saveHomeroomFromNext_(payload));
    }

    if (payload.action === "listHomeroomFromNext") {
      return jsonOutput_(listHomeroomFromNext(payload));
    }

    if (payload.action === "removeHomeroomFromNext") {
      return jsonOutput_(removeHomeroomFromNext_(payload));
    }

    return jsonOutput_({
      ok: false,
      error: "ไม่รู้จัก action ที่ส่งมา"
    });
  } catch (error) {
    return jsonOutput_({
      ok: false,
      error: error && error.message ? error.message : String(error)
    });
  }
}

function saveHomeroomFromNext_(payload) {
  const imageUrls = (payload.image_urls || []).map(function(dataUrl, index) {
    return uploadHomeroomImageFromDataUrl_(dataUrl, payload, index + 1);
  });

  const row = {
    homeroom_id: newId_("HRM"),
    classroom_key: payload.classroom_key || "",
    homeroom_date: payload.homeroom_date || "",
    topic: payload.topic || "",
    note: payload.note || "",
    image_urls: JSON.stringify(imageUrls),
    file_urls: JSON.stringify([]),
    updated_at: isoNow_()
  };

  upsertRows_(APP.sheets.homeroom, "homeroom_id", [row]);

  return {
    ok: true,
    entry: {
      id: row.homeroom_id,
      classroom: payload.classroom_label || payload.classroom_key || "",
      homeroom_date: row.homeroom_date,
      topic: row.topic,
      note: row.note,
      image_url: imageUrls[0] || null,
      image_urls: imageUrls,
      created_at: row.updated_at
    }
  };
}

function listHomeroomFromNext(payload) {
  const rows = readRows_(APP.sheets.homeroom)
    .filter(function(row) {
      return !payload.classroom_key || String(row.classroom_key || "") === String(payload.classroom_key);
    })
    .sort(function(a, b) {
      return String(b.homeroom_date || "").localeCompare(String(a.homeroom_date || ""));
    });

  const entries = rows.map(function(row) {
    var imageUrls = [];
    try {
      if (row.image_urls) {
        imageUrls = JSON.parse(row.image_urls);
        if (!Array.isArray(imageUrls)) {
          imageUrls = imageUrls ? [String(imageUrls)] : [];
        }
      }
    } catch (error) {
      imageUrls = row.image_urls ? [String(row.image_urls)] : [];
    }

    return {
      id: row.homeroom_id,
      classroom: row.classroom_key,
      homeroom_date: row.homeroom_date,
      topic: row.topic,
      note: row.note,
      image_url: imageUrls.length ? imageUrls[0] : null,
      image_urls: imageUrls,
      created_at: row.updated_at
    };
  });

  return {
    ok: true,
    entries: entries
  };
}

function removeHomeroomFromNext_(payload) {
  if (!payload.id) {
    throw new Error("ไม่พบรหัสบันทึกโฮมรูมที่ต้องการลบ");
  }

  const sheet = requireSheet_(APP.sheets.homeroom);
  const rows = readRows_(APP.sheets.homeroom);
  const rowIndex = rows.findIndex(function(row) {
    return String(row.homeroom_id || "") === String(payload.id);
  });

  if (rowIndex === -1) {
    return {
      ok: true,
      removed: false
    };
  }

  sheet.deleteRow(rowIndex + 2);
  return {
    ok: true,
    removed: true
  };
}

function uploadHomeroomImageFromDataUrl_(dataUrl, payload, index) {
  if (!dataUrl || String(dataUrl).indexOf("data:") !== 0) {
    return "";
  }

  var matches = String(dataUrl).match(/^data:(.+?);base64,(.+)$/);
  if (!matches) {
    throw new Error("รูปภาพไม่อยู่ในรูปแบบ base64 ที่รองรับ");
  }

  var mimeType = matches[1];
  var base64 = matches[2];
  var extension = mimeType.split("/")[1] || "jpg";
  var folder = DriveApp.getFolderById(APP.driveFolderId);
  var bytes = Utilities.base64Decode(base64);
  var safeDate = String(payload.homeroom_date || isoNow_()).replace(/[^0-9-]/g, "");
  var safeTopic = String(payload.topic || "homeroom").replace(/[\\\\/:*?\"<>|]/g, "-");
  var fileName =
    "homeroom-" +
    safeDate +
    "-" +
    safeTopic +
    "-" +
    index +
    "." +
    extension;

  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var file = folder.createFile(blob);

  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (error) {
    // Some Google Workspace policies block public-link sharing. Keep saving anyway.
  }

  appendRows_(APP.sheets.files, [
    {
      file_id: newId_("FIL"),
      module: "homeroom",
      record_id: "",
      file_name: fileName,
      file_url: file.getUrl(),
      mime_type: mimeType,
      drive_file_id: file.getId(),
      created_at: isoNow_()
    }
  ]);

  return file.getUrl();
}

function jsonOutput_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
