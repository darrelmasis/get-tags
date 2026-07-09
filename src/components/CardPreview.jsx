import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import NameCard from './NameCard'

const PAGE_WIDTH = 1056
const PAGE_HEIGHT = 816
const CARDS_PER_PAGE = 15

function CardPreview({ pages, currentPage, onPageChange, onEdit }) {
  const containerRef = useRef(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  const pageNames = pages[currentPage] || []
  const cards = [...pageNames]
  while (cards.length < CARDS_PER_PAGE) {
    cards.push('')
  }

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const updateDimensions = () => {
      setDimensions({
        width: container.offsetWidth,
        height: container.offsetHeight,
      })
    }

    updateDimensions()

    const observer = new ResizeObserver(updateDimensions)
    observer.observe(container)

    return () => observer.disconnect()
  }, [])

  const scaleByWidth = (dimensions.width - 40) / PAGE_WIDTH
  const scaleByHeight = (dimensions.height - 100) / PAGE_HEIGHT
  const scale = Math.min(scaleByWidth, scaleByHeight, 0.8)
  const finalScale = Math.max(scale, 0.15)

  return (
    <div ref={containerRef} className="w-full h-full flex-1 min-h-0">
      <div className="bg-slate-200/80 p-3 sm:p-5 rounded-2xl h-full flex flex-col">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Vista Previa</h3>
          <span className="text-xs text-slate-400">
            Hoja {currentPage + 1} de {pages.length || 1}
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center overflow-hidden min-h-0">
          <div
            className="bg-white rounded-xl overflow-hidden shadow-sm"
            style={{
              width: dimensions.width > 0 ? `${PAGE_WIDTH * finalScale}px` : '100%',
              height: dimensions.width > 0 ? `${PAGE_HEIGHT * finalScale}px` : 'auto',
            }}
          >
            {dimensions.width > 0 && (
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
            )}
          </div>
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
