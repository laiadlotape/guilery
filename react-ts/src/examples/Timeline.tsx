import { useState } from 'react'
import { motion } from 'framer-motion'

interface TimelineEvent {
  id: number
  date: string
  title: string
  description: string
  category: 'work' | 'personal' | 'milestone' | 'education'
}

const categoryColors: Record<string, string> = {
  work: '#6c63ff',
  personal: '#ff6b9d',
  milestone: '#4caf50',
  education: '#00d2ff',
}

const categoryIcons: Record<string, string> = {
  work: '\u{1F4BC}',
  personal: '\u{1F3E0}',
  milestone: '\u{1F3C6}',
  education: '\u{1F393}',
}

const initialEvents: TimelineEvent[] = [
  { id: 1, date: '2024-01-15', title: 'Project Kickoff', description: 'Started the new React project with the team. Set up CI/CD pipeline and initial architecture.', category: 'work' },
  { id: 2, date: '2024-02-20', title: 'First Release', description: 'Launched v1.0 to production with core features. Received positive user feedback.', category: 'milestone' },
  { id: 3, date: '2024-03-10', title: 'React Course', description: 'Completed advanced React patterns course. Learned about compound components and render props.', category: 'education' },
  { id: 4, date: '2024-04-05', title: 'Team Offsite', description: 'Three-day team building event. Great bonding experience and strategic planning.', category: 'personal' },
  { id: 5, date: '2024-05-18', title: 'Performance Optimization', description: 'Reduced bundle size by 40% and improved LCP by 2 seconds.', category: 'work' },
  { id: 6, date: '2024-06-30', title: 'Promotion', description: 'Promoted to Senior Frontend Engineer. Leading a team of 4 developers.', category: 'milestone' },
  { id: 7, date: '2024-08-12', title: 'TypeScript Workshop', description: 'Attended a deep-dive workshop on advanced TypeScript generics and type inference.', category: 'education' },
  { id: 8, date: '2024-10-01', title: 'Product Launch', description: 'Major product launch with 50+ new features. 10K new users in the first week.', category: 'milestone' },
]

export default function Timeline() {
  const [events, setEvents] = useState(initialEvents)
  const [showForm, setShowForm] = useState(false)
  const [newDate, setNewDate] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newCat, setNewCat] = useState<TimelineEvent['category']>('work')
  const [nextId, setNextId] = useState(9)

  const addEvent = () => {
    if (!newDate || !newTitle) return
    const newEvent: TimelineEvent = {
      id: nextId,
      date: newDate,
      title: newTitle,
      description: newDesc,
      category: newCat,
    }
    const updated = [...events, newEvent].sort((a, b) => a.date.localeCompare(b.date))
    setEvents(updated)
    setNextId((n) => n + 1)
    setNewDate('')
    setNewTitle('')
    setNewDesc('')
    setShowForm(false)
  }

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {Object.entries(categoryColors).map(([cat, color]) => (
            <span key={cat} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </span>
          ))}
        </div>
        <button onClick={() => setShowForm(!showForm)} style={{ fontSize: 13, padding: '6px 16px' }}>
          {showForm ? 'Cancel' : '+ Add Event'}
        </button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{
            background: 'var(--bg-secondary)', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)',
            padding: 20, marginBottom: 32, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'hidden',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} style={{ colorScheme: 'dark' }} />
            <select value={newCat} onChange={(e) => setNewCat(e.target.value as TimelineEvent['category'])}
              style={{ background: 'var(--bg-card)' }}>
              <option value="work">Work</option>
              <option value="personal">Personal</option>
              <option value="milestone">Milestone</option>
              <option value="education">Education</option>
            </select>
          </div>
          <input placeholder="Event title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <textarea placeholder="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)}
            rows={2} style={{ resize: 'none' }} />
          <button onClick={addEvent} style={{ alignSelf: 'flex-start' }}>Add Event</button>
        </motion.div>
      )}

      <div style={{ position: 'relative' }}>
        <div style={{
          position: 'absolute', left: '50%', top: 0, bottom: 0, width: 2,
          background: 'var(--border-color)', transform: 'translateX(-50%)',
        }} />

        {events.map((event, i) => {
          const isLeft = i % 2 === 0
          const color = categoryColors[event.category]
          return (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5 }}
              style={{
                display: 'flex',
                justifyContent: isLeft ? 'flex-end' : 'flex-start',
                paddingLeft: isLeft ? 0 : '52%',
                paddingRight: isLeft ? '52%' : 0,
                marginBottom: 32,
                position: 'relative',
              }}
            >
              <div style={{
                position: 'absolute', left: '50%', top: 12, width: 16, height: 16,
                borderRadius: '50%', background: color, border: '3px solid var(--bg-primary)',
                transform: 'translateX(-50%)', zIndex: 2,
              }} />

              <div style={{
                background: 'var(--bg-secondary)', border: `1px solid ${color}44`,
                borderRadius: 'var(--radius)', padding: 16, width: '100%',
                borderLeft: isLeft ? 'none' : `3px solid ${color}`,
                borderRight: isLeft ? `3px solid ${color}` : 'none',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                  <span>{categoryIcons[event.category]}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{event.date}</span>
                  <span style={{
                    fontSize: 10, padding: '1px 8px', borderRadius: 10,
                    background: `${color}22`, color, fontWeight: 600, marginLeft: 'auto',
                  }}>
                    {event.category}
                  </span>
                </div>
                <h4 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{event.title}</h4>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{event.description}</p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
