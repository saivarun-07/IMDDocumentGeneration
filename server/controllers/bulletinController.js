const path = require('path');
const fs = require('fs').promises;
const hazardService = require('../services/hazardService');
const docService = require('../services/docService');

exports.generateBulletin = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const filePath = req.file.path;
    console.log('Parsing Excel file:', filePath);
    
    const rows = await hazardService.parseExcel(filePath);
    console.log(`Parsed ${rows.length} rows from Excel`);

    // validate
    if (!rows || rows.length === 0) {
      return res.status(400).json({ error: 'Uploaded Excel contains no rows' });
    }

    const validationErrors = hazardService.validateRows(rows);
    if (validationErrors && validationErrors.length) {
      console.log('Validation errors:', validationErrors);
      return res.status(400).json({ errors: validationErrors });
    }

    console.log('Generating bulletin from rows...');
    const bulletinObj = hazardService.generateBulletin(rows);
    console.log('Bulletin object:', JSON.stringify(bulletinObj, null, 2));

    console.log('Generating DOCX...');
    const buffer = await docService.generateDocx(bulletinObj);
    console.log('DOCX generated successfully, size:', buffer.length);

    res.setHeader('Content-Disposition', 'attachment; filename=IMD_Bulletin.docx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.send(buffer);
  } catch (err) {
    console.error('Controller error:', err && err.stack ? err.stack : err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
};
