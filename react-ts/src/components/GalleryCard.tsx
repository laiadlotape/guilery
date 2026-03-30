import { useState } from 'react'

interface GalleryCardProps {
  icon: string
  title: string
  description: string
  color: string
}

export default function GalleryCard({ icon, title, description, color }: GalleryCardProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered
          ? `linear-gradient(135deg, ${color}22, ${color}11)`
          : 'var(--bg-card)',
        border: `1px solid ${hovered ? color : 'var(--border-color)'}`,
        borderRadius: 'var(--radius)',
        padding: '28px 24px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        transform: hovered ? 'translateY(-6px) scale(1.02)' : 'translateY(0) scale(1)',
        boxShadow: hovered ? `0 12px 40px ${color}33` : 'var(--shadow)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: `linear-gradient(90deg, ${color}, transparent)`,
          opacity: hovered ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />
      <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>{icon}</div>
      <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px', color: hovered ? color : 'var(--text-primary)' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
        {description}
      </p>
      <div
        style={{
          marginTop: '16px',
          fontSize: '0.85rem',
          color: color,
          fontWeight: 600,
          opacity: hovered ? 1 : 0.6,
          transition: 'opacity 0.3s',
        }}
      >
        Explore {'\u2192'}
      </div>
    </div>
  )
}
