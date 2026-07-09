import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import NameCard from './NameCard'

const PAGE_WIDTH = 1056
const PAGE_HEIGHT = 816
const CARDS_PER_PAGE = 15

function CardPreview({ pages, currentPage, onPageChange, onEdit }) {
  const previewRef = useRef(null)
  const [previewSize, setPreviewSize] = useState({ w: 0, h: 0 })

  const pageNames = pages[currentPage] || []
  const cards = [...pageNames]
  while (cards.length < CARDS_PER_PAGE) {
    cards.push('')
  }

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
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vista Previa</h3>
          <span className="text-xs text-slate-400">
            Hoja {currentPage + 1} de {pages.length || 1}
          </span>
        </div>

        <div
          ref={previewRef}
          className="flex-1 flex items-center justify-center overflow-hidden min-h-0"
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
                <div className="cards-grid">
                  {cards.map((name, index) => (
                    <NameCard
                      key={index}
                      name={name}
                      onEdit={index < pageNames.length ? (val) => onEdit(currentPage * 15 + index, val) : undefined}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {pages.length > 1 && (
          <div className="flex justify-center items-center gap-3 mt-3 pt-3 border-t border-slate-300/50">
            <button
              onClick={() => onPageChange(Math.max(0, currentPage - 1))}
              disabled={currentPage === 0}
              className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm text-slate-500 min-w-[100px] text-center">
              {currentPage + 1} / {pages.length}
            </span>
            <button
              onClick={() => onPageChange(Math.min(pages.length - 1, currentPage + 1))}
              disabled={currentPage === pages.length - 1}
              className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default CardPreview
