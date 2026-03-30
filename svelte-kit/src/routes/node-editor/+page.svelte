<script>
  import { writable } from 'svelte/store';
  import { onMount } from 'svelte';

  let canvasEl = $state(null);
  let nodes = $state([
    { id: 'n1', type: 'input', label: 'Data Source', x: 80, y: 80, color: '#22c55e', inputs: 0, outputs: 1 },
    { id: 'n2', type: 'process', label: 'Transform', x: 350, y: 60, color: '#4a9eff', inputs: 1, outputs: 1 },
    { id: 'n3', type: 'process', label: 'Filter', x: 350, y: 220, color: '#4a9eff', inputs: 1, outputs: 1 },
    { id: 'n4', type: 'bidirectional', label: 'Cache', x: 620, y: 140, color: '#a855f7', inputs: 1, outputs: 1 },
    { id: 'n5', type: 'output', label: 'Display', x: 880, y: 140, color: '#ef4444', inputs: 1, outputs: 0 },
  ]);

  let edges = $state([
    { id: 'e1', from: 'n1', to: 'n2' },
    { id: 'e2', from: 'n1', to: 'n3' },
    { id: 'e3', from: 'n2', to: 'n4' },
    { id: 'e4', from: 'n3', to: 'n4' },
    { id: 'e5', from: 'n4', to: 'n5' },
  ]);

  let dragging = $state(null);
  let dragOffset = $state({ x: 0, y: 0 });
  let connecting = $state(null);
  let mousePos = $state({ x: 0, y: 0 });
  let nextId = $state(6);
  let selectedNode = $state(null);
  let showMinimap = $state(true);
  let pan = $state({ x: 0, y: 0 });
  let zoom = $state(1);

  const nodeWidth = 160;
  const nodeHeight = 60;

  function getOutputPos(node) {
    return { x: node.x + nodeWidth, y: node.y + nodeHeight / 2 };
  }

  function getInputPos(node) {
    return { x: node.x, y: node.y + nodeHeight / 2 };
  }

  function findNode(id) {
    return nodes.find(n => n.id === id);
  }

  function handleMouseDown(e, node) {
    if (e.target.classList.contains('handle')) return;
    dragging = node.id;
    const rect = canvasEl.getBoundingClientRect();
    dragOffset = {
      x: (e.clientX - rect.left) / zoom - pan.x - node.x,
      y: (e.clientY - rect.top) / zoom - pan.y - node.y
    };
    selectedNode = node.id;
    e.stopPropagation();
  }

  function handleMouseMove(e) {
    if (!canvasEl) return;
    const rect = canvasEl.getBoundingClientRect();
    const mx = (e.clientX - rect.left) / zoom - pan.x;
    const my = (e.clientY - rect.top) / zoom - pan.y;
    mousePos = { x: mx, y: my };

    if (dragging) {
      const node = findNode(dragging);
      if (node) {
        node.x = mx - dragOffset.x;
        node.y = my - dragOffset.y;
      }
    }
  }

  function handleMouseUp(e) {
    if (connecting) {
      const rect = canvasEl.getBoundingClientRect();
      const mx = (e.clientX - rect.left) / zoom - pan.x;
      const my = (e.clientY - rect.top) / zoom - pan.y;
      for (const node of nodes) {
        if (node.id !== connecting && node.inputs > 0) {
          const inp = getInputPos(node);
          if (Math.abs(mx - inp.x) < 20 && Math.abs(my - inp.y) < 20) {
            const exists = edges.some(ed => ed.from === connecting && ed.to === node.id);
            if (!exists) {
              edges = [...edges, { id: `e${Date.now()}`, from: connecting, to: node.id }];
            }
            break;
          }
        }
      }
      connecting = null;
    }
    dragging = null;
  }

  function startConnect(e, nodeId) {
    connecting = nodeId;
    e.stopPropagation();
  }

  function addNode(type) {
    const configs = {
      input: { label: 'Input', color: '#22c55e', inputs: 0, outputs: 1 },
      process: { label: 'Process', color: '#4a9eff', inputs: 1, outputs: 1 },
      output: { label: 'Output', color: '#ef4444', inputs: 1, outputs: 0 },
      bidirectional: { label: 'Bi-Dir', color: '#a855f7', inputs: 1, outputs: 1 },
    };
    const cfg = configs[type];
    const id = `n${nextId++}`;
    nodes = [...nodes, { id, type, label: cfg.label, x: 200 + Math.random() * 200, y: 100 + Math.random() * 200, color: cfg.color, inputs: cfg.inputs, outputs: cfg.outputs }];
  }

  function deleteSelected() {
    if (!selectedNode) return;
    nodes = nodes.filter(n => n.id !== selectedNode);
    edges = edges.filter(e => e.from !== selectedNode && e.to !== selectedNode);
    selectedNode = null;
  }

  function zoomIn() { zoom = Math.min(zoom + 0.1, 2); }
  function zoomOut() { zoom = Math.max(zoom - 0.1, 0.3); }
  function resetView() { zoom = 1; pan = { x: 0, y: 0 }; }
</script>

<svelte:head>
  <title>Node Editor - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Node Editor</h1>
</div>

<div class="editor-layout">
  <aside class="sidebar">
    <h3>Add Nodes</h3>
    <button class="add-btn" style="--c: #22c55e" onclick={() => addNode('input')}>+ Input Node</button>
    <button class="add-btn" style="--c: #4a9eff" onclick={() => addNode('process')}>+ Process Node</button>
    <button class="add-btn" style="--c: #a855f7" onclick={() => addNode('bidirectional')}>+ Bi-Dir Node</button>
    <button class="add-btn" style="--c: #ef4444" onclick={() => addNode('output')}>+ Output Node</button>

    <h3>Controls</h3>
    <button class="ctrl-btn" onclick={zoomIn}>Zoom In</button>
    <button class="ctrl-btn" onclick={zoomOut}>Zoom Out</button>
    <button class="ctrl-btn" onclick={resetView}>Reset View</button>
    <button class="ctrl-btn del" onclick={deleteSelected} disabled={!selectedNode}>Delete Selected</button>

    <label class="minimap-toggle">
      <input type="checkbox" bind:checked={showMinimap} />
      Show Mini-map
    </label>
  </aside>

  <div class="canvas-wrapper">
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="canvas"
      bind:this={canvasEl}
      onmousemove={handleMouseMove}
      onmouseup={handleMouseUp}
      onmouseleave={handleMouseUp}
    >
      <svg
        class="edges-layer"
        style="transform: scale({zoom}) translate({pan.x}px, {pan.y}px); transform-origin: 0 0;"
      >
        {#each edges as edge}
          {@const fromNode = findNode(edge.from)}
          {@const toNode = findNode(edge.to)}
          {#if fromNode && toNode}
            {@const start = getOutputPos(fromNode)}
            {@const end = getInputPos(toNode)}
            {@const cx = (start.x + end.x) / 2}
            <path
              d="M {start.x} {start.y} C {cx} {start.y}, {cx} {end.y}, {end.x} {end.y}"
              class="edge-path"
            />
          {/if}
        {/each}

        {#if connecting}
          {@const fromNode = findNode(connecting)}
          {#if fromNode}
            {@const start = getOutputPos(fromNode)}
            {@const cx = (start.x + mousePos.x) / 2}
            <path
              d="M {start.x} {start.y} C {cx} {start.y}, {cx} {mousePos.y}, {mousePos.x} {mousePos.y}"
              class="edge-path connecting"
            />
          {/if}
        {/if}
      </svg>

      <div
        class="nodes-layer"
        style="transform: scale({zoom}) translate({pan.x}px, {pan.y}px); transform-origin: 0 0;"
      >
        {#each nodes as node}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="node"
            class:selected={selectedNode === node.id}
            style="left: {node.x}px; top: {node.y}px; border-color: {node.color}; width: {nodeWidth}px; height: {nodeHeight}px;"
            onmousedown={(e) => handleMouseDown(e, node)}
          >
            <div class="node-type" style="background: {node.color}">{node.type}</div>
            <div class="node-label">{node.label}</div>

            {#if node.inputs > 0}
              <div class="handle input-handle" style="background: {node.color}"></div>
            {/if}
            {#if node.outputs > 0}
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <div
                class="handle output-handle"
                style="background: {node.color}"
                onmousedown={(e) => startConnect(e, node.id)}
              ></div>
            {/if}
          </div>
        {/each}
      </div>
    </div>

    {#if showMinimap}
      <div class="minimap">
        <svg viewBox="-50 -50 1200 500" class="minimap-svg">
          {#each edges as edge}
            {@const fromNode = findNode(edge.from)}
            {@const toNode = findNode(edge.to)}
            {#if fromNode && toNode}
              <line
                x1={fromNode.x + nodeWidth / 2}
                y1={fromNode.y + nodeHeight / 2}
                x2={toNode.x + nodeWidth / 2}
                y2={toNode.y + nodeHeight / 2}
                stroke="#555"
                stroke-width="2"
              />
            {/if}
          {/each}
          {#each nodes as node}
            <rect
              x={node.x}
              y={node.y}
              width={nodeWidth}
              height={nodeHeight}
              fill={node.color}
              opacity="0.6"
              rx="4"
            />
          {/each}
        </svg>
      </div>
    {/if}
  </div>
</div>

<style>
  .page-header {
    margin-bottom: 20px;
  }
  .page-header a {
    color: var(--text-secondary);
    font-size: 0.9rem;
  }
  .page-header h1 {
    font-size: 1.8rem;
    margin-top: 4px;
  }

  .editor-layout {
    display: flex;
    gap: 16px;
    height: calc(100vh - 180px);
  }

  .sidebar {
    width: 200px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    background: var(--bg-secondary);
    padding: 16px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
  }

  .sidebar h3 {
    font-size: 0.85rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-top: 8px;
  }

  .add-btn {
    background: var(--bg-tertiary);
    color: var(--text-primary);
    padding: 8px 12px;
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
    text-align: left;
    border-left: 3px solid var(--c);
  }

  .add-btn:hover {
    background: var(--bg-card);
  }

  .ctrl-btn {
    background: var(--bg-tertiary);
    color: var(--text-primary);
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
  }

  .ctrl-btn.del {
    color: var(--accent-red);
  }

  .ctrl-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .minimap-toggle {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.85rem;
    color: var(--text-secondary);
    margin-top: 8px;
    cursor: pointer;
  }

  .canvas-wrapper {
    flex: 1;
    position: relative;
    border-radius: var(--radius-md);
    overflow: hidden;
    border: 1px solid var(--border-color);
    background: var(--bg-secondary);
    background-image:
      radial-gradient(circle, var(--border-color) 1px, transparent 1px);
    background-size: 24px 24px;
  }

  .canvas {
    width: 100%;
    height: 100%;
    position: relative;
    overflow: hidden;
  }

  .edges-layer {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .edge-path {
    fill: none;
    stroke: #555;
    stroke-width: 2;
  }

  .edge-path.connecting {
    stroke: var(--accent-blue);
    stroke-dasharray: 6 4;
  }

  .nodes-layer {
    position: absolute;
    inset: 0;
  }

  .node {
    position: absolute;
    background: var(--bg-card);
    border: 2px solid;
    border-radius: var(--radius-md);
    cursor: grab;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: 2px;
    user-select: none;
    transition: box-shadow 150ms;
  }

  .node:active {
    cursor: grabbing;
  }

  .node.selected {
    box-shadow: 0 0 0 3px rgba(74, 158, 255, 0.4);
  }

  .node-type {
    font-size: 0.6rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 1px 6px;
    border-radius: 3px;
    color: #fff;
    font-weight: 600;
  }

  .node-label {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  .handle {
    position: absolute;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid var(--bg-card);
    top: 50%;
    transform: translateY(-50%);
    cursor: crosshair;
    z-index: 2;
  }

  .input-handle {
    left: -7px;
  }

  .output-handle {
    right: -7px;
  }

  .minimap {
    position: absolute;
    bottom: 12px;
    right: 12px;
    width: 180px;
    height: 100px;
    background: rgba(15, 15, 26, 0.85);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    overflow: hidden;
  }

  .minimap-svg {
    width: 100%;
    height: 100%;
  }

  @media (max-width: 768px) {
    .editor-layout {
      flex-direction: column;
      height: auto;
    }
    .sidebar {
      width: 100%;
      flex-direction: row;
      flex-wrap: wrap;
    }
    .canvas-wrapper {
      height: 500px;
    }
  }
</style>
