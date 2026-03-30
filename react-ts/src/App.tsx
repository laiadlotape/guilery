import { Routes, Route, Link } from 'react-router-dom'
import GalleryCard from './components/GalleryCard'
import NodeEditor from './examples/NodeEditor'
import FlowchartDesigner from './examples/FlowchartDesigner'
import Charts from './examples/Charts'
import ChatInterface from './examples/ChatInterface'
import Animations from './examples/Animations'
import DragAndDrop from './examples/DragAndDrop'
import CanvasDrawing from './examples/CanvasDrawing'
import Dashboard from './examples/Dashboard'
import KanbanBoard from './examples/KanbanBoard'
import Timeline from './examples/Timeline'
import TreeView from './examples/TreeView'
import DataTable from './examples/DataTable'
import FormBuilder from './examples/FormBuilder'
import ThemeCustomizer from './examples/ThemeCustomizer'

const examples = [
  { path: '/node-editor', title: 'Node Editor', icon: '\u{1F3AF}', description: 'Interactive node-based editor with custom node types, connections, and a mini-map', color: '#6c63ff' },
  { path: '/flowchart', title: 'Flowchart Designer', icon: '\u{1F4CA}', description: 'Design flowcharts with custom shapes, editable labels, and JSON export', color: '#ff6b9d' },
  { path: '/charts', title: 'Charts & Graphs', icon: '\u{1F4C8}', description: 'Interactive charts with tooltips, animations, and randomizable data', color: '#00d2ff' },
  { path: '/chat', title: 'Chat Interface', icon: '\u{1F4AC}', description: 'Real-time chat with typing indicators, emoji picker, and bot responses', color: '#4caf50' },
  { path: '/animations', title: 'Animations', icon: '\u2728', description: 'Framer Motion demos: springs, morphing, staggered lists, and SVG paths', color: '#ff9800' },
  { path: '/drag-and-drop', title: 'Drag & Drop', icon: '\u{1F91A}', description: 'Sortable lists and grids with smooth reorder animations', color: '#e91e63' },
  { path: '/canvas', title: 'Canvas Drawing', icon: '\u{1F3A8}', description: 'Freehand drawing with color picker, brush sizes, undo, and PNG export', color: '#9c27b0' },
  { path: '/dashboard', title: 'Dashboard', icon: '\u{1F4CA}', description: 'Live-updating dashboard with stat cards, sparklines, and activity feed', color: '#00bcd4' },
  { path: '/kanban', title: 'Kanban Board', icon: '\u{1F4CB}', description: 'Drag cards between columns, add/edit/delete tasks with priorities', color: '#ff5722' },
  { path: '/timeline', title: 'Timeline', icon: '\u{1F552}', description: 'Vertical timeline with scroll animations and color-coded categories', color: '#3f51b5' },
  { path: '/tree-view', title: 'Tree View', icon: '\u{1F333}', description: 'Hierarchical file-system tree with expand/collapse, add, rename, delete', color: '#8bc34a' },
  { path: '/data-table', title: 'Data Table', icon: '\u{1F5C2}\uFE0F', description: 'Sortable, searchable, paginated table with row selection', color: '#607d8b' },
  { path: '/form-builder', title: 'Form Builder', icon: '\u{1F4DD}', description: 'Drag-and-drop form builder with live preview and JSON output', color: '#795548' },
  { path: '/theme', title: 'Theme Customizer', icon: '\u{1F3A8}', description: 'Customize colors, fonts, and border radius with preset themes', color: '#f44336' },
]

function Gallery() {
  return (
    <div className="gallery-container">
      <div className="gallery-header">
        <h1>React GUI Gallery</h1>
        <p>An interactive showcase of 14 GUI features built with React, TypeScript, and modern libraries</p>
      </div>
      <div className="gallery-grid">
        {examples.map((ex) => (
          <Link key={ex.path} to={ex.path} style={{ textDecoration: 'none' }}>
            <GalleryCard icon={ex.icon} title={ex.title} description={ex.description} color={ex.color} />
          </Link>
        ))}
      </div>
    </div>
  )
}

function ExampleLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="example-page">
      <div className="example-header">
        <Link to="/" className="back-link">{'\u2190'} Gallery</Link>
        <h2>{title}</h2>
      </div>
      <div className="example-content">
        {children}
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Gallery />} />
      <Route path="/node-editor" element={<ExampleLayout title="Node Editor"><NodeEditor /></ExampleLayout>} />
      <Route path="/flowchart" element={<ExampleLayout title="Flowchart Designer"><FlowchartDesigner /></ExampleLayout>} />
      <Route path="/charts" element={<ExampleLayout title="Charts & Graphs"><Charts /></ExampleLayout>} />
      <Route path="/chat" element={<ExampleLayout title="Chat Interface"><ChatInterface /></ExampleLayout>} />
      <Route path="/animations" element={<ExampleLayout title="Animations"><Animations /></ExampleLayout>} />
      <Route path="/drag-and-drop" element={<ExampleLayout title="Drag & Drop"><DragAndDrop /></ExampleLayout>} />
      <Route path="/canvas" element={<ExampleLayout title="Canvas Drawing"><CanvasDrawing /></ExampleLayout>} />
      <Route path="/dashboard" element={<ExampleLayout title="Dashboard"><Dashboard /></ExampleLayout>} />
      <Route path="/kanban" element={<ExampleLayout title="Kanban Board"><KanbanBoard /></ExampleLayout>} />
      <Route path="/timeline" element={<ExampleLayout title="Timeline"><Timeline /></ExampleLayout>} />
      <Route path="/tree-view" element={<ExampleLayout title="Tree View"><TreeView /></ExampleLayout>} />
      <Route path="/data-table" element={<ExampleLayout title="Data Table"><DataTable /></ExampleLayout>} />
      <Route path="/form-builder" element={<ExampleLayout title="Form Builder"><FormBuilder /></ExampleLayout>} />
      <Route path="/theme" element={<ExampleLayout title="Theme Customizer"><ThemeCustomizer /></ExampleLayout>} />
    </Routes>
  )
}
