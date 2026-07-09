import { useState, useRef, useEffect } from 'react'
import { X, Pencil } from 'lucide-react'
import Button from './Button'

function NameItem({ name, index, onEdit, onRemove }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(name)
  const inputRef = useRef(null)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  const save = () => {
    const trimmed = val.trim().toUpperCase()
    if (trimmed && trimmed !== name) onEdit(trimmed)
    else setVal(name)
    setEditing(false)
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') save()
    if (e.key === 'Escape') { setVal(name); setEditing(false) }
  }

  if (editing) {
    return (
      <div className="flex items-center gap-2 px-3 py-2">
        {index != null && (
          <span className="w-6 shrink-0 text-xs font-medium text-slate-400 tabular-nums">
            {index + 1}
          </span>
        )}
        <input
          ref={inputRef}
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onBlur={save}
          onKeyDown={handleKey}
          className="flex-1 min-w-0 px-2 py-1 text-sm font-semibold text-slate-700 bg-white border border-blue-400 rounded-md outline-none"
        />
      </div>
    )
  }

  return (
    <div className="group flex items-center gap-2 px-3 py-2 hover:bg-slate-50 transition-colors">
      {index != null && (
        <span className="w-6 shrink-0 text-xs font-medium text-slate-400 tabular-nums">
          {index + 1}
        </span>
      )}
      <button
        type="button"
        onClick={() => { setVal(name); setEditing(true) }}
        className="flex-1 min-w-0 text-left text-sm font-semibold text-slate-700 truncate cursor-pointer"
        title={name}
      >
        {name}
      </button>
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => { setVal(name); setEditing(true) }}
          className="!p-1 !rounded-md text-slate-400 hover:!text-blue-500 hover:!bg-blue-50"
          aria-label="Editar nombre"
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="!p-1 !rounded-md text-slate-400 hover:!text-red-500 hover:!bg-red-50"
          aria-label="Eliminar nombre"
        >
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  )
}

export default NameItem
