import { useState, useRef, useEffect } from 'react'

interface Message {
  id: number
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
}

const botResponses = [
  "That's interesting! Tell me more.",
  "I see what you mean. Have you considered an alternative approach?",
  "Great question! Let me think about that for a moment...",
  "I completely agree with you on that point.",
  "That's a fascinating perspective. Here's what I think...",
  "Thanks for sharing! I have some thoughts on that.",
  "Absolutely! That makes perfect sense.",
  "Hmm, that's a tricky one. Let me break it down for you.",
  "I appreciate your input. Here's my take on it.",
  "Wonderful! That's exactly the right way to think about it.",
]

const commonEmojis = [
  '\u{1F600}', '\u{1F602}', '\u{1F60D}', '\u{1F914}', '\u{1F44D}', '\u{1F44B}', '\u{1F389}', '\u{1F525}',
  '\u{2764}\uFE0F', '\u{1F60E}', '\u{1F622}', '\u{1F4AA}', '\u{1F31F}', '\u{1F680}', '\u{1F3AF}', '\u{1F4A1}',
  '\u{1F44F}', '\u{1F609}', '\u{1F618}', '\u{1F917}', '\u{1F92F}', '\u{1F60A}', '\u{1F648}', '\u{1F4AF}',
]

function formatTime(d: Date) {
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, text: 'Hey there! Welcome to the chat demo.', sender: 'bot', timestamp: new Date(Date.now() - 60000) },
    { id: 2, text: 'Feel free to type a message below and I\'ll respond!', sender: 'bot', timestamp: new Date(Date.now() - 30000) },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [showEmojis, setShowEmojis] = useState(false)
  const [nextId, setNextId] = useState(3)
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages, typing])

  const sendMessage = () => {
    if (!input.trim()) return
    const userMsg: Message = { id: nextId, text: input.trim(), sender: 'user', timestamp: new Date() }
    setMessages((prev) => [...prev, userMsg])
    setNextId((n) => n + 1)
    setInput('')
    setShowEmojis(false)
    setTyping(true)

    const delay = 1000 + Math.random() * 2000
    setTimeout(() => {
      setTyping(false)
      const botMsg: Message = {
        id: nextId + 1,
        text: botResponses[Math.floor(Math.random() * botResponses.length)],
        sender: 'bot',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, botMsg])
      setNextId((n) => n + 1)
    }, delay)
  }

  const containerStyle: React.CSSProperties = {
    maxWidth: 600, margin: '0 auto', height: 'calc(100vh - 120px)',
    display: 'flex', flexDirection: 'column', background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', overflow: 'hidden',
  }

  const bubbleStyle = (isMine: boolean): React.CSSProperties => ({
    maxWidth: '75%', padding: '10px 16px', borderRadius: 16,
    background: isMine ? 'var(--accent-primary)' : 'var(--bg-card)',
    color: '#e0e0ff', alignSelf: isMine ? 'flex-end' : 'flex-start',
    borderBottomRightRadius: isMine ? 4 : 16,
    borderBottomLeftRadius: isMine ? 16 : 4,
    wordBreak: 'break-word',
  })

  return (
    <div style={containerStyle}>
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-color)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#4caf50' }} />
        Chat Bot
      </div>

      <div ref={chatRef} style={{ flex: 1, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start' }}>
            <div style={bubbleStyle(msg.sender === 'user')}>{msg.text}</div>
            <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 2, padding: '0 4px' }}>
              {formatTime(msg.timestamp)}
            </div>
          </div>
        ))}
        {typing && (
          <div style={{ ...bubbleStyle(false), display: 'flex', gap: 4, padding: '14px 20px' }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: '50%', background: 'var(--text-secondary)',
                animation: `bounce 1.4s infinite ease-in-out ${i * 0.16}s`,
              }} />
            ))}
          </div>
        )}
        <style>{`
          @keyframes bounce {
            0%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-8px); }
          }
        `}</style>
      </div>

      {showEmojis && (
        <div style={{
          padding: '8px 12px', borderTop: '1px solid var(--border-color)', display: 'grid',
          gridTemplateColumns: 'repeat(8, 1fr)', gap: 4, background: 'var(--bg-card)',
        }}>
          {commonEmojis.map((e) => (
            <button key={e} onClick={() => setInput((prev) => prev + e)}
              style={{ background: 'transparent', fontSize: 20, padding: 4, borderRadius: 4, cursor: 'pointer', border: 'none' }}>
              {e}
            </button>
          ))}
        </div>
      )}

      <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border-color)', display: 'flex', gap: 8 }}>
        <button onClick={() => setShowEmojis(!showEmojis)}
          style={{ background: 'var(--bg-card)', fontSize: 20, padding: '4px 10px', borderRadius: 8, flexShrink: 0 }}>
          {'\u{1F600}'}
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') sendMessage() }}
          placeholder="Type a message..."
          style={{ flex: 1, borderRadius: 20, padding: '8px 16px' }}
        />
        <button onClick={sendMessage} style={{ borderRadius: 20, padding: '8px 20px', flexShrink: 0 }}>
          Send
        </button>
      </div>
    </div>
  )
}
