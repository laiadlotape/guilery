<script>
  import { slide, fade } from 'svelte/transition';

  let tree = $state([
    {
      id: 1, name: 'src', type: 'folder', expanded: true,
      children: [
        {
          id: 2, name: 'routes', type: 'folder', expanded: true,
          children: [
            { id: 3, name: '+page.svelte', type: 'file', children: [] },
            { id: 4, name: '+layout.svelte', type: 'file', children: [] },
            {
              id: 5, name: 'about', type: 'folder', expanded: false,
              children: [
                { id: 6, name: '+page.svelte', type: 'file', children: [] },
              ]
            },
          ]
        },
        {
          id: 7, name: 'lib', type: 'folder', expanded: false,
          children: [
            {
              id: 8, name: 'components', type: 'folder', expanded: false,
              children: [
                { id: 9, name: 'Button.svelte', type: 'file', children: [] },
                { id: 10, name: 'Modal.svelte', type: 'file', children: [] },
              ]
            },
            { id: 11, name: 'utils.ts', type: 'file', children: [] },
          ]
        },
        { id: 12, name: 'app.html', type: 'file', children: [] },
        { id: 13, name: 'app.css', type: 'file', children: [] },
      ]
    },
    { id: 14, name: 'package.json', type: 'file', children: [] },
    { id: 15, name: 'svelte.config.js', type: 'file', children: [] },
    { id: 16, name: 'tsconfig.json', type: 'file', children: [] },
  ]);

  let nextId = $state(17);
  let renamingId = $state(null);
  let renameText = $state('');
  let selectedId = $state(null);

  function toggleExpand(node) {
    if (node.type === 'folder') {
      node.expanded = !node.expanded;
    }
    selectedId = node.id;
  }

  function findParent(nodes, targetId) {
    for (const node of nodes) {
      if (node.children?.some(c => c.id === targetId)) return { parent: node, list: nodes };
      if (node.children) {
        const result = findParent(node.children, targetId);
        if (result) return result;
      }
    }
    return null;
  }

  function findNode(nodes, targetId) {
    for (const node of nodes) {
      if (node.id === targetId) return node;
      if (node.children) {
        const result = findNode(node.children, targetId);
        if (result) return result;
      }
    }
    return null;
  }

  function addItem(type) {
    if (!selectedId) return;
    const node = findNode(tree, selectedId);
    if (!node) return;

    const newItem = {
      id: nextId++,
      name: type === 'folder' ? 'new-folder' : 'new-file.ts',
      type,
      children: [],
      expanded: false,
    };

    if (node.type === 'folder') {
      node.children = [...(node.children || []), newItem];
      node.expanded = true;
    } else {
      const parentResult = findParent(tree, selectedId);
      if (parentResult) {
        parentResult.parent.children = [...parentResult.parent.children, newItem];
      } else {
        tree = [...tree, newItem];
      }
    }
    tree = [...tree];
    selectedId = newItem.id;
    startRename(newItem);
  }

  function deleteItem() {
    if (!selectedId) return;
    const parentResult = findParent(tree, selectedId);
    if (parentResult) {
      parentResult.parent.children = parentResult.parent.children.filter(c => c.id !== selectedId);
      tree = [...tree];
    } else {
      tree = tree.filter(n => n.id !== selectedId);
    }
    selectedId = null;
  }

  function startRename(node) {
    renamingId = node.id;
    renameText = node.name;
  }

  function finishRename() {
    if (!renameText.trim()) { renamingId = null; return; }
    const node = findNode(tree, renamingId);
    if (node) {
      node.name = renameText.trim();
      tree = [...tree];
    }
    renamingId = null;
  }

  function getIcon(node) {
    if (node.type === 'folder') return node.expanded ? '\u{1F4C2}' : '\u{1F4C1}';
    const ext = node.name.split('.').pop();
    const icons = { svelte: '\u{1F9E1}', ts: '\u{1F535}', js: '\u{1F7E1}', json: '\u{1F7E2}', css: '\u{1F7E3}', html: '\u{1F7E0}' };
    return icons[ext] || '\u{1F4C4}';
  }
</script>

<svelte:head>
  <title>Tree View - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Tree View</h1>
</div>

<div class="toolbar">
  <button class="tool-btn" onclick={() => addItem('file')} disabled={!selectedId}>+ File</button>
  <button class="tool-btn" onclick={() => addItem('folder')} disabled={!selectedId}>+ Folder</button>
  <button class="tool-btn" onclick={() => { const n = findNode(tree, selectedId); if (n) startRename(n); }} disabled={!selectedId}>Rename</button>
  <button class="tool-btn del" onclick={deleteItem} disabled={!selectedId}>Delete</button>
</div>

<div class="tree-wrapper">
  {#snippet renderTree(nodes, depth)}
    {#each nodes as node (node.id)}
      <div class="tree-node" style="padding-left: {depth * 20}px">
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="node-row"
          class:selected={selectedId === node.id}
          class:folder={node.type === 'folder'}
          onclick={() => toggleExpand(node)}
          ondblclick={() => startRename(node)}
        >
          {#if node.type === 'folder'}
            <span class="arrow" class:expanded={node.expanded}>{'\u25B6'}</span>
          {:else}
            <span class="arrow-placeholder"></span>
          {/if}
          <span class="node-icon">{getIcon(node)}</span>
          {#if renamingId === node.id}
            <!-- svelte-ignore a11y_autofocus -->
            <input
              class="rename-input"
              bind:value={renameText}
              onblur={finishRename}
              onkeydown={(e) => { if (e.key === 'Enter') finishRename(); if (e.key === 'Escape') { renamingId = null; } }}
              autofocus
              onclick={(e) => e.stopPropagation()}
            />
          {:else}
            <span class="node-name">{node.name}</span>
          {/if}
        </div>

        {#if node.type === 'folder' && node.expanded && node.children?.length}
          <div transition:slide={{ duration: 200 }}>
            {@render renderTree(node.children, depth + 1)}
          </div>
        {/if}
      </div>
    {/each}
  {/snippet}

  {@render renderTree(tree, 0)}
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .toolbar {
    display: flex;
    gap: 8px;
    margin-bottom: 16px;
    flex-wrap: wrap;
  }

  .tool-btn {
    padding: 6px 14px;
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
  }

  .tool-btn:disabled { opacity: 0.4; cursor: not-allowed; }
  .tool-btn.del { color: var(--accent-red); }

  .tree-wrapper {
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
    padding: 16px;
    max-width: 500px;
    font-family: var(--font-mono);
    font-size: 0.85rem;
  }

  .tree-node {
    user-select: none;
  }

  .node-row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    border-radius: 4px;
    cursor: pointer;
    transition: background var(--transition-fast);
  }

  .node-row:hover {
    background: var(--bg-tertiary);
  }

  .node-row.selected {
    background: rgba(74, 158, 255, 0.15);
    outline: 1px solid rgba(74, 158, 255, 0.3);
  }

  .arrow {
    font-size: 0.6rem;
    transition: transform 200ms;
    width: 12px;
    text-align: center;
    color: var(--text-muted);
  }

  .arrow.expanded {
    transform: rotate(90deg);
  }

  .arrow-placeholder {
    width: 12px;
  }

  .node-icon {
    font-size: 0.9rem;
  }

  .node-name {
    color: var(--text-primary);
  }

  .folder .node-name {
    font-weight: 600;
  }

  .rename-input {
    padding: 2px 6px;
    font-size: 0.85rem;
    font-family: var(--font-mono);
    width: 200px;
  }
</style>
