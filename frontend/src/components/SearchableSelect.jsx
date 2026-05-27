import { useState, useRef, useEffect } from 'react';

/**
 * SearchableSelect — type to filter, click to select
 * Props:
 *   options: [{ value, label }]
 *   value: currently selected value
 *   onChange: (value) => void
 *   placeholder: string
 *   required: bool
 */
const SearchableSelect = ({ options = [], value, onChange, placeholder = 'Search...', required }) => {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  // Display label of selected value
  const selectedLabel = options.find(o => String(o.value) === String(value))?.label || '';

  // Filter options by search text
  const filtered = search
    ? options.filter(o => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
        // If nothing selected, clear search
        if (!value) setSearch('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [value]);

  const handleSelect = (opt) => {
    onChange(opt.value);
    setSearch('');
    setOpen(false);
  };

  const handleClear = (e) => {
    e.stopPropagation();
    onChange('');
    setSearch('');
    setOpen(true);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      {/* Input box */}
      <div style={{
        display: 'flex', alignItems: 'center',
        border: `1.5px solid ${open ? '#1565c0' : '#d1d5db'}`,
        borderRadius: 8, background: '#fafbff',
        boxShadow: open ? '0 0 0 3px rgba(21,101,192,0.12)' : 'none',
        transition: 'border-color 0.18s, box-shadow 0.18s',
        overflow: 'hidden'
      }}>
        <input
          type="text"
          value={open ? search : selectedLabel}
          onChange={(e) => { setSearch(e.target.value); setOpen(true); }}
          onFocus={() => { setOpen(true); setSearch(''); }}
          placeholder={value ? selectedLabel : placeholder}
          required={required && !value}
          style={{
            flex: 1, padding: '10px 14px', border: 'none', outline: 'none',
            fontSize: 14, background: 'transparent', fontFamily: 'inherit',
            color: open ? '#1e2a3a' : (value ? '#1e2a3a' : '#9ca3af')
          }}
        />
        {value && (
          <button type="button" onClick={handleClear}
            style={{ padding: '0 10px', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 16 }}>
            ✕
          </button>
        )}
        <span style={{ padding: '0 12px', color: '#9ca3af', fontSize: 12, userSelect: 'none' }}>
          {open ? '▲' : '▼'}
        </span>
      </div>

      {/* Dropdown list */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 999,
          background: '#fff', border: '1.5px solid #d1d5db', borderRadius: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)', maxHeight: 220, overflowY: 'auto'
        }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '12px 16px', color: '#9ca3af', fontSize: 13 }}>
              No results for "{search}"
            </div>
          ) : (
            filtered.map(opt => (
              <div
                key={opt.value}
                onMouseDown={() => handleSelect(opt)}
                style={{
                  padding: '10px 16px', cursor: 'pointer', fontSize: 14,
                  background: String(opt.value) === String(value) ? '#e3f2fd' : '#fff',
                  color: String(opt.value) === String(value) ? '#1565c0' : '#1e2a3a',
                  fontWeight: String(opt.value) === String(value) ? 700 : 400,
                  borderBottom: '1px solid #f0f2f8',
                  transition: 'background 0.12s'
                }}
                onMouseEnter={e => { if (String(opt.value) !== String(value)) e.currentTarget.style.background = '#f0f4ff'; }}
                onMouseLeave={e => { if (String(opt.value) !== String(value)) e.currentTarget.style.background = '#fff'; }}
              >
                {opt.label}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
