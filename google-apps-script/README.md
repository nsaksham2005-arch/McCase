# Google Drive Backend

This folder contains a simple Google Apps Script backend for McCase.

## What it does

- Accepts admin metadata submissions from `admin.html`
- Stores the pasted public file link in a Google Sheet
- Stores metadata in the same Google Sheet
- Returns a catalog feed that the public site can read

## Setup

1. Create a Google Sheet with an empty first sheet.
2. Open [google-apps-script/Code.gs](/Users/saksham/Downloads/McCase/google-apps-script/Code.gs) in Apps Script.
3. Paste the Sheet ID into `CONFIG`.
4. Deploy it as a Web App with access for anyone who should use it.
5. Put the deployed URL into [site-config.js](/Users/saksham/Downloads/McCase/site-config.js):
   - `uploadEndpoint`: the web app URL
   - `catalogUrl`: the same URL with `?mode=catalog`

## Sheet columns

The script will create these headers automatically if the sheet is empty:
- `title`
- `college`
- `year`
- `description`
- `tags`
- `fileType`
- `downloadUrl`
