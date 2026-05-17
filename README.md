# McCase

McCase is a lightweight static website for organizing consulting case books by college and year.

## What is included

- Search across title, college, year, description, and tags
- Filters for college and year
- Quick-access college chips
- School-first repository list with year-wise clickable buttons
- Detail panel with direct download links
- Separate contact page with a basic inquiry form
- Dark green interactive landing page with consulting-firm collage styling

## Local preview

- Open `index.html` in a browser for the main site
- Open `contact.html` for the contact page
- Open `admin.html` for the admin dashboard

## Main files

- `index.html`: homepage + repository
- `contact.html`: contact page
- `admin.html`: admin dashboard
- `styles.css`: shared styling
- `script.js`: public repository logic
- `admin.js`: admin dashboard logic
- `site-config.js`: live Apps Script endpoints
- `google-apps-script/Code.gs`: backend source for Google Apps Script

## How to add more case books

- For static fallback content, edit the `defaultCaseBooks` array in `script.js`
- For live content, use `admin.html` and save entries through the Apps Script backend

Each entry uses this shape:

```js
{
  title: "School name case book",
  college: "School name",
  year: "2024",
  description: "Short explanation of what is inside the book.",
  tags: ["Market Entry", "Profitability"],
  fileType: "PDF",
  downloadUrl: "https://example.com/file.pdf"
}
```

## Admin flow

- Deploy `google-apps-script/Code.gs` as a Google Apps Script web app
- Put the deployed Apps Script URLs into `site-config.js`
- Open `admin.html`
- Paste a public view link and save the case-book metadata
- When `catalogUrl` is set, the public site will read live case-book data from that endpoint

## GitHub Pages notes

- Keep the logo folder name lowercase: `logos/`
- The homepage logo collage reads from `logos/trimmed/`
- GitHub Pages is case-sensitive, so `logos` and `Logos` are not interchangeable
- `.nojekyll` is included so GitHub Pages serves the repo as plain static files without Jekyll processing
