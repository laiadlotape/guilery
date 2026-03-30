<script setup lang="ts">
import { ref, onMounted } from 'vue'
import GalleryCard from '../components/GalleryCard.vue'

const show = ref(false)
onMounted(() => { show.value = true })

const demos = [
  { title: 'Node Editor', description: 'Interactive node-based editor with drag, connect, and custom node types using Vue Flow.', icon: '\u2B21', to: '/node-editor', color: '#7c5cfc' },
  { title: 'Charts', description: 'Beautiful interactive charts with Chart.js - Line, Bar, Pie, Doughnut, Radar, and Scatter.', icon: '\u2593', to: '/charts', color: '#5eead4' },
  { title: 'Chat Interface', description: 'Real-time chat UI with message bubbles, typing indicator, and simulated bot responses.', icon: '\u2709', to: '/chat', color: '#f471b5' },
  { title: 'Animations', description: 'Vue transition system showcase with CSS animations, keyframes, and JS hooks.', icon: '\u2726', to: '/animations', color: '#fb923c' },
  { title: 'Drag & Drop', description: 'Native HTML5 drag and drop with sortable lists and multi-container transfers.', icon: '\u2B82', to: '/drag-drop', color: '#fbbf24' },
  { title: 'Canvas Drawing', description: 'HTML5 Canvas drawing app with brush, eraser, shapes, and PNG export.', icon: '\u270E', to: '/canvas', color: '#f87171' },
  { title: 'Kanban Board', description: 'Draggable task board with columns, priority badges, and smooth transitions.', icon: '\u2630', to: '/kanban', color: '#4ade80' },
  { title: 'Timeline', description: 'Vertical alternating timeline with color-coded categories and animated entrance.', icon: '\u23F3', to: '/timeline', color: '#60a5fa' },
  { title: 'Tree View', description: 'Recursive tree component with expand/collapse, add, delete, and rename.', icon: '\u2BA1', to: '/tree-view', color: '#a78bfa' },
  { title: 'Data Table', description: 'Feature-rich data table with sorting, search, pagination, and row selection.', icon: '\u2637', to: '/data-table', color: '#2dd4bf' },
  { title: 'Dashboard', description: 'Analytics dashboard with live-updating stats, charts, and activity feed.', icon: '\u25A3', to: '/dashboard', color: '#818cf8' },
  { title: 'Form Builder', description: 'Drag-and-drop form builder with live preview and JSON output.', icon: '\u2B1A', to: '/form-builder', color: '#fb7185' },
  { title: 'Theme Editor', description: 'Live theme customizer with color pickers, presets, and CSS variable export.', icon: '\u25D0', to: '/theme', color: '#facc15' },
]
</script>

<template>
  <div class="home">
    <header class="home-header">
      <h1>Vue 3 GUI Gallery</h1>
      <p>An interactive showcase of UI components and patterns built with Vue 3, TypeScript, and Vite</p>
    </header>
    <TransitionGroup
      name="stagger"
      tag="div"
      class="gallery-grid"
      appear
    >
      <GalleryCard
        v-for="(demo, i) in (show ? demos : [])"
        :key="demo.title"
        :title="demo.title"
        :description="demo.description"
        :icon="demo.icon"
        :to="demo.to"
        :color="demo.color"
        :style="{ transitionDelay: `${i * 60}ms` }"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.home {
  min-height: 100vh;
  padding: 48px 24px;
  max-width: 1200px;
  margin: 0 auto;
}

.home-header {
  text-align: center;
  margin-bottom: 48px;
}

.home-header h1 {
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary), var(--accent-pink));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 12px;
}

.home-header p {
  font-size: 1.1rem;
  color: var(--text-secondary);
  max-width: 600px;
  margin: 0 auto;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.stagger-enter-active {
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
}

.stagger-enter-from {
  opacity: 0;
  transform: translateY(30px) scale(0.95);
}

.stagger-leave-active {
  transition: all 0.3s ease;
}

.stagger-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style>
