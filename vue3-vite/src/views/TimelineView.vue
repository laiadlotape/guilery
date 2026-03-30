<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface TimelineEvent {
  id: number
  date: string
  title: string
  description: string
  category: 'work' | 'personal' | 'milestone' | 'release'
}

const categoryColors: Record<string, string> = {
  work: '#60a5fa',
  personal: '#4ade80',
  milestone: '#fbbf24',
  release: '#f471b5',
}

let eventId = 7
const events = ref<TimelineEvent[]>([
  { id: 1, date: '2024-01-15', title: 'Project Kickoff', description: 'Initial planning and requirements gathering for the new platform.', category: 'work' },
  { id: 2, date: '2024-03-01', title: 'First Prototype', description: 'Completed the first working prototype with core features.', category: 'milestone' },
  { id: 3, date: '2024-04-20', title: 'Team Retreat', description: 'Annual team building event in the mountains.', category: 'personal' },
  { id: 4, date: '2024-06-10', title: 'Beta Release', description: 'Launched beta version to selected users for testing.', category: 'release' },
  { id: 5, date: '2024-08-15', title: 'Performance Optimization', description: 'Major refactoring to improve load times by 60%.', category: 'work' },
  { id: 6, date: '2024-10-01', title: 'v1.0 Launch', description: 'Official public launch with all planned features.', category: 'release' },
])

const showForm = ref(false)
const newDate = ref('')
const newTitle = ref('')
const newDesc = ref('')
const newCategory = ref<TimelineEvent['category']>('work')
const visible = ref(false)

onMounted(() => { visible.value = true })

function addEvent() {
  if (!newTitle.value.trim() || !newDate.value) return
  events.value.push({
    id: eventId++,
    date: newDate.value,
    title: newTitle.value.trim(),
    description: newDesc.value.trim(),
    category: newCategory.value,
  })
  events.value.sort((a, b) => a.date.localeCompare(b.date))
  newTitle.value = ''
  newDesc.value = ''
  newDate.value = ''
  showForm.value = false
}

function removeEvent(id: number) {
  events.value = events.value.filter(e => e.id !== id)
}

function formatDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Timeline</h1>
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="btn btn-primary" @click="showForm = !showForm">{{ showForm ? 'Cancel' : '+ Add Event' }}</button>
        <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
      </div>
    </div>

    <Transition name="slide">
      <div v-if="showForm" class="add-form">
        <input v-model="newDate" type="date" />
        <input v-model="newTitle" placeholder="Event title" />
        <textarea v-model="newDesc" placeholder="Description" rows="2"></textarea>
        <select v-model="newCategory">
          <option value="work">Work</option>
          <option value="personal">Personal</option>
          <option value="milestone">Milestone</option>
          <option value="release">Release</option>
        </select>
        <button class="btn btn-primary" @click="addEvent">Add to Timeline</button>
      </div>
    </Transition>

    <div class="timeline">
      <div class="timeline-line"></div>
      <TransitionGroup name="list" tag="div">
        <div
          v-for="(evt, i) in (visible ? events : [])"
          :key="evt.id"
          :class="['timeline-item', i % 2 === 0 ? 'left' : 'right']"
          :style="{ transitionDelay: `${i * 100}ms` }"
        >
          <div class="timeline-dot" :style="{ background: categoryColors[evt.category] }"></div>
          <div class="timeline-card">
            <div class="card-header">
              <span class="category-tag" :style="{ background: categoryColors[evt.category] + '33', color: categoryColors[evt.category] }">
                {{ evt.category }}
              </span>
              <button class="remove-btn" @click="removeEvent(evt.id)">&times;</button>
            </div>
            <time>{{ formatDate(evt.date) }}</time>
            <h3>{{ evt.title }}</h3>
            <p>{{ evt.description }}</p>
          </div>
        </div>
      </TransitionGroup>
    </div>
  </div>
</template>

<style scoped>
.add-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  margin-bottom: 24px;
}

.add-form input, .add-form textarea, .add-form select {
  flex: 1;
  min-width: 150px;
}

.timeline {
  position: relative;
  padding: 20px 0;
  max-width: 900px;
  margin: 0 auto;
}

.timeline-line {
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--border-color);
  transform: translateX(-50%);
}

.timeline-item {
  display: flex;
  position: relative;
  margin-bottom: 32px;
  width: 50%;
}

.timeline-item.left {
  justify-content: flex-end;
  padding-right: 40px;
  align-self: flex-start;
}

.timeline-item.right {
  justify-content: flex-start;
  padding-left: 40px;
  margin-left: 50%;
}

.timeline-dot {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  top: 20px;
  border: 3px solid var(--bg-primary);
  z-index: 1;
}

.timeline-item.left .timeline-dot {
  right: -8px;
}

.timeline-item.right .timeline-dot {
  left: -8px;
}

.timeline-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 16px;
  width: 100%;
  max-width: 350px;
  transition: all 0.3s ease;
}

.timeline-card:hover {
  border-color: var(--accent-primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.category-tag {
  font-size: 0.7rem;
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
  text-transform: uppercase;
}

.remove-btn {
  background: none;
  color: var(--text-muted);
  font-size: 1.2rem;
  padding: 0 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.timeline-card:hover .remove-btn {
  opacity: 1;
}

.remove-btn:hover {
  color: var(--accent-red);
}

time {
  display: block;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-bottom: 4px;
}

.timeline-card h3 {
  font-size: 1rem;
  margin-bottom: 6px;
}

.timeline-card p {
  font-size: 0.85rem;
  color: var(--text-secondary);
  line-height: 1.4;
}

@media (max-width: 700px) {
  .timeline-line { left: 20px; }
  .timeline-item,
  .timeline-item.left,
  .timeline-item.right {
    width: 100%;
    margin-left: 0;
    padding-left: 50px;
    padding-right: 0;
    justify-content: flex-start;
  }
  .timeline-item.left .timeline-dot,
  .timeline-item.right .timeline-dot {
    left: 12px;
    right: auto;
  }
}

.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
