import { useCallback, useState } from 'react'
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  type Node,
  type Edge,
  type Connection,
  type NodeProps,
  BackgroundVariant,
  MarkerType,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

function RectangleNode({ data }: NodeProps) {
  const [editing, setEditing] = useState(false)
  const [label, setLabel] = useState(data.label as string)
  return (
    <div style={{ background: '#1e3a5f', border: '2px solid #2196f3', borderRadius: 8, padding: '12px 24px', minWidth: 120, textAlign: 'center', color: '#e0e0ff' }}>
      <Handle type="target" position={Position.Top} style={{ background: '#2196f3' }} />
      {editing ? (
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => { setEditing(false); data.label = label }}
          onKeyDown={(e) => { if (e.key === 'Enter') { setEditing(false); data.label = label } }}
          autoFocus
          style={{ background: 'transparent', border: 'none', color: '#e0e0ff', textAlign: 'center', width: '100%', outline: 'none', fontSize: 13 }}
        />
      ) : (
        <div onDoubleClick={() => setEditing(true)} style={{ cursor: 'text', fontSize: 13 }}>{label}</div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: '#2196f3' }} />
    </div>
  )
}

function DiamondNode({ data }: NodeProps) {
  const [editing, setEditing] = useState(false)
  const [label, setLabel] = useState(data.label as string)
  return (
    <div style={{ width: 120, height: 120, position: 'relative' }}>
      <Handle type="target" position={Position.Top} style={{ background: '#ff9800', top: -4 }} />
      <div style={{
        width: 85, height: 85, transform: 'rotate(45deg)', background: '#3e2723', border: '2px solid #ff9800',
        position: 'absolute', top: 18, left: 18,
      }} />
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', zIndex: 1, color: '#e0e0ff', fontSize: 12, textAlign: 'center', width: 80 }}>
        {editing ? (
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={() => { setEditing(false); data.label = label }}
            onKeyDown={(e) => { if (e.key === 'Enter') { setEditing(false); data.label = label } }}
            autoFocus
            style={{ background: 'transparent', border: 'none', color: '#e0e0ff', textAlign: 'center', width: '100%', outline: 'none', fontSize: 12 }}
          />
        ) : (
          <div onDoubleClick={() => setEditing(true)} style={{ cursor: 'text' }}>{label}</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#ff9800', bottom: -4 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: '#ff9800' }} />
      <Handle type="source" position={Position.Left} id="left" style={{ background: '#ff9800' }} />
    </div>
  )
}

function CircleNode({ data }: NodeProps) {
  const [editing, setEditing] = useState(false)
  const [label, setLabel] = useState(data.label as string)
  return (
    <div style={{ width: 90, height: 90, borderRadius: '50%', background: '#1b3a1b', border: '2px solid #4caf50', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e0e0ff', fontSize: 12, textAlign: 'center' }}>
      <Handle type="target" position={Position.Top} style={{ background: '#4caf50' }} />
      {editing ? (
        <input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={() => { setEditing(false); data.label = label }}
          onKeyDown={(e) => { if (e.key === 'Enter') { setEditing(false); data.label = label } }}
          autoFocus
          style={{ background: 'transparent', border: 'none', color: '#e0e0ff', textAlign: 'center', width: 70, outline: 'none', fontSize: 12 }}
        />
      ) : (
        <div onDoubleClick={() => setEditing(true)} style={{ cursor: 'text' }}>{label}</div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: '#4caf50' }} />
    </div>
  )
}

function ParallelogramNode({ data }: NodeProps) {
  const [editing, setEditing] = useState(false)
  const [label, setLabel] = useState(data.label as string)
  return (
    <div style={{ transform: 'skewX(-15deg)', background: '#2d1b4e', border: '2px solid #9c27b0', padding: '12px 28px', borderRadius: 4, color: '#e0e0ff', fontSize: 13, textAlign: 'center' }}>
      <Handle type="target" position={Position.Top} style={{ background: '#9c27b0' }} />
      <div style={{ transform: 'skewX(15deg)' }}>
        {editing ? (
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onBlur={() => { setEditing(false); data.label = label }}
            onKeyDown={(e) => { if (e.key === 'Enter') { setEditing(false); data.label = label } }}
            autoFocus
            style={{ background: 'transparent', border: 'none', color: '#e0e0ff', textAlign: 'center', width: '100%', outline: 'none', fontSize: 13 }}
          />
        ) : (
          <div onDoubleClick={() => setEditing(true)} style={{ cursor: 'text' }}>{label}</div>
        )}
      </div>
      <Handle type="source" position={Position.Bottom} style={{ background: '#9c27b0' }} />
    </div>
  )
}

const nodeTypes = {
  rectangle: RectangleNode,
  diamond: DiamondNode,
  circle: CircleNode,
  parallelogram: ParallelogramNode,
}

const initialNodes: Node[] = [
  { id: '1', type: 'circle', position: { x: 300, y: 20 }, data: { label: 'Start' } },
  { id: '2', type: 'parallelogram', position: { x: 275, y: 140 }, data: { label: 'Get Input' } },
  { id: '3', type: 'diamond', position: { x: 268, y: 260 }, data: { label: 'Valid?' } },
  { id: '4', type: 'rectangle', position: { x: 270, y: 430 }, data: { label: 'Process Data' } },
  { id: '5', type: 'rectangle', position: { x: 500, y: 300 }, data: { label: 'Show Error' } },
  { id: '6', type: 'circle', position: { x: 310, y: 550 }, data: { label: 'End' } },
]

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'e2-3', source: '2', target: '3', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'e3-4', source: '3', target: '4', type: 'smoothstep', label: 'Yes', style: { stroke: '#4caf50' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'e3-5', source: '3', target: '5', sourceHandle: 'right', type: 'smoothstep', label: 'No', style: { stroke: '#f44336' }, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'e5-2', source: '5', target: '2', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
  { id: 'e4-6', source: '4', target: '6', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
]

export default function FlowchartDesigner() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [nodeCount, setNodeCount] = useState(7)
  const [edgeType, setEdgeType] = useState<string>('smoothstep')

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ ...params, type: edgeType, markerEnd: { type: MarkerType.ArrowClosed } }, eds))
  }, [setEdges, edgeType])

  const addNode = (type: string, label: string) => {
    const id = String(nodeCount)
    setNodeCount((c) => c + 1)
    setNodes((nds) => [...nds, { id, type, position: { x: 200 + Math.random() * 200, y: 200 + Math.random() * 200 }, data: { label } }])
  }

  const exportJSON = () => {
    const data = JSON.stringify({ nodes, edges }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'flowchart.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  const toolbarStyle: React.CSSProperties = {
    position: 'absolute', top: 12, left: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius)', padding: '12px', zIndex: 10, display: 'flex', flexDirection: 'column', gap: '6px', width: '150px',
  }

  const btnS = (c: string): React.CSSProperties => ({
    background: `${c}33`, border: `1px solid ${c}`, color: '#e0e0ff', padding: '6px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', textAlign: 'left',
  })

  return (
    <div style={{ height: 'calc(100vh - 70px)', position: 'relative' }}>
      <ReactFlow
        nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        onConnect={onConnect} nodeTypes={nodeTypes} fitView style={{ background: '#0a0a1a' }} deleteKeyCode="Delete"
      >
        <Controls />
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#2a2a4a" />
      </ReactFlow>
      <div style={toolbarStyle}>
        <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 2 }}>Shapes</div>
        <button style={btnS('#2196f3')} onClick={() => addNode('rectangle', 'Process')}>&#9646; Rectangle</button>
        <button style={btnS('#ff9800')} onClick={() => addNode('diamond', 'Decision')}>&#9670; Diamond</button>
        <button style={btnS('#4caf50')} onClick={() => addNode('circle', 'Terminal')}>&#9679; Circle</button>
        <button style={btnS('#9c27b0')} onClick={() => addNode('parallelogram', 'I/O')}>&#9645; Parallelogram</button>
        <div style={{ fontWeight: 700, fontSize: 12, marginTop: 8 }}>Edge Type</div>
        <select value={edgeType} onChange={(e) => setEdgeType(e.target.value)}
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', color: '#e0e0ff', borderRadius: 6, padding: '4px 6px', fontSize: 11 }}>
          <option value="smoothstep">Smooth Step</option>
          <option value="straight">Straight</option>
          <option value="default">Bezier</option>
          <option value="step">Step</option>
        </select>
        <button style={{ ...btnS('#00d2ff'), marginTop: 8, textAlign: 'center' }} onClick={exportJSON}>Export JSON</button>
        <div style={{ fontSize: 10, color: 'var(--text-secondary)', marginTop: 4 }}>Double-click labels to edit</div>
      </div>
    </div>
  )
}
