'use client'

import { useState, useEffect } from 'react'
import { Grid } from '@mui/material'
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import NotebookCard from './NotebookCard'
import { useReorderRecords } from '@/hooks/useRecords'

interface Notebook {
  id: string
  title: string
  icon: string
  iconColor: string
  note?: string
  updatedAt: Date
  recordCount: number
  tag: 'Important' | 'Urgent' | 'Not Urgent'
}

interface ClientOnlyDragAndDropProps {
  initialNotebooks: Notebook[]
}

export default function ClientOnlyDragAndDrop({ initialNotebooks }: ClientOnlyDragAndDropProps) {
  const [mounted, setMounted] = useState(false)
  const [notebooks, setNotebooks] = useState(initialNotebooks)
  const [activeId, setActiveId] = useState<string | null>(null)
  
  const reorderRecords = useReorderRecords()
  
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    setMounted(true)
  }, [])

  // Update local state when initialNotebooks changes
  useEffect(() => {
    setNotebooks(initialNotebooks)
  }, [initialNotebooks])

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id))
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (active.id !== over?.id) {
      setNotebooks((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over?.id)
        
        const newItems = arrayMove(items, oldIndex, newIndex)
        
        // Update only the moved record's position (much more efficient)
        reorderRecords.mutate({
          movedRecordId: String(active.id),
          newPosition: newIndex + 1, // Start positions from 1
        })
        
        return newItems
      })
    }
    
    setActiveId(null)
  }

  if (!mounted) {
    return (
      <>
        {initialNotebooks.map((notebook) => (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }} key={notebook.id}>
            <NotebookCard notebook={notebook} />
          </Grid>
        ))}
      </>
    )
  }

  const activeNotebook = notebooks.find(notebook => notebook.id === activeId)

  return (
    <DndContext 
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext 
        items={notebooks.map(notebook => notebook.id)}
        strategy={rectSortingStrategy}
      >
        {notebooks.map((notebook) => (
          <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3, xl: 3 }} key={notebook.id}>
            <NotebookCard 
              notebook={notebook} 
              isDragging={activeId === notebook.id}
            />
          </Grid>
        ))}
      </SortableContext>
      
      <DragOverlay>
        {activeNotebook ? (
          <div style={{ 
            transform: 'rotate(5deg)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
          }}>
            <NotebookCard 
              notebook={activeNotebook} 
              isDragging={true}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}