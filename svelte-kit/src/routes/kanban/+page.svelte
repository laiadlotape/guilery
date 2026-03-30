<script>
  import { flip } from 'svelte/animate';
  import { fade, fly } from 'svelte/transition';

  let columns = $state([
    {
      id: 'todo',
      title: 'To Do',
      color: '#4a9eff',
      cards: [
        { id: 1, text: 'Design landing page', priority: 'high' },
        { id: 2, text: 'Set up database', priority: 'medium' },
        { id: 3, text: 'Write API docs', priority: 'low' },
      ]
    },
    {
      id: 'progress',
      title: 'In Progress',
      color: '#f97316',
      cards: [
        { id: 4, text: 'Implement auth flow', priority: 'high' },
        { id: 5, text: 'Build user dashboard', priority: 'medium' },
      ]
    },
    {
      id: 'done',
      title: 'Done',
      color: '#22c55e',
      cards: [
        { id: 6, text: 'Project setup', priority: 'low' },
        { id: 7, text: 'Configure CI/CD', priority: 'medium' },
      ]
    },
  ]);

  let nextId = $state(8);
  let dragCard = $state(null);
  let dragColId = $state(null);
  let editingCard = $state(null);
  let editText = $state('');
  let showAddInput = $state(null);
  let addText = $state('');
  let addPriority = $state('medium');

  const priorityColors = { high: '#ef4444', medium: '#f97316', low: '#22c55e' };

  function handleDragStart(e, card, colId) {
    dragCard = card;
    dragColId = colId;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', card.id.toString());
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function handleDrop(e, targetColId) {
    e.preventDefault();
    if (!dragCard || dragColId === null) return;

    columns = columns.map(col => {
      if (col.id === dragColId) {
        return { ...col, cards: col.cards.filter(c => c.id !== dragCard.id) };
      }
      if (col.id === targetColId) {
        return { ...col, cards: [...col.cards, dragCard] };
      }
      return col;
    });

    dragCard = null;
    dragColId = null;
  }

  function addCard(colId) {
    if (!addText.trim()) return;
    columns = columns.map(col => {
      if (col.id === colId) {
        return { ...col, cards: [...col.cards, { id: nextId++, text: addText.trim(), priority: addPriority }] };
      }
      return col;
    });
    addText = '';
    addPriority = 'medium';
    showAddInput = null;
  }

  function deleteCard(colId, cardId) {
    columns = columns.map(col => {
      if (col.id === colId) {
        return { ...col, cards: col.cards.filter(c => c.id !== cardId) };
      }
      return col;
    });
  }

  function startEdit(card) {
    editingCard = card.id;
    editText = card.text;
  }

  function saveEdit(colId) {
    if (!editText.trim()) return;
    columns = columns.map(col => {
      if (col.id === colId) {
        return { ...col, cards: col.cards.map(c => c.id === editingCard ? { ...c, text: editText.trim() } : c) };
      }
      return col;
    });
    editingCard = null;
    editText = '';
  }

  function cancelEdit() {
    editingCard = null;
    editText = '';
  }
</script>

<svelte:head>
  <title>Kanban Board - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Kanban Board</h1>
</div>

<div class="kanban-board">
  {#each columns as col (col.id)}
    <div
      class="kanban-column"
      ondragover={handleDragOver}
      ondrop={(e) => handleDrop(e, col.id)}
    >
      <div class="column-header" style="border-color: {col.color}">
        <h3>{col.title}</h3>
        <span class="card-count">{col.cards.length}</span>
      </div>

      <div class="cards-list">
        {#each col.cards as card (card.id)}
          <div
            class="kanban-card"
            draggable="true"
            ondragstart={(e) => handleDragStart(e, card, col.id)}
            animate:flip={{ duration: 250 }}
            in:fly={{ y: 20, duration: 250 }}
          >
            {#if editingCard === card.id}
              <input
                class="edit-input"
                bind:value={editText}
                onkeydown={(e) => { if (e.key === 'Enter') saveEdit(col.id); if (e.key === 'Escape') cancelEdit(); }}
              />
              <div class="edit-actions">
                <button class="small-btn save" onclick={() => saveEdit(col.id)}>Save</button>
                <button class="small-btn" onclick={cancelEdit}>Cancel</button>
              </div>
            {:else}
              <div class="card-content">
                <span class="priority-dot" style="background: {priorityColors[card.priority]}"></span>
                <span class="card-text">{card.text}</span>
              </div>
              <div class="card-actions">
                <button class="icon-btn" onclick={() => startEdit(card)} title="Edit">&#9998;</button>
                <button class="icon-btn del" onclick={() => deleteCard(col.id, card.id)} title="Delete">&times;</button>
              </div>
            {/if}
          </div>
        {/each}
      </div>

      {#if showAddInput === col.id}
        <div class="add-form" in:slide>
          <input
            class="add-input"
            placeholder="Card title..."
            bind:value={addText}
            onkeydown={(e) => { if (e.key === 'Enter') addCard(col.id); }}
          />
          <select bind:value={addPriority} class="priority-select">
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <div class="add-actions">
            <button class="small-btn save" onclick={() => addCard(col.id)}>Add</button>
            <button class="small-btn" onclick={() => { showAddInput = null; addText = ''; }}>Cancel</button>
          </div>
        </div>
      {:else}
        <button class="add-card-btn" onclick={() => showAddInput = col.id}>+ Add Card</button>
      {/if}
    </div>
  {/each}
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .kanban-board {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding-bottom: 16px;
    min-height: calc(100vh - 220px);
  }

  .kanban-column {
    width: 320px;
    min-width: 280px;
    flex-shrink: 0;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: background var(--transition-fast);
  }

  .column-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 2px solid;
    padding-bottom: 10px;
  }

  .column-header h3 {
    font-size: 1rem;
    font-weight: 700;
  }

  .card-count {
    background: var(--bg-tertiary);
    padding: 2px 10px;
    border-radius: 10px;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .cards-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex: 1;
  }

  .kanban-card {
    background: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-sm);
    padding: 12px;
    cursor: grab;
    transition: all var(--transition-fast);
  }

  .kanban-card:hover {
    border-color: var(--border-hover);
    box-shadow: var(--shadow-sm);
  }

  .kanban-card:active { cursor: grabbing; }

  .card-content {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }

  .priority-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-top: 6px;
    flex-shrink: 0;
  }

  .card-text {
    font-size: 0.9rem;
    flex: 1;
  }

  .card-actions {
    display: flex;
    gap: 4px;
    margin-top: 8px;
    justify-content: flex-end;
    opacity: 0;
    transition: opacity var(--transition-fast);
  }

  .kanban-card:hover .card-actions { opacity: 1; }

  .icon-btn {
    background: var(--bg-tertiary);
    color: var(--text-muted);
    width: 26px;
    height: 26px;
    border-radius: 4px;
    font-size: 0.9rem;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .icon-btn.del:hover { color: var(--accent-red); }

  .edit-input, .add-input {
    width: 100%;
    padding: 8px;
    font-size: 0.85rem;
    margin-bottom: 6px;
  }

  .priority-select {
    width: 100%;
    padding: 6px 8px;
    font-size: 0.8rem;
    margin-bottom: 6px;
  }

  .edit-actions, .add-actions {
    display: flex;
    gap: 6px;
  }

  .small-btn {
    padding: 4px 12px;
    background: var(--bg-tertiary);
    color: var(--text-secondary);
    border-radius: 4px;
    font-size: 0.8rem;
  }

  .small-btn.save {
    background: var(--accent-blue);
    color: #fff;
  }

  .add-form {
    padding: 8px;
    background: var(--bg-card);
    border-radius: var(--radius-sm);
  }

  .add-card-btn {
    width: 100%;
    padding: 8px;
    background: transparent;
    color: var(--text-muted);
    border: 1px dashed var(--border-color);
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
  }

  .add-card-btn:hover {
    color: var(--text-primary);
    border-color: var(--border-hover);
  }
</style>
