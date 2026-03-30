<script setup lang="ts">
import { ref, watch, computed } from 'vue'

interface ThemeConfig {
  bgPrimary: string
  bgSecondary: string
  bgCard: string
  textPrimary: string
  textSecondary: string
  accentPrimary: string
  accentSecondary: string
  borderColor: string
  borderRadius: number
  fontFamily: string
}

const presets: Record<string, ThemeConfig> = {
  dark: {
    bgPrimary: '#0f1117',
    bgSecondary: '#1a1b26',
    bgCard: '#1e1f33',
    textPrimary: '#e1e2e8',
    textSecondary: '#9ca0b0',
    accentPrimary: '#7c5cfc',
    accentSecondary: '#5eead4',
    borderColor: '#2e2f45',
    borderRadius: 12,
    fontFamily: 'Inter, sans-serif',
  },
  light: {
    bgPrimary: '#f5f5f7',
    bgSecondary: '#ffffff',
    bgCard: '#ffffff',
    textPrimary: '#1a1a2e',
    textSecondary: '#6b7280',
    accentPrimary: '#6366f1',
    accentSecondary: '#14b8a6',
    borderColor: '#e5e7eb',
    borderRadius: 12,
    fontFamily: 'Inter, sans-serif',
  },
  ocean: {
    bgPrimary: '#0a192f',
    bgSecondary: '#112240',
    bgCard: '#1d3557',
    textPrimary: '#ccd6f6',
    textSecondary: '#8892b0',
    accentPrimary: '#64ffda',
    accentSecondary: '#ffd166',
    borderColor: '#233554',
    borderRadius: 8,
    fontFamily: "'Fira Code', monospace",
  },
  forest: {
    bgPrimary: '#1a1c16',
    bgSecondary: '#2d321e',
    bgCard: '#3a4028',
    textPrimary: '#e0e5d0',
    textSecondary: '#a8b08a',
    accentPrimary: '#a3be8c',
    accentSecondary: '#ebcb8b',
    borderColor: '#4a5038',
    borderRadius: 16,
    fontFamily: "'Georgia', serif",
  },
}

const currentPreset = ref('dark')
const theme = ref<ThemeConfig>({ ...presets.dark })

const fonts = [
  'Inter, sans-serif',
  "'Fira Code', monospace",
  "'Georgia', serif",
  "'Courier New', monospace",
  "system-ui, sans-serif",
]

function applyPreset(name: string) {
  currentPreset.value = name
  theme.value = { ...presets[name] }
}

const cssOutput = computed(() => {
  return `:root {
  --bg-primary: ${theme.value.bgPrimary};
  --bg-secondary: ${theme.value.bgSecondary};
  --bg-card: ${theme.value.bgCard};
  --text-primary: ${theme.value.textPrimary};
  --text-secondary: ${theme.value.textSecondary};
  --accent-primary: ${theme.value.accentPrimary};
  --accent-secondary: ${theme.value.accentSecondary};
  --border-color: ${theme.value.borderColor};
  --border-radius: ${theme.value.borderRadius}px;
  --font-family: ${theme.value.fontFamily};
}`
})

const copied = ref(false)
function copyCSS() {
  navigator.clipboard.writeText(cssOutput.value)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Theme Editor</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="theme-layout">
      <!-- Controls -->
      <div class="controls-panel">
        <h3>Presets</h3>
        <div class="preset-grid">
          <button
            v-for="(_, name) in presets"
            :key="name"
            :class="['preset-btn', { active: currentPreset === name }]"
            @click="applyPreset(name)"
          >
            <span class="preset-dot" :style="{ background: presets[name].accentPrimary }"></span>
            {{ name.charAt(0).toUpperCase() + name.slice(1) }}
          </button>
        </div>

        <h3>Colors</h3>
        <div class="color-controls">
          <label>
            <span>Background Primary</span>
            <input type="color" v-model="theme.bgPrimary" />
          </label>
          <label>
            <span>Background Secondary</span>
            <input type="color" v-model="theme.bgSecondary" />
          </label>
          <label>
            <span>Card Background</span>
            <input type="color" v-model="theme.bgCard" />
          </label>
          <label>
            <span>Text Primary</span>
            <input type="color" v-model="theme.textPrimary" />
          </label>
          <label>
            <span>Text Secondary</span>
            <input type="color" v-model="theme.textSecondary" />
          </label>
          <label>
            <span>Accent Primary</span>
            <input type="color" v-model="theme.accentPrimary" />
          </label>
          <label>
            <span>Accent Secondary</span>
            <input type="color" v-model="theme.accentSecondary" />
          </label>
          <label>
            <span>Border Color</span>
            <input type="color" v-model="theme.borderColor" />
          </label>
        </div>

        <h3>Typography</h3>
        <select v-model="theme.fontFamily" class="font-select">
          <option v-for="f in fonts" :key="f" :value="f">{{ f }}</option>
        </select>

        <h3>Border Radius: {{ theme.borderRadius }}px</h3>
        <input type="range" v-model.number="theme.borderRadius" min="0" max="24" class="radius-slider" />

        <h3>Export CSS</h3>
        <pre class="css-output">{{ cssOutput }}</pre>
        <button class="btn btn-primary" style="width:100%;" @click="copyCSS">
          {{ copied ? 'Copied!' : 'Copy CSS Variables' }}
        </button>
      </div>

      <!-- Preview -->
      <div
        class="preview-panel"
        :style="{
          '--p-bg': theme.bgPrimary,
          '--p-bg2': theme.bgSecondary,
          '--p-card': theme.bgCard,
          '--p-text': theme.textPrimary,
          '--p-text2': theme.textSecondary,
          '--p-accent': theme.accentPrimary,
          '--p-accent2': theme.accentSecondary,
          '--p-border': theme.borderColor,
          '--p-radius': theme.borderRadius + 'px',
          '--p-font': theme.fontFamily,
          background: theme.bgPrimary,
          fontFamily: theme.fontFamily,
          color: theme.textPrimary,
          borderRadius: theme.borderRadius + 'px',
        }"
      >
        <h2 :style="{ color: theme.accentPrimary }">Live Preview</h2>

        <!-- Card -->
        <div class="p-card" :style="{ background: theme.bgCard, border: `1px solid ${theme.borderColor}`, borderRadius: theme.borderRadius + 'px' }">
          <h3 :style="{ color: theme.textPrimary }">Sample Card</h3>
          <p :style="{ color: theme.textSecondary }">This card demonstrates how your theme looks in practice with various elements.</p>
          <div class="p-btn-row">
            <button :style="{ background: theme.accentPrimary, color: '#fff', borderRadius: (theme.borderRadius / 2) + 'px' }" class="p-btn">Primary</button>
            <button :style="{ background: 'transparent', color: theme.accentSecondary, border: `1px solid ${theme.accentSecondary}`, borderRadius: (theme.borderRadius / 2) + 'px' }" class="p-btn">Secondary</button>
          </div>
        </div>

        <!-- Input -->
        <div class="p-card" :style="{ background: theme.bgCard, border: `1px solid ${theme.borderColor}`, borderRadius: theme.borderRadius + 'px' }">
          <h3 :style="{ color: theme.textPrimary }">Form Elements</h3>
          <input
            placeholder="Text input..."
            :style="{ background: theme.bgSecondary, color: theme.textPrimary, border: `1px solid ${theme.borderColor}`, borderRadius: (theme.borderRadius / 2) + 'px' }"
            class="p-input"
          />
          <div class="p-badges">
            <span :style="{ background: theme.accentPrimary + '22', color: theme.accentPrimary, borderRadius: '4px' }" class="p-badge">Badge 1</span>
            <span :style="{ background: theme.accentSecondary + '22', color: theme.accentSecondary, borderRadius: '4px' }" class="p-badge">Badge 2</span>
          </div>
        </div>

        <!-- List -->
        <div class="p-card" :style="{ background: theme.bgCard, border: `1px solid ${theme.borderColor}`, borderRadius: theme.borderRadius + 'px' }">
          <h3 :style="{ color: theme.textPrimary }">List Items</h3>
          <div
            v-for="i in 3"
            :key="i"
            class="p-list-item"
            :style="{ borderBottom: `1px solid ${theme.borderColor}` }"
          >
            <span :style="{ color: theme.textPrimary }">List item {{ i }}</span>
            <span :style="{ color: theme.textSecondary, fontSize: '0.8rem' }">Description text</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.theme-layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.controls-panel {
  width: 320px;
  flex-shrink: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 20px;
}

.controls-panel h3 {
  font-size: 0.85rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin: 16px 0 8px;
}

.controls-panel h3:first-child {
  margin-top: 0;
}

.preset-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.preset-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 0.85rem;
}

.preset-btn.active {
  border-color: var(--accent-primary);
  background: rgba(124,92,252,0.1);
}

.preset-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.color-controls {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.color-controls label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.color-controls input[type="color"] {
  width: 36px;
  height: 28px;
  padding: 2px;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid var(--border-color);
  background: transparent;
}

.font-select {
  width: 100%;
  padding: 8px;
  font-size: 0.85rem;
}

.radius-slider {
  width: 100%;
  accent-color: var(--accent-primary);
}

.css-output {
  font-size: 0.75rem;
  padding: 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow-x: auto;
  margin-bottom: 8px;
  color: var(--text-secondary);
  white-space: pre-wrap;
  max-height: 200px;
}

.preview-panel {
  flex: 1;
  padding: 24px;
  border: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: all 0.3s ease;
}

.preview-panel h2 {
  font-size: 1.3rem;
  font-weight: 700;
}

.p-card {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.p-card h3 {
  font-size: 1rem;
  font-weight: 600;
}

.p-card p {
  font-size: 0.9rem;
  line-height: 1.5;
}

.p-btn-row {
  display: flex;
  gap: 8px;
}

.p-btn {
  padding: 8px 20px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  border: none;
}

.p-input {
  width: 100%;
  padding: 10px 14px;
  font-size: 0.9rem;
  border: none;
  outline: none;
}

.p-badges {
  display: flex;
  gap: 8px;
}

.p-badge {
  padding: 4px 12px;
  font-size: 0.8rem;
  font-weight: 500;
}

.p-list-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
}

.p-list-item:last-child {
  border-bottom: none !important;
}

@media (max-width: 800px) {
  .theme-layout {
    flex-direction: column;
  }
  .controls-panel {
    width: 100%;
  }
}
</style>
