# PDF Desk

A browser-based PDF tools website with a searchable tool catalog, category filters, workflow builder, and client-side PDF processing.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite.

## Build

```bash
npm run build
```

## Deploy to Render

This project is ready for Render Static Sites.

1. Push this folder to a GitHub, GitLab, or Bitbucket repository.
2. In Render, choose **New > Blueprint** and select the repository.
3. Render will read `render.yaml`, run `npm ci && npm run build`, and publish `dist`.

Manual Static Site settings also work:

- Build Command: `npm ci && npm run build`
- Publish Directory: `dist`
- Node Version: `24.14.1`

## Live browser tools

- Merge PDF
- Split PDF
- Compress PDF
- PDF to Word
- PDF to PowerPoint
- PDF to Excel
- Rotate PDF
- Watermark
- Page numbers
- JPG to PDF
- PDF to JPG
- Organize PDF
- Crop PDF
- Repair PDF
- Unlock PDF attempt
- Edit PDF text note
- Sign PDF text stamp
- HTML to PDF
- Compare PDF
- PDF Forms
- AI Summarizer
- Create workflow

## Tools that need a backend/API

These are still shown in the full catalog, but they cannot be completed by a Render Static Site alone:

- Word to PDF
- PowerPoint to PDF
- Excel to PDF
- Protect PDF
- PDF to PDF/A
- Scan to PDF
- OCR PDF
- Redact PDF
- Translate PDF

Use a Render Web Service or Worker with an office/PDF processor for those jobs.
