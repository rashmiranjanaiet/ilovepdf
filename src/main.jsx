import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as Icons from 'lucide-react';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import JSZip from 'jszip';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import './styles.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

const categories = [
  { id: 'all', label: 'All', icon: 'Grid3X3' },
  { id: 'workflows', label: 'Workflows', icon: 'Workflow' },
  { id: 'organize', label: 'Organize PDF', icon: 'Layers' },
  { id: 'optimize', label: 'Optimize PDF', icon: 'SlidersHorizontal' },
  { id: 'convert', label: 'Convert PDF', icon: 'FileType' },
  { id: 'edit', label: 'Edit PDF', icon: 'PenLine' },
  { id: 'security', label: 'PDF Security', icon: 'ShieldCheck' },
  { id: 'intelligence', label: 'PDF Intelligence', icon: 'BrainCircuit' }
];

const tools = [
  {
    id: 'merge-pdf',
    name: 'Merge PDF',
    category: 'organize',
    icon: 'Files',
    description: 'Combine PDFs in the exact order you choose.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true,
    minFiles: 2
  },
  {
    id: 'split-pdf',
    name: 'Split PDF',
    category: 'organize',
    icon: 'Scissors',
    description: 'Extract selected pages or export every page separately.',
    accept: '.pdf,application/pdf',
    multiple: false,
    implemented: true
  },
  {
    id: 'compress-pdf',
    name: 'Compress PDF',
    category: 'optimize',
    icon: 'Minimize2',
    description: 'Rebuild PDFs with compact object streams.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true
  },
  {
    id: 'pdf-to-word',
    name: 'PDF to Word',
    category: 'convert',
    icon: 'FileType2',
    description: 'Convert PDF content into editable Word documents.',
    accept: '.pdf,application/pdf'
  },
  {
    id: 'pdf-to-powerpoint',
    name: 'PDF to PowerPoint',
    category: 'convert',
    icon: 'Presentation',
    description: 'Turn PDF pages into presentation slides.'
  },
  {
    id: 'pdf-to-excel',
    name: 'PDF to Excel',
    category: 'convert',
    icon: 'Table2',
    description: 'Pull tables and structured data into spreadsheets.'
  },
  {
    id: 'word-to-pdf',
    name: 'Word to PDF',
    category: 'convert',
    icon: 'FileText',
    description: 'Make DOC and DOCX documents easy to share.'
  },
  {
    id: 'powerpoint-to-pdf',
    name: 'PowerPoint to PDF',
    category: 'convert',
    icon: 'PanelTop',
    description: 'Convert slide decks into clean PDF documents.'
  },
  {
    id: 'excel-to-pdf',
    name: 'Excel to PDF',
    category: 'convert',
    icon: 'FileSpreadsheet',
    description: 'Create readable PDFs from spreadsheets.'
  },
  {
    id: 'edit-pdf',
    name: 'Edit PDF',
    category: 'edit',
    icon: 'FilePenLine',
    description: 'Add a text note to the first page of a PDF.',
    accept: '.pdf,application/pdf',
    multiple: false,
    implemented: true
  },
  {
    id: 'pdf-to-jpg',
    name: 'PDF to JPG',
    category: 'convert',
    icon: 'FileImage',
    description: 'Render PDF pages as high-quality JPG images.',
    accept: '.pdf,application/pdf',
    multiple: false,
    implemented: true
  },
  {
    id: 'jpg-to-pdf',
    name: 'JPG to PDF',
    category: 'convert',
    icon: 'Image',
    description: 'Place images into a polished PDF document.',
    accept: 'image/jpeg,image/png,.jpg,.jpeg,.png',
    multiple: true,
    implemented: true
  },
  {
    id: 'sign-pdf',
    name: 'Sign PDF',
    category: 'edit',
    icon: 'FileSignature',
    description: 'Stamp a typed signature on the last page.',
    accept: '.pdf,application/pdf',
    multiple: false,
    implemented: true
  },
  {
    id: 'watermark',
    name: 'Watermark',
    category: 'edit',
    icon: 'Stamp',
    description: 'Add a reusable text watermark to every page.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true
  },
  {
    id: 'rotate-pdf',
    name: 'Rotate PDF',
    category: 'organize',
    icon: 'RotateCw',
    description: 'Rotate all pages by 90, 180, or 270 degrees.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true
  },
  {
    id: 'html-to-pdf',
    name: 'HTML to PDF',
    category: 'convert',
    icon: 'Globe2',
    description: 'Capture web pages or HTML into PDF output.'
  },
  {
    id: 'unlock-pdf',
    name: 'Unlock PDF',
    category: 'security',
    icon: 'Unlock',
    description: 'Create an unrestricted copy when the browser can read it.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true
  },
  {
    id: 'protect-pdf',
    name: 'Protect PDF',
    category: 'security',
    icon: 'LockKeyhole',
    description: 'Encrypt PDFs with password access controls.'
  },
  {
    id: 'organize-pdf',
    name: 'Organize PDF',
    category: 'organize',
    icon: 'Rows3',
    description: 'Reorder or keep selected pages by page range.',
    accept: '.pdf,application/pdf',
    multiple: false,
    implemented: true
  },
  {
    id: 'pdf-to-pdfa',
    name: 'PDF to PDF/A',
    category: 'convert',
    icon: 'Archive',
    description: 'Prepare documents for long-term archiving.'
  },
  {
    id: 'repair-pdf',
    name: 'Repair PDF',
    category: 'optimize',
    icon: 'Wrench',
    description: 'Try to rebuild damaged PDFs into readable files.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true
  },
  {
    id: 'page-numbers',
    name: 'Page Numbers',
    category: 'edit',
    icon: 'ListOrdered',
    description: 'Add page numbers to a chosen page corner.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true
  },
  {
    id: 'scan-to-pdf',
    name: 'Scan to PDF',
    category: 'convert',
    icon: 'ScanLine',
    description: 'Capture scans and collect them into PDFs.'
  },
  {
    id: 'ocr-pdf',
    name: 'OCR PDF',
    category: 'intelligence',
    icon: 'ScanText',
    description: 'Turn scanned pages into searchable text.'
  },
  {
    id: 'compare-pdf',
    name: 'Compare PDF',
    category: 'intelligence',
    icon: 'GitCompareArrows',
    description: 'Spot changes between two document versions.'
  },
  {
    id: 'redact-pdf',
    name: 'Redact PDF',
    category: 'security',
    icon: 'EyeOff',
    description: 'Remove sensitive information from a document.'
  },
  {
    id: 'crop-pdf',
    name: 'Crop PDF',
    category: 'edit',
    icon: 'Crop',
    description: 'Trim document margins across every page.',
    accept: '.pdf,application/pdf',
    multiple: true,
    implemented: true
  },
  {
    id: 'pdf-forms',
    name: 'PDF Forms',
    category: 'edit',
    icon: 'ClipboardCheck',
    description: 'Create fillable forms with fields and checkboxes.',
    isNew: true
  },
  {
    id: 'ai-summarizer',
    name: 'AI Summarizer',
    category: 'intelligence',
    icon: 'Sparkles',
    description: 'Generate concise summaries from long PDF content.',
    isNew: true
  },
  {
    id: 'translate-pdf',
    name: 'Translate PDF',
    category: 'intelligence',
    icon: 'Languages',
    description: 'Translate PDFs while keeping the layout intact.',
    isNew: true
  },
  {
    id: 'create-workflow',
    name: 'Create Workflow',
    category: 'workflows',
    icon: 'Workflow',
    description: 'Save a reusable sequence of favorite PDF tools.',
    implemented: true
  }
];

const defaultOptions = {
  pageRange: '',
  splitMode: 'range',
  rotateAngle: '90',
  watermarkText: 'CONFIDENTIAL',
  watermarkSize: 42,
  watermarkOpacity: 0.18,
  pageNumberPosition: 'bottom-center',
  imageLayout: 'a4',
  jpgScale: 2,
  cropMargin: 36,
  noteText: 'Reviewed',
  signatureText: 'Approved',
  workflowName: 'Weekly document cleanup'
};

const workflowStepIds = [
  'merge-pdf',
  'compress-pdf',
  'rotate-pdf',
  'watermark',
  'page-numbers',
  'repair-pdf'
];

function Icon({ name, size = 20, className = '' }) {
  const LucideIcon = Icons[name] || Icons.FileText;
  return <LucideIcon size={size} strokeWidth={2} className={className} aria-hidden="true" />;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(value >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function safeName(name, suffix, extension = 'pdf') {
  const base = name.replace(/\.[^/.]+$/, '').replace(/[^\w.-]+/g, '-').replace(/^-|-$/g, '');
  return `${base || 'document'}-${suffix}.${extension}`;
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function downloadFiles(outputs, zipName) {
  if (outputs.length === 1) {
    downloadBlob(outputs[0].blob, outputs[0].name);
    return;
  }

  const zip = new JSZip();
  outputs.forEach((output) => zip.file(output.name, output.blob));
  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, zipName);
}

function parsePageRange(input, totalPages) {
  if (!input.trim()) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  const selected = [];
  const parts = input.split(',').map((part) => part.trim()).filter(Boolean);

  for (const part of parts) {
    const match = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) {
      throw new Error('Use page ranges like 1-3,5,8.');
    }

    const start = Number(match[1]);
    const end = Number(match[2] || match[1]);
    if (start < 1 || end < start || end > totalPages) {
      throw new Error(`Page range must stay between 1 and ${totalPages}.`);
    }

    for (let page = start; page <= end; page += 1) {
      selected.push(page - 1);
    }
  }

  return selected;
}

function pagePosition(page, position, fontSize, labelWidth) {
  const { width, height } = page.getSize();
  const margin = 34;

  const map = {
    'bottom-left': [margin, margin],
    'bottom-center': [(width - labelWidth) / 2, margin],
    'bottom-right': [width - labelWidth - margin, margin],
    'top-left': [margin, height - margin - fontSize],
    'top-center': [(width - labelWidth) / 2, height - margin - fontSize],
    'top-right': [width - labelWidth - margin, height - margin - fontSize]
  };

  return map[position] || map['bottom-center'];
}

async function mergePdfs(files) {
  const merged = await PDFDocument.create();

  for (const file of files) {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const pages = await merged.copyPages(pdf, pdf.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }

  const bytes = await merged.save({ useObjectStreams: true });
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), 'merged-document.pdf');
  return `Merged ${files.length} PDFs into one document.`;
}

async function splitPdf(files, options) {
  const [file] = files;
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const totalPages = pdf.getPageCount();

  if (options.splitMode === 'single') {
    const zip = new JSZip();

    for (let index = 0; index < totalPages; index += 1) {
      const output = await PDFDocument.create();
      const [page] = await output.copyPages(pdf, [index]);
      output.addPage(page);
      const bytes = await output.save({ useObjectStreams: true });
      zip.file(safeName(file.name, `page-${index + 1}`), new Blob([bytes], { type: 'application/pdf' }));
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, safeName(file.name, 'split-pages', 'zip'));
    return `Exported ${totalPages} pages as separate PDFs.`;
  }

  const selectedPages = parsePageRange(options.pageRange, totalPages);
  const output = await PDFDocument.create();
  const pages = await output.copyPages(pdf, selectedPages);
  pages.forEach((page) => output.addPage(page));
  const bytes = await output.save({ useObjectStreams: true });
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), safeName(file.name, 'split'));
  return `Created a PDF with ${selectedPages.length} selected pages.`;
}

async function optimizePdfs(files, actionLabel) {
  const outputs = [];
  let savedTotal = 0;

  for (const file of files) {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const bytes = await pdf.save({ useObjectStreams: true, addDefaultPage: false });
    savedTotal += file.size - bytes.byteLength;
    outputs.push({
      name: safeName(file.name, actionLabel),
      blob: new Blob([bytes], { type: 'application/pdf' })
    });
  }

  await downloadFiles(outputs, `${actionLabel}-pdfs.zip`);
  const change = savedTotal >= 0 ? `Saved ${formatBytes(savedTotal)}.` : `Output grew by ${formatBytes(Math.abs(savedTotal))}.`;
  return `${files.length} PDF${files.length > 1 ? 's' : ''} rebuilt. ${change}`;
}

async function rotatePdfs(files, options) {
  const angle = Number(options.rotateAngle);
  const outputs = [];

  for (const file of files) {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    pdf.getPages().forEach((page) => {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + angle) % 360));
    });
    const bytes = await pdf.save({ useObjectStreams: true });
    outputs.push({
      name: safeName(file.name, `rotated-${angle}`),
      blob: new Blob([bytes], { type: 'application/pdf' })
    });
  }

  await downloadFiles(outputs, 'rotated-pdfs.zip');
  return `Rotated ${files.length} PDF${files.length > 1 ? 's' : ''} by ${angle} degrees.`;
}

async function watermarkPdfs(files, options) {
  const outputs = [];
  const text = options.watermarkText.trim() || 'CONFIDENTIAL';
  const opacity = Number(options.watermarkOpacity);
  const size = Number(options.watermarkSize);

  for (const file of files) {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const font = await pdf.embedFont(StandardFonts.HelveticaBold);

    pdf.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      const textWidth = font.widthOfTextAtSize(text, size);
      page.drawText(text, {
        x: (width - textWidth) / 2,
        y: height / 2,
        size,
        font,
        color: rgb(0.82, 0.08, 0.08),
        opacity,
        rotate: degrees(-28)
      });
    });

    const bytes = await pdf.save({ useObjectStreams: true });
    outputs.push({
      name: safeName(file.name, 'watermarked'),
      blob: new Blob([bytes], { type: 'application/pdf' })
    });
  }

  await downloadFiles(outputs, 'watermarked-pdfs.zip');
  return `Watermark applied to ${files.length} PDF${files.length > 1 ? 's' : ''}.`;
}

async function numberPdfs(files, options) {
  const outputs = [];

  for (const file of files) {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    const pages = pdf.getPages();

    pages.forEach((page, index) => {
      const label = `${index + 1} / ${pages.length}`;
      const size = 10;
      const textWidth = font.widthOfTextAtSize(label, size);
      const [x, y] = pagePosition(page, options.pageNumberPosition, size, textWidth);
      page.drawText(label, {
        x,
        y,
        size,
        font,
        color: rgb(0.22, 0.25, 0.31)
      });
    });

    const bytes = await pdf.save({ useObjectStreams: true });
    outputs.push({
      name: safeName(file.name, 'numbered'),
      blob: new Blob([bytes], { type: 'application/pdf' })
    });
  }

  await downloadFiles(outputs, 'numbered-pdfs.zip');
  return `Page numbers added to ${files.length} PDF${files.length > 1 ? 's' : ''}.`;
}

async function jpgToPdf(files, options) {
  const pdf = await PDFDocument.create();
  const a4Portrait = [595.28, 841.89];
  const margin = options.imageLayout === 'edge' ? 0 : 28;

  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const image = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png')
      ? await pdf.embedPng(bytes)
      : await pdf.embedJpg(bytes);

    const pageSize = options.imageLayout === 'original'
      ? [image.width, image.height]
      : a4Portrait;

    const page = pdf.addPage(pageSize);
    const { width, height } = page.getSize();
    const maxWidth = width - margin * 2;
    const maxHeight = height - margin * 2;
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
    const imageWidth = image.width * scale;
    const imageHeight = image.height * scale;

    page.drawImage(image, {
      x: (width - imageWidth) / 2,
      y: (height - imageHeight) / 2,
      width: imageWidth,
      height: imageHeight
    });
  }

  const bytes = await pdf.save({ useObjectStreams: true });
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), 'images-to-pdf.pdf');
  return `Created a PDF from ${files.length} image${files.length > 1 ? 's' : ''}.`;
}

function canvasToBlob(canvas, type = 'image/jpeg', quality = 0.92) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

async function pdfToJpg(files, options) {
  const [file] = files;
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const selectedPages = parsePageRange(options.pageRange, pdf.numPages);
  const zip = new JSZip();
  const scale = Number(options.jpgScale);

  for (const pageIndex of selectedPages) {
    const page = await pdf.getPage(pageIndex + 1);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    await page.render({ canvasContext: context, viewport }).promise;
    const blob = await canvasToBlob(canvas);
    zip.file(safeName(file.name, `page-${pageIndex + 1}`, 'jpg'), blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(zipBlob, safeName(file.name, 'jpg-pages', 'zip'));
  return `Rendered ${selectedPages.length} page${selectedPages.length > 1 ? 's' : ''} as JPG.`;
}

async function organizePdf(files, options) {
  const [file] = files;
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const selectedPages = parsePageRange(options.pageRange, pdf.getPageCount());
  const output = await PDFDocument.create();
  const pages = await output.copyPages(pdf, selectedPages);
  pages.forEach((page) => output.addPage(page));
  const bytes = await output.save({ useObjectStreams: true });
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), safeName(file.name, 'organized'));
  return `Organized PDF with ${selectedPages.length} page${selectedPages.length > 1 ? 's' : ''}.`;
}

async function cropPdfs(files, options) {
  const margin = Number(options.cropMargin);
  const outputs = [];

  for (const file of files) {
    const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    pdf.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      const safeMargin = Math.min(margin, width / 2 - 1, height / 2 - 1);
      page.setCropBox(safeMargin, safeMargin, width - safeMargin * 2, height - safeMargin * 2);
    });
    const bytes = await pdf.save({ useObjectStreams: true });
    outputs.push({
      name: safeName(file.name, 'cropped'),
      blob: new Blob([bytes], { type: 'application/pdf' })
    });
  }

  await downloadFiles(outputs, 'cropped-pdfs.zip');
  return `Cropped ${files.length} PDF${files.length > 1 ? 's' : ''}.`;
}

async function editPdf(files, options) {
  const [file] = files;
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const page = pdf.getPage(0);
  const { width, height } = page.getSize();
  const text = options.noteText.trim() || 'Reviewed';

  page.drawText(text, {
    x: 42,
    y: height - 72,
    size: 18,
    font,
    color: rgb(0.05, 0.33, 0.48)
  });
  page.drawRectangle({
    x: 36,
    y: height - 82,
    width: Math.min(width - 72, font.widthOfTextAtSize(text, 18) + 24),
    height: 34,
    borderColor: rgb(0.05, 0.33, 0.48),
    borderWidth: 1.2,
    opacity: 0
  });

  const bytes = await pdf.save({ useObjectStreams: true });
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), safeName(file.name, 'edited'));
  return 'Text note added to the first page.';
}

async function signPdf(files, options) {
  const [file] = files;
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
  const font = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const page = pdf.getPage(pdf.getPageCount() - 1);
  const { width } = page.getSize();
  const text = options.signatureText.trim() || 'Approved';
  const size = 22;
  const textWidth = font.widthOfTextAtSize(text, size);

  page.drawText(text, {
    x: width - textWidth - 56,
    y: 82,
    size,
    font,
    color: rgb(0.08, 0.16, 0.31)
  });
  page.drawLine({
    start: { x: width - 240, y: 74 },
    end: { x: width - 48, y: 74 },
    thickness: 1,
    color: rgb(0.08, 0.16, 0.31)
  });

  const bytes = await pdf.save({ useObjectStreams: true });
  downloadBlob(new Blob([bytes], { type: 'application/pdf' }), safeName(file.name, 'signed'));
  return 'Signature stamp added to the last page.';
}

async function runTool(tool, files, options, workflowSteps) {
  if (tool.id !== 'create-workflow' && tool.minFiles && files.length < tool.minFiles) {
    throw new Error(`${tool.name} needs at least ${tool.minFiles} files.`);
  }

  switch (tool.id) {
    case 'merge-pdf':
      return mergePdfs(files);
    case 'split-pdf':
      return splitPdf(files, options);
    case 'compress-pdf':
      return optimizePdfs(files, 'compressed');
    case 'rotate-pdf':
      return rotatePdfs(files, options);
    case 'watermark':
      return watermarkPdfs(files, options);
    case 'page-numbers':
      return numberPdfs(files, options);
    case 'jpg-to-pdf':
      return jpgToPdf(files, options);
    case 'pdf-to-jpg':
      return pdfToJpg(files, options);
    case 'organize-pdf':
      return organizePdf(files, options);
    case 'crop-pdf':
      return cropPdfs(files, options);
    case 'repair-pdf':
      return optimizePdfs(files, 'repaired');
    case 'unlock-pdf':
      return optimizePdfs(files, 'unlocked');
    case 'edit-pdf':
      return editPdf(files, options);
    case 'sign-pdf':
      return signPdf(files, options);
    case 'create-workflow':
      return saveWorkflow(options.workflowName, workflowSteps);
    default:
      throw new Error('This tool is ready for a server-side processor.');
  }
}

function saveWorkflow(name, workflowSteps) {
  const saved = JSON.parse(localStorage.getItem('pdf-desk-workflows') || '[]');
  const workflow = {
    id: crypto.randomUUID(),
    name: name.trim() || 'PDF workflow',
    steps: workflowSteps,
    createdAt: new Date().toISOString()
  };

  localStorage.setItem('pdf-desk-workflows', JSON.stringify([workflow, ...saved].slice(0, 8)));
  return `Saved workflow with ${workflowSteps.length} step${workflowSteps.length !== 1 ? 's' : ''}.`;
}

function App() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeToolId, setActiveToolId] = useState('merge-pdf');
  const [files, setFiles] = useState([]);
  const [options, setOptions] = useState(defaultOptions);
  const [processing, setProcessing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [workflowSteps, setWorkflowSteps] = useState(['merge-pdf', 'compress-pdf']);
  const fileInputRef = useRef(null);

  const activeTool = tools.find((tool) => tool.id === activeToolId) || tools[0];

  const visibleTools = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return tools.filter((tool) => {
      const matchesCategory = activeCategory === 'all' || tool.category === activeCategory;
      const matchesSearch = !query || `${tool.name} ${tool.description}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchTerm]);

  function selectTool(tool) {
    setActiveToolId(tool.id);
    setFiles([]);
    setMessage('');
    setError('');
  }

  function onFileChange(event) {
    const selected = Array.from(event.target.files || []);
    setFiles(selected);
    setMessage('');
    setError('');
  }

  function updateOption(key, value) {
    setOptions((current) => ({ ...current, [key]: value }));
  }

  function addWorkflowStep(stepId) {
    setWorkflowSteps((current) => current.includes(stepId) ? current : [...current, stepId]);
  }

  function removeWorkflowStep(stepId) {
    setWorkflowSteps((current) => current.filter((id) => id !== stepId));
  }

  async function handleRun() {
    setProcessing(true);
    setMessage('');
    setError('');

    try {
      if (activeTool.id !== 'create-workflow' && activeTool.implemented && files.length === 0) {
        throw new Error('Choose at least one file first.');
      }

      const result = await runTool(activeTool, files, options, workflowSteps);
      setMessage(result);
    } catch (toolError) {
      setError(toolError.message || 'Something went wrong while processing your files.');
    } finally {
      setProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#tools" aria-label="PDF Desk home">
          <span className="brand-mark"><Icon name="FileStack" size={22} /></span>
          <span>PDF Desk</span>
        </a>
        <nav className="topnav" aria-label="Main navigation">
          <a href="#tools">Tools</a>
          <a href="#workflow">Workflows</a>
          <a href="#business">Business</a>
        </nav>
        <button className="premium-button" type="button">
          <Icon name="Crown" size={17} />
          Premium
        </button>
      </header>

      <main>
        <section className="workspace-hero" aria-labelledby="page-title">
          <div className="hero-copy">
            <p className="eyebrow">Free browser PDF workspace</p>
            <h1 id="page-title">Every PDF tool in one clean place.</h1>
            <p className="hero-text">
              Merge, split, compress, convert, rotate, unlock, watermark, number, crop, and prepare documents from a single dashboard.
            </p>
            <div className="hero-actions">
              <button type="button" onClick={() => fileInputRef.current?.click()}>
                <Icon name="UploadCloud" size={18} />
                Pick files
              </button>
              <a href="#tools" className="secondary-action">
                <Icon name="ArrowRight" size={18} />
                Browse tools
              </a>
            </div>
          </div>

          <div className="document-preview" aria-label="Document preview">
            <div className="preview-toolbar">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <div className="preview-page page-one">
              <span className="preview-line wide"></span>
              <span className="preview-line"></span>
              <span className="preview-line short"></span>
              <div className="preview-chart">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
            <div className="preview-page page-two">
              <Icon name="Stamp" size={34} />
              <span>Ready</span>
            </div>
          </div>
        </section>

        <section className="status-strip" aria-label="Workspace highlights">
          <div>
            <strong>100% local for supported tools</strong>
            <span>Files stay in your browser for this build.</span>
          </div>
          <div>
            <strong>31 tools mapped</strong>
            <span>Core tools work now, advanced tools are wired into the catalog.</span>
          </div>
          <div>
            <strong>Batch-friendly</strong>
            <span>Process one file or export ZIP bundles.</span>
          </div>
        </section>

        <section id="tools" className="tool-workspace" aria-label="PDF tools">
          <div className="tool-controls">
            <div className="search-box">
              <Icon name="Search" size={18} />
              <input
                type="search"
                placeholder="Search PDF tools"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
            <div className="category-tabs" role="tablist" aria-label="Tool categories">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={activeCategory === category.id ? 'active' : ''}
                  onClick={() => setActiveCategory(category.id)}
                >
                  <Icon name={category.icon} size={16} />
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <div className="workspace-grid">
            <div className="tool-grid" aria-live="polite">
              {visibleTools.map((tool) => (
                <button
                  type="button"
                  key={tool.id}
                  className={`tool-card ${activeToolId === tool.id ? 'selected' : ''}`}
                  onClick={() => selectTool(tool)}
                >
                  <span className="tool-icon"><Icon name={tool.icon} size={24} /></span>
                  <span className="tool-name">{tool.name}</span>
                  <span className="tool-description">{tool.description}</span>
                  <span className="tool-meta">
                    {tool.isNew && <span className="badge new">New</span>}
                    {tool.implemented ? <span className="badge live">Live</span> : <span className="badge planned">Planned</span>}
                  </span>
                </button>
              ))}
            </div>

            <aside className="tool-panel" aria-labelledby="active-tool-title">
              <div className="panel-heading">
                <span className="panel-icon"><Icon name={activeTool.icon} size={26} /></span>
                <div>
                  <p className="panel-kicker">{categories.find((category) => category.id === activeTool.category)?.label}</p>
                  <h2 id="active-tool-title">{activeTool.name}</h2>
                </div>
              </div>

              {activeTool.implemented ? (
                <>
                  {activeTool.id !== 'create-workflow' && (
                    <div className="upload-zone">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={activeTool.accept || '.pdf,application/pdf'}
                        multiple={activeTool.multiple}
                        onChange={onFileChange}
                      />
                      <button type="button" onClick={() => fileInputRef.current?.click()}>
                        <Icon name="UploadCloud" size={20} />
                        Select {activeTool.multiple ? 'files' : 'file'}
                      </button>
                      <span>{activeTool.accept?.includes('image') ? 'JPG or PNG' : 'PDF files'}</span>
                    </div>
                  )}

                  {files.length > 0 && (
                    <div className="file-list">
                      {files.map((file) => (
                        <div className="file-row" key={`${file.name}-${file.size}`}>
                          <Icon name="FileText" size={17} />
                          <span>{file.name}</span>
                          <small>{formatBytes(file.size)}</small>
                        </div>
                      ))}
                    </div>
                  )}

                  <ToolOptions
                    tool={activeTool}
                    options={options}
                    updateOption={updateOption}
                    workflowSteps={workflowSteps}
                    addWorkflowStep={addWorkflowStep}
                    removeWorkflowStep={removeWorkflowStep}
                  />

                  <button className="run-button" type="button" onClick={handleRun} disabled={processing}>
                    {processing ? <Icon name="Loader2" size={18} className="spin" /> : <Icon name="Download" size={18} />}
                    {processing ? 'Processing' : activeTool.id === 'create-workflow' ? 'Save workflow' : `Run ${activeTool.name}`}
                  </button>
                </>
              ) : (
                <div className="planned-panel">
                  <Icon name="BadgeCheck" size={28} />
                  <h3>Ready for processor integration</h3>
                  <p>
                    This catalog entry is designed for a backend service or API connection, while the live tools run fully in the browser.
                  </p>
                  <button type="button" onClick={() => setActiveToolId('merge-pdf')}>
                    <Icon name="ArrowRight" size={18} />
                    Use a live tool
                  </button>
                </div>
              )}

              {(message || error) && (
                <div className={`result-box ${error ? 'error' : 'success'}`} role="status">
                  <Icon name={error ? 'AlertCircle' : 'CheckCircle2'} size={19} />
                  <span>{error || message}</span>
                </div>
              )}
            </aside>
          </div>
        </section>

        <section id="workflow" className="workflow-band" aria-labelledby="workflow-title">
          <div>
            <p className="eyebrow">Create a workflow</p>
            <h2 id="workflow-title">Save repeatable document routines.</h2>
          </div>
          <button type="button" onClick={() => selectTool(tools.find((tool) => tool.id === 'create-workflow'))}>
            <Icon name="Workflow" size={18} />
            Create workflow
          </button>
        </section>

        <section id="business" className="platform-band" aria-label="Platform options">
          <article>
            <Icon name="MonitorDown" size={26} />
            <h3>Desktop</h3>
            <p>Batch edit and manage documents offline.</p>
          </article>
          <article>
            <Icon name="Smartphone" size={26} />
            <h3>Mobile</h3>
            <p>Keep PDF actions close when you are away from your desk.</p>
          </article>
          <article>
            <Icon name="BriefcaseBusiness" size={26} />
            <h3>Business</h3>
            <p>Automate document handling for teams.</p>
          </article>
          <article className="image-product">
            <Icon name="ImageIcon" size={26} />
            <h3>Image Tools</h3>
            <p>Compress, resize, crop, and prepare images alongside PDFs.</p>
          </article>
        </section>
      </main>

      <footer className="site-footer">
        <div>
          <strong>PDF Desk</strong>
          <span>Your PDF editor workspace.</span>
        </div>
        <div className="footer-links">
          <a href="#tools">Tools</a>
          <a href="#workflow">Workflows</a>
          <a href="#business">Solutions</a>
        </div>
      </footer>
    </div>
  );
}

function ToolOptions({ tool, options, updateOption, workflowSteps, addWorkflowStep, removeWorkflowStep }) {
  if (tool.id === 'create-workflow') {
    return (
      <div className="option-stack">
        <label>
          Workflow name
          <input value={options.workflowName} onChange={(event) => updateOption('workflowName', event.target.value)} />
        </label>
        <div className="workflow-builder">
          <span className="option-title">Steps</span>
          <div className="workflow-steps">
            {workflowSteps.map((stepId, index) => {
              const step = tools.find((item) => item.id === stepId);
              return (
                <span className="workflow-step" key={stepId}>
                  {index + 1}. {step?.name}
                  <button type="button" title="Remove step" onClick={() => removeWorkflowStep(stepId)}>
                    <Icon name="X" size={14} />
                  </button>
                </span>
              );
            })}
          </div>
          <div className="step-picker">
            {workflowStepIds.map((stepId) => {
              const step = tools.find((item) => item.id === stepId);
              return (
                <button key={stepId} type="button" onClick={() => addWorkflowStep(stepId)}>
                  <Icon name="Plus" size={14} />
                  {step?.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (tool.id === 'split-pdf') {
    return (
      <div className="option-stack">
        <label>
          Split mode
          <select value={options.splitMode} onChange={(event) => updateOption('splitMode', event.target.value)}>
            <option value="range">Selected page range</option>
            <option value="single">Every page as PDF</option>
          </select>
        </label>
        {options.splitMode === 'range' && (
          <label>
            Page range
            <input
              placeholder="1-3,5,8"
              value={options.pageRange}
              onChange={(event) => updateOption('pageRange', event.target.value)}
            />
          </label>
        )}
      </div>
    );
  }

  if (tool.id === 'organize-pdf' || tool.id === 'pdf-to-jpg') {
    return (
      <div className="option-stack">
        <label>
          Page range
          <input
            placeholder="Blank means all pages"
            value={options.pageRange}
            onChange={(event) => updateOption('pageRange', event.target.value)}
          />
        </label>
        {tool.id === 'pdf-to-jpg' && (
          <label>
            Render scale
            <select value={options.jpgScale} onChange={(event) => updateOption('jpgScale', event.target.value)}>
              <option value="1.5">Balanced</option>
              <option value="2">High</option>
              <option value="3">Very high</option>
            </select>
          </label>
        )}
      </div>
    );
  }

  if (tool.id === 'rotate-pdf') {
    return (
      <div className="segmented" role="group" aria-label="Rotation angle">
        {['90', '180', '270'].map((angle) => (
          <button
            type="button"
            key={angle}
            className={options.rotateAngle === angle ? 'active' : ''}
            onClick={() => updateOption('rotateAngle', angle)}
          >
            {angle} deg
          </button>
        ))}
      </div>
    );
  }

  if (tool.id === 'watermark') {
    return (
      <div className="option-stack">
        <label>
          Watermark text
          <input value={options.watermarkText} onChange={(event) => updateOption('watermarkText', event.target.value)} />
        </label>
        <label>
          Size
          <input
            type="range"
            min="22"
            max="72"
            value={options.watermarkSize}
            onChange={(event) => updateOption('watermarkSize', event.target.value)}
          />
        </label>
        <label>
          Opacity
          <input
            type="range"
            min="0.06"
            max="0.5"
            step="0.02"
            value={options.watermarkOpacity}
            onChange={(event) => updateOption('watermarkOpacity', event.target.value)}
          />
        </label>
      </div>
    );
  }

  if (tool.id === 'page-numbers') {
    return (
      <label className="option-stack">
        Position
        <select value={options.pageNumberPosition} onChange={(event) => updateOption('pageNumberPosition', event.target.value)}>
          <option value="bottom-center">Bottom center</option>
          <option value="bottom-left">Bottom left</option>
          <option value="bottom-right">Bottom right</option>
          <option value="top-center">Top center</option>
          <option value="top-left">Top left</option>
          <option value="top-right">Top right</option>
        </select>
      </label>
    );
  }

  if (tool.id === 'jpg-to-pdf') {
    return (
      <label className="option-stack">
        Layout
        <select value={options.imageLayout} onChange={(event) => updateOption('imageLayout', event.target.value)}>
          <option value="a4">A4 with margins</option>
          <option value="edge">A4 edge to edge</option>
          <option value="original">Original image size</option>
        </select>
      </label>
    );
  }

  if (tool.id === 'crop-pdf') {
    return (
      <label className="option-stack">
        Margin trim
        <input
          type="range"
          min="6"
          max="96"
          value={options.cropMargin}
          onChange={(event) => updateOption('cropMargin', event.target.value)}
        />
      </label>
    );
  }

  if (tool.id === 'edit-pdf') {
    return (
      <label className="option-stack">
        Text note
        <input value={options.noteText} onChange={(event) => updateOption('noteText', event.target.value)} />
      </label>
    );
  }

  if (tool.id === 'sign-pdf') {
    return (
      <label className="option-stack">
        Signature
        <input value={options.signatureText} onChange={(event) => updateOption('signatureText', event.target.value)} />
      </label>
    );
  }

  return null;
}

createRoot(document.getElementById('root')).render(<App />);
