import { forwardRef } from 'react'
import NameCard from './NameCard'

const CARDS_PER_PAGE = 15

const PrintLayout = forwardRef(({ pages, fontFamily, borderRadius, showBorders }, ref) => {
  const displayPages = pages.length > 0 ? pages : [[]]

  return (
    <div id="print-area">
      {displayPages.map((pageNames, pageIndex) => {
        const cards = [...pageNames]
        while (cards.length < CARDS_PER_PAGE) {
          cards.push('')
        }

        return (
          <div
            key={pageIndex}
            ref={pageIndex === 0 ? ref : undefined}
            className="page print-page"
          >
            <div className="cards-grid">
              {cards.map((name, cardIndex) => (
                <NameCard key={cardIndex} name={name} fontFamily={fontFamily} borderRadius={borderRadius} showBorders={showBorders} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
})

PrintLayout.displayName = 'PrintLayout'

export default PrintLayout
