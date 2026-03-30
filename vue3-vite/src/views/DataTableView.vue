<script setup lang="ts">
import { ref, computed } from 'vue'

interface Person {
  id: number
  name: string
  email: string
  role: string
  department: string
  status: 'active' | 'inactive' | 'pending'
  salary: number
}

const allData: Person[] = Array.from({ length: 60 }, (_, i) => {
  const names = ['Alice Johnson', 'Bob Smith', 'Carol Williams', 'David Brown', 'Emma Davis', 'Frank Miller', 'Grace Wilson', 'Henry Moore', 'Iris Taylor', 'Jack Anderson', 'Kate Thomas', 'Leo Martinez']
  const roles = ['Developer', 'Designer', 'Manager', 'Analyst', 'Engineer', 'Lead', 'Intern', 'Director']
  const depts = ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Product', 'Operations']
  const statuses: Person['status'][] = ['active', 'inactive', 'pending']
  return {
    id: i + 1,
    name: names[i % names.length] + (i >= names.length ? ` ${Math.floor(i / names.length) + 1}` : ''),
    email: `user${i + 1}@company.com`,
    role: roles[i % roles.length],
    department: depts[i % depts.length],
    status: statuses[i % 3],
    salary: 45000 + Math.floor(Math.random() * 80000),
  }
})

const search = ref('')
const sortKey = ref<keyof Person>('id')
const sortDir = ref<'asc' | 'desc'>('asc')
const page = ref(1)
const perPage = ref(10)
const selectedIds = ref<Set<number>>(new Set())

const filtered = computed(() => {
  const q = search.value.toLowerCase()
  return allData.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.email.toLowerCase().includes(q) ||
    p.role.toLowerCase().includes(q) ||
    p.department.toLowerCase().includes(q)
  )
})

const sorted = computed(() => {
  const data = [...filtered.value]
  data.sort((a, b) => {
    const va = a[sortKey.value]
    const vb = b[sortKey.value]
    const cmp = typeof va === 'string' ? va.localeCompare(vb as string) : (va as number) - (vb as number)
    return sortDir.value === 'asc' ? cmp : -cmp
  })
  return data
})

const totalPages = computed(() => Math.ceil(sorted.value.length / perPage.value))

const paginated = computed(() => {
  const start = (page.value - 1) * perPage.value
  return sorted.value.slice(start, start + perPage.value)
})

function toggleSort(key: keyof Person) {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDir.value = 'asc'
  }
}

function toggleSelect(id: number) {
  if (selectedIds.value.has(id)) {
    selectedIds.value.delete(id)
  } else {
    selectedIds.value.add(id)
  }
  selectedIds.value = new Set(selectedIds.value)
}

function toggleAll() {
  if (paginated.value.every(p => selectedIds.value.has(p.id))) {
    paginated.value.forEach(p => selectedIds.value.delete(p.id))
  } else {
    paginated.value.forEach(p => selectedIds.value.add(p.id))
  }
  selectedIds.value = new Set(selectedIds.value)
}

const allSelected = computed(() => paginated.value.length > 0 && paginated.value.every(p => selectedIds.value.has(p.id)))

function sortIndicator(key: keyof Person) {
  if (sortKey.value !== key) return ''
  return sortDir.value === 'asc' ? ' \u25B2' : ' \u25BC'
}

const statusColors: Record<string, string> = {
  active: '#4ade80',
  inactive: '#f87171',
  pending: '#fbbf24',
}

function formatSalary(n: number) {
  return '$' + n.toLocaleString()
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Data Table</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="table-controls">
      <input v-model="search" placeholder="Search..." class="search-input" @input="page = 1" />
      <span class="result-count">{{ filtered.length }} results | {{ selectedIds.size }} selected</span>
    </div>

    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th class="check-col">
              <input type="checkbox" :checked="allSelected" @change="toggleAll" />
            </th>
            <th @click="toggleSort('id')" class="sortable">ID{{ sortIndicator('id') }}</th>
            <th @click="toggleSort('name')" class="sortable">Name{{ sortIndicator('name') }}</th>
            <th @click="toggleSort('email')" class="sortable">Email{{ sortIndicator('email') }}</th>
            <th @click="toggleSort('role')" class="sortable">Role{{ sortIndicator('role') }}</th>
            <th @click="toggleSort('department')" class="sortable">Department{{ sortIndicator('department') }}</th>
            <th @click="toggleSort('status')" class="sortable">Status{{ sortIndicator('status') }}</th>
            <th @click="toggleSort('salary')" class="sortable">Salary{{ sortIndicator('salary') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, i) in paginated"
            :key="row.id"
            :class="{ selected: selectedIds.has(row.id), even: i % 2 === 0 }"
            @click="toggleSelect(row.id)"
          >
            <td class="check-col">
              <input type="checkbox" :checked="selectedIds.has(row.id)" @click.stop @change="toggleSelect(row.id)" />
            </td>
            <td>{{ row.id }}</td>
            <td class="name-cell">{{ row.name }}</td>
            <td>{{ row.email }}</td>
            <td>{{ row.role }}</td>
            <td>{{ row.department }}</td>
            <td>
              <span class="status-badge" :style="{ color: statusColors[row.status], background: statusColors[row.status] + '22' }">
                {{ row.status }}
              </span>
            </td>
            <td class="salary">{{ formatSalary(row.salary) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <button class="btn btn-secondary" :disabled="page <= 1" @click="page--">&larr; Prev</button>
      <div class="page-numbers">
        <button
          v-for="p in totalPages"
          :key="p"
          :class="['page-btn', { active: page === p }]"
          @click="page = p"
        >
          {{ p }}
        </button>
      </div>
      <button class="btn btn-secondary" :disabled="page >= totalPages" @click="page++">Next &rarr;</button>
    </div>
  </div>
</template>

<style scoped>
.table-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  gap: 16px;
  flex-wrap: wrap;
}

.search-input {
  width: 300px;
  max-width: 100%;
  padding: 10px 16px;
  font-size: 0.9rem;
}

.result-count {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.table-wrapper {
  overflow-x: auto;
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

thead {
  background: var(--bg-secondary);
}

th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: var(--text-secondary);
  border-bottom: 2px solid var(--border-color);
  white-space: nowrap;
  user-select: none;
}

th.sortable {
  cursor: pointer;
}

th.sortable:hover {
  color: var(--accent-primary);
}

td {
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color);
}

tr.even {
  background: rgba(255,255,255,0.02);
}

tr:hover {
  background: rgba(124,92,252,0.05);
}

tr.selected {
  background: rgba(124,92,252,0.1);
}

.check-col {
  width: 40px;
  text-align: center;
}

.name-cell {
  font-weight: 500;
}

.status-badge {
  font-size: 0.75rem;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
  text-transform: capitalize;
}

.salary {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-top: 20px;
  flex-wrap: wrap;
}

.page-numbers {
  display: flex;
  gap: 4px;
}

.page-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 0.85rem;
  cursor: pointer;
}

.page-btn.active {
  background: var(--accent-primary);
  color: white;
  border-color: var(--accent-primary);
}

.page-btn:hover:not(.active) {
  border-color: var(--accent-primary);
}

button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
