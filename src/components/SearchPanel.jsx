import { useEffect, useRef } from 'react'

export default function SearchPanel({ open, value, onChange, onClose }) {
  const ref = useRef(null)
  useEffect(() => {
    if (open) setTimeout(() => ref.current && ref.current.focus(), 100)
  }, [open])
  return (
    <div className={`search-panel${open ? ' open' : ''}`} id="search-panel">
      <input
        ref={ref}
        id="search-input"
        type="search"
        placeholder="ابحث عن منتجك المفضل..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button id="search-close" onClick={onClose}>×</button>
    </div>
  )
}
