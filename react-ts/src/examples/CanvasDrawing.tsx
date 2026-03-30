import { useRef, useState, useEffect, useCallback } from 'react'

interface Stroke {
  points: { x: number; y: number }[]
  color: string
  size: number
  eraser: boolean
}

export default function CanvasDrawing() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [drawing, setDrawing] = useState(false)
  const [color, setColor] = useState('#6c63ff')
  const [brushSize, setBrushSize] = useState(4)
  const [eraser, setEraser] = useState(false)
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null)

  const redraw = useCallback((strokeList: Stroke[]) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#111122'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    for (const stroke of strokeList) {
      if (stroke.points.length < 2) continue
      ctx.beginPath()
      ctx.strokeStyle = stroke.eraser ? '#111122' : stroke.color
      ctx.lineWidth = stroke.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y)
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y)
      }
      ctx.stroke()
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight
    redraw(strokes)
  }, [])

  const getPos = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pos = getPos(e)
    const stroke: Stroke = { points: [pos], color, size: eraser ? brushSize * 3 : brushSize, eraser }
    setCurrentStroke(stroke)
    setDrawing(true)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing || !currentStroke) return
    const pos = getPos(e)
    const updated = { ...currentStroke, points: [...currentStroke.points, pos] }
    setCurrentStroke(updated)

    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const pts = updated.points
    ctx.beginPath()
    ctx.strokeStyle = updated.eraser ? '#111122' : updated.color
    ctx.lineWidth = updated.size
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (pts.length >= 2) {
      ctx.moveTo(pts[pts.length - 2].x, pts[pts.length - 2].y)
      ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y)
    }
    ctx.stroke()
  }

  const stopDrawing = () => {
    if (currentStroke && currentStroke.points.length > 1) {
      setStrokes((prev) => [...prev, currentStroke])
    }
    setCurrentStroke(null)
    setDrawing(false)
  }

  const clearCanvas = () => {
    setStrokes([])
    setCurrentStroke(null)
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#111122'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  const undo = () => {
    const newStrokes = strokes.slice(0, -1)
    setStrokes(newStrokes)
    redraw(newStrokes)
  }

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'drawing.png'
    link.href = canvas.toDataURL()
    link.click()
  }

  const presetColors = ['#f44336', '#ff9800', '#ffeb3b', '#4caf50', '#2196f3', '#6c63ff', '#9c27b0', '#e91e63', '#ffffff', '#000000']

  const toolbarStyle: React.CSSProperties = {
    display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap',
    padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius)',
    border: '1px solid var(--border-color)', marginBottom: 16,
  }

  return (
    <div>
      <div style={toolbarStyle}>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          {presetColors.map((c) => (
            <div
              key={c}
              onClick={() => { setColor(c); setEraser(false) }}
              style={{
                width: 24, height: 24, borderRadius: '50%', background: c, cursor: 'pointer',
                border: color === c && !eraser ? '2px solid #fff' : '2px solid transparent',
                transition: 'border-color 0.2s',
              }}
            />
          ))}
          <input
            type="color" value={color}
            onChange={(e) => { setColor(e.target.value); setEraser(false) }}
            style={{ width: 28, height: 28, border: 'none', background: 'transparent', cursor: 'pointer', padding: 0 }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Size:</span>
          <input type="range" min={1} max={30} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))}
            style={{ width: 80, accentColor: 'var(--accent-primary)' }} />
          <span style={{ fontSize: 12, width: 20 }}>{brushSize}</span>
        </div>

        <button onClick={() => setEraser(!eraser)}
          style={{ background: eraser ? 'var(--accent-secondary)' : 'var(--bg-card)', fontSize: 12, padding: '6px 12px' }}>
          {eraser ? 'Eraser ON' : 'Eraser'}
        </button>

        <button onClick={undo} disabled={strokes.length === 0}
          style={{ background: 'var(--bg-card)', fontSize: 12, padding: '6px 12px', opacity: strokes.length ? 1 : 0.4 }}>
          Undo
        </button>

        <button onClick={clearCanvas}
          style={{ background: 'var(--danger)', fontSize: 12, padding: '6px 12px' }}>
          Clear
        </button>

        <button onClick={download}
          style={{ background: 'var(--success)', fontSize: 12, padding: '6px 12px', marginLeft: 'auto' }}>
          Download PNG
        </button>
      </div>

      <div style={{ background: '#111122', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          style={{
            width: '100%', height: 'calc(100vh - 250px)', display: 'block',
            cursor: eraser ? 'cell' : 'crosshair',
          }}
        />
      </div>
    </div>
  )
}
