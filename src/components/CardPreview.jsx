import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus, Minus, X, Printer, Eye, Pencil } from 'lucide-react'
import NameCard from './NameCard'
import Button from './Button'

const PAGE_WIDTH = 1056
const PAGE_HEIGHT = 816
const CARDS_PER_PAGE = 15

function CardPreview({ pages, currentPage, onPageChange, onEdit, onAddName, onPrint, canPrint, onAddPage, onRemovePage, pagesLength, fontFamily, borderRadius, showBorders, borderStyle }) {
  const previewRef = useRef(null)
  const inputRef = useRef(null)
  const [previewSize, setPreviewSize] = useState({ w: 0, h: 0 })
  const [newName, setNewName] = useState('')
  const [inputOpen, setInputOpen] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)

  const submitNewName = (e) => {
    e.preventDefault()
    if (newName.trim()) {
      onAddName(newName)
      setNewName('')
      inputRef.current?.focus()
    }
  }

  const closeInput = () => {
    setInputOpen(false)
    setNewName('')
  }

  const handleFormBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      closeInput()
    }
  }

  useEffect(() => {
    if (inputOpen) inputRef.current?.focus()
  }, [inputOpen])

  const pageNames = pages[currentPage] || []
  const cards = [...pageNames]
  while (cards.length < CARDS_PER_PAGE) {
    cards.push('')
  }

  const totalNames = pages.reduce(
    (acc, page) => acc + page.filter((n) => n && n.trim()).length,
    0
  )

  useEffect(() => {
    const el = previewRef.current
    if (!el) return

    const update = () => {
      setPreviewSize({ w: el.offsetWidth, h: el.offsetHeight })
    }

    update()

    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const scaleByWidth = previewSize.w / PAGE_WIDTH
  const scaleByHeight = previewSize.h / PAGE_HEIGHT
  const scale = Math.min(scaleByWidth, scaleByHeight, 0.85)
  const finalScale = Math.max(scale, 0.15)

  return (
    <div className="w-full h-full flex-1 min-h-0">
      <div className="bg-slate-200/80 p-3 sm:p-5 rounded-2xl h-full flex flex-col">
        <div
          ref={previewRef}
          className="relative flex-1 flex items-center justify-center overflow-hidden min-h-0"
        >
          {previewSize.w > 0 && (
            <div
              className="bg-white rounded-xl overflow-hidden shadow-sm"
              style={{
                width: `${PAGE_WIDTH * finalScale}px`,
                height: `${PAGE_HEIGHT * finalScale}px`,
              }}
            >
              <div
                className="page"
                style={{
                  transform: `scale(${finalScale})`,
                  transformOrigin: 'top left',
                }}
              >
                <div className={`cards-grid${previewMode ? ' preview-mode' : ''}`}>
                  {cards.map((name, index) => (
                    <NameCard
                      key={index}
                      name={name}
                      onEdit={previewMode ? undefined : (val) => onEdit(currentPage * 15 + index, val)}
                      showLogo={!previewMode && totalNames === 0 && index === Math.floor(CARDS_PER_PAGE / 2)}
                      fontFamily={fontFamily}
                      borderRadius={borderRadius}
                      showBorders={showBorders}
                      borderStyle={borderStyle}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setPreviewMode((v) => !v)}
            className={`absolute top-3 right-3 z-20 flex items-center gap-1.5 px-3 h-10 rounded-full shadow-lg border transition-colors ${
              previewMode
                ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-800'
            }`}
            aria-pressed={previewMode}
            aria-label={previewMode ? 'Salir de vista previa' : 'Vista previa'}
            title={previewMode ? 'Salir de vista previa' : 'Vista previa (solo rellenas)'}
          >
            {previewMode ? <Pencil className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span className="text-sm font-medium">{previewMode ? 'Editar' : 'Vista previa'}</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={!canPrint}
            className={`absolute bottom-20 right-3 z-20 w-14 h-14 rounded-full bg-white text-slate-600 border border-slate-200 shadow-lg flex items-center justify-center hover:bg-slate-50 hover:text-slate-800 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] disabled:opacity-40 disabled:cursor-not-allowed ${
              inputOpen ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'
            }`}
            aria-label="Imprimir"
            title="Imprimir"
            tabIndex={inputOpen ? -1 : 0}
          >
            <Printer className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => setInputOpen(true)}
            className={`absolute bottom-3 right-3 z-20 w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center hover:bg-blue-700 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
              inputOpen || previewMode ? 'opacity-0 scale-50 rotate-90 pointer-events-none' : 'opacity-100 scale-100 rotate-0'
            }`}
            aria-label="Agregar nombre"
            tabIndex={inputOpen || previewMode ? -1 : 0}
          >
            <Plus className="w-7 h-7" />
          </button>

          <form
            onSubmit={submitNewName}
            onBlur={handleFormBlur}
            className={`absolute bottom-3 right-3 z-20 flex items-center gap-2 bg-white shadow-xl rounded-full border border-slate-200 pl-5 pr-2 py-3 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] origin-bottom-right ${
              inputOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-75 translate-y-3 pointer-events-none'
            }`}
          >
            <input
              ref={inputRef}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") closeInput()
              }}
              placeholder="Agregar nombre..."
              aria-label="Agregar nombre"
              tabIndex={inputOpen ? 0 : -1}
              className="bg-transparent outline-none text-base text-slate-700 w-64 placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={closeInput}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </form>
        </div>

        <div className="flex items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-300/50 text-xs text-slate-400">
          <span className="flex-1">
            {totalNames} nombre{totalNames === 1 ? '' : 's'}
          </span>

          <div className="flex items-center gap-1">
            <Button
              onClick={onRemovePage}
              disabled={pagesLength <= 1}
              title="Quitar página"
              aria-label="Quitar página"
            >
              <Minus className="w-4 h-4" />
              <span className="text-sm">Quitar</span>
            </Button>
            <Button
              onClick={onAddPage}
              title="Agregar página"
              aria-label="Agregar página"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm">Página</span>
            </Button>
          </div>

          <span className="flex-1 flex items-center justify-end gap-2">
            {pages.length > 1 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(Math.max(0, currentPage - 1))}
                  disabled={currentPage === 0}
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-slate-500 min-w-[56px] text-center">
                  {currentPage + 1} / {pages.length}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPageChange(Math.min(pages.length - 1, currentPage + 1))}
                  disabled={currentPage === pages.length - 1}
                  aria-label="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </>
            )}
            {pages.length <= 1 && (
              <span>
                Hoja {currentPage + 1} de {pages.length} · {pages.length} hoja{pages.length === 1 ? '' : 's'}
              </span>
            )}
          </span>
        </div>
      </div>
    </div>
  )
}

export default CardPreview
