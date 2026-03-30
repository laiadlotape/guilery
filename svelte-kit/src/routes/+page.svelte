<script>
  import { fly, scale } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';

  const demos = [
    { path: '/node-editor', title: 'Node Editor', icon: '\u2B21', color: 'var(--accent-blue)', desc: 'Visual node-based editor with drag connections, multiple node types, and mini-map.' },
    { path: '/charts', title: 'Charts', icon: '\u2584', color: 'var(--accent-green)', desc: 'Interactive D3.js charts with line, bar, pie, and scatter plot visualizations.' },
    { path: '/chat', title: 'Chat Interface', icon: '\u2709', color: 'var(--accent-purple)', desc: 'Real-time chat UI with typing indicators, bot responses, and smooth transitions.' },
    { path: '/animations', title: 'Animations', icon: '\u2728', color: 'var(--accent-pink)', desc: 'Svelte transition showcase with spring physics, tweened values, and staggered lists.' },
    { path: '/drag-drop', title: 'Drag & Drop', icon: '\u2B50', color: 'var(--accent-orange)', desc: 'Sortable lists and drag between containers with flip animations.' },
    { path: '/canvas', title: 'Canvas Drawing', icon: '\u270E', color: 'var(--accent-cyan)', desc: 'HTML5 Canvas with brush tools, shapes, color picker, and PNG export.' },
    { path: '/kanban', title: 'Kanban Board', icon: '\u2630', color: 'var(--accent-yellow)', desc: 'Draggable task cards across columns with priority levels and CRUD operations.' },
    { path: '/timeline', title: 'Timeline', icon: '\u23F3', color: 'var(--accent-red)', desc: 'Vertical alternating timeline with animated entries and category colors.' },
    { path: '/tree-view', title: 'Tree View', icon: '\u{1F4C2}', color: 'var(--accent-green)', desc: 'Hierarchical file system tree with expand/collapse, add, rename, and delete.' },
    { path: '/data-table', title: 'Data Table', icon: '\u2637', color: 'var(--accent-blue)', desc: 'Sortable, searchable, paginated table with row selection and 50+ rows.' },
    { path: '/dashboard', title: 'Dashboard', icon: '\u25A3', color: 'var(--accent-purple)', desc: 'Analytics dashboard with stat cards, live charts, and activity feed.' },
    { path: '/theme-customizer', title: 'Theme Customizer', icon: '\u{1F3A8}', color: 'var(--accent-pink)', desc: 'Live theme editor with color pickers, font selector, and CSS variable export.' },
  ];

  let visible = $state(true);
</script>

<svelte:head>
  <title>GUI Gallery - SvelteKit Interactive Demos</title>
</svelte:head>

<div class="hero">
  <h1 class="hero-title">
    <span class="gradient-text">Interactive GUI Gallery</span>
  </h1>
  <p class="hero-subtitle">A collection of interactive UI components built with SvelteKit, D3.js, and modern web APIs.</p>
</div>

{#if visible}
  <div class="grid">
    {#each demos as demo, i}
      <a
        href={demo.path}
        class="card"
        in:fly={{ y: 40, duration: 500, delay: i * 60, easing: quintOut }}
      >
        <div class="card-icon" style="color: {demo.color};">{demo.icon}</div>
        <h2 class="card-title">{demo.title}</h2>
        <p class="card-desc">{demo.desc}</p>
        <span class="card-arrow" style="color: {demo.color};">&rarr;</span>
      </a>
    {/each}
  </div>
{/if}

<style>
  .hero {
    text-align: center;
    padding: 48px 16px 32px;
  }

  .hero-title {
    font-size: 2.8rem;
    font-weight: 800;
    margin-bottom: 12px;
  }

  .gradient-text {
    background: linear-gradient(135deg, var(--accent-blue), var(--accent-purple), var(--accent-pink));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .hero-subtitle {
    color: var(--text-secondary);
    font-size: 1.15rem;
    max-width: 600px;
    margin: 0 auto;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
    padding: 24px 0 48px;
  }

  .card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-lg);
    padding: 28px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    transition: all var(--transition-normal);
    position: relative;
    overflow: hidden;
    color: var(--text-primary);
  }

  .card::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(74, 158, 255, 0.03), rgba(168, 85, 247, 0.03));
    opacity: 0;
    transition: opacity var(--transition-normal);
  }

  .card:hover {
    border-color: var(--border-hover);
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
  }

  .card:hover::before {
    opacity: 1;
  }

  .card-icon {
    font-size: 2rem;
  }

  .card-title {
    font-size: 1.2rem;
    font-weight: 700;
  }

  .card-desc {
    color: var(--text-secondary);
    font-size: 0.9rem;
    line-height: 1.5;
    flex: 1;
  }

  .card-arrow {
    font-size: 1.2rem;
    align-self: flex-end;
    opacity: 0;
    transform: translateX(-8px);
    transition: all var(--transition-normal);
  }

  .card:hover .card-arrow {
    opacity: 1;
    transform: translateX(0);
  }

  @media (max-width: 768px) {
    .hero-title {
      font-size: 2rem;
    }
    .grid {
      grid-template-columns: 1fr;
    }
  }
</style>
