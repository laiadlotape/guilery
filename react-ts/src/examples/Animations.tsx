import { useState } from 'react'
import { motion, useScroll, useTransform, AnimatePresence, Reorder } from 'framer-motion'

function BouncingBall() {
  return (
    <div style={{ height: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <motion.div
        style={{ width: 50, height: 50, borderRadius: '50%', background: 'linear-gradient(135deg, #6c63ff, #00d2ff)' }}
        animate={{ y: [0, -120, 0] }}
        transition={{ duration: 0.8, repeat: Infinity, type: 'spring', stiffness: 300, damping: 10 }}
      />
    </div>
  )
}

function MorphingShapes() {
  const [shape, setShape] = useState(0)
  const shapes = [
    { borderRadius: '50%', rotate: 0 },
    { borderRadius: '10%', rotate: 45 },
    { borderRadius: '50% 0% 50% 0%', rotate: 0 },
  ]
  const colors = ['#ff6b9d', '#6c63ff', '#4caf50']

  return (
    <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
      <motion.div
        style={{ width: 80, height: 80, background: colors[shape], cursor: 'pointer' }}
        animate={shapes[shape]}
        transition={{ duration: 0.5, type: 'spring' }}
        onClick={() => setShape((s) => (s + 1) % 3)}
      />
      <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Click to morph</span>
    </div>
  )
}

function StaggeredList() {
  const [show, setShow] = useState(true)
  const items = ['First item', 'Second item', 'Third item', 'Fourth item', 'Fifth item']

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <button onClick={() => setShow(!show)} style={{ alignSelf: 'flex-start', fontSize: 12, padding: '4px 12px' }}>
        {show ? 'Hide' : 'Show'} List
      </button>
      <AnimatePresence>
        {show && items.map((item, i) => (
          <motion.div
            key={item}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ delay: i * 0.1 }}
            style={{ padding: '8px 14px', background: 'var(--bg-card)', borderRadius: 8, fontSize: 13, border: '1px solid var(--border-color)' }}
          >
            {item}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

function DragReorder() {
  const [items, setItems] = useState(['Red', 'Orange', 'Yellow', 'Green', 'Blue'])
  const colors: Record<string, string> = { Red: '#f44336', Orange: '#ff9800', Yellow: '#ffeb3b', Green: '#4caf50', Blue: '#2196f3' }

  return (
    <Reorder.Group axis="y" values={items} onReorder={setItems} style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
      {items.map((item) => (
        <Reorder.Item key={item} value={item} style={{ padding: '8px 14px', background: `${colors[item]}33`, border: `1px solid ${colors[item]}`, borderRadius: 8, cursor: 'grab', fontSize: 13, color: '#e0e0ff' }}>
          {item}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  )
}

function ScrollFadeIn() {
  const items = Array.from({ length: 4 }, (_, i) => `Scroll item ${i + 1}`)

  return (
    <div style={{ maxHeight: 200, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((item, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: '-20px' }}
          transition={{ duration: 0.4, delay: i * 0.05 }}
          style={{ padding: '12px 16px', background: 'var(--bg-card)', borderRadius: 8, border: '1px solid var(--border-color)', fontSize: 13 }}
        >
          {item}
        </motion.div>
      ))}
    </div>
  )
}

function AnimatedCounter() {
  const [count, setCount] = useState(0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <motion.div
        key={count}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ fontSize: 48, fontWeight: 800, color: 'var(--accent-primary)' }}
      >
        {count}
      </motion.div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={() => setCount((c) => c - 1)} style={{ fontSize: 12, padding: '4px 14px', background: 'var(--danger)' }}>-</button>
        <button onClick={() => setCount(0)} style={{ fontSize: 12, padding: '4px 14px', background: 'var(--bg-card)' }}>Reset</button>
        <button onClick={() => setCount((c) => c + 1)} style={{ fontSize: 12, padding: '4px 14px' }}>+</button>
      </div>
    </div>
  )
}

function PulsingCircle() {
  return (
    <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div
        style={{ width: 80, height: 80, borderRadius: '50%', background: 'radial-gradient(circle, #ff6b9d, #ff6b9d44)' }}
        animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

function PathDrawing() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <svg width="200" height="150" viewBox="0 0 200 150">
        <motion.path
          d="M10,80 Q52,10 95,80 T180,80"
          fill="transparent"
          stroke="#00d2ff"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
        />
        <motion.path
          d="M10,120 C40,60 80,140 120,80 S180,100 190,60"
          fill="transparent"
          stroke="#ff6b9d"
          strokeWidth="3"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: 0.5 }}
        />
      </svg>
    </div>
  )
}

const demos = [
  { title: 'Bouncing Ball', comp: <BouncingBall /> },
  { title: 'Morphing Shapes', comp: <MorphingShapes /> },
  { title: 'Staggered List', comp: <StaggeredList /> },
  { title: 'Drag to Reorder', comp: <DragReorder /> },
  { title: 'Scroll Fade-in', comp: <ScrollFadeIn /> },
  { title: 'Animated Counter', comp: <AnimatedCounter /> },
  { title: 'Pulsing Circle', comp: <PulsingCircle /> },
  { title: 'Path Drawing', comp: <PathDrawing /> },
]

export default function Animations() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
      {demos.map((d) => (
        <div key={d.title} style={{
          background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius)',
          padding: 20, display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent-primary)' }}>{d.title}</h3>
          {d.comp}
        </div>
      ))}
    </div>
  )
}
