<script>
  import { onMount, onDestroy } from 'svelte';
  import { fly, fade } from 'svelte/transition';
  import { tweened } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';

  let mounted = $state(false);
  let intervalId = $state(null);

  const stats = [
    { label: 'Total Users', value: tweened(0, { duration: 1500, easing: cubicOut }), target: 12847, prefix: '', color: 'var(--accent-blue)', icon: '\u{1F465}' },
    { label: 'Revenue', value: tweened(0, { duration: 1500, easing: cubicOut }), target: 84320, prefix: '$', color: 'var(--accent-green)', icon: '\u{1F4B0}' },
    { label: 'Active Sessions', value: tweened(0, { duration: 1500, easing: cubicOut }), target: 2341, prefix: '', color: 'var(--accent-purple)', icon: '\u{1F4CA}' },
    { label: 'Conversion', value: tweened(0, { duration: 1500, easing: cubicOut }), target: 3.2, prefix: '', color: 'var(--accent-orange)', icon: '\u{1F4C8}', suffix: '%', decimals: 1 },
  ];

  let lineData = $state(Array.from({ length: 20 }, (_, i) => 40 + Math.sin(i * 0.5) * 20 + Math.random() * 15));
  let donutData = $state([
    { label: 'Desktop', value: 55, color: '#4a9eff' },
    { label: 'Mobile', value: 30, color: '#22c55e' },
    { label: 'Tablet', value: 15, color: '#a855f7' },
  ]);

  let activityFeed = $state([
    { id: 1, text: 'New user signed up', time: '2 min ago', type: 'user' },
    { id: 2, text: 'Payment received: $149.00', time: '5 min ago', type: 'payment' },
    { id: 3, text: 'Server CPU spike to 87%', time: '12 min ago', type: 'alert' },
    { id: 4, text: 'Deployment completed successfully', time: '18 min ago', type: 'deploy' },
    { id: 5, text: 'New support ticket created', time: '25 min ago', type: 'support' },
    { id: 6, text: 'Database backup completed', time: '32 min ago', type: 'system' },
  ]);

  let feedNextId = $state(7);

  const feedMessages = [
    { text: 'New user signed up', type: 'user' },
    { text: 'Payment received: $99.00', type: 'payment' },
    { text: 'API rate limit warning', type: 'alert' },
    { text: 'Cache cleared successfully', type: 'system' },
    { text: 'New feature deployed', type: 'deploy' },
    { text: 'User feedback submitted', type: 'support' },
  ];

  const feedColors = { user: 'var(--accent-blue)', payment: 'var(--accent-green)', alert: 'var(--accent-red)', deploy: 'var(--accent-purple)', support: 'var(--accent-orange)', system: 'var(--accent-cyan)' };

  onMount(() => {
    mounted = true;
    stats.forEach(s => s.value.set(s.target));

    intervalId = setInterval(() => {
      lineData = [...lineData.slice(1), 40 + Math.random() * 40];

      donutData = donutData.map(d => ({ ...d, value: Math.max(5, d.value + (Math.random() - 0.5) * 6) }));

      const msg = feedMessages[Math.floor(Math.random() * feedMessages.length)];
      activityFeed = [{ id: feedNextId++, text: msg.text, time: 'just now', type: msg.type }, ...activityFeed.slice(0, 7)];
    }, 3000);
  });

  onDestroy(() => {
    if (intervalId) clearInterval(intervalId);
  });

  let lineChartW = 600;
  let lineChartH = 200;
  let lineMargin = { top: 10, right: 10, bottom: 20, left: 30 };

  let linePath = $derived.by(() => {
    const w = lineChartW - lineMargin.left - lineMargin.right;
    const h = lineChartH - lineMargin.top - lineMargin.bottom;
    const max = Math.max(...lineData);
    const step = w / (lineData.length - 1);
    return lineData.map((v, i) => {
      const x = lineMargin.left + i * step;
      const y = lineMargin.top + h - (v / max) * h;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  });

  let lineAreaPath = $derived(linePath + ` L ${lineChartW - lineMargin.right} ${lineChartH - lineMargin.bottom} L ${lineMargin.left} ${lineChartH - lineMargin.bottom} Z`);

  let donutSlices = $derived.by(() => {
    const total = donutData.reduce((s, d) => s + d.value, 0);
    const r = 80;
    const inner = 50;
    const cx = 100;
    const cy = 100;
    let angle = -Math.PI / 2;
    return donutData.map(d => {
      const sweep = (d.value / total) * Math.PI * 2;
      const x1o = cx + r * Math.cos(angle);
      const y1o = cy + r * Math.sin(angle);
      const x2o = cx + r * Math.cos(angle + sweep);
      const y2o = cy + r * Math.sin(angle + sweep);
      const x1i = cx + inner * Math.cos(angle + sweep);
      const y1i = cy + inner * Math.sin(angle + sweep);
      const x2i = cx + inner * Math.cos(angle);
      const y2i = cy + inner * Math.sin(angle);
      const large = sweep > Math.PI ? 1 : 0;
      const path = `M ${x1o} ${y1o} A ${r} ${r} 0 ${large} 1 ${x2o} ${y2o} L ${x1i} ${y1i} A ${inner} ${inner} 0 ${large} 0 ${x2i} ${y2i} Z`;
      const pct = ((d.value / total) * 100).toFixed(0);
      angle += sweep;
      return { ...d, path, pct };
    });
  });
</script>

<svelte:head>
  <title>Dashboard - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Dashboard</h1>
</div>

{#if mounted}
  <div class="stats-row">
    {#each stats as stat, i}
      <div class="stat-card" in:fly={{ y: 30, duration: 400, delay: i * 100 }} style="--accent: {stat.color}">
        <div class="stat-icon">{stat.icon}</div>
        <div class="stat-info">
          <div class="stat-label">{stat.label}</div>
          <div class="stat-value">
            {stat.prefix}{stat.decimals ? $stat.value.toFixed(stat.decimals) : Math.round($stat.value).toLocaleString()}{stat.suffix || ''}
          </div>
        </div>
      </div>
    {/each}
  </div>

  <div class="charts-row">
    <div class="chart-panel" in:fly={{ y: 30, duration: 400, delay: 400 }}>
      <h3>Traffic Overview</h3>
      <svg viewBox="0 0 {lineChartW} {lineChartH}" class="line-chart">
        {#each [0, 0.25, 0.5, 0.75, 1] as tick}
          <line
            x1={lineMargin.left}
            y1={lineMargin.top + (lineChartH - lineMargin.top - lineMargin.bottom) * (1 - tick)}
            x2={lineChartW - lineMargin.right}
            y2={lineMargin.top + (lineChartH - lineMargin.top - lineMargin.bottom) * (1 - tick)}
            stroke="var(--border-color)" stroke-width="0.5" opacity="0.4"
          />
        {/each}
        <path d={lineAreaPath} fill="url(#dashGrad)" opacity="0.2" />
        <path d={linePath} fill="none" stroke="var(--accent-blue)" stroke-width="2" stroke-linejoin="round" />
        <defs>
          <linearGradient id="dashGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--accent-blue)" />
            <stop offset="100%" stop-color="transparent" />
          </linearGradient>
        </defs>
      </svg>
    </div>

    <div class="chart-panel donut-panel" in:fly={{ y: 30, duration: 400, delay: 500 }}>
      <h3>Device Breakdown</h3>
      <svg viewBox="0 0 200 200" class="donut-chart">
        {#each donutSlices as slice}
          <path d={slice.path} fill={slice.color} stroke="var(--bg-secondary)" stroke-width="2" />
        {/each}
      </svg>
      <div class="donut-legend">
        {#each donutSlices as slice}
          <div class="legend-item">
            <span class="legend-dot" style="background: {slice.color}"></span>
            <span>{slice.label}: {slice.pct}%</span>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <div class="activity-panel" in:fly={{ y: 30, duration: 400, delay: 600 }}>
    <h3>Activity Feed</h3>
    <div class="feed-list">
      {#each activityFeed as item (item.id)}
        <div class="feed-item" in:fly={{ x: -20, duration: 250 }}>
          <span class="feed-dot" style="background: {feedColors[item.type]}"></span>
          <span class="feed-text">{item.text}</span>
          <span class="feed-time">{item.time}</span>
        </div>
      {/each}
    </div>
  </div>
{/if}

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }

  .stat-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    transition: all var(--transition-fast);
  }

  .stat-card:hover {
    border-color: var(--accent);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  }

  .stat-icon {
    font-size: 2rem;
  }

  .stat-label {
    font-size: 0.8rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }

  .stat-value {
    font-size: 1.6rem;
    font-weight: 800;
    color: var(--accent);
  }

  .charts-row {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 16px;
    margin-bottom: 20px;
  }

  .chart-panel {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 20px;
  }

  .chart-panel h3 {
    font-size: 0.95rem;
    color: var(--text-secondary);
    margin-bottom: 12px;
  }

  .line-chart {
    width: 100%;
    height: auto;
  }

  .donut-panel {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .donut-chart {
    width: 160px;
    height: 160px;
  }

  .donut-legend {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 12px;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  .legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }

  .activity-panel {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 20px;
  }

  .activity-panel h3 {
    font-size: 0.95rem;
    color: var(--text-secondary);
    margin-bottom: 12px;
  }

  .feed-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 300px;
    overflow-y: auto;
  }

  .feed-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    background: var(--bg-card);
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
  }

  .feed-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .feed-text {
    flex: 1;
    color: var(--text-primary);
  }

  .feed-time {
    color: var(--text-muted);
    font-size: 0.75rem;
    white-space: nowrap;
  }

  @media (max-width: 768px) {
    .charts-row { grid-template-columns: 1fr; }
  }
</style>
