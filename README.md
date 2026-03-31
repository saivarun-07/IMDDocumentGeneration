# Telangana IMD Multi-Hazard Bulletin Generator

A production-ready web application for generating IMD weather bulletins from Excel input.

**Tech Stack:**
- Backend: Node.js + Express + XLSX + Docxtemplater
- Frontend: React + Vite + TailwindCSS + Axios

## Quick Start

### 1. Install Backend Dependencies

```powershell
cd c:\IMD\server
npm install
```

### 2. Start Backend (Port 4000)

```powershell
cd c:\IMD\server
node app.js
```

Expected output:
```
Server running on port 4000
```

### 3. Install & Start Frontend (Port 5173)

In a **new terminal**:

```powershell
cd c:\IMD\client
npm install
npm run dev
```

The Vite dev server will automatically proxy `/api/*` requests to the backend on port 4000.

### 4. Test the Application

1. Open browser: **http://localhost:5173**
2. Click "Choose File" and select an Excel file (e.g., `SAMPLE_DATA.xlsx`)
3. Click "Generate Bulletin"
4. Download the generated DOCX file

## Notes

- **Upload Format**: Excel file with district rows and Day 1-7 forecast/warning columns
- **Sample Data**: See `SAMPLE_DATA.xlsx` for correct input format
- **DOCX Template** (Optional): Place a `master-template.docx` in `server/templates/` with `{{bulletin}}` placeholder for custom formatting
- **API Endpoint**: `POST /api/generate` accepts `multipart/form-data` with `file` field
