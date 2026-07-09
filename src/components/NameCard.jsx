import { useState, useRef, useLayoutEffect } from 'react'
import { Plus } from 'lucide-react'

const MAX_TEXT_WIDTH = 319

function NameCard({ name, onEdit, fontFamily, showLogo = false, borderRadius, showBorders = true, borderStyle }) {
  const spanRef = useRef(null)
  const [fontSize, setFontSize] = useState(85)
  const [editing, setEditing] = useState(false)

  useLayoutEffect(() => {
    const el = spanRef.current
    if (el && el.innerText !== (name || '')) {
      el.innerText = name || ''
    }
  }, [name])

  useLayoutEffect(() => {
    if (editing && spanRef.current) {
      const el = spanRef.current
      el.focus()
      const range = document.createRange()
      range.selectNodeContents(el)
      const sel = window.getSelection()
      sel.removeAllRanges()
      sel.addRange(range)
    }
  }, [editing])

  useLayoutEffect(() => {
    const el = spanRef.current
    if (!el || !name) return

    function measure() {
      let size = 85
      el.style.fontSize = `${size}px`
      void el.offsetHeight

      while (el.scrollWidth > MAX_TEXT_WIDTH && size > 10) {
        size -= 2
        el.style.fontSize = `${size}px`
        void el.offsetHeight
      }

      setFontSize(size)
    }

    measure()

    if (document.fonts.status !== 'loaded') {
      document.fonts.ready.then(() => {
        if (spanRef.current) measure()
      })
    }
  }, [name, fontFamily])

  const handleClick = () => {
    if (onEdit && !editing) {
      setEditing(true)
    }
  }

  const handleBlur = (e) => {
    setEditing(false)
    const val = e.currentTarget.innerText.trim().toUpperCase()
    if (val && val !== name) {
      onEdit(val)
    } else if (!val) {
      onEdit('')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.currentTarget.blur()
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      e.currentTarget.innerText = name || ''
      e.currentTarget.blur()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, text.toUpperCase())
  }

  return (
    <div
      className={`card group${!name ? ' is-empty' : ''}${!showBorders ? ' no-border' : ''}${!name && onEdit && !editing ? ' empty-card' : ''}`}
      style={{
        ...(borderRadius != null ? { borderRadius: `${borderRadius}px` } : {}),
        ...(showBorders && name && borderStyle ? { borderStyle } : {}),
      }}
      onClick={onEdit && !editing ? handleClick : undefined}
      tabIndex={onEdit && !editing ? 0 : undefined}
      role={onEdit ? "button" : undefined}
      aria-label={name ? `Editar nombre ${name}` : "Agregar nombre"}
      onKeyDown={(e) => {
        if (onEdit && !editing && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          handleClick()
        }
      }}
    >
      <span
        ref={spanRef}
        className={`card-text${onEdit ? ' interactive-text' : ''}`}
        style={{ fontSize: `${fontSize}px`, fontFamily }}
        contentEditable={editing}
        role={editing ? "textbox" : undefined}
        aria-label={name ? `Nombre: ${name}` : "Nuevo nombre"}
        data-empty={!name && !editing ? 'true' : undefined}
        suppressContentEditableWarning
        onBlur={editing ? handleBlur : undefined}
        onKeyDown={editing ? handleKeyDown : undefined}
        onPaste={editing ? handlePaste : undefined}
      />
      {!name && onEdit && !editing && (
        <>
          {showLogo && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 307.44 141.89"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-auto fill-slate-200 pointer-events-none transition-all duration-300 ease-out group-hover:opacity-0 group-hover:scale-90"
              aria-hidden="true"
            >
              <path d="M94.59 23.64H59.12v94.6h35.47c13.06 0 24.89-5.3 33.45-13.86S141.89 84 141.89 70.94c0-26.12-21.17-47.3-47.3-47.3m16.73 64.02a23.58 23.58 0 0 1-16.73 6.93H82.77v-47.3h11.82c13.07 0 23.65 10.59 23.65 23.65 0 6.53-2.65 12.44-6.92 16.72m136.99-64.01v94.59h-23.65V63.4l-13.45 31.19h-20.4l-13.44-31.18v54.83h-23.65V23.65h23.65l23.64 47.29 23.65-47.29zM307.44 0v141.89h-47.3v-23.65h23.65V23.65h-23.65V0zM23.65 23.65v94.59H47.3v23.65H0V0h47.3v23.65z" />
            </svg>
          )}
          <Plus className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-slate-300 pointer-events-none${showLogo ? ' opacity-0 scale-75 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:scale-100' : ''}`} />
        </>
      )}
    </div>
  )
}

export default NameCard
