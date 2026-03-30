import { useState } from 'react'

interface FormField {
  id: string
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox' | 'textarea' | 'date'
  label: string
  placeholder: string
  required: boolean
  options?: string[]
}

const fieldTypes: { type: FormField['type']; label: string; icon: string }[] = [
  { type: 'text', label: 'Text Input', icon: '\u{1F524}' },
  { type: 'email', label: 'Email', icon: '\u{1F4E7}' },
  { type: 'number', label: 'Number', icon: '\u{1F522}' },
  { type: 'select', label: 'Select', icon: '\u{1F503}' },
  { type: 'checkbox', label: 'Checkbox', icon: '\u2611\uFE0F' },
  { type: 'textarea', label: 'Text Area', icon: '\u{1F4DD}' },
  { type: 'date', label: 'Date', icon: '\u{1F4C5}' },
]

let counter = 1

function createField(type: FormField['type']): FormField {
  counter++
  return {
    id: `field-${counter}`,
    type,
    label: `${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
    placeholder: `Enter ${type}...`,
    required: false,
    options: type === 'select' ? ['Option 1', 'Option 2', 'Option 3'] : undefined,
  }
}

export default function FormBuilder() {
  const [fields, setFields] = useState<FormField[]>([
    { id: 'field-0', type: 'text', label: 'Full Name', placeholder: 'Enter your name', required: true },
    { id: 'field-1', type: 'email', label: 'Email Address', placeholder: 'user@example.com', required: true },
  ])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formValues, setFormValues] = useState<Record<string, string | boolean>>({})
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [dragIdx, setDragIdx] = useState<number | null>(null)

  const addField = (type: FormField['type']) => {
    setFields((prev) => [...prev, createField(type)])
  }

  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id))
    if (editingId === id) setEditingId(null)
  }

  const updateField = (id: string, updates: Partial<FormField>) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)))
  }

  const moveField = (from: number, to: number) => {
    setFields((prev) => {
      const next = [...prev]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
  }

  const handleDragStart = (idx: number) => setDragIdx(idx)
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault()
    if (dragIdx !== null && dragIdx !== idx) {
      moveField(dragIdx, idx)
      setDragIdx(idx)
    }
  }
  const handleDragEnd = () => setDragIdx(null)

  const handleSubmit = () => {
    const result: Record<string, string | boolean> = {}
    for (const field of fields) {
      result[field.label] = formValues[field.id] || (field.type === 'checkbox' ? false : '')
    }
    setSubmitted(JSON.stringify(result, null, 2))
  }

  const panelStyle: React.CSSProperties = {
    background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius)', padding: 20, overflow: 'auto',
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, minHeight: 'calc(100vh - 140px)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={panelStyle}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Field Palette</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 8 }}>
            {fieldTypes.map((ft) => (
              <button
                key={ft.type}
                onClick={() => addField(ft.type)}
                style={{
                  background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                  padding: '10px 8px', borderRadius: 8, fontSize: 12, display: 'flex',
                  flexDirection: 'column', alignItems: 'center', gap: 4, color: '#e0e0ff',
                }}
              >
                <span style={{ fontSize: 20 }}>{ft.icon}</span>
                {ft.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ ...panelStyle, flex: 1 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Form Fields ({fields.length})</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {fields.map((field, idx) => (
              <div
                key={field.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                style={{
                  background: 'var(--bg-card)', border: `1px solid ${editingId === field.id ? 'var(--accent-primary)' : 'var(--border-color)'}`,
                  borderRadius: 8, padding: 12, cursor: 'grab',
                  opacity: dragIdx === idx ? 0.5 : 1,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editingId === field.id ? 10 : 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{'\u2630'}</span>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{field.label}</span>
                    <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: 'var(--accent-primary)22', color: 'var(--accent-primary)' }}>{field.type}</span>
                    {field.required && <span style={{ fontSize: 10, color: 'var(--danger)' }}>*required</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => setEditingId(editingId === field.id ? null : field.id)}
                      style={{ fontSize: 10, padding: '2px 8px', background: 'var(--bg-secondary)' }}>
                      {editingId === field.id ? 'Close' : 'Edit'}
                    </button>
                    <button onClick={() => removeField(field.id)}
                      style={{ fontSize: 10, padding: '2px 8px', background: 'var(--danger)' }}>Del</button>
                  </div>
                </div>
                {editingId === field.id && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      <div>
                        <label style={{ fontSize: 11, color: 'var(--text-secondary)', display: 'block', marginBottom: 2 }}>Label</label>
                        <input value={field.label} onChange={(e) => updateField(field.id, { label: e.target.value })}
                          style={{ width: '100%', fontSize: 12 }} />
                      </div>
                      <div>
                        <label style={{ fontSize: 11, color: 'var(--text-secondary)', display: 'block', marginBottom: 2 }}>Placeholder</label>
                        <input value={field.placeholder} onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                          style={{ width: '100%', fontSize: 12 }} />
                      </div>
                    </div>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                      <input type="checkbox" checked={field.required} onChange={(e) => updateField(field.id, { required: e.target.checked })}
                        style={{ accentColor: 'var(--accent-primary)' }} />
                      Required
                    </label>
                    {field.type === 'select' && (
                      <div>
                        <label style={{ fontSize: 11, color: 'var(--text-secondary)', display: 'block', marginBottom: 2 }}>Options (comma separated)</label>
                        <input
                          value={(field.options || []).join(', ')}
                          onChange={(e) => updateField(field.id, { options: e.target.value.split(',').map((s) => s.trim()) })}
                          style={{ width: '100%', fontSize: 12 }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            {fields.length === 0 && (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13, padding: 20 }}>
                Click field types above to add fields
              </p>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ ...panelStyle, flex: 1 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Live Preview</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {fields.map((field) => (
              <div key={field.id}>
                <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  {field.label}
                  {field.required && <span style={{ color: 'var(--danger)' }}> *</span>}
                </label>
                {field.type === 'textarea' ? (
                  <textarea
                    placeholder={field.placeholder}
                    value={(formValues[field.id] as string) || ''}
                    onChange={(e) => setFormValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                    rows={3}
                    style={{ width: '100%', resize: 'vertical' }}
                  />
                ) : field.type === 'select' ? (
                  <select
                    value={(formValues[field.id] as string) || ''}
                    onChange={(e) => setFormValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                    style={{ width: '100%' }}
                  >
                    <option value="">Select...</option>
                    {(field.options || []).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === 'checkbox' ? (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                    <input
                      type="checkbox"
                      checked={!!formValues[field.id]}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [field.id]: e.target.checked }))}
                      style={{ accentColor: 'var(--accent-primary)' }}
                    />
                    {field.placeholder}
                  </label>
                ) : (
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    value={(formValues[field.id] as string) || ''}
                    onChange={(e) => setFormValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                    style={{ width: '100%', colorScheme: field.type === 'date' ? 'dark' : undefined }}
                  />
                )}
              </div>
            ))}
            {fields.length > 0 && (
              <button onClick={handleSubmit} style={{ alignSelf: 'flex-start', marginTop: 8 }}>
                Submit Form
              </button>
            )}
          </div>
        </div>

        {submitted && (
          <div style={panelStyle}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>JSON Output</h3>
            <pre style={{
              background: 'var(--bg-card)', padding: 12, borderRadius: 8,
              fontSize: 12, overflow: 'auto', border: '1px solid var(--border-color)',
              maxHeight: 200,
            }}>
              {submitted}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
