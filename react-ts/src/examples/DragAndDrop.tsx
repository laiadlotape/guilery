import { useState } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface Item {
  id: string
  label: string
  color: string
}

const initialListItems: Item[] = [
  { id: 'l1', label: 'Learn React', color: '#6c63ff' },
  { id: 'l2', label: 'Build Components', color: '#ff6b9d' },
  { id: 'l3', label: 'Add Drag & Drop', color: '#00d2ff' },
  { id: 'l4', label: 'Style Everything', color: '#4caf50' },
  { id: 'l5', label: 'Deploy App', color: '#ff9800' },
]

const initialGridItems: Item[] = [
  { id: 'g1', label: 'Photo 1', color: '#e91e63' },
  { id: 'g2', label: 'Photo 2', color: '#9c27b0' },
  { id: 'g3', label: 'Photo 3', color: '#3f51b5' },
  { id: 'g4', label: 'Photo 4', color: '#009688' },
  { id: 'g5', label: 'Photo 5', color: '#ff5722' },
  { id: 'g6', label: 'Photo 6', color: '#795548' },
  { id: 'g7', label: 'Photo 7', color: '#607d8b' },
  { id: 'g8', label: 'Photo 8', color: '#8bc34a' },
]

const colors = ['#f44336', '#e91e63', '#9c27b0', '#3f51b5', '#00bcd4', '#ff9800', '#4caf50', '#6c63ff']

function SortableListItem({ item }: { item: Item }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform), transition,
    padding: '12px 16px', background: `${item.color}22`, border: `1px solid ${item.color}55`,
    borderRadius: 8, cursor: 'grab', fontSize: 14, color: '#e0e0ff', display: 'flex', alignItems: 'center', gap: 10,
    opacity: isDragging ? 0.4 : 1,
  }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <span style={{ width: 12, height: 12, borderRadius: '50%', background: item.color, flexShrink: 0 }} />
      {item.label}
    </div>
  )
}

function SortableGridItem({ item }: { item: Item }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.id })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform), transition,
    width: '100%', aspectRatio: '1', background: `${item.color}33`, border: `2px solid ${item.color}`,
    borderRadius: 12, cursor: 'grab', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 13, fontWeight: 600, color: '#e0e0ff', opacity: isDragging ? 0.4 : 1,
  }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {item.label}
    </div>
  )
}

function OverlayItem({ item, isGrid }: { item: Item; isGrid: boolean }) {
  if (isGrid) {
    return (
      <div style={{
        width: 100, height: 100, background: `${item.color}55`, border: `2px solid ${item.color}`,
        borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, fontWeight: 600, color: '#e0e0ff', opacity: 0.8,
      }}>
        {item.label}
      </div>
    )
  }
  return (
    <div style={{
      padding: '12px 16px', background: `${item.color}44`, border: `1px solid ${item.color}`,
      borderRadius: 8, fontSize: 14, color: '#e0e0ff', opacity: 0.8, display: 'flex', alignItems: 'center', gap: 10,
    }}>
      <span style={{ width: 12, height: 12, borderRadius: '50%', background: item.color }} />
      {item.label}
    </div>
  )
}

export default function DragAndDrop() {
  const [listItems, setListItems] = useState(initialListItems)
  const [gridItems, setGridItems] = useState(initialGridItems)
  const [activeItem, setActiveItem] = useState<Item | null>(null)
  const [activeIsGrid, setActiveIsGrid] = useState(false)
  const [listCounter, setListCounter] = useState(6)
  const [gridCounter, setGridCounter] = useState(9)

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const handleDragStart = (event: DragStartEvent, items: Item[], isGrid: boolean) => {
    const item = items.find((i) => i.id === event.active.id)
    if (item) {
      setActiveItem(item)
      setActiveIsGrid(isGrid)
    }
  }

  const handleDragEnd = (event: DragEndEvent, items: Item[], setItems: (fn: (items: Item[]) => Item[]) => void) => {
    setActiveItem(null)
    const { active, over } = event
    if (over && active.id !== over.id) {
      setItems((prev) => {
        const oldIndex = prev.findIndex((i) => i.id === active.id)
        const newIndex = prev.findIndex((i) => i.id === over.id)
        return arrayMove(prev, oldIndex, newIndex)
      })
    }
  }

  const addListItem = () => {
    const color = colors[listCounter % colors.length]
    setListItems((prev) => [...prev, { id: `l${listCounter}`, label: `New Task ${listCounter}`, color }])
    setListCounter((c) => c + 1)
  }

  const addGridItem = () => {
    const color = colors[gridCounter % colors.length]
    setGridItems((prev) => [...prev, { id: `g${gridCounter}`, label: `Photo ${gridCounter}`, color }])
    setGridCounter((c) => c + 1)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 900, margin: '0 auto' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Sortable List</h3>
          <button onClick={addListItem} style={{ fontSize: 12, padding: '4px 12px' }}>+ Add</button>
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => handleDragStart(e, listItems, false)}
          onDragEnd={(e) => handleDragEnd(e, listItems, setListItems)}
        >
          <SortableContext items={listItems.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {listItems.map((item) => <SortableListItem key={item.id} item={item} />)}
            </div>
          </SortableContext>
          <DragOverlay>
            {activeItem && !activeIsGrid ? <OverlayItem item={activeItem} isGrid={false} /> : null}
          </DragOverlay>
        </DndContext>
      </div>

      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>Sortable Grid</h3>
          <button onClick={addGridItem} style={{ fontSize: 12, padding: '4px 12px' }}>+ Add</button>
        </div>
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e) => handleDragStart(e, gridItems, true)}
          onDragEnd={(e) => handleDragEnd(e, gridItems, setGridItems)}
        >
          <SortableContext items={gridItems.map((i) => i.id)} strategy={rectSortingStrategy}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {gridItems.map((item) => <SortableGridItem key={item.id} item={item} />)}
            </div>
          </SortableContext>
          <DragOverlay>
            {activeItem && activeIsGrid ? <OverlayItem item={activeItem} isGrid={true} /> : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  )
}
