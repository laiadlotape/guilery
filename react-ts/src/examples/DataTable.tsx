import { useState, useMemo } from 'react'

interface Person {
  id: number
  name: string
  email: string
  role: string
  status: 'active' | 'inactive' | 'pending'
  date: string
}

const roles = ['Engineer', 'Designer', 'Manager', 'Analyst', 'Director', 'Intern', 'Lead', 'VP']
const statuses: Person['status'][] = ['active', 'inactive', 'pending']
const firstNames = ['Alice', 'Bob', 'Carol', 'Dave', 'Eve', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack', 'Karen', 'Leo', 'Mia', 'Noah', 'Olivia', 'Paul', 'Quinn', 'Rose', 'Sam', 'Tina', 'Uma', 'Victor', 'Wendy', 'Xander', 'Yara', 'Zack']
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White']

function generateData(): Person[] {
  return Array.from({ length: 60 }, (_, i) => {
    const first = firstNames[i % firstNames.length]
    const last = lastNames[i % lastNames.length]
    const month = String(((i * 3) % 12) + 1).padStart(2, '0')
    const day = String((i % 28) + 1).padStart(2, '0')
    return {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@example.com`,
      role: roles[i % roles.length],
      status: statuses[i % 3],
      date: `2024-${month}-${day}`,
    }
  })
}

const statusColors: Record<string, string> = {
  active: '#4caf50',
  inactive: '#f44336',
  pending: '#ff9800',
}

export default function DataTable() {
  const data = useMemo(generateData, [])
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<keyof Person>('id')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const perPage = 10

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return data.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.email.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q) ||
      p.status.includes(q)
    )
  }, [data, search])

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const aVal = a[sortKey]
      const bVal = b[sortKey]
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      }
      return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number)
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.ceil(sorted.length / perPage)
  const pageData = sorted.slice(page * perPage, (page + 1) * perPage)

  const handleSort = (key: keyof Person) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    const ids = pageData.map((p) => p.id)
    const allSelected = ids.every((id) => selected.has(id))
    setSelected((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => { if (allSelected) next.delete(id); else next.add(id) })
      return next
    })
  }

  const sortIcon = (key: keyof Person) => {
    if (sortKey !== key) return ' \u2195'
    return sortDir === 'asc' ? ' \u2191' : ' \u2193'
  }

  const thStyle: React.CSSProperties = {
    padding: '10px 14px', textAlign: 'left', cursor: 'pointer', fontWeight: 700, fontSize: 13,
    borderBottom: '2px solid var(--border-color)', userSelect: 'none', whiteSpace: 'nowrap',
    background: 'var(--bg-secondary)', position: 'sticky', top: 0,
  }

  const tdStyle: React.CSSProperties = {
    padding: '10px 14px', fontSize: 13, borderBottom: '1px solid var(--border-color)',
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <input
          placeholder="Search by name, email, role, or status..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0) }}
          style={{ width: 350, maxWidth: '100%' }}
        />
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {selected.size > 0 && `${selected.size} selected | `}
          {sorted.length} results
        </span>
      </div>

      <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: 40, cursor: 'default' }}>
                <input type="checkbox" checked={pageData.length > 0 && pageData.every((p) => selected.has(p.id))}
                  onChange={toggleAll} style={{ accentColor: 'var(--accent-primary)' }} />
              </th>
              <th style={thStyle} onClick={() => handleSort('id')}>ID{sortIcon('id')}</th>
              <th style={thStyle} onClick={() => handleSort('name')}>Name{sortIcon('name')}</th>
              <th style={thStyle} onClick={() => handleSort('email')}>Email{sortIcon('email')}</th>
              <th style={thStyle} onClick={() => handleSort('role')}>Role{sortIcon('role')}</th>
              <th style={thStyle} onClick={() => handleSort('status')}>Status{sortIcon('status')}</th>
              <th style={thStyle} onClick={() => handleSort('date')}>Date{sortIcon('date')}</th>
            </tr>
          </thead>
          <tbody>
            {pageData.map((person, i) => (
              <tr key={person.id} style={{
                background: selected.has(person.id) ? 'var(--accent-primary)11' : i % 2 === 0 ? 'transparent' : 'var(--bg-secondary)22',
                transition: 'background 0.15s',
              }}>
                <td style={tdStyle}>
                  <input type="checkbox" checked={selected.has(person.id)}
                    onChange={() => toggleSelect(person.id)} style={{ accentColor: 'var(--accent-primary)' }} />
                </td>
                <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{person.id}</td>
                <td style={{ ...tdStyle, fontWeight: 600 }}>{person.name}</td>
                <td style={{ ...tdStyle, color: 'var(--accent-tertiary)' }}>{person.email}</td>
                <td style={tdStyle}>{person.role}</td>
                <td style={tdStyle}>
                  <span style={{
                    fontSize: 11, padding: '2px 10px', borderRadius: 10,
                    background: `${statusColors[person.status]}22`,
                    color: statusColors[person.status], fontWeight: 600,
                  }}>
                    {person.status}
                  </span>
                </td>
                <td style={{ ...tdStyle, color: 'var(--text-secondary)' }}>{person.date}</td>
              </tr>
            ))}
            {pageData.length === 0 && (
              <tr>
                <td colSpan={7} style={{ ...tdStyle, textAlign: 'center', padding: 40, color: 'var(--text-secondary)' }}>
                  No results found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          Page {page + 1} of {totalPages || 1}
        </span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => setPage(0)} disabled={page === 0}
            style={{ fontSize: 12, padding: '4px 10px', background: 'var(--bg-card)', opacity: page === 0 ? 0.4 : 1 }}>First</button>
          <button onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}
            style={{ fontSize: 12, padding: '4px 10px', background: 'var(--bg-card)', opacity: page === 0 ? 0.4 : 1 }}>Prev</button>
          <button onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page >= totalPages - 1}
            style={{ fontSize: 12, padding: '4px 10px', background: 'var(--bg-card)', opacity: page >= totalPages - 1 ? 0.4 : 1 }}>Next</button>
          <button onClick={() => setPage(totalPages - 1)} disabled={page >= totalPages - 1}
            style={{ fontSize: 12, padding: '4px 10px', background: 'var(--bg-card)', opacity: page >= totalPages - 1 ? 0.4 : 1 }}>Last</button>
        </div>
      </div>
    </div>
  )
}
