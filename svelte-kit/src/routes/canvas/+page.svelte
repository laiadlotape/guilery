<script>
  import { onMount } from 'svelte';

  let canvasEl = $state(null);
  let ctx = $state(null);
  let drawing = $state(false);
  let color = $state('#4a9eff');
  let brushSize = $state(4);
  let tool = $state('brush');
  let history = $state([]);
  let shapeStart = $state(null);

  onMount(() => {
    if (canvasEl) {
      canvasEl.width = canvasEl.offsetWidth;
      canvasEl.height = canvasEl.offsetHeight;
      ctx = canvasEl.getContext('2d');
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);
      saveState();
    }
  });

  function saveState() {
    if (!ctx) return;
    history = [...history, ctx.getImageData(0, 0, canvasEl.width, canvasEl.height)];
  }

  function undo() {
    if (history.length <= 1) return;
    history = history.slice(0, -1);
    ctx.putImageData(history[history.length - 1], 0, 0);
  }

  function clearCanvas() {
    if (!ctx) return;
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);
    saveState();
  }

  function downloadPng() {
    if (!canvasEl) return;
    const link = document.createElement('a');
    link.download = 'drawing.png';
    link.href = canvasEl.toDataURL();
    link.click();
  }

  function getPos(e) {
    const rect = canvasEl.getBoundingClientRect();
    const scaleX = canvasEl.width / rect.width;
    const scaleY = canvasEl.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function startDraw(e) {
    if (!ctx) return;
    drawing = true;
    const pos = getPos(e);

    if (tool === 'brush' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.strokeStyle = tool === 'eraser' ? '#1a1a2e' : color;
      ctx.lineWidth = tool === 'eraser' ? brushSize * 3 : brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    } else {
      shapeStart = pos;
      saveState();
    }
  }

  function draw(e) {
    if (!drawing || !ctx) return;
    const pos = getPos(e);

    if (tool === 'brush' || tool === 'eraser') {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (shapeStart && history.length > 0) {
      ctx.putImageData(history[history.length - 1], 0, 0);
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';

      if (tool === 'rect') {
        ctx.strokeRect(shapeStart.x, shapeStart.y, pos.x - shapeStart.x, pos.y - shapeStart.y);
      } else if (tool === 'circle') {
        const rx = Math.abs(pos.x - shapeStart.x) / 2;
        const ry = Math.abs(pos.y - shapeStart.y) / 2;
        const cx = shapeStart.x + (pos.x - shapeStart.x) / 2;
        const cy = shapeStart.y + (pos.y - shapeStart.y) / 2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (tool === 'line') {
        ctx.beginPath();
        ctx.moveTo(shapeStart.x, shapeStart.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
      }
    }
  }

  function endDraw() {
    if (!drawing) return;
    drawing = false;
    if (tool === 'brush' || tool === 'eraser') {
      ctx?.closePath();
    }
    shapeStart = null;
    saveState();
  }

  const tools = [
    { id: 'brush', label: 'Brush', icon: '\u270E' },
    { id: 'eraser', label: 'Eraser', icon: '\u2B1C' },
    { id: 'line', label: 'Line', icon: '\u2571' },
    { id: 'rect', label: 'Rectangle', icon: '\u25A1' },
    { id: 'circle', label: 'Circle', icon: '\u25CB' },
  ];

  const presetColors = ['#4a9eff', '#22c55e', '#a855f7', '#ec4899', '#f97316', '#ef4444', '#eab308', '#ffffff'];
</script>

<svelte:head>
  <title>Canvas Drawing - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Canvas Drawing</h1>
</div>

<div class="canvas-layout">
  <div class="toolbar">
    <div class="tool-group">
      <label class="tool-label">Tool</label>
      {#each tools as t}
        <button class="tool-btn" class:active={tool === t.id} onclick={() => tool = t.id} title={t.label}>
          {t.icon}
        </button>
      {/each}
    </div>

    <div class="tool-group">
      <label class="tool-label">Color</label>
      <input type="color" bind:value={color} class="color-input" />
      <div class="preset-colors">
        {#each presetColors as c}
          <button
            class="color-swatch"
            class:active={color === c}
            style="background: {c}"
            onclick={() => color = c}
          ></button>
        {/each}
      </div>
    </div>

    <div class="tool-group">
      <label class="tool-label">Size: {brushSize}px</label>
      <input type="range" min="1" max="30" bind:value={brushSize} class="size-slider" />
    </div>

    <div class="tool-group actions">
      <button class="action-btn" onclick={undo} disabled={history.length <= 1}>Undo</button>
      <button class="action-btn" onclick={clearCanvas}>Clear</button>
      <button class="action-btn download" onclick={downloadPng}>Download PNG</button>
    </div>
  </div>

  <div class="canvas-wrapper">
    <canvas
      bind:this={canvasEl}
      onmousedown={startDraw}
      onmousemove={draw}
      onmouseup={endDraw}
      onmouseleave={endDraw}
      class="drawing-canvas"
      style="cursor: crosshair;"
    ></canvas>
  </div>
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .canvas-layout {
    display: flex;
    gap: 16px;
    height: calc(100vh - 200px);
    min-height: 500px;
  }

  .toolbar {
    width: 200px;
    flex-shrink: 0;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .tool-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .tool-label {
    font-size: 0.75rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .tool-group:not(.actions) {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .tool-btn {
    width: 36px;
    height: 36px;
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
  }

  .tool-btn.active {
    background: var(--accent-blue);
    color: #fff;
  }

  .color-input {
    width: 100%;
    height: 32px;
    border: none;
    padding: 0;
    cursor: pointer;
    border-radius: var(--radius-sm);
    background: none;
  }

  .preset-colors {
    display: flex;
    gap: 4px;
    flex-wrap: wrap;
  }

  .color-swatch {
    width: 24px;
    height: 24px;
    border-radius: 4px;
    border: 2px solid transparent;
  }

  .color-swatch.active {
    border-color: #fff;
  }

  .size-slider {
    width: 100%;
    accent-color: var(--accent-blue);
  }

  .actions {
    margin-top: auto;
    gap: 8px;
  }

  .action-btn {
    padding: 8px 12px;
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
    width: 100%;
  }

  .action-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .action-btn.download { background: var(--accent-green); color: #fff; }

  .canvas-wrapper {
    flex: 1;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: #1a1a2e;
  }

  .drawing-canvas {
    width: 100%;
    height: 100%;
    display: block;
  }

  @media (max-width: 768px) {
    .canvas-layout {
      flex-direction: column;
      height: auto;
    }
    .toolbar {
      width: 100%;
      flex-direction: row;
      flex-wrap: wrap;
    }
    .canvas-wrapper {
      height: 400px;
    }
  }
</style>
