<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null

const color = ref('#7c5cfc')
const brushSize = ref(4)
const tool = ref<'brush' | 'eraser' | 'rect' | 'circle' | 'line'>('brush')
const isDrawing = ref(false)
const history = ref<ImageData[]>([])

let startX = 0
let startY = 0

onMounted(() => {
  const canvas = canvasRef.value!
  ctx = canvas.getContext('2d')!
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)
  saveState()
})

function resizeCanvas() {
  const canvas = canvasRef.value!
  const parent = canvas.parentElement!
  canvas.width = parent.clientWidth
  canvas.height = parent.clientHeight - 4
  if (ctx) {
    ctx.fillStyle = '#1a1b26'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
}

function saveState() {
  if (!ctx || !canvasRef.value) return
  const data = ctx.getImageData(0, 0, canvasRef.value.width, canvasRef.value.height)
  history.value.push(data)
  if (history.value.length > 50) history.value.shift()
}

function getPos(e: MouseEvent) {
  const rect = canvasRef.value!.getBoundingClientRect()
  return { x: e.clientX - rect.left, y: e.clientY - rect.top }
}

function startDraw(e: MouseEvent) {
  if (!ctx) return
  isDrawing.value = true
  const { x, y } = getPos(e)
  startX = x
  startY = y

  if (tool.value === 'brush' || tool.value === 'eraser') {
    ctx.beginPath()
    ctx.moveTo(x, y)
  }
}

function draw(e: MouseEvent) {
  if (!isDrawing.value || !ctx) return
  const { x, y } = getPos(e)

  if (tool.value === 'brush') {
    ctx.strokeStyle = color.value
    ctx.lineWidth = brushSize.value
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineTo(x, y)
    ctx.stroke()
  } else if (tool.value === 'eraser') {
    ctx.strokeStyle = '#1a1b26'
    ctx.lineWidth = brushSize.value * 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineTo(x, y)
    ctx.stroke()
  }
}

function endDraw(e: MouseEvent) {
  if (!isDrawing.value || !ctx) return
  const { x, y } = getPos(e)

  if (tool.value === 'rect') {
    ctx.strokeStyle = color.value
    ctx.lineWidth = brushSize.value
    ctx.strokeRect(startX, startY, x - startX, y - startY)
  } else if (tool.value === 'circle') {
    const rx = Math.abs(x - startX) / 2
    const ry = Math.abs(y - startY) / 2
    const cx = startX + (x - startX) / 2
    const cy = startY + (y - startY) / 2
    ctx.strokeStyle = color.value
    ctx.lineWidth = brushSize.value
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    ctx.stroke()
  } else if (tool.value === 'line') {
    ctx.strokeStyle = color.value
    ctx.lineWidth = brushSize.value
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(startX, startY)
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  isDrawing.value = false
  saveState()
}

function undo() {
  if (history.value.length <= 1 || !ctx) return
  history.value.pop()
  const prev = history.value[history.value.length - 1]
  ctx.putImageData(prev, 0, 0)
}

function clearCanvas() {
  if (!ctx || !canvasRef.value) return
  ctx.fillStyle = '#1a1b26'
  ctx.fillRect(0, 0, canvasRef.value.width, canvasRef.value.height)
  saveState()
}

function download() {
  const canvas = canvasRef.value!
  const link = document.createElement('a')
  link.download = 'drawing.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}

const tools = [
  { id: 'brush' as const, label: 'Brush' },
  { id: 'eraser' as const, label: 'Eraser' },
  { id: 'line' as const, label: 'Line' },
  { id: 'rect' as const, label: 'Rect' },
  { id: 'circle' as const, label: 'Circle' },
]
</script>

<template>
  <div class="canvas-view">
    <div class="view-header" style="max-width:1400px;margin:0 auto;padding:16px 24px;">
      <h1>Canvas Drawing</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="canvas-toolbar">
      <div class="tool-group">
        <button
          v-for="t in tools"
          :key="t.id"
          :class="['btn', tool === t.id ? 'btn-primary' : 'btn-secondary']"
          @click="tool = t.id"
        >
          {{ t.label }}
        </button>
      </div>
      <div class="tool-group">
        <label class="tool-label">
          Color
          <input type="color" v-model="color" class="color-input" />
        </label>
        <label class="tool-label">
          Size: {{ brushSize }}
          <input type="range" v-model.number="brushSize" min="1" max="30" class="range-input" />
        </label>
      </div>
      <div class="tool-group">
        <button class="btn btn-secondary" @click="undo">Undo</button>
        <button class="btn btn-danger" @click="clearCanvas">Clear</button>
        <button class="btn btn-success" @click="download">Download PNG</button>
      </div>
    </div>

    <div class="canvas-container">
      <canvas
        ref="canvasRef"
        @mousedown="startDraw"
        @mousemove="draw"
        @mouseup="endDraw"
        @mouseleave="endDraw"
      ></canvas>
    </div>
  </div>
</template>

<style scoped>
.canvas-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.canvas-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 12px 24px;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  align-items: center;
}

.tool-group {
  display: flex;
  gap: 8px;
  align-items: center;
}

.tool-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.color-input {
  width: 32px;
  height: 32px;
  padding: 2px;
  border-radius: 6px;
  cursor: pointer;
  border: 1px solid var(--border-color);
  background: transparent;
}

.range-input {
  width: 100px;
  accent-color: var(--accent-primary);
}

.canvas-container {
  flex: 1;
  overflow: hidden;
  background: #1a1b26;
}

canvas {
  cursor: crosshair;
  display: block;
}
</style>
