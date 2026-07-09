import { useState, useRef, useLayoutEffect } from 'react'

const MAX_TEXT_WIDTH = 319

function NameCard({ name, onEdit }) {
  const spanRef = useRef(null)
  const [fontSize, setFontSize] = useState(85)

  useLayoutEffect(() => {
    if (spanRef.current) {
      spanRef.current.innerText = name || ''
    }
  }, [name])

  useLayoutEffect(() => {
    const el = spanRef.current
    if (!el || !name) return

    function measure() {
      let size = 85
      el.style.fontSize = `${size}px`

      while (el.scrollWidth > MAX_TEXT_WIDTH && size > 10) {
        size -= 2
        el.style.fontSize = `${size}px`
      }

      setFontSize(size)
    }

    measure()

    if (document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => {
        if (spanRef.current) measure()
      })
    }
  }, [name])

  const handleBlur = (e) => {
    const val = e.currentTarget.innerText.trim().toUpperCase()
    if (val && val !== name) {
      onEdit(val)
    } else if (!val) {
      e.currentTarget.innerText = name || ''
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.currentTarget.blur()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, text.toUpperCase())
  }

  return (
    <div className="card">
      <span
        ref={spanRef}
        className="card-text"
        style={{ fontSize: `${fontSize}px` }}
        contentEditable={!!onEdit}
        suppressContentEditableWarning
        onBlur={onEdit ? handleBlur : undefined}
        onKeyDown={onEdit ? handleKeyDown : undefined}
        onPaste={onEdit ? handlePaste : undefined}
      />
    </div>
  )
}

export default NameCard
