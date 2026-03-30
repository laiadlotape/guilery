<script setup lang="ts">
import { ref, nextTick, onMounted } from 'vue'

interface Message {
  id: number
  text: string
  sender: 'user' | 'bot'
  timestamp: Date
}

const messages = ref<Message[]>([
  { id: 1, text: 'Hey there! Welcome to the chat demo.', sender: 'bot', timestamp: new Date(Date.now() - 60000) },
  { id: 2, text: 'This is a fully interactive chat interface built with Vue 3.', sender: 'bot', timestamp: new Date(Date.now() - 50000) },
  { id: 3, text: 'Try sending a message!', sender: 'bot', timestamp: new Date(Date.now() - 40000) },
])

const newMessage = ref('')
const isTyping = ref(false)
const chatContainer = ref<HTMLElement | null>(null)
let msgId = 4

const botResponses = [
  "That's interesting! Tell me more.",
  "I see what you mean. Vue 3 is pretty powerful!",
  "Great point! The Composition API makes things much cleaner.",
  "Have you tried the other demos in the gallery?",
  "TypeScript + Vue is a great combination!",
  "I'm just a simulated bot, but I appreciate the conversation!",
  "The reactive system in Vue 3 is really impressive.",
  "Did you know Vue Flow uses Vue 3's teleport feature?",
  "Vite makes development so fast!",
  "Check out the animations view -- it's really cool!",
]

function scrollToBottom() {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function sendMessage() {
  const text = newMessage.value.trim()
  if (!text) return

  messages.value.push({
    id: msgId++,
    text,
    sender: 'user',
    timestamp: new Date(),
  })
  newMessage.value = ''
  scrollToBottom()

  isTyping.value = true
  scrollToBottom()

  const delay = 1000 + Math.random() * 2000
  setTimeout(() => {
    isTyping.value = false
    const response = botResponses[Math.floor(Math.random() * botResponses.length)]
    messages.value.push({
      id: msgId++,
      text: response,
      sender: 'bot',
      timestamp: new Date(),
    })
    scrollToBottom()
  }, delay)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    sendMessage()
  }
}

onMounted(scrollToBottom)
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Chat Interface</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="chat-wrapper">
      <div class="chat-messages" ref="chatContainer">
        <TransitionGroup name="msg">
          <div
            v-for="msg in messages"
            :key="msg.id"
            :class="['message', msg.sender]"
          >
            <div class="bubble">
              <p>{{ msg.text }}</p>
              <span class="timestamp">{{ formatTime(msg.timestamp) }}</span>
            </div>
          </div>
        </TransitionGroup>

        <div v-if="isTyping" class="message bot">
          <div class="bubble typing-bubble">
            <div class="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <div class="chat-input-area">
        <input
          v-model="newMessage"
          @keydown="handleKeydown"
          placeholder="Type a message..."
          class="chat-input"
        />
        <button class="btn btn-primary send-btn" @click="sendMessage">
          Send
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-wrapper {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  display: flex;
  flex-direction: column;
  height: 600px;
  overflow: hidden;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.message {
  display: flex;
  max-width: 70%;
}

.message.user {
  align-self: flex-end;
}

.message.bot {
  align-self: flex-start;
}

.bubble {
  padding: 12px 16px;
  border-radius: 16px;
  position: relative;
  line-height: 1.4;
  font-size: 0.95rem;
}

.user .bubble {
  background: var(--accent-primary);
  color: white;
  border-bottom-right-radius: 4px;
}

.bot .bubble {
  background: var(--bg-tertiary);
  color: var(--text-primary);
  border-bottom-left-radius: 4px;
}

.timestamp {
  display: block;
  font-size: 0.7rem;
  margin-top: 4px;
  opacity: 0.6;
}

.typing-bubble {
  padding: 16px 20px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  align-items: center;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  background: var(--text-muted);
  border-radius: 50%;
  animation: typingBounce 1.4s ease-in-out infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typingBounce {
  0%, 60%, 100% { transform: translateY(0); }
  30% { transform: translateY(-6px); }
}

.chat-input-area {
  display: flex;
  gap: 8px;
  padding: 16px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-secondary);
}

.chat-input {
  flex: 1;
  padding: 12px 16px;
  font-size: 0.95rem;
}

.send-btn {
  padding: 12px 24px;
}

.msg-enter-active {
  transition: all 0.3s ease;
}
.msg-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.95);
}
</style>
