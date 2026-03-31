import React, { useState } from 'react'
import axios from 'axios'

export default function UploadForm() {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!file) return setError('Please select an Excel file');
    setLoading(true)
    setError(null)
    try {
      const form = new FormData();
      form.append('file', file);
      const resp = await axios.post('/api/generate', form, { responseType: 'blob' });
      const blob = new Blob([resp.data], { type: resp.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'IMD_Bulletin.docx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Full error:', err);
      setError(err.response?.data?.error || err.response?.data?.errors?.[0] || err.message || 'Failed to generate');
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Excel file (MULTI HAZARD NEW.xlsx)</label>
        <input type="file" accept=".xlsx,.xls" onChange={e => setFile(e.target.files[0])} className="mt-2" />
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}

      <div>
        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded" disabled={loading}>
          {loading ? 'Generating...' : 'Generate Bulletin'}
        </button>
      </div>
    </form>
  )
}
