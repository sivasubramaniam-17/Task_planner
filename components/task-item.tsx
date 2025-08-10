"use client"

import type React from "react"
import { useState } from "react"
import { useDraggable } from "@dnd-kit/core"
import { addDays, subDays } from "date-fns"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { Task } from "../app/page"

interface TaskItemProps {
  task: Task
  date: Date
  isStart: boolean
  isEnd: boolean
  onResize: (taskId: string, newStartDate: Date, newEndDate: Date) => void
  onDelete: (taskId: string) => void
}

export function TaskItem({ task, date, isStart, isEnd, onResize, onDelete }: TaskItemProps) {
  const [isResizing, setIsResizing] = useState<"start" | "end" | null>(null)
  const [showDelete, setShowDelete] = useState(false)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    disabled: isResizing !== null,
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  const handleResizeStart = (direction: "start" | "end", e: React.MouseEvent) => {
    e.stopPropagation()
    setIsResizing(direction)

    const handleMouseMove = (moveEvent: MouseEvent) => {
      if (direction === "start") {
        const newStartDate = subDays(task.startDate, Math.floor(moveEvent.movementX / 50))
        if (newStartDate < task.endDate) {
          onResize(task.id, newStartDate, task.endDate)
        }
      } else {
        const newEndDate = addDays(task.endDate, Math.floor(moveEvent.movementX / 50))
        if (newEndDate > task.startDate) {
          onResize(task.id, task.startDate, newEndDate)
        }
      }
    }

    const handleMouseUp = () => {
      setIsResizing(null)
      document.removeEventListener("mousemove", handleMouseMove)
      document.removeEventListener("mouseup", handleMouseUp)
    }

    document.addEventListener("mousemove", handleMouseMove)
    document.addEventListener("mouseup", handleMouseUp)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative group rounded-sm text-xs px-2 py-1 cursor-move transition-all text-white font-medium",
        isDragging && "opacity-50 z-50",
        isResizing && "cursor-col-resize",
      )}
      onMouseEnter={() => setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
      {...attributes}
      {...listeners}
      data-task-color={task.color}
      style={{
        ...style,
        backgroundColor: task.color,
        borderRadius: isStart && isEnd ? "4px" : isStart ? "4px 0 0 4px" : isEnd ? "0 4px 4px 0" : "0",
      }}
    >
      {/* Resize handle - Start */}
      {isStart && (
        <div
          className="absolute left-0 top-0 bottom-0 w-1 cursor-col-resize opacity-0 group-hover:opacity-100 transition-opacity"
          onMouseDown={(e) => handleResizeStart("start", e)}
        />
      )}

      {/* Task content */}
      <div className="flex items-center justify-between min-h-[18px]">
        <span className="truncate text-xs font-medium">{isStart ? task.name : ""}</span>

        {/* Delete button */}
        {showDelete && isStart && (
          <Button
            variant="ghost"
            size="sm"
            className="h-4 w-4 p-0 ml-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation()
              onDelete(task.id)
            }}
          >
            <X className="w-3 h-3 text-white" />
          </Button>
        )}
      </div>

      {/* Resize handle - End */}
      {isEnd && (
        <div
          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize opacity-0 group-hover:opacity-100 transition-opacity"
          onMouseDown={(e) => handleResizeStart("end", e)}
        />
      )}
    </div>
  )
}
