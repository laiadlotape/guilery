<script setup lang="ts">
import { ref, computed } from 'vue'

interface FormField {
  id: number
  type: 'text' | 'email' | 'number' | 'select' | 'checkbox' | 'textarea' | 'date'
  label: string
  placeholder: string
  required: boolean
  options?: string[] // for select
  value: any
}

let fieldId = 1

const fields = ref<FormField[]>([
  { id: fieldId++, type: 'text', label: 'Full Name', placeholder: 'Enter your name', required: true, value: '' },
  { id: fieldId++, type: 'email', label: 'Email Address', placeholder: 'user@example.com', required: true, value: '' },
  { id: fieldId++, type: 'select', label: 'Country', placeholder: '', required: false, options: ['USA', 'UK', 'Canada', 'Germany', 'Japan'], value: '' },
])

const editingField = ref<FormField | null>(null)
const showJson = ref(false)

const fieldPalette = [
  { type: 'text' as const, label: 'Text Input', icon: 'Aa' },
  { type: 'email' as const, label: 'Email', icon: '@' },
  { type: 'number' as const, label: 'Number', icon: '#' },
  { type: 'select' as const, label: 'Select', icon: '\u25BC' },
  { type: 'checkbox' as const, label: 'Checkbox', icon: '\u2611' },
  { type: 'textarea' as const, label: 'Textarea', icon: '\u00B6' },
  { type: 'date' as const, label: 'Date', icon: '\u{1F4C5}' },
]

function addField(type: FormField['type']) {
  const defaults: Record<string, Partial<FormField>> = {
    text: { label: 'Text Field', placeholder: 'Enter text...', value: '' },
    email: { label: 'Email Field', placeholder: 'email@example.com', value: '' },
    number: { label: 'Number Field', placeholder: '0', value: '' },
    select: { label: 'Select Field', placeholder: '', options: ['Option 1', 'Option 2', 'Option 3'], value: '' },
    checkbox: { label: 'Checkbox Field', placeholder: '', value: false },
    textarea: { label: 'Textarea Field', placeholder: 'Enter long text...', value: '' },
    date: { label: 'Date Field', placeholder: '', value: '' },
  }
  const d = defaults[type]!
  fields.value.push({
    id: fieldId++,
    type,
    label: d.label as string,
    placeholder: d.placeholder as string,
    required: false,
    options: d.options,
    value: d.value,
  })
}

function removeField(id: number) {
  fields.value = fields.value.filter(f => f.id !== id)
  if (editingField.value?.id === id) editingField.value = null
}

function moveField(index: number, dir: -1 | 1) {
  const newIdx = index + dir
  if (newIdx < 0 || newIdx >= fields.value.length) return
  const arr = [...fields.value]
  ;[arr[index], arr[newIdx]] = [arr[newIdx], arr[index]]
  fields.value = arr
}

function editField(field: FormField) {
  editingField.value = field
}

const editOptions = ref('')

function startEditOptions() {
  if (editingField.value?.options) {
    editOptions.value = editingField.value.options.join('\n')
  }
}

function saveOptions() {
  if (editingField.value) {
    editingField.value.options = editOptions.value.split('\n').filter(o => o.trim())
  }
}

function handleSubmit() {
  showJson.value = true
}

const formJson = computed(() => {
  const data: Record<string, any> = {}
  fields.value.forEach(f => {
    data[f.label] = f.value
  })
  return JSON.stringify(data, null, 2)
})
</script>

<template>
  <div class="view-container">
    <div class="view-header">
      <h1>Form Builder</h1>
      <router-link to="/" class="back-link">&larr; Back to Gallery</router-link>
    </div>

    <div class="builder-layout">
      <!-- Palette -->
      <aside class="palette">
        <h3>Field Types</h3>
        <button
          v-for="ft in fieldPalette"
          :key="ft.type"
          class="palette-btn"
          @click="addField(ft.type)"
        >
          <span class="palette-icon">{{ ft.icon }}</span>
          {{ ft.label }}
        </button>
      </aside>

      <!-- Builder -->
      <div class="builder-panel">
        <h3>Form Fields</h3>
        <TransitionGroup name="list" tag="div" class="field-list">
          <div v-for="(field, i) in fields" :key="field.id" class="field-item" :class="{ editing: editingField?.id === field.id }">
            <div class="field-controls">
              <button class="ctrl-btn" @click="moveField(i, -1)" :disabled="i === 0">&uarr;</button>
              <button class="ctrl-btn" @click="moveField(i, 1)" :disabled="i === fields.length - 1">&darr;</button>
            </div>
            <div class="field-info" @click="editField(field)">
              <span class="field-type-tag">{{ field.type }}</span>
              <span class="field-label">{{ field.label }}</span>
              <span v-if="field.required" class="required-tag">required</span>
            </div>
            <button class="remove-btn" @click="removeField(field.id)">&times;</button>
          </div>
        </TransitionGroup>
        <div v-if="fields.length === 0" class="empty-state">Click field types to add them to your form</div>

        <!-- Field Editor -->
        <Transition name="slide">
          <div v-if="editingField" class="field-editor">
            <h4>Edit: {{ editingField.type }}</h4>
            <label>
              Label
              <input v-model="editingField.label" />
            </label>
            <label>
              Placeholder
              <input v-model="editingField.placeholder" />
            </label>
            <label class="checkbox-label">
              <input type="checkbox" v-model="editingField.required" />
              Required
            </label>
            <div v-if="editingField.type === 'select' && editingField.options">
              <label>
                Options (one per line)
                <textarea
                  :value="editingField.options.join('\n')"
                  @input="(e) => { editingField!.options = (e.target as HTMLTextAreaElement).value.split('\n').filter(o => o.trim()) }"
                  rows="4"
                ></textarea>
              </label>
            </div>
            <button class="btn btn-secondary" @click="editingField = null">Done</button>
          </div>
        </Transition>
      </div>

      <!-- Preview -->
      <div class="preview-panel">
        <h3>Preview</h3>
        <form @submit.prevent="handleSubmit" class="preview-form">
          <div v-for="field in fields" :key="field.id" class="preview-field">
            <label>
              {{ field.label }}
              <span v-if="field.required" class="req">*</span>
            </label>

            <input
              v-if="field.type === 'text'"
              type="text"
              v-model="field.value"
              :placeholder="field.placeholder"
              :required="field.required"
            />
            <input
              v-else-if="field.type === 'email'"
              type="email"
              v-model="field.value"
              :placeholder="field.placeholder"
              :required="field.required"
            />
            <input
              v-else-if="field.type === 'number'"
              type="number"
              v-model="field.value"
              :placeholder="field.placeholder"
              :required="field.required"
            />
            <input
              v-else-if="field.type === 'date'"
              type="date"
              v-model="field.value"
              :required="field.required"
            />
            <select
              v-else-if="field.type === 'select'"
              v-model="field.value"
              :required="field.required"
            >
              <option value="" disabled>Select...</option>
              <option v-for="opt in field.options" :key="opt" :value="opt">{{ opt }}</option>
            </select>
            <label v-else-if="field.type === 'checkbox'" class="checkbox-preview">
              <input type="checkbox" v-model="field.value" />
              {{ field.label }}
            </label>
            <textarea
              v-else-if="field.type === 'textarea'"
              v-model="field.value"
              :placeholder="field.placeholder"
              :required="field.required"
              rows="3"
            ></textarea>
          </div>

          <button v-if="fields.length > 0" type="submit" class="btn btn-primary" style="width:100%;">Submit</button>
        </form>

        <Transition name="fade">
          <div v-if="showJson" class="json-output">
            <div class="json-header">
              <h4>Form Data (JSON)</h4>
              <button class="btn btn-secondary" @click="showJson = false">Close</button>
            </div>
            <pre>{{ formJson }}</pre>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.builder-layout {
  display: flex;
  gap: 20px;
  align-items: flex-start;
}

.palette {
  width: 180px;
  flex-shrink: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 16px;
}

.palette h3, .builder-panel h3, .preview-panel h3 {
  font-size: 0.85rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 12px;
}

.palette-btn {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 0.85rem;
  margin-bottom: 6px;
  transition: all 0.2s;
}

.palette-btn:hover {
  border-color: var(--accent-primary);
  background: rgba(124,92,252,0.1);
}

.palette-icon {
  width: 24px;
  text-align: center;
  font-size: 1rem;
}

.builder-panel {
  flex: 1;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 16px;
}

.field-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.field-item:hover, .field-item.editing {
  border-color: var(--accent-primary);
}

.field-controls {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.ctrl-btn {
  background: var(--bg-tertiary);
  color: var(--text-muted);
  font-size: 0.7rem;
  padding: 2px 6px;
  border-radius: 3px;
}

.ctrl-btn:disabled {
  opacity: 0.3;
}

.field-info {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-type-tag {
  font-size: 0.7rem;
  padding: 2px 6px;
  background: var(--accent-primary);
  color: white;
  border-radius: 4px;
  text-transform: uppercase;
}

.field-label {
  font-size: 0.9rem;
}

.required-tag {
  font-size: 0.7rem;
  color: var(--accent-red);
}

.remove-btn {
  background: none;
  color: var(--text-muted);
  font-size: 1.2rem;
}

.remove-btn:hover {
  color: var(--accent-red);
}

.empty-state {
  text-align: center;
  padding: 30px;
  color: var(--text-muted);
  font-size: 0.9rem;
}

.field-editor {
  margin-top: 16px;
  padding: 16px;
  background: var(--bg-tertiary);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.field-editor h4 {
  font-size: 0.9rem;
  color: var(--accent-secondary);
}

.field-editor label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.checkbox-label {
  flex-direction: row !important;
  align-items: center;
  gap: 8px !important;
}

.field-editor input, .field-editor textarea {
  width: 100%;
}

.preview-panel {
  width: 350px;
  flex-shrink: 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: 16px;
}

.preview-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.preview-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.preview-field > label {
  font-size: 0.85rem;
  font-weight: 500;
}

.req {
  color: var(--accent-red);
}

.preview-field input, .preview-field select, .preview-field textarea {
  width: 100%;
}

.checkbox-preview {
  display: flex !important;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}

.json-output {
  margin-top: 16px;
  padding: 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
}

.json-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.json-header h4 {
  font-size: 0.85rem;
  color: var(--accent-secondary);
}

pre {
  font-size: 0.8rem;
  color: var(--text-secondary);
  overflow-x: auto;
  white-space: pre-wrap;
}

.slide-enter-active, .slide-leave-active {
  transition: all 0.3s ease;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  max-height: 0;
  overflow: hidden;
}
.slide-enter-to, .slide-leave-from {
  max-height: 500px;
}

@media (max-width: 900px) {
  .builder-layout {
    flex-direction: column;
  }
  .palette, .preview-panel {
    width: 100%;
  }
  .palette {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .palette h3 {
    width: 100%;
  }
  .palette-btn {
    width: auto;
    flex: 0 0 auto;
  }
}
</style>
