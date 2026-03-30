<script>
  import { flip } from 'svelte/animate';
  import { fade, fly } from 'svelte/transition';
  import { quintOut } from 'svelte/easing';

  let listA = $state([
    { id: 1, text: 'Learn Svelte', color: '#4a9eff' },
    { id: 2, text: 'Build components', color: '#22c55e' },
    { id: 3, text: 'Add transitions', color: '#a855f7' },
    { id: 4, text: 'Deploy app', color: '#ec4899' },
  ]);

  let listB = $state([
    { id: 5, text: 'Write tests', color: '#f97316' },
    { id: 6, text: 'Code review', color: '#06b6d4' },
  ]);

  let sortableList = $state([
    { id: 10, text: 'Priority 1', rank: 1 },
    { id: 11, text: 'Priority 2', rank: 2 },
    { id: 12, text: 'Priority 3', rank: 3 },
    { id: 13, text: 'Priority 4', rank: 4 },
    { id: 14, text: 'Priority 5', rank: 5 },
  ]);

  let dragItem = $state(null);
  let dragSource = $state(null);
  let dragOverIdx = $state(-1);
  let dragOverList = $state(null);
  let sortDragIdx = $state(-1);
  let sortOverIdx = $state(-1);

  function handleDragStart(e, item, source) {
    dragItem = item;
    dragSource = source;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', item.id.toString());
  }

  function handleDragOver(e, idx, list) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    dragOverIdx = idx;
    dragOverList = list;
  }

  function handleDrop(e, targetList) {
    e.preventDefault();
    if (!dragItem) return;

    if (dragSource === 'a') {
      listA = listA.filter(i => i.id !== dragItem.id);
    } else {
      listB = listB.filter(i => i.id !== dragItem.id);
    }

    if (targetList === 'a') {
      const idx = dragOverIdx >= 0 ? dragOverIdx : listA.length;
      listA = [...listA.slice(0, idx), dragItem, ...listA.slice(idx)];
    } else {
      const idx = dragOverIdx >= 0 ? dragOverIdx : listB.length;
      listB = [...listB.slice(0, idx), dragItem, ...listB.slice(idx)];
    }

    dragItem = null;
    dragSource = null;
    dragOverIdx = -1;
    dragOverList = null;
  }

  function handleDragEnd() {
    dragItem = null;
    dragSource = null;
    dragOverIdx = -1;
    dragOverList = null;
  }

  function sortDragStart(e, idx) {
    sortDragIdx = idx;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', idx.toString());
  }

  function sortDragOver(e, idx) {
    e.preventDefault();
    sortOverIdx = idx;
  }

  function sortDrop(e) {
    e.preventDefault();
    if (sortDragIdx < 0 || sortOverIdx < 0 || sortDragIdx === sortOverIdx) return;
    const items = [...sortableList];
    const [moved] = items.splice(sortDragIdx, 1);
    items.splice(sortOverIdx, 0, moved);
    sortableList = items.map((item, i) => ({ ...item, rank: i + 1 }));
    sortDragIdx = -1;
    sortOverIdx = -1;
  }

  function sortDragEnd() {
    sortDragIdx = -1;
    sortOverIdx = -1;
  }
</script>

<svelte:head>
  <title>Drag & Drop - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Drag & Drop</h1>
</div>

<div class="sections">
  <section class="section">
    <h2>Drag Between Containers</h2>
    <div class="containers">
      <div
        class="drop-container"
        ondragover={(e) => handleDragOver(e, listA.length, 'a')}
        ondrop={(e) => handleDrop(e, 'a')}
        role="list"
      >
        <h3>Container A</h3>
        {#each listA as item, i (item.id)}
          <div
            class="drag-item"
            class:drag-over={dragOverList === 'a' && dragOverIdx === i}
            draggable="true"
            ondragstart={(e) => handleDragStart(e, item, 'a')}
            ondragover={(e) => handleDragOver(e, i, 'a')}
            ondragend={handleDragEnd}
            animate:flip={{ duration: 250 }}
            style="border-left-color: {item.color}"
            role="listitem"
          >
            <span class="grip">&#9776;</span>
            {item.text}
          </div>
        {/each}
        {#if listA.length === 0}
          <div class="empty-msg" in:fade>Drop items here</div>
        {/if}
      </div>

      <div class="arrow">&harr;</div>

      <div
        class="drop-container"
        ondragover={(e) => handleDragOver(e, listB.length, 'b')}
        ondrop={(e) => handleDrop(e, 'b')}
        role="list"
      >
        <h3>Container B</h3>
        {#each listB as item, i (item.id)}
          <div
            class="drag-item"
            class:drag-over={dragOverList === 'b' && dragOverIdx === i}
            draggable="true"
            ondragstart={(e) => handleDragStart(e, item, 'b')}
            ondragover={(e) => handleDragOver(e, i, 'b')}
            ondragend={handleDragEnd}
            animate:flip={{ duration: 250 }}
            style="border-left-color: {item.color}"
            role="listitem"
          >
            <span class="grip">&#9776;</span>
            {item.text}
          </div>
        {/each}
        {#if listB.length === 0}
          <div class="empty-msg" in:fade>Drop items here</div>
        {/if}
      </div>
    </div>
  </section>

  <section class="section">
    <h2>Sortable List</h2>
    <div class="sortable-container" role="list">
      {#each sortableList as item, i (item.id)}
        <div
          class="sortable-item"
          class:sort-over={sortOverIdx === i}
          class:sort-dragging={sortDragIdx === i}
          draggable="true"
          ondragstart={(e) => sortDragStart(e, i)}
          ondragover={(e) => sortDragOver(e, i)}
          ondrop={sortDrop}
          ondragend={sortDragEnd}
          animate:flip={{ duration: 300 }}
          role="listitem"
        >
          <span class="rank">#{item.rank}</span>
          <span class="grip">&#9776;</span>
          {item.text}
        </div>
      {/each}
    </div>
  </section>
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .sections {
    display: flex;
    flex-direction: column;
    gap: 32px;
    max-width: 800px;
  }

  .section h2 {
    font-size: 1.1rem;
    margin-bottom: 12px;
    color: var(--text-secondary);
  }

  .containers {
    display: flex;
    gap: 16px;
    align-items: flex-start;
  }

  .arrow {
    font-size: 1.5rem;
    color: var(--text-muted);
    padding-top: 60px;
  }

  .drop-container {
    flex: 1;
    background: var(--bg-secondary);
    border: 2px dashed var(--border-color);
    border-radius: var(--radius-md);
    padding: 16px;
    min-height: 200px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    transition: border-color var(--transition-fast);
  }

  .drop-container h3 {
    font-size: 0.9rem;
    color: var(--text-muted);
    margin-bottom: 4px;
  }

  .drag-item {
    padding: 12px 16px;
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-left: 4px solid;
    border-radius: var(--radius-sm);
    cursor: grab;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.9rem;
    transition: all var(--transition-fast);
  }

  .drag-item:active { cursor: grabbing; opacity: 0.7; }
  .drag-item.drag-over { border-top: 2px solid var(--accent-blue); }

  .grip {
    color: var(--text-muted);
    font-size: 0.8rem;
  }

  .empty-msg {
    color: var(--text-muted);
    font-size: 0.85rem;
    text-align: center;
    padding: 20px;
  }

  .sortable-container {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 400px;
  }

  .sortable-item {
    padding: 12px 16px;
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    cursor: grab;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 0.9rem;
    transition: all var(--transition-fast);
  }

  .sortable-item:active { cursor: grabbing; }
  .sortable-item.sort-over { border-top: 2px solid var(--accent-purple); }
  .sortable-item.sort-dragging { opacity: 0.4; }

  .rank {
    background: var(--accent-purple);
    color: #fff;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 700;
  }

  @media (max-width: 768px) {
    .containers { flex-direction: column; }
    .arrow { display: none; }
  }
</style>
