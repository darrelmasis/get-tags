import { useState, useRef } from 'react'
import { X, Upload, FileText } from 'lucide-react'

function ImportNames({ onImport, onClose }) {
  const [text, setText] = useState('')
  const fileInputRef = useRef(null)

  const parseNames = (raw) => {
    return raw
      .split(/[\n,;]+/)
      .map((n) => n.trim().toUpperCase())
      .filter((n) => n.length > 0)
  }

  const handleTextImport = () => {
    if (text.trim()) {
      const parsed = parseNames(text)
      onImport(parsed)
      setText('')
      onClose()
    }
  }

  const handleFileImport = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target.result
      const parsed = parseNames(content)
      onImport(parsed)
      onClose()
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-800">Importar Nombres</h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Subir archivo */}
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Archivo</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current.click()}
              className="w-full px-4 py-4 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50/50 transition-all flex items-center justify-center gap-3"
            >
              <Upload className="w-5 h-5" />
              <span className="text-sm font-medium">Seleccionar CSV o TXT</span>
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="px-3 bg-white text-slate-400">o pegar texto</span>
            </div>
          </div>

          {/* Pegar texto */}
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Texto</p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={"Juan\nMaria\nPedro\n\nJuan, Maria, Pedro"}
              className="w-full h-28 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all placeholder:text-slate-300"
            />
            <p className="text-xs text-slate-400 mt-1.5">
              Separa con coma, punto y coma o salto de línea
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleTextImport}
              disabled={!text.trim()}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              Importar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ImportNames
