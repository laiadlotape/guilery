import { useCallback, useState } from 'react'
import {
  ReactFlow,
  MiniMap,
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
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'

const nodeStyle = (color: string) => ({
  padding: '12px 20px',
  borderRadius: '10px',
  border: `2px solid ${color}`,
  background: `${color}22`,
  color: '#e0e0ff',
  fontSize: '13px',
  fontWeight: 600,
  minWidth: '140px',
  textAlign: 'center' as const,
})

function InputNode({ data }: NodeProps) {
  return (
    <div style={nodeStyle('#4caf50')}>
      <div style={{ marginBottom: 4 }}>{'\u{1F7E2}'} Input</div>
      <div>{data.label as string}</div>
      <Handle type="source" position={Position.Right} style={{ background: '#4caf50', width: 10, height: 10 }} />
    </div>
  )
}

function OutputNode({ data }: NodeProps) {
  return (
    <div style={nodeStyle('#f44336')}>
      <Handle type="target" position={Position.Left} style={{ background: '#f44336', width: 10, height: 10 }} />
      <div style={{ marginBottom: 4 }}>{'\u{1F534}'} Output</div>
      <div>{data.label as string}</div>
    </div>
  )
}

function ProcessNode({ data }: NodeProps) {
  return (
    <div style={nodeStyle('#2196f3')}>
      <Handle type="target" position={Position.Left} style={{ background: '#2196f3', width: 10, height: 10 }} />
      <div style={{ marginBottom: 4 }}>{'\u{1F535}'} Process</div>
      <div>{data.label as string}</div>
      <Handle type="source" position={Position.Right} style={{ background: '#2196f3', width: 10, height: 10 }} />
    </div>
  )
}

function BidirectionalNode({ data }: NodeProps) {
  return (
    <div style={nodeStyle('#9c27b0')}>
      <Handle type="target" position={Position.Top} id="top" style={{ background: '#9c27b0', width: 10, height: 10 }} />
      <Handle type="target" position={Position.Left} id="left" style={{ background: '#9c27b0', width: 10, height: 10 }} />
      <div style={{ marginBottom: 4 }}>{'\u{1F7E3}'} Bidirectional</div>
      <div>{data.label as string}</div>
      <Handle type="source" position={Position.Right} id="right" style={{ background: '#9c27b0', width: 10, height: 10 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: '#9c27b0', width: 10, height: 10 }} />
    </div>
  )
}

const nodeTypes = {
  inputNode: InputNode,
  outputNode: OutputNode,
  processNode: ProcessNode,
  bidirectionalNode: BidirectionalNode,
}

const initialNodes: Node[] = [
  { id: '1', type: 'inputNode', position: { x: 50, y: 100 }, data: { label: 'User Data' } },
  { id: '2', type: 'processNode', position: { x: 300, y: 50 }, data: { label: 'Validate' } },
  { id: '3', type: 'processNode', position: { x: 300, y: 200 }, data: { label: 'Transform' } },
  { id: '4', type: 'bidirectionalNode', position: { x: 550, y: 120 }, data: { label: 'API Gateway' } },
  { id: '5', type: 'outputNode', position: { x: 800, y: 60 }, data: { label: 'Database' } },
  { id: '6', type: 'outputNode', position: { x: 800, y: 200 }, data: { label: 'Response' } },
]

const initialEdges: Edge[] = [
  { id: 'e1-2', source: '1', target: '2', animated: true },
  { id: 'e1-3', source: '1', target: '3', animated: true },
  { id: 'e2-4', source: '2', target: '4' },
  { id: 'e3-4', source: '3', target: '4' },
  { id: 'e4-5', source: '4', target: '5', sourceHandle: 'right' },
  { id: 'e4-6', source: '4', target: '6', sourceHandle: 'bottom' },
]

export default function NodeEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [nodeCount, setNodeCount] = useState(7)

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ ...params, animated: true }, eds))
  }, [setEdges])

  const addNode = (type: string, label: string) => {
    const id = String(nodeCount)
    setNodeCount((c) => c + 1)
    const newNode: Node = {
      id,
      type,
      position: { x: 200 + Math.random() * 300, y: 100 + Math.random() * 200 },
      data: { label },
    }
    setNodes((nds) => [...nds, newNode])
  }

  const sidebarStyle: React.CSSProperties = {
    position: 'absolute',
    top: 12,
    right: 12,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius)',
    padding: '16px',
    zIndex: 10,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    width: '160px',
  }

  const btnStyle = (color: string): React.CSSProperties => ({
    background: `${color}33`,
    border: `1px solid ${color}`,
    color: '#e0e0ff',
    padding: '8px 12px',
    borderRadius: '8px',
    fontSize: '12px',
    cursor: 'pointer',
    textAlign: 'left',
  })

  return (
    <div style={{ height: 'calc(100vh - 70px)', position: 'relative' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        style={{ background: '#0a0a1a' }}
        deleteKeyCode="Delete"
      >
        <Controls style={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8 }} />
        <MiniMap
          style={{ background: '#1a1a2e', border: '1px solid #2a2a4a', borderRadius: 8 }}
          nodeColor={(n) => {
            if (n.type === 'inputNode') return '#4caf50'
            if (n.type === 'outputNode') return '#f44336'
            if (n.type === 'processNode') return '#2196f3'
            return '#9c27b0'
          }}
        />
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#2a2a4a" />
      </ReactFlow>
      <div style={sidebarStyle}>
        <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '4px' }}>Add Node</div>
        <button style={btnStyle('#4caf50')} onClick={() => addNode('inputNode', 'New Input')}>
          {'\u{1F7E2}'} Input Node
        </button>
        <button style={btnStyle('#2196f3')} onClick={() => addNode('processNode', 'New Process')}>
          {'\u{1F535}'} Process Node
        </button>
        <button style={btnStyle('#f44336')} onClick={() => addNode('outputNode', 'New Output')}>
          {'\u{1F534}'} Output Node
        </button>
        <button style={btnStyle('#9c27b0')} onClick={() => addNode('bidirectionalNode', 'New Bidir')}>
          {'\u{1F7E3}'} Bidirectional
        </button>
      </div>
    </div>
  )
}
