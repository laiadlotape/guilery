import { useState } from 'react'

interface Theme {
  name: string
  primary: string
  secondary: string
  background: string
  text: string
  accent: string
  fontFamily: string
  borderRadius: number
}

const presets: Theme[] = [
  { name: 'Dark', primary: '#6c63ff', secondary: '#ff6b9d', background: '#0f0f1a', text: '#e0e0ff', accent: '#00d2ff', fontFamily: 'system-ui', borderRadius: 12 },
  { name: 'Light', primary: '#3b82f6', secondary: '#ec4899', background: '#f8fafc', text: '#1e293b', accent: '#06b6d4', fontFamily: 'system-ui', borderRadius: 8 },
  { name: 'Ocean', primary: '#0ea5e9', secondary: '#22d3ee', background: '#0c1222', text: '#c8e6ff', accent: '#38bdf8', fontFamily: 'Georgia, serif', borderRadius: 16 },
  { name: 'Forest', primary: '#22c55e', secondary: '#84cc16', background: '#0a1a0a', text: '#d4f4d4', accent: '#10b981', fontFamily: 'Verdana, sans-serif', borderRadius: 6 },
  { name: 'Sunset', primary: '#f97316', secondary: '#ef4444', background: '#1a0a0a', text: '#fde8d8', accent: '#fbbf24', fontFamily: 'Trebuchet MS, sans-serif', borderRadius: 10 },
]

const fontOptions = [
  'system-ui',
  'Georgia, serif',
  'Verdana, sans-serif',
  'Trebuchet MS, sans-serif',
  'Courier New, monospace',
  'Arial, sans-serif',
]

export default function ThemeCustomizer() {
  const [theme, setTheme] = useState<Theme>(presets[0])

  const update = (key: keyof Theme, value: string | number) => {
    setTheme((prev) => ({ ...prev, [key]: value, name: 'Custom' }))
  }

  const exportCSS = () => {
    const css = `:root {
  --primary: ${theme.primary};
  --secondary: ${theme.secondary};
  --background: ${theme.background};
  --text: ${theme.text};
  --accent: ${theme.accent};
  --font-family: ${theme.fontFamily};
  --border-radius: ${theme.borderRadius}px;
}`
    const blob = new Blob([css], { type: 'text/css' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'theme.css'
    a.click()
    URL.revokeObjectURL(url)
  }

  const colorInput = (label: string, key: keyof Theme) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <input type="color" value={theme[key] as string} onChange={(e) => update(key, e.target.value)}
        style={{ width: 36, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }} />
      <div>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{label}</div>
        <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{theme[key] as string}</div>
      </div>
    </div>
  )

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Preset Themes</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {presets.map((p) => (
              <button
                key={p.name}
                onClick={() => setTheme(p)}
                style={{
                  background: theme.name === p.name ? p.primary : 'var(--bg-card)',
                  border: `1px solid ${p.primary}`,
                  color: theme.name === p.name ? '#fff' : '#e0e0ff',
                  fontSize: 12, padding: '6px 14px', borderRadius: 8,
                }}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Colors</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {colorInput('Primary', 'primary')}
            {colorInput('Secondary', 'secondary')}
            {colorInput('Background', 'background')}
            {colorInput('Text', 'text')}
            {colorInput('Accent', 'accent')}
          </div>
        </div>

        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Typography & Shape</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>Font Family</label>
              <select value={theme.fontFamily} onChange={(e) => update('fontFamily', e.target.value)}
                style={{ width: '100%' }}>
                {fontOptions.map((f) => <option key={f} value={f}>{f.split(',')[0]}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, display: 'block' }}>
                Border Radius: {theme.borderRadius}px
              </label>
              <input type="range" min={0} max={24} value={theme.borderRadius}
                onChange={(e) => update('borderRadius', Number(e.target.value))}
                style={{ width: '100%', accentColor: theme.primary }} />
            </div>
          </div>
        </div>

        <button onClick={exportCSS} style={{ background: 'var(--accent-primary)', padding: '10px 16px', fontSize: 14 }}>
          Export as CSS Variables
        </button>
      </div>

      <div style={{
        background: theme.background, color: theme.text, fontFamily: theme.fontFamily,
        borderRadius: theme.borderRadius, padding: 32, border: '1px solid var(--border-color)',
        transition: 'all 0.3s',
      }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8, color: theme.primary }}>
          Theme Preview
        </h2>
        <p style={{ color: theme.text, opacity: 0.7, marginBottom: 24 }}>
          See how your theme looks on real components
        </p>

        <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
          <button style={{ background: theme.primary, color: '#fff', padding: '10px 20px', borderRadius: theme.borderRadius, border: 'none', fontFamily: theme.fontFamily, fontSize: 14, cursor: 'pointer' }}>
            Primary Button
          </button>
          <button style={{ background: theme.secondary, color: '#fff', padding: '10px 20px', borderRadius: theme.borderRadius, border: 'none', fontFamily: theme.fontFamily, fontSize: 14, cursor: 'pointer' }}>
            Secondary
          </button>
          <button style={{ background: 'transparent', color: theme.accent, padding: '10px 20px', borderRadius: theme.borderRadius, border: `2px solid ${theme.accent}`, fontFamily: theme.fontFamily, fontSize: 14, cursor: 'pointer' }}>
            Outlined
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Users', value: '12,847', change: '+12%' },
            { label: 'Revenue', value: '$48.2K', change: '+8%' },
          ].map((stat) => (
            <div key={stat.label} style={{
              background: `${theme.primary}15`, border: `1px solid ${theme.primary}33`,
              borderRadius: theme.borderRadius, padding: 16,
            }}>
              <div style={{ fontSize: 12, opacity: 0.6 }}>{stat.label}</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: theme.primary }}>{stat.value}</div>
              <div style={{ fontSize: 12, color: theme.accent }}>{stat.change}</div>
            </div>
          ))}
        </div>

        <div style={{ marginBottom: 24 }}>
          <input placeholder="Text input" style={{
            width: '100%', padding: '10px 14px', background: `${theme.primary}11`,
            border: `1px solid ${theme.primary}44`, borderRadius: theme.borderRadius,
            color: theme.text, fontFamily: theme.fontFamily, fontSize: 14, outline: 'none',
          }} />
        </div>

        <div style={{
          background: `${theme.secondary}11`, border: `1px solid ${theme.secondary}33`,
          borderRadius: theme.borderRadius, padding: 16, marginBottom: 24,
        }}>
          <h4 style={{ color: theme.secondary, marginBottom: 8 }}>Card Component</h4>
          <p style={{ fontSize: 13, opacity: 0.7, lineHeight: 1.6 }}>
            This card demonstrates how your theme colors and border radius apply to container components.
            The font family and text color are also reflected here.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['Tag One', 'Tag Two', 'Tag Three'].map((tag, i) => {
            const colors = [theme.primary, theme.secondary, theme.accent]
            return (
              <span key={tag} style={{
                fontSize: 12, padding: '4px 12px', borderRadius: 20,
                background: `${colors[i]}22`, color: colors[i], fontWeight: 600,
              }}>
                {tag}
              </span>
            )
          })}
        </div>

        <div style={{ marginTop: 24, padding: 16, background: `${theme.text}08`, borderRadius: theme.borderRadius }}>
          <h4 style={{ marginBottom: 8, color: theme.accent }}>CSS Variables Output</h4>
          <pre style={{ fontSize: 11, opacity: 0.6, fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
{`--primary: ${theme.primary}
--secondary: ${theme.secondary}
--background: ${theme.background}
--text: ${theme.text}
--accent: ${theme.accent}
--font-family: ${theme.fontFamily}
--border-radius: ${theme.borderRadius}px`}
          </pre>
        </div>
      </div>
    </div>
  )
}
