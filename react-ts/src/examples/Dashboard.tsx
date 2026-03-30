import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

interface StatCard {
  title: string
  value: number
  change: number
  color: string
  prefix?: string
  suffix?: string
}

function generateSparkline() {
  return Array.from({ length: 10 }, () => ({ v: Math.floor(Math.random() * 100) + 20 }))
}

function generateRevenueData() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return months.map((m) => ({ name: m, value: Math.floor(Math.random() * 50000) + 10000 }))
}

function generateCategoryData() {
  return [
    { name: 'Technology', value: Math.floor(Math.random() * 40) + 20 },
    { name: 'Marketing', value: Math.floor(Math.random() * 30) + 10 },
    { name: 'Sales', value: Math.floor(Math.random() * 25) + 10 },
    { name: 'Support', value: Math.floor(Math.random() * 20) + 5 },
    { name: 'Other', value: Math.floor(Math.random() * 15) + 5 },
  ]
}

const COLORS = ['#6c63ff', '#ff6b9d', '#00d2ff', '#4caf50', '#ff9800']

const activities = [
  { user: 'Alice', action: 'completed task', target: 'Dashboard redesign', time: '2m ago' },
  { user: 'Bob', action: 'pushed code to', target: 'main branch', time: '5m ago' },
  { user: 'Carol', action: 'reviewed', target: 'PR #142', time: '12m ago' },
  { user: 'Dave', action: 'deployed', target: 'v2.4.1', time: '18m ago' },
  { user: 'Eve', action: 'created issue', target: 'Bug report #89', time: '25m ago' },
  { user: 'Frank', action: 'merged', target: 'feature/auth', time: '32m ago' },
  { user: 'Grace', action: 'updated docs for', target: 'API reference', time: '45m ago' },
]

export default function Dashboard() {
  const [stats, setStats] = useState<StatCard[]>([
    { title: 'Revenue', value: 48250, change: 12.5, color: '#6c63ff', prefix: '$' },
    { title: 'Users', value: 3842, change: 8.2, color: '#00d2ff' },
    { title: 'Orders', value: 1267, change: -3.1, color: '#ff6b9d' },
    { title: 'Conversion', value: 4.8, change: 1.7, color: '#4caf50', suffix: '%' },
  ])
  const [sparklines, setSparklines] = useState(() => stats.map(() => generateSparkline()))
  const [revenueData, setRevenueData] = useState(generateRevenueData)
  const [categoryData, setCategoryData] = useState(generateCategoryData)

  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev) => prev.map((s) => ({
        ...s,
        value: s.suffix === '%'
          ? Math.round((s.value + (Math.random() - 0.5) * 0.5) * 10) / 10
          : Math.floor(s.value + (Math.random() - 0.5) * s.value * 0.05),
        change: Math.round((s.change + (Math.random() - 0.5) * 2) * 10) / 10,
      })))
      setSparklines((prev) => prev.map((sp) => [...sp.slice(1), { v: Math.floor(Math.random() * 100) + 20 }]))
      setRevenueData(generateRevenueData())
      setCategoryData(generateCategoryData())
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  const formatValue = (stat: StatCard) => {
    const v = stat.suffix === '%' ? stat.value.toFixed(1) : stat.value.toLocaleString()
    return `${stat.prefix || ''}${v}${stat.suffix || ''}`
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {stats.map((stat, i) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            style={{
              background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius)', padding: '20px', position: 'relative', overflow: 'hidden',
            }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: stat.color }} />
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>{stat.title}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: stat.color }}>{formatValue(stat)}</div>
            <div style={{ fontSize: 12, color: stat.change >= 0 ? '#4caf50' : '#f44336', marginBottom: 8 }}>
              {stat.change >= 0 ? '\u2191' : '\u2193'} {Math.abs(stat.change)}%
            </div>
            <ResponsiveContainer width="100%" height={40}>
              <LineChart data={sparklines[i]}>
                <Line type="monotone" dataKey="v" stroke={stat.color} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: 20 }}
        >
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Revenue Over Time</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={revenueData}>
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, color: '#e0e0ff' }} />
              <Line type="monotone" dataKey="value" stroke="#6c63ff" strokeWidth={2} dot={{ r: 3, fill: '#6c63ff' }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: 20 }}
        >
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Category Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" strokeWidth={2} stroke="#0f0f1a">
                {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, color: '#e0e0ff' }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
            {categoryData.map((cat, i) => (
              <div key={cat.name} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: COLORS[i] }} />
                {cat.name}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)', padding: 20 }}
      >
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Activity Feed</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {activities.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: i < activities.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: COLORS[i % COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                {a.user[0]}
              </div>
              <div style={{ flex: 1, fontSize: 13 }}>
                <strong>{a.user}</strong> {a.action} <span style={{ color: 'var(--accent-primary)' }}>{a.target}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', flexShrink: 0 }}>{a.time}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
