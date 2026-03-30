<script setup lang="ts">
import { ref } from 'vue'

interface Card {
  id: number
  title: string
  priority: 'low' | 'medium' | 'high'
  description: string
}

interface Column {
  id: string
  title: string
  color: string
  cards: Card[]
}

let cardId = 10

const columns = ref<Column[]>([
  {
    id: 'todo',
    title: 'To Do',
    color: '#60a5fa',
    cards: [
      { id: 1, title: 'Design mockups', priority: 'high', description: 'Create Figma designs for the new landing page' },
      { id: 2, title: 'Setup CI/CD', priority: 'medium', description: 'Configure GitHub Actions for automated deployments' },
      { id: 3, title: 'Write unit tests', priority: 'low', description: 'Add tests for core business logic' },
    ],
  },
  {
    id: 'progress',
    title: 'In Progress',
    color: '#fbbf24',
    cards: [
      { id: 4, title: 'API integration', priority: 'high', description: 'Connect frontend to REST API endpoints' },
      { id: 5, title: 'Code review', priority: 'medium', description: 'Review pull requests from team members' },
    ],
  },
  {
    id: 'done',
    title: 'Done',
    color: '#4ade80',
    cards: [
      { id: 6, title: 'Project setup', priority: 'low', description: 'Initialize Vue 3 project with TypeScript' },
      { id: 7, title: 'Auth module', priority: 'high', description: 'Implement authentication flow with JWT' },
    ],
  },
])

const draggedCard = ref<Card | null>(null)
const dragSourceCol = ref<string | null>(null)
const dragOverCol = ref<string | null>(null)

const showAddForm = ref<string | null>(null)
const newCardTitle = ref('')
const newCardDesc = ref('')
const newCardPriority = ref<'low' | 'medium' | 'high'>('medium')

const editingCard = ref<Card | null>(null)
const editTitle = ref('')
const editDesc = ref('')

function onDragStart(card: Card, colId: string) {
  draggedCard.value = card
  dragSourceCol.value = colId
}

function onDragOver(e: DragEvent, colId: string) {
  e.preventDefault()
  dragOverCol.value = colId
}

function onDrop(colId: string) {
  if (!draggedCard.value || !dragSourceCol.value) return

  const srcCol = columns.value.find(c => c.id === dragSourceCol.value)
  const destCol = columns.value.find(c => c.id === colId)
  if (!srcCol || !destCol) return

  const idx = srcCol.cards.findIndex(c => c.id === draggedCard.value!.id)
  if (idx > -1) srcCol.cards.splice(idx, 1)
  destCol.cards.push(draggedCard.value)

  draggedCard.value = null
  dragSourceCol.value = null
  dragOverCol.value = null
}

function onDragEnd() {
  draggedCard.value = null
  dragSourceCol.value = null
  dragOverCol.value = null
}

function addCard(colId: string) {
  if (!newCardTitle.value.trim()) return
  const col = columns.value.find(c => c.id === colId)
  if (!col) return
  col.cards.push({
    id: cardId++,
    title: newCardTitle.value.trim(),
    description: newCardDesc.value.trim(),
    priority: newCardPriority.value,
  })
  newCardTitle.value = ''
  newCardDesc.value = ''
  newCardPriority.value = 'medium'
  showAddForm.value = null
}

function deleteCard(colId: string, cardIdx: number) {
  const col = columns.value.find(c => c.id === colId)
  if (col) col.cards.splice(cardIdx, 1)
}

function startEdit(card: Card) {
  editingCard.value = card
  editTitle.value = card.title
  editDesc.value = card.description
}

function saveEdit() {
  if (editingCard.value) {
    editingCard.value.title = editTitle.value
    editingCard.value.description = editDesc.value
    editingCard.value = null
  }
}

const priorityColors: Record<string, string> = {
  low: '#4ade80',
  medium: '#fbbf24',
  high: '#f87171',
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Kanban Board</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="kanban-board">
      <div
        v-for="col in columns"
        :key="col.id"
        class="kanban-column"
        :class="{ 'drag-over': dragOverCol === col.id }"
        @dragover="onDragOver($event, col.id)"
        @drop.prevent="onDrop(col.id)"
      >
        <div class="column-header" :style="{ borderColor: col.color }">
          <h3>{{ col.title }}</h3>
          <span class="card-count">{{ col.cards.length }}</span>
        </div>

        <TransitionGroup name="list" tag="div" class="cards-list">
          <div
            v-for="(card, ci) in col.cards"
            :key="card.id"
            class="kanban-card"
            :class="{ dragging: draggedCard?.id === card.id }"
            draggable="true"
            @dragstart="onDragStart(card, col.id)"
            @dragend="onDragEnd"
          >
            <div class="card-top">
              <span
                class="priority-badge"
                :style="{ background: priorityColors[card.priority] }"
              >
                {{ card.priority }}
              </span>
              <div class="card-actions">
                <button class="icon-btn" @click="startEdit(card)" title="Edit">&#9998;</button>
                <button class="icon-btn" @click="deleteCard(col.id, ci)" title="Delete">&times;</button>
              </div>
            </div>
            <h4>{{ card.title }}</h4>
            <p>{{ card.description }}</p>
          </div>
        </TransitionGroup>

        <div v-if="showAddForm === col.id" class="add-form">
          <input v-model="newCardTitle" placeholder="Card title" />
          <textarea v-model="newCardDesc" placeholder="Description" rows="2"></textarea>
          <select v-model="newCardPriority">
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <div class="btn-row">
            <button class="btn btn-primary" @click="addCard(col.id)">Add</button>
            <button class="btn btn-secondary" @click="showAddForm = null">Cancel</button>
          </div>
        </div>
        <button v-else class="add-card-btn" @click="showAddForm = col.id">+ Add Card</button>
      </div>
    </div>

    <!-- Edit Modal -->
    <Transition name="fade">
      <div v-if="editingCard" class="modal-overlay" @click.self="editingCard = null">
        <div class="modal">
          <h3>Edit Card</h3>
          <input v-model="editTitle" placeholder="Title" />
          <textarea v-model="editDesc" placeholder="Description" rows="3"></textarea>
          <div class="btn-row">
            <button class="btn btn-primary" @click="saveEdit">Save</button>
            <button class="btn btn-secondary" @click="editingCard = null">Cancel</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.kanban-board {
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding-bottom: 20px;
}

.kanban-column {
  min-width: 300px;
  flex: 1;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 16px;
  transition: all 0.3s ease;
}

.kanban-column.drag-over {
  border-color: var(--accent-primary);
  box-shadow: inset 0 0 0 1px var(--accent-primary);
}

.column-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid;
}

.column-header h3 {
  font-size: 1rem;
  font-weight: 600;
}

.card-count {
  background: var(--bg-tertiary);
  padding: 2px 10px;
  border-radius: 12px;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.cards-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 50px;
}

.kanban-card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 12px;
  cursor: grab;
  transition: all 0.2s ease;
}

.kanban-card:hover {
  border-color: var(--accent-primary);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.2);
}

.kanban-card.dragging {
  opacity: 0.4;
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.priority-badge {
  font-size: 0.7rem;
  padding: 2px 8px;
  border-radius: 4px;
  color: #0f1117;
  font-weight: 600;
  text-transform: uppercase;
}

.card-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s;
}

.kanban-card:hover .card-actions {
  opacity: 1;
}

.icon-btn {
  background: none;
  color: var(--text-muted);
  font-size: 1rem;
  padding: 2px 6px;
  border-radius: 4px;
}

.icon-btn:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.kanban-card h4 {
  font-size: 0.9rem;
  margin-bottom: 4px;
}

.kanban-card p {
  font-size: 0.8rem;
  color: var(--text-secondary);
  line-height: 1.4;
}

.add-form {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  padding: 12px;
  background: var(--bg-card);
  border-radius: 8px;
}

.add-form input, .add-form textarea, .add-form select {
  width: 100%;
  font-size: 0.85rem;
}

.btn-row {
  display: flex;
  gap: 8px;
}

.add-card-btn {
  width: 100%;
  margin-top: 12px;
  padding: 10px;
  background: transparent;
  border: 1px dashed var(--border-color);
  border-radius: 8px;
  color: var(--text-muted);
  font-size: 0.85rem;
}

.add-card-btn:hover {
  border-color: var(--accent-primary);
  color: var(--accent-primary);
  background: rgba(124,92,252,0.05);
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 24px;
  width: 400px;
  max-width: 90vw;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.modal h3 {
  font-size: 1.2rem;
}

.modal input, .modal textarea {
  width: 100%;
}
</style>
