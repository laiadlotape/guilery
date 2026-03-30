<script setup lang="ts">
import { ref } from 'vue'

interface DragItem {
  id: number
  text: string
}

const listA = ref<DragItem[]>([
  { id: 1, text: 'Learn Vue 3' },
  { id: 2, text: 'Build a project' },
  { id: 3, text: 'Write tests' },
  { id: 4, text: 'Deploy to production' },
  { id: 5, text: 'Monitor performance' },
])

const listB = ref<DragItem[]>([
  { id: 6, text: 'Review PR' },
  { id: 7, text: 'Update docs' },
  { id: 8, text: 'Fix bugs' },
])

const draggedItem = ref<DragItem | null>(null)
const dragSource = ref<'a' | 'b' | null>(null)
const dragOverIndex = ref<number>(-1)
const dragOverList = ref<'a' | 'b' | null>(null)

function onDragStart(item: DragItem, source: 'a' | 'b') {
  draggedItem.value = item
  dragSource.value = source
}

function onDragOver(e: DragEvent, index: number, list: 'a' | 'b') {
  e.preventDefault()
  dragOverIndex.value = index
  dragOverList.value = list
}

function onDragOverContainer(e: DragEvent, list: 'a' | 'b') {
  e.preventDefault()
  dragOverList.value = list
}

function onDrop(targetList: 'a' | 'b', targetIndex?: number) {
  if (!draggedItem.value || !dragSource.value) return

  const sourceList = dragSource.value === 'a' ? listA : listB
  const destList = targetList === 'a' ? listA : listB

  const srcIdx = sourceList.value.findIndex(i => i.id === draggedItem.value!.id)
  if (srcIdx > -1) sourceList.value.splice(srcIdx, 1)

  const insertAt = targetIndex !== undefined ? targetIndex : destList.value.length
  destList.value.splice(insertAt, 0, draggedItem.value)

  draggedItem.value = null
  dragSource.value = null
  dragOverIndex.value = -1
  dragOverList.value = null
}

function onDragEnd() {
  draggedItem.value = null
  dragSource.value = null
  dragOverIndex.value = -1
  dragOverList.value = null
}
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Drag & Drop</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="dd-layout">
      <div
        class="dd-container"
        :class="{ 'drag-over': dragOverList === 'a' }"
        @dragover="onDragOverContainer($event, 'a')"
        @drop.prevent="onDrop('a')"
      >
        <h3 class="dd-title">List A</h3>
        <TransitionGroup name="list" tag="div" class="dd-list">
          <div
            v-for="(item, index) in listA"
            :key="item.id"
            class="dd-item"
            :class="{
              dragging: draggedItem?.id === item.id,
              'drop-target': dragOverList === 'a' && dragOverIndex === index
            }"
            draggable="true"
            @dragstart="onDragStart(item, 'a')"
            @dragover="onDragOver($event, index, 'a')"
            @drop.stop="onDrop('a', index)"
            @dragend="onDragEnd"
          >
            <span class="drag-handle">:::</span>
            <span>{{ item.text }}</span>
          </div>
        </TransitionGroup>
        <div v-if="listA.length === 0" class="dd-empty">Drop items here</div>
      </div>

      <div class="dd-divider">
        <span>&harr;</span>
      </div>

      <div
        class="dd-container"
        :class="{ 'drag-over': dragOverList === 'b' }"
        @dragover="onDragOverContainer($event, 'b')"
        @drop.prevent="onDrop('b')"
      >
        <h3 class="dd-title">List B</h3>
        <TransitionGroup name="list" tag="div" class="dd-list">
          <div
            v-for="(item, index) in listB"
            :key="item.id"
            class="dd-item"
            :class="{
              dragging: draggedItem?.id === item.id,
              'drop-target': dragOverList === 'b' && dragOverIndex === index
            }"
            draggable="true"
            @dragstart="onDragStart(item, 'b')"
            @dragover="onDragOver($event, index, 'b')"
            @drop.stop="onDrop('b', index)"
            @dragend="onDragEnd"
          >
            <span class="drag-handle">:::</span>
            <span>{{ item.text }}</span>
          </div>
        </TransitionGroup>
        <div v-if="listB.length === 0" class="dd-empty">Drop items here</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dd-layout {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.dd-divider {
  display: flex;
  align-items: center;
  padding-top: 40px;
  font-size: 1.5rem;
  color: var(--text-muted);
}

.dd-container {
  flex: 1;
  background: var(--bg-card);
  border: 2px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 16px;
  min-height: 300px;
  transition: all 0.3s ease;
}

.dd-container.drag-over {
  border-color: var(--accent-primary);
  background: rgba(124, 92, 252, 0.05);
}

.dd-title {
  font-size: 1rem;
  color: var(--text-secondary);
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 600;
}

.dd-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.dd-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: grab;
  transition: all 0.2s ease;
  user-select: none;
}

.dd-item:hover {
  border-color: var(--accent-primary);
  transform: translateX(2px);
}

.dd-item.dragging {
  opacity: 0.4;
  transform: scale(0.98);
}

.dd-item.drop-target {
  border-color: var(--accent-secondary);
  box-shadow: 0 -2px 0 0 var(--accent-secondary);
}

.drag-handle {
  color: var(--text-muted);
  font-weight: 700;
  letter-spacing: 2px;
  cursor: grab;
}

.dd-empty {
  text-align: center;
  padding: 40px;
  color: var(--text-muted);
  border: 2px dashed var(--border-color);
  border-radius: 8px;
}

@media (max-width: 640px) {
  .dd-layout {
    flex-direction: column;
  }
  .dd-divider span {
    transform: rotate(90deg);
  }
}
</style>
