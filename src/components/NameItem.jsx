import { useState, useRef, useEffect } from 'react'
import { X } from 'lucide-react'
import Button from './Button'

function NameItem({ name, onEdit, onRemove }) {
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
      <input
        ref={inputRef}
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={save}
        onKeyDown={handleKey}
        className="px-3 py-1.5 text-sm font-semibold text-slate-700 bg-white border border-blue-400 rounded-full outline-none min-w-[90px] max-w-[160px]"
      />
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-full text-sm font-semibold text-slate-700 group cursor-pointer hover:bg-slate-200 transition-colors">
      <span onClick={() => { setVal(name); setEditing(true) }} className="leading-none">
        {name}
      </span>
      <Button
        variant="ghost"
        size="sm"
        onClick={(e) => { e.stopPropagation(); onRemove() }}
        className="!p-0.5 !rounded-full text-slate-400 hover:!text-red-500 hover:!bg-red-50"
        aria-label="Eliminar nombre"
      >
        <X className="w-3.5 h-3.5" />
      </Button>
    </span>
  )
}

export default NameItem
