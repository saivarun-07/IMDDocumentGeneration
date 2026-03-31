const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');

const TEMPLATE_PATH = path.join(__dirname, '..', 'templates', 'master-template.docx');

async function generateFromTemplate(bulletinText) {
  const content = await fs.promises.readFile(TEMPLATE_PATH);
  const zip = new PizZip(content);
  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true });
  doc.setData({ bulletin: bulletinText });
  doc.render();
  const buf = doc.getZip().generate({ type: 'nodebuffer' });
  return buf;
}

function wrapParagraphsAsDocxXml(paragraphs) {
  // Build basic document.xml with paragraphs
  const xmlHeader = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
  const wns = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const bodyStart = `<w:document xmlns:w="${wns}"><w:body>`;
  const bodyEnd = `</w:body></w:document>`;
  const paras = paragraphs.map(p => `
    <w:p><w:r><w:t xml:space="preserve">${escapeXml(p)}</w:t></w:r></w:p>
  `).join('');
  return xmlHeader + bodyStart + paras + bodyEnd;
}

function escapeXml(unsafe) {
  return unsafe.replace(/[<>&"']/g, function (c) {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '"': return '&quot;';
      case "'": return '&apos;';
    }
  });
}

async function generateDocx(bulletinObj) {
  // Convert bulletin object to joined paragraphs
  const paragraphs = [];
  paragraphs.push('India Meteorological Department - Telangana');
  paragraphs.push('Multi-Hazard Bulletin');
  paragraphs.push('');
  for (const dayKey of Object.keys(bulletinObj)) {
    paragraphs.push(dayKey + ':');
    const day = bulletinObj[dayKey];
    paragraphs.push('Forecast:');
    day.forecasts.forEach(f => paragraphs.push('- ' + f));
    paragraphs.push('Warning:');
    day.warnings.forEach(w => paragraphs.push('- ' + w));
    paragraphs.push('');
  }

  // If template exists, use docxtemplater + pizzip
  if (fs.existsSync(TEMPLATE_PATH)) {
    const joined = paragraphs.join('\n');
    return await generateFromTemplate(joined);
  }

  // Else create a minimal docx file using PizZip
  const PizZip = require('pizzip');
  const zip = new PizZip();

  // Add [Content_Types].xml
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">\n  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>\n  <Default Extension="xml" ContentType="application/xml"/>\n  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>\n</Types>`);

  // _rels/.rels
  zip.folder('_rels').file('.rels', `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="/word/document.xml"/>\n</Relationships>`);

  // word/_rels/document.xml.rels
  zip.folder('word').folder('_rels').file('document.xml.rels', `<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">\n</Relationships>`);

  // word/document.xml
  const docXml = wrapParagraphsAsDocxXml(paragraphs);
  zip.folder('word').file('document.xml', docXml);

  // minimal styles
  zip.folder('word').file('styles.xml', `<?xml version="1.0" encoding="UTF-8"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"></w:styles>`);

  const buf = zip.generate({ type: 'nodebuffer' });
  return buf;
}

module.exports = { generateDocx };
