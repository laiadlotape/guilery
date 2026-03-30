<script>
  import { fly, fade } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';

  const categoryColors = {
    work: '#4a9eff',
    personal: '#22c55e',
    milestone: '#a855f7',
    education: '#f97316',
  };

  let events = $state([
    { id: 1, date: '2024-01-15', title: 'Project Kickoff', desc: 'Started the new SvelteKit project with the team.', category: 'work' },
    { id: 2, date: '2024-02-20', title: 'First Release', desc: 'Shipped v1.0 to production successfully.', category: 'milestone' },
    { id: 3, date: '2024-04-10', title: 'Conference Talk', desc: 'Presented at SvelteSummit about reactive patterns.', category: 'education' },
    { id: 4, date: '2024-06-05', title: 'Team Expansion', desc: 'Hired three new developers to join the team.', category: 'work' },
    { id: 5, date: '2024-08-18', title: 'Vacation', desc: 'Took a well-deserved two-week break.', category: 'personal' },
    { id: 6, date: '2024-10-22', title: 'Major Refactor', desc: 'Migrated entire codebase to Svelte 5 runes.', category: 'milestone' },
    { id: 7, date: '2024-12-31', title: 'Year End Review', desc: 'Completed annual review and set new goals.', category: 'work' },
  ]);

  let nextId = $state(8);
  let showAdd = $state(false);
  let newTitle = $state('');
  let newDesc = $state('');
  let newDate = $state('');
  let newCategory = $state('work');

  function addEvent() {
    if (!newTitle.trim() || !newDate) return;
    events = [...events, {
      id: nextId++,
      date: newDate,
      title: newTitle.trim(),
      desc: newDesc.trim() || 'No description.',
      category: newCategory,
    }].sort((a, b) => a.date.localeCompare(b.date));
    newTitle = '';
    newDesc = '';
    newDate = '';
    newCategory = 'work';
    showAdd = false;
  }

  function removeEvent(id) {
    events = events.filter(e => e.id !== id);
  }

  function formatDate(dateStr) {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
</script>

<svelte:head>
  <title>Timeline - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Timeline</h1>
</div>

<div class="controls">
  {#if !showAdd}
    <button class="add-btn" onclick={() => showAdd = true}>+ Add Event</button>
  {:else}
    <div class="add-form" in:fly={{ y: -10, duration: 200 }}>
      <input placeholder="Title" bind:value={newTitle} />
      <input type="date" bind:value={newDate} />
      <input placeholder="Description" bind:value={newDesc} />
      <select bind:value={newCategory}>
        {#each Object.keys(categoryColors) as cat}
          <option value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
        {/each}
      </select>
      <div class="form-actions">
        <button class="save-btn" onclick={addEvent}>Add</button>
        <button class="cancel-btn" onclick={() => showAdd = false}>Cancel</button>
      </div>
    </div>
  {/if}

  <div class="legend">
    {#each Object.entries(categoryColors) as [cat, color]}
      <span class="legend-item">
        <span class="legend-dot" style="background: {color}"></span>
        {cat}
      </span>
    {/each}
  </div>
</div>

<div class="timeline">
  <div class="timeline-line"></div>

  {#each events as event, i (event.id)}
    <div
      class="timeline-item"
      class:left={i % 2 === 0}
      class:right={i % 2 !== 0}
      in:fly={{ x: i % 2 === 0 ? -40 : 40, duration: 500, delay: i * 80, easing: quintOut }}
    >
      <div class="timeline-dot" style="background: {categoryColors[event.category] || '#4a9eff'}"></div>
      <div class="timeline-card">
        <div class="card-header">
          <span class="event-date">{formatDate(event.date)}</span>
          <span class="category-badge" style="background: {categoryColors[event.category]}">{event.category}</span>
        </div>
        <h3 class="event-title">{event.title}</h3>
        <p class="event-desc">{event.desc}</p>
        <button class="remove-btn" onclick={() => removeEvent(event.id)}>&times;</button>
      </div>
    </div>
  {/each}
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .controls {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 32px;
    flex-wrap: wrap;
    gap: 12px;
  }

  .add-btn {
    padding: 8px 20px;
    background: var(--accent-blue);
    color: #fff;
    border-radius: var(--radius-sm);
    font-size: 0.9rem;
  }

  .add-form {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    background: var(--bg-secondary);
    padding: 16px;
    border-radius: var(--radius-md);
    border: 1px solid var(--border-color);
  }

  .add-form input, .add-form select {
    padding: 8px 12px;
    font-size: 0.85rem;
    min-width: 150px;
  }

  .form-actions {
    display: flex;
    gap: 6px;
  }

  .save-btn { padding: 8px 16px; background: var(--accent-blue); color: #fff; border-radius: var(--radius-sm); font-size: 0.85rem; }
  .cancel-btn { padding: 8px 16px; background: var(--bg-tertiary); color: var(--text-secondary); border-radius: var(--radius-sm); font-size: 0.85rem; }

  .legend {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 0.8rem;
    color: var(--text-muted);
    text-transform: capitalize;
  }

  .legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }

  .timeline {
    position: relative;
    max-width: 900px;
    margin: 0 auto;
    padding: 20px 0;
  }

  .timeline-line {
    position: absolute;
    left: 50%;
    top: 0;
    bottom: 0;
    width: 2px;
    background: var(--border-color);
    transform: translateX(-50%);
  }

  .timeline-item {
    position: relative;
    width: 50%;
    padding: 10px 30px;
    margin-bottom: 20px;
  }

  .timeline-item.left {
    left: 0;
    text-align: right;
    padding-right: 40px;
  }

  .timeline-item.right {
    left: 50%;
    text-align: left;
    padding-left: 40px;
  }

  .timeline-dot {
    position: absolute;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    top: 20px;
    border: 3px solid var(--bg-primary);
    z-index: 2;
  }

  .timeline-item.left .timeline-dot { right: -7px; }
  .timeline-item.right .timeline-dot { left: -7px; }

  .timeline-card {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 16px;
    position: relative;
    transition: all var(--transition-fast);
  }

  .timeline-card:hover {
    border-color: var(--border-hover);
    box-shadow: var(--shadow-md);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
    gap: 8px;
  }

  .event-date {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .category-badge {
    font-size: 0.65rem;
    color: #fff;
    padding: 2px 8px;
    border-radius: 8px;
    text-transform: capitalize;
    font-weight: 600;
  }

  .event-title {
    font-size: 1rem;
    margin-bottom: 4px;
  }

  .event-desc {
    font-size: 0.85rem;
    color: var(--text-secondary);
    line-height: 1.4;
  }

  .remove-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    background: none;
    color: var(--text-muted);
    font-size: 1.1rem;
    opacity: 0;
    transition: opacity var(--transition-fast);
  }

  .timeline-card:hover .remove-btn { opacity: 1; }
  .remove-btn:hover { color: var(--accent-red); }

  @media (max-width: 768px) {
    .timeline-line { left: 20px; }
    .timeline-item { width: 100%; left: 0 !important; text-align: left !important; padding-left: 50px !important; padding-right: 10px !important; }
    .timeline-dot { left: 13px !important; right: auto !important; }
  }
</style>
