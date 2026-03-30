import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'Home', component: () => import('./views/HomeView.vue') },
  { path: '/node-editor', name: 'NodeEditor', component: () => import('./views/NodeEditorView.vue') },
  { path: '/charts', name: 'Charts', component: () => import('./views/ChartsView.vue') },
  { path: '/chat', name: 'Chat', component: () => import('./views/ChatView.vue') },
  { path: '/animations', name: 'Animations', component: () => import('./views/AnimationsView.vue') },
  { path: '/drag-drop', name: 'DragDrop', component: () => import('./views/DragDropView.vue') },
  { path: '/canvas', name: 'Canvas', component: () => import('./views/CanvasView.vue') },
  { path: '/kanban', name: 'Kanban', component: () => import('./views/KanbanView.vue') },
  { path: '/timeline', name: 'Timeline', component: () => import('./views/TimelineView.vue') },
  { path: '/tree-view', name: 'TreeView', component: () => import('./views/TreeViewView.vue') },
  { path: '/data-table', name: 'DataTable', component: () => import('./views/DataTableView.vue') },
  { path: '/dashboard', name: 'Dashboard', component: () => import('./views/DashboardView.vue') },
  { path: '/form-builder', name: 'FormBuilder', component: () => import('./views/FormBuilderView.vue') },
  { path: '/theme', name: 'Theme', component: () => import('./views/ThemeView.vue') },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
