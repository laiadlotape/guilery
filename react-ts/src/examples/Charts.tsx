import { useState, useCallback } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts'

const COLORS = ['#6c63ff', '#ff6b9d', '#00d2ff', '#4caf50', '#ff9800', '#9c27b0', '#f44336', '#3f51b5']

function generateLineData() {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return months.map((m) => ({
    name: m,
    revenue: Math.floor(Math.random() * 5000) + 1000,
    profit: Math.floor(Math.random() * 3000) + 500,
    expenses: Math.floor(Math.random() * 2000) + 300,
  }))
}

function generateBarData() {
  const categories = ['Electronics', 'Clothing', 'Food', 'Books', 'Sports', 'Home']
  return categories.map((c) => ({
    name: c,
    sales: Math.floor(Math.random() * 800) + 200,
    returns: Math.floor(Math.random() * 100) + 10,
  }))
}

function generatePieData() {
  const items = ['React', 'Vue', 'Angular', 'Svelte', 'Solid', 'Others']
  const values = items.map(() => Math.floor(Math.random() * 40) + 10)
  const total = values.reduce((a, b) => a + b, 0)
  return items.map((name, i) => ({ name, value: Math.round((values[i] / total) * 100) }))
}

function generateAreaData() {
  return Array.from({ length: 20 }, (_, i) => ({
    day: `Day ${i + 1}`,
    users: Math.floor(Math.random() * 500) + 100,
    sessions: Math.floor(Math.random() * 800) + 200,
  }))
}

function generateScatterData() {
  return Array.from({ length: 30 }, () => ({
    x: Math.floor(Math.random() * 100),
    y: Math.floor(Math.random() * 100),
    z: Math.floor(Math.random() * 200) + 50,
  }))
}

const tabs = ['Line', 'Bar', 'Pie', 'Area', 'Scatter']

export default function Charts() {
  const [activeTab, setActiveTab] = useState(0)
  const [lineData, setLineData] = useState(generateLineData)
  const [barData, setBarData] = useState(generateBarData)
  const [pieData, setPieData] = useState(generatePieData)
  const [areaData, setAreaData] = useState(generateAreaData)
  const [scatterData, setScatterData] = useState(generateScatterData)

  const randomize = useCallback(() => {
    setLineData(generateLineData())
    setBarData(generateBarData())
    setPieData(generatePieData())
    setAreaData(generateAreaData())
    setScatterData(generateScatterData())
  }, [])

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '10px 20px', background: active ? 'var(--accent-primary)' : 'var(--bg-card)',
    border: `1px solid ${active ? 'var(--accent-primary)' : 'var(--border-color)'}`,
    color: '#e0e0ff', borderRadius: 8, cursor: 'pointer', fontWeight: active ? 700 : 400, fontSize: 14,
  })

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        {tabs.map((t, i) => (
          <button key={t} style={tabStyle(activeTab === i)} onClick={() => setActiveTab(i)}>{t}</button>
        ))}
        <button onClick={randomize} style={{ marginLeft: 'auto', background: 'var(--accent-secondary)' }}>
          Randomize Data
        </button>
      </div>
      <div style={{ background: 'var(--bg-card)', borderRadius: 'var(--radius)', padding: 24, border: '1px solid var(--border-color)' }}>
        {activeTab === 0 && (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
              <XAxis dataKey="name" stroke="#8888aa" />
              <YAxis stroke="#8888aa" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, color: '#e0e0ff' }} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#6c63ff" strokeWidth={2} dot={{ r: 4 }} animationDuration={800} />
              <Line type="monotone" dataKey="profit" stroke="#4caf50" strokeWidth={2} dot={{ r: 4 }} animationDuration={800} />
              <Line type="monotone" dataKey="expenses" stroke="#ff6b9d" strokeWidth={2} dot={{ r: 4 }} animationDuration={800} />
            </LineChart>
          </ResponsiveContainer>
        )}
        {activeTab === 1 && (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
              <XAxis dataKey="name" stroke="#8888aa" />
              <YAxis stroke="#8888aa" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, color: '#e0e0ff' }} />
              <Legend />
              <Bar dataKey="sales" fill="#6c63ff" radius={[4, 4, 0, 0]} animationDuration={800} />
              <Bar dataKey="returns" fill="#ff6b9d" radius={[4, 4, 0, 0]} animationDuration={800} />
            </BarChart>
          </ResponsiveContainer>
        )}
        {activeTab === 2 && (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={150} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}
                animationDuration={800} strokeWidth={2} stroke="#0f0f1a">
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, color: '#e0e0ff' }} />
            </PieChart>
          </ResponsiveContainer>
        )}
        {activeTab === 3 && (
          <ResponsiveContainer width="100%" height={400}>
            <AreaChart data={areaData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
              <XAxis dataKey="day" stroke="#8888aa" />
              <YAxis stroke="#8888aa" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, color: '#e0e0ff' }} />
              <Legend />
              <Area type="monotone" dataKey="users" stroke="#00d2ff" fill="#00d2ff33" animationDuration={800} />
              <Area type="monotone" dataKey="sessions" stroke="#ff9800" fill="#ff980033" animationDuration={800} />
            </AreaChart>
          </ResponsiveContainer>
        )}
        {activeTab === 4 && (
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2a4a" />
              <XAxis dataKey="x" stroke="#8888aa" name="X" />
              <YAxis dataKey="y" stroke="#8888aa" name="Y" />
              <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8, color: '#e0e0ff' }} cursor={{ strokeDasharray: '3 3' }} />
              <Scatter data={scatterData} fill="#6c63ff" animationDuration={800}>
                {scatterData.map((entry, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
