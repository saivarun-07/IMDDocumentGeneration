import React from 'react'
import UploadForm from './components/UploadForm'

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white shadow rounded p-6">
        <h1 className="text-xl font-semibold mb-4">Telangana IMD Multi-Hazard Bulletin Generator</h1>
        <UploadForm />
      </div>
    </div>
  )
}
