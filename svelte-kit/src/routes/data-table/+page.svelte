<script>
  import { fly, fade } from 'svelte/transition';

  const allData = Array.from({ length: 60 }, (_, i) => ({
    id: i + 1,
    name: ['Alice Johnson','Bob Smith','Carol White','David Brown','Eve Davis','Frank Miller','Grace Wilson','Henry Moore','Iris Taylor','Jack Anderson','Kate Thomas','Leo Jackson','Mia Harris','Noah Martin','Olivia Garcia','Paul Martinez','Quinn Robinson','Ruby Clark','Sam Rodriguez','Tina Lewis'][i % 20],
    email: `user${i + 1}@example.com`,
    role: ['Admin','Editor','Viewer','Manager','Developer'][i % 5],
    department: ['Engineering','Marketing','Sales','Design','Product','Support'][i % 6],
    status: ['Active','Inactive','Pending'][i % 3],
    joined: `202${(i % 4) + 1}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 28) + 1).padStart(2, '0')}`,
    salary: 50000 + (i * 1500) % 70000,
  }));

  let searchQuery = $state('');
  let sortCol = $state('id');
  let sortDir = $state(1);
  let page = $state(0);
  let pageSize = $state(10);
  let selectedRows = $state(new Set());
  let selectAll = $state(false);

  let filteredData = $derived.by(() => {
    let items = allData;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      items = items.filter(r =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q)
      );
    }
    items = [...items].sort((a, b) => {
      const va = a[sortCol];
      const vb = b[sortCol];
      if (typeof va === 'number') return (va - vb) * sortDir;
      return String(va).localeCompare(String(vb)) * sortDir;
    });
    return items;
  });

  let totalPages = $derived(Math.ceil(filteredData.length / pageSize));
  let pageData = $derived(filteredData.slice(page * pageSize, (page + 1) * pageSize));

  function sortBy(col) {
    if (sortCol === col) {
      sortDir = sortDir * -1;
    } else {
      sortCol = col;
      sortDir = 1;
    }
    page = 0;
  }

  function toggleRow(id) {
    const s = new Set(selectedRows);
    if (s.has(id)) s.delete(id); else s.add(id);
    selectedRows = s;
  }

  function toggleSelectAll() {
    if (selectAll) {
      selectedRows = new Set();
    } else {
      selectedRows = new Set(pageData.map(r => r.id));
    }
    selectAll = !selectAll;
  }

  function sortArrow(col) {
    if (sortCol !== col) return '';
    return sortDir === 1 ? ' \u25B2' : ' \u25BC';
  }

  const statusColors = { Active: 'var(--accent-green)', Inactive: 'var(--accent-red)', Pending: 'var(--accent-yellow)' };
  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    { key: 'department', label: 'Dept' },
    { key: 'status', label: 'Status' },
    { key: 'joined', label: 'Joined' },
    { key: 'salary', label: 'Salary' },
  ];
</script>

<svelte:head>
  <title>Data Table - GUI Gallery</title>
</svelte:head>

<div class="page-header">
  <a href="/">&larr; Back to Gallery</a>
  <h1>Data Table</h1>
</div>

<div class="table-controls">
  <input type="text" placeholder="Search by name, email, role..." bind:value={searchQuery} class="search-input" />
  <div class="table-info">
    <span>{filteredData.length} results</span>
    <span>{selectedRows.size} selected</span>
  </div>
</div>

<div class="table-wrapper">
  <table>
    <thead>
      <tr>
        <th class="checkbox-col">
          <input type="checkbox" checked={selectAll} onchange={toggleSelectAll} />
        </th>
        {#each columns as col}
          <th onclick={() => sortBy(col.key)} class="sortable">
            {col.label}{sortArrow(col.key)}
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each pageData as row, i (row.id)}
        <tr
          class:selected={selectedRows.has(row.id)}
          class:alt={i % 2 === 1}
          in:fade={{ duration: 150, delay: i * 20 }}
        >
          <td class="checkbox-col">
            <input type="checkbox" checked={selectedRows.has(row.id)} onchange={() => toggleRow(row.id)} />
          </td>
          <td class="id-col">{row.id}</td>
          <td class="name-col">{row.name}</td>
          <td>{row.email}</td>
          <td><span class="role-badge">{row.role}</span></td>
          <td>{row.department}</td>
          <td>
            <span class="status-badge" style="color: {statusColors[row.status]}">{row.status}</span>
          </td>
          <td>{row.joined}</td>
          <td class="salary-col">${row.salary.toLocaleString()}</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<div class="pagination">
  <button onclick={() => page = 0} disabled={page === 0}>&laquo;</button>
  <button onclick={() => page = Math.max(0, page - 1)} disabled={page === 0}>&lsaquo;</button>
  <span class="page-info">Page {page + 1} of {totalPages}</span>
  <button onclick={() => page = Math.min(totalPages - 1, page + 1)} disabled={page >= totalPages - 1}>&rsaquo;</button>
  <button onclick={() => page = totalPages - 1} disabled={page >= totalPages - 1}>&raquo;</button>
  <select bind:value={pageSize} onchange={() => page = 0} class="page-size-select">
    <option value={5}>5/page</option>
    <option value={10}>10/page</option>
    <option value={20}>20/page</option>
    <option value={50}>50/page</option>
  </select>
</div>

<style>
  .page-header { margin-bottom: 20px; }
  .page-header a { color: var(--text-secondary); font-size: 0.9rem; }
  .page-header h1 { font-size: 1.8rem; margin-top: 4px; }

  .table-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    flex-wrap: wrap;
    gap: 12px;
  }

  .search-input {
    width: 320px;
    max-width: 100%;
    padding: 10px 16px;
    font-size: 0.9rem;
  }

  .table-info {
    display: flex;
    gap: 16px;
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .table-wrapper {
    overflow-x: auto;
    border: 1px solid var(--border-color);
    border-radius: var(--radius-md);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.85rem;
  }

  thead {
    background: var(--bg-tertiary);
  }

  th {
    padding: 12px 16px;
    text-align: left;
    font-weight: 600;
    font-size: 0.8rem;
    color: var(--text-secondary);
    text-transform: uppercase;
    letter-spacing: 0.03em;
    white-space: nowrap;
    border-bottom: 1px solid var(--border-color);
  }

  th.sortable {
    cursor: pointer;
    user-select: none;
  }

  th.sortable:hover {
    color: var(--text-primary);
  }

  td {
    padding: 10px 16px;
    border-bottom: 1px solid var(--border-color);
    white-space: nowrap;
  }

  tr.alt {
    background: rgba(255, 255, 255, 0.015);
  }

  tr.selected {
    background: rgba(74, 158, 255, 0.08);
  }

  tr:hover {
    background: rgba(255, 255, 255, 0.03);
  }

  .checkbox-col {
    width: 40px;
    text-align: center;
  }

  .id-col {
    color: var(--text-muted);
    font-family: var(--font-mono);
    font-size: 0.8rem;
  }

  .name-col {
    font-weight: 600;
  }

  .role-badge {
    background: var(--bg-tertiary);
    padding: 2px 10px;
    border-radius: 8px;
    font-size: 0.75rem;
    font-weight: 600;
  }

  .status-badge {
    font-weight: 600;
    font-size: 0.8rem;
  }

  .salary-col {
    font-family: var(--font-mono);
    text-align: right;
  }

  .pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 16px;
    flex-wrap: wrap;
  }

  .pagination button {
    padding: 6px 12px;
    background: var(--bg-tertiary);
    color: var(--text-primary);
    border-radius: var(--radius-sm);
    font-size: 0.85rem;
  }

  .pagination button:disabled { opacity: 0.3; cursor: not-allowed; }

  .page-info {
    font-size: 0.85rem;
    color: var(--text-secondary);
    padding: 0 8px;
  }

  .page-size-select {
    padding: 6px 8px;
    font-size: 0.8rem;
    margin-left: 8px;
  }
</style>
