import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { FileUp, List, Printer, Download, FileText, X } from 'lucide-react'
import NameInput from './components/NameInput'
import NameItem from './components/NameItem'
import CardPreview from './components/CardPreview'
import PrintLayout from './components/PrintLayout'
import ImportNames from './components/ImportNames'
import useLocalStorage from './hooks/useLocalStorage'

function App() {
  const [names, setNames] = useLocalStorage('fichas-list', [])
  const [currentPage, setCurrentPage] = useState(0)
  const [showSidebar, setShowSidebar] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const printRef = useRef(null)

  const addName = (name) => {
    if (name.trim()) {
      setNames([...names, name.trim().toUpperCase()])
    }
  }

  const importNames = (newNames) => {
    const upper = newNames.map((n) => n.toUpperCase())
    setNames([...names, ...upper])
  }

  const removeName = (index) => {
    setNames(names.filter((_, i) => i !== index))
  }

  const editName = (index, newName) => {
    if (newName.trim()) {
      const updated = [...names]
      updated[index] = newName.trim().toUpperCase()
      setNames(updated)
    }
  }

  const clearAll = () => {
    if (confirm('¿Eliminar todos los nombres?')) {
      setNames([])
      setCurrentPage(0)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadPDF = async () => {
    const { jsPDF } = await import('jspdf')

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'in',
      format: 'letter',
    })

    // Try to load Futura LT font, fallback to Helvetica
    let fontName = 'Helvetica'
    try {
      const res = await fetch('/fonts/FuturaLT-CondensedBold.ttf')
      if (res.ok) {
        const blob = await res.blob()
        const b64 = await new Promise((r) => {
          const fr = new FileReader()
          fr.onload = () => r(fr.result.split(',')[1])
          fr.readAsDataURL(blob)
        })
        doc.addFileToVFS('FuturaLT.ttf', b64)
        doc.addFont('FuturaLT.ttf', 'FuturaLT', 'bold')
        fontName = 'FuturaLT'
      }
    } catch {}

    const cardW = 3.346
    const cardH = 1.575
    const radius = 0.15

    const gridW = 3 * cardW
    const gridH = 5 * cardH
    const startX = (11 - gridW) / 2
    const startY = (8.5 - gridH) / 2

    const pagesData = []
    for (let i = 0; i < names.length; i += 15) {
      pagesData.push(names.slice(i, i + 15))
    }
    if (pagesData.length === 0) pagesData.push([])

    for (let p = 0; p < pagesData.length; p++) {
      if (p > 0) doc.addPage()

      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 3; col++) {
          const idx = row * 3 + col
          const name = pagesData[p][idx] || ''
          const x = startX + col * cardW
          const y = startY + row * cardH

          doc.setDrawColor(209, 213, 219)
          doc.setLineWidth(0.01)
          doc.roundedRect(x, y, cardW, cardH, radius, radius, 'S')

          if (name) {
            doc.setFont(fontName, 'bold')
            doc.setFontSize(fontName === 'FuturaLT' ? 60 : 36)
            doc.setTextColor(0)
            doc.text(name, x + cardW / 2, y + cardH / 2, {
              align: 'center',
              baseline: 'middle',
            })
          }
        }
      }
    }

    doc.save('fichas.pdf')
  }

  // Group names into pages of 15
  const pages = []
  for (let i = 0; i < names.length; i += 15) {
    pages.push(names.slice(i, i + 15))
  }

  // Reset current page when names change
  useEffect(() => {
    if (currentPage >= pages.length && pages.length > 0) {
      setCurrentPage(pages.length - 1)
    }
  }, [names.length, pages.length, currentPage])

  return (
    <div className="h-screen bg-slate-50 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="no-print bg-white border-b border-slate-200 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-bold text-slate-800 hidden sm:block">Fichas</h1>
          </div>

          <NameInput onAdd={addName} />

          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowImport(true)}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              title="Importar"
            >
              <FileUp className="w-5 h-5" />
            </button>
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors relative"
              title="Lista"
            >
              <List className="w-5 h-5" />
              {names.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-blue-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {names.length > 99 ? '99+' : names.length}
                </span>
              )}
            </button>
            <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block" />
            <button
              onClick={handlePrint}
              disabled={names.length === 0}
              className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="Imprimir"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={names.length === 0}
              className="p-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              title="Descargar PDF"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Main content - Preview */}
        <main className="no-print flex-1 min-w-0 p-4 sm:p-6 flex flex-col">
          {names.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-10 h-10 text-slate-300" />
                </div>
                <p className="text-slate-500 text-lg font-medium">Sin tarjetas</p>
                <p className="text-slate-400 text-sm mt-1">
                  Escribe un nombre o importa una lista
                </p>
              </div>
            </div>
          ) : (
            <CardPreview pages={pages} currentPage={currentPage} onPageChange={setCurrentPage} onEdit={editName} />
          )}
        </main>

        {/* Sidebar - Names list */}
        {showSidebar && (
          <>
            <div
              className="no-print fixed inset-0 bg-black/30 z-40 lg:hidden"
              onClick={() => setShowSidebar(false)}
            />
            <aside className="no-print w-80 bg-white border-l border-slate-200 flex flex-col shrink-0 z-50 lg:relative shadow-xl lg:shadow-none">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <h2 className="font-semibold text-slate-700 text-sm">
                  Nombres ({names.length})
                </h2>
                <div className="flex items-center gap-1">
                  {names.length > 0 && (
                    <button
                      onClick={clearAll}
                      className="text-xs text-red-500 hover:text-red-600 px-2 py-1 hover:bg-red-50 rounded transition-colors"
                    >
                      Limpiar
                    </button>
                  )}
                  <button
                    onClick={() => setShowSidebar(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded hover:bg-slate-100 lg:hidden"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto">
                {names.length === 0 ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-slate-400">Vacío</p>
                  </div>
                ) : (
                  <div className="p-3 flex flex-wrap gap-2 content-start">
                    {names.map((name, index) => (
                      <NameItem
                        key={index}
                        name={name}
                        onEdit={(newName) => editName(index, newName)}
                        onRemove={() => removeName(index)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      {createPortal(<PrintLayout ref={printRef} pages={pages} />, document.body)}

      {showImport && (
        <ImportNames
          onImport={importNames}
          onClose={() => setShowImport(false)}
        />
      )}
    </div>
  )
}

export default App
