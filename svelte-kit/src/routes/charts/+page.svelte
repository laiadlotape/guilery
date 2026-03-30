<script>
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';

  let activeTab = $state('line');
  let svgEl = $state(null);
  let tooltip = $state({ show: false, x: 0, y: 0, text: '' });
  let mounted = $state(false);
  let width = $state(700);
  let height = $state(400);
  const margin = { top: 30, right: 30, bottom: 50, left: 50 };

  const tabs = ['line', 'bar', 'pie', 'scatter'];

  function randomData(n = 12) {
    return Array.from({ length: n }, (_, i) => ({
      label: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i % 12],
      value: Math.floor(Math.random() * 90) + 10,
      x: Math.random() * 100,
      y: Math.random() * 100,
    }));
  }

  let data = $state(randomData());

  function randomize() {
    data = randomData();
  }

  onMount(async () => {
    mounted = true;
  });

  function showTooltip(e, text) {
    const rect = svgEl?.getBoundingClientRect();
    if (!rect) return;
    tooltip = { show: true, x: e.clientX - rect.left, y: e.clientY - rect.top - 10, text };
  }

  function hideTooltip() {
    tooltip = { ...tooltip, show: false };
  }

  let innerW = $derived(width - margin.left - margin.right);
  let innerH = $derived(height - margin.top - margin.bottom);
  let maxVal = $derived(Math.max(...data.map(d => d.value)));

  let linePath = $derived.by(() => {
    if (!data.length) return '';
    const stepX = innerW / (data.length - 1);
    return data.map((d, i) => {
      const x = margin.left + i * stepX;
      const y = margin.top + innerH - (d.value / maxVal) * innerH;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  });

  let linePoints = $derived.by(() => {
    const stepX = innerW / (data.length - 1);
    return data.map((d, i) => ({
      x: margin.left + i * stepX,
      y: margin.top + innerH - (d.value / maxVal) * innerH,
      value: d.value,
      label: d.label,
    }));
  });

  let barItems = $derived.by(() => {
    const gap = 8;
    const barW = (innerW - gap * (data.length - 1)) / data.length;
    return data.map((d, i) => ({
      x: margin.left + i * (barW + gap),
      y: margin.top + innerH - (d.value / maxVal) * innerH,
      w: barW,
      h: (d.value / maxVal) * innerH,
      value: d.value,
      label: d.label,
    }));
  });

  let pieSlices = $derived.by(() => {
    const total = data.reduce((s, d) => s + d.value, 0);
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.min(innerW, innerH) / 2 - 10;
    let angle = -Math.PI / 2;
    const colors = ['#4a9eff','#22c55e','#a855f7','#ec4899','#f97316','#ef4444','#06b6d4','#eab308','#6366f1','#14b8a6','#f43f5e','#8b5cf6'];
    return data.map((d, i) => {
      const sweep = (d.value / total) * Math.PI * 2;
      const x1 = cx + r * Math.cos(angle);
      const y1 = cy + r * Math.sin(angle);
      const x2 = cx + r * Math.cos(angle + sweep);
      const y2 = cy + r * Math.sin(angle + sweep);
      const large = sweep > Math.PI ? 1 : 0;
      const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
      const midAngle = angle + sweep / 2;
      const labelX = cx + (r * 0.65) * Math.cos(midAngle);
      const labelY = cy + (r * 0.65) * Math.sin(midAngle);
      angle += sweep;
      return { path, color: colors[i % colors.length], value: d.value, label: d.label, pct: ((d.value / total) * 100).toFixed(1), labelX, labelY };
    });
  });

  let scatterPoints = $derived.by(() => {
    return data.map(d => ({
      cx: margin.left + (d.x / 100) * innerW,
      cy: margin.top + innerH - (d.y / 100) * innerH,
      x: d.x.toFixed(1),
      y: d.y.toFixed(1),
    }));
  });
</script>

<svelte:head>
  <title>Charts - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Interactive Charts</h1>
</div>

<div class="tabs">
  {#each tabs as tab}
    <button class="tab" class:active={activeTab === tab} onclick={() => activeTab = tab}>
      {tab.charAt(0).toUpperCase() + tab.slice(1)}
    </button>
  {/each}
  <button class="randomize-btn" onclick={randomize}>Randomize Data</button>
</div>

<div class="chart-container" in:fly={{ y: 20, duration: 300 }}>
  <svg bind:this={svgEl} viewBox="0 0 {width} {height}" class="chart-svg">
    {#if activeTab === 'line'}
      <!-- Axes -->
      <line x1={margin.left} y1={margin.top + innerH} x2={margin.left + innerW} y2={margin.top + innerH} stroke="var(--border-color)" stroke-width="1" />
      <line x1={margin.left} y1={margin.top} x2={margin.left} y2={margin.top + innerH} stroke="var(--border-color)" stroke-width="1" />
      {#each [0, 0.25, 0.5, 0.75, 1] as tick}
        <line x1={margin.left} y1={margin.top + innerH * (1 - tick)} x2={margin.left + innerW} y2={margin.top + innerH * (1 - tick)} stroke="var(--border-color)" stroke-width="0.5" opacity="0.3" />
        <text x={margin.left - 8} y={margin.top + innerH * (1 - tick) + 4} fill="var(--text-muted)" font-size="11" text-anchor="end">{Math.round(maxVal * tick)}</text>
      {/each}
      <!-- Line -->
      <path d={linePath} fill="none" stroke="var(--accent-blue)" stroke-width="2.5" stroke-linejoin="round" />
      <path d={linePath + ` L ${margin.left + innerW} ${margin.top + innerH} L ${margin.left} ${margin.top + innerH} Z`} fill="url(#lineGrad)" opacity="0.15" />
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-blue)" />
          <stop offset="100%" stop-color="transparent" />
        </linearGradient>
      </defs>
      {#each linePoints as pt, i}
        <circle cx={pt.x} cy={pt.y} r="5" fill="var(--accent-blue)" stroke="var(--bg-primary)" stroke-width="2"
          onmouseenter={(e) => showTooltip(e, `${pt.label}: ${pt.value}`)}
          onmouseleave={hideTooltip}
          role="img"
        />
        <text x={pt.x} y={margin.top + innerH + 20} fill="var(--text-muted)" font-size="11" text-anchor="middle">{pt.label}</text>
      {/each}

    {:else if activeTab === 'bar'}
      <line x1={margin.left} y1={margin.top + innerH} x2={margin.left + innerW} y2={margin.top + innerH} stroke="var(--border-color)" stroke-width="1" />
      {#each barItems as bar, i}
        <rect x={bar.x} y={bar.y} width={bar.w} height={bar.h} rx="4"
          fill="var(--accent-purple)" opacity="0.85"
          onmouseenter={(e) => showTooltip(e, `${bar.label}: ${bar.value}`)}
          onmouseleave={hideTooltip}
          role="img"
        />
        <text x={bar.x + bar.w / 2} y={margin.top + innerH + 20} fill="var(--text-muted)" font-size="11" text-anchor="middle">{bar.label}</text>
        <text x={bar.x + bar.w / 2} y={bar.y - 6} fill="var(--text-secondary)" font-size="11" text-anchor="middle">{bar.value}</text>
      {/each}

    {:else if activeTab === 'pie'}
      {#each pieSlices as slice}
        <path d={slice.path} fill={slice.color} stroke="var(--bg-primary)" stroke-width="2"
          onmouseenter={(e) => showTooltip(e, `${slice.label}: ${slice.value} (${slice.pct}%)`)}
          onmouseleave={hideTooltip}
          role="img"
        />
        <text x={slice.labelX} y={slice.labelY} fill="#fff" font-size="10" text-anchor="middle" dominant-baseline="middle" font-weight="600">{slice.pct}%</text>
      {/each}

    {:else if activeTab === 'scatter'}
      <line x1={margin.left} y1={margin.top + innerH} x2={margin.left + innerW} y2={margin.top + innerH} stroke="var(--border-color)" stroke-width="1" />
      <line x1={margin.left} y1={margin.top} x2={margin.left} y2={margin.top + innerH} stroke="var(--border-color)" stroke-width="1" />
      {#each scatterPoints as pt}
        <circle cx={pt.cx} cy={pt.cy} r="7" fill="var(--accent-green)" opacity="0.7" stroke="var(--accent-green)" stroke-width="1"
          onmouseenter={(e) => showTooltip(e, `(${pt.x}, ${pt.y})`)}
          onmouseleave={hideTooltip}
          role="img"
        />
      {/each}
    {/if}
  </svg>

  {#if tooltip.show}
    <div class="tooltip" style="left: {tooltip.x}px; top: {tooltip.y}px;">
      {tooltip.text}
    </div>
  {/if}
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }

  .tab {
    padding: 8px 20px;
    background: var(--bg-tertiary);
    color: var(--text-secondary);
    border-radius: var(--radius-sm);
    font-size: 0.9rem;
  }

  .tab.active {
    background: var(--accent-blue);
    color: #fff;
  }

  .randomize-btn {
    margin-left: auto;
    padding: 8px 16px;
    background: var(--accent-purple);
    color: #fff;
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
  }

  .chart-container {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 20px;
    position: relative;
    max-width: 800px;
  }

  .chart-svg {
    width: 100%;
    height: auto;
  }

  .chart-svg rect, .chart-svg circle, .chart-svg path {
    transition: opacity 200ms;
    cursor: pointer;
  }

  .chart-svg rect:hover, .chart-svg circle:hover {
    opacity: 1 !important;
  }

  .tooltip {
    position: absolute;
    background: var(--bg-primary);
    border: 1px solid var(--border-color);
    padding: 6px 12px;
    border-radius: var(--radius-sm);
    font-size: 0.8rem;
    color: var(--text-primary);
    pointer-events: none;
    transform: translate(-50%, -100%);
    white-space: nowrap;
    z-index: 10;
  }
</style>
