import { useState } from 'react'

interface Card {
  id: string
  title: string
  description: string
  priority: 'low' | 'medium' | 'high'
}

interface Column {
  id: string
  title: string
  cards: Card[]
}

const priorityColors = { low: '#4caf50', medium: '#ff9800', high: '#f44336' }

const initialColumns: Column[] = [
  {
    id: 'todo', title: 'To Do', cards: [
      { id: 'c1', title: 'Research competitors', description: 'Analyze top 5 competitors in the market', priority: 'high' },
      { id: 'c2', title: 'Design landing page', description: 'Create wireframes and mockups', priority: 'medium' },
      { id: 'c3', title: 'Write documentation', description: 'API reference and getting started guide', priority: 'low' },
    ],
  },
  {
    id: 'progress', title: 'In Progress', cards: [
      { id: 'c4', title: 'Implement auth', description: 'OAuth2 + JWT token flow', priority: 'high' },
      { id: 'c5', title: 'Database schema', description: 'Design tables for user and project data', priority: 'medium' },
    ],
  },
  {
    id: 'done', title: 'Done', cards: [
      { id: 'c6', title: 'Project setup', description: 'Initialize repo with React + TypeScript', priority: 'low' },
    ],
  },
]

export default function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(initialColumns)
  const [draggedCard, setDraggedCard] = useState<{ card: Card; fromCol: string } | null>(null)
  const [editingCard, setEditingCard] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [cardCounter, setCardCounter] = useState(7)

  const handleDragStart = (card: Card, colId: string) => {
    setDraggedCard({ card, fromCol: colId })
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (targetColId: string) => {
    if (!draggedCard) return
    if (draggedCard.fromCol === targetColId) {
      setDraggedCard(null)
      return
    }
    setColumns((prev) => prev.map((col) => {
      if (col.id === draggedCard.fromCol) {
        return { ...col, cards: col.cards.filter((c) => c.id !== draggedCard.card.id) }
      }
      if (col.id === targetColId) {
        return { ...col, cards: [...col.cards, draggedCard.card] }
      }
      return col
    }))
    setDraggedCard(null)
  }

  const addCard = (colId: string) => {
    const id = `c${cardCounter}`
    setCardCounter((c) => c + 1)
    setColumns((prev) => prev.map((col) =>
      col.id === colId
        ? { ...col, cards: [...col.cards, { id, title: 'New Task', description: 'Description here', priority: 'medium' }] }
        : col
    ))
  }

  const deleteCard = (colId: string, cardId: string) => {
    setColumns((prev) => prev.map((col) =>
      col.id === colId ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) } : col
    ))
  }

  const startEdit = (card: Card) => {
    setEditingCard(card.id)
    setEditTitle(card.title)
    setEditDesc(card.description)
  }

  const saveEdit = (colId: string, cardId: string) => {
    setColumns((prev) => prev.map((col) =>
      col.id === colId
        ? { ...col, cards: col.cards.map((c) => c.id === cardId ? { ...c, title: editTitle, description: editDesc } : c) }
        : col
    ))
    setEditingCard(null)
  }

  const cyclePriority = (colId: string, cardId: string) => {
    const order: Card['priority'][] = ['low', 'medium', 'high']
    setColumns((prev) => prev.map((col) =>
      col.id === colId
        ? {
          ...col, cards: col.cards.map((c) =>
            c.id === cardId ? { ...c, priority: order[(order.indexOf(c.priority) + 1) % 3] } : c
          ),
        }
        : col
    ))
  }

  const colColors: Record<string, string> = { todo: '#6c63ff', progress: '#ff9800', done: '#4caf50' }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, minHeight: 'calc(100vh - 140px)' }}>
      {columns.map((col) => (
        <div
          key={col.id}
          onDragOver={handleDragOver}
          onDrop={() => handleDrop(col.id)}
          style={{
            background: 'var(--bg-secondary)', borderRadius: 'var(--radius)',
            border: '1px solid var(--border-color)', padding: 16, display: 'flex', flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: colColors[col.id] }} />
              {col.title}
              <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 400 }}>({col.cards.length})</span>
            </h3>
            <button onClick={() => addCard(col.id)} style={{ fontSize: 11, padding: '3px 10px', background: 'var(--bg-card)' }}>+</button>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, minHeight: 100 }}>
            {col.cards.map((card) => (
              <div
                key={card.id}
                draggable
                onDragStart={() => handleDragStart(card, col.id)}
                style={{
                  background: 'var(--bg-card)', borderRadius: 8, padding: 12,
                  border: '1px solid var(--border-color)', cursor: 'grab',
                  borderLeft: `3px solid ${priorityColors[card.priority]}`,
                  opacity: draggedCard?.card.id === card.id ? 0.4 : 1,
                  transition: 'opacity 0.2s',
                }}
              >
                {editingCard === card.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                      style={{ fontSize: 13, padding: '4px 8px' }} />
                    <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)}
                      rows={2} style={{ fontSize: 12, padding: '4px 8px', resize: 'none' }} />
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button onClick={() => saveEdit(col.id, card.id)} style={{ fontSize: 11, padding: '2px 8px' }}>Save</button>
                      <button onClick={() => setEditingCard(null)} style={{ fontSize: 11, padding: '2px 8px', background: 'var(--bg-secondary)' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{card.title}</div>
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                        <button onClick={() => startEdit(card)} style={{ fontSize: 10, padding: '1px 6px', background: 'var(--bg-secondary)', lineHeight: 1.4 }}>Edit</button>
                        <button onClick={() => deleteCard(col.id, card.id)} style={{ fontSize: 10, padding: '1px 6px', background: 'var(--danger)', lineHeight: 1.4 }}>X</button>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{card.description}</div>
                    <div style={{ marginTop: 8 }}>
                      <span
                        onClick={() => cyclePriority(col.id, card.id)}
                        style={{
                          fontSize: 10, padding: '2px 8px', borderRadius: 10,
                          background: `${priorityColors[card.priority]}22`,
                          color: priorityColors[card.priority],
                          cursor: 'pointer', fontWeight: 600,
                        }}
                      >
                        {card.priority.toUpperCase()}
                      </span>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
