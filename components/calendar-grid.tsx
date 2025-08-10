"use client"

import { useState, useCallback } from "react"
import { format, isSameDay, isToday, isSameMonth } from "date-fns"
import { useDroppable } from "@dnd-kit/core"
import { cn } from "@/lib/utils"
import { TaskItem } from "./task-item"
import type { Task } from "../app/page"

interface CalendarGridProps {
  days: Date[]
  tasks: Task[]
  currentDate: Date
  onDateSelection: (startDate: Date, endDate: Date) => void
  onTaskResize: (taskId: string, newStartDate: Date, newEndDate: Date) => void
  onTaskDelete: (taskId: string) => void
}

interface DayTileProps {
  date: Date
  currentDate: Date
  isSelecting: boolean
  isSelected: boolean
  onMouseDown: (date: Date) => void
  onMouseEnter: (date: Date) => void
  onMouseUp: () => void
  tasks: Task[]
  onTaskResize: (taskId: string, newStartDate: Date, newEndDate: Date) => void
  onTaskDelete: (taskId: string) => void
}

function DayTile({
  date,
  currentDate,
  isSelecting,
  isSelected,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
  tasks,
  onTaskResize,
  onTaskDelete,
}: DayTileProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: date.toISOString(),
  })

  const dayTasks = tasks.filter((task) => date >= task.startDate && date <= task.endDate)

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-h-[120px] border-r border-b border-gray-200 p-2 cursor-pointer transition-colors relative bg-white hover:bg-gray-50",
        isToday(date) && "bg-blue-50",
        !isSameMonth(date, currentDate) && "bg-gray-50 text-gray-400",
        isSelected && "bg-blue-100",
        isOver && "bg-green-50",
      )}
      onMouseDown={() => onMouseDown(date)}
      onMouseEnter={() => onMouseEnter(date)}
      onMouseUp={onMouseUp}
    >
      <div
        className={cn(
          "text-sm mb-2 font-normal",
          isToday(date) && "bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center font-medium",
          !isToday(date) && !isSameMonth(date, currentDate) && "text-gray-400",
          !isToday(date) && isSameMonth(date, currentDate) && "text-gray-900",
        )}
      >
        {format(date, "d")}
      </div>

      <div className="space-y-1">
        {dayTasks.map((task) => {
          const isTaskStart = isSameDay(task.startDate, date)
          const isTaskEnd = isSameDay(task.endDate, date)

          return (
            <TaskItem
              key={`${task.id}-${date.toISOString()}`}
              task={task}
              date={date}
              isStart={isTaskStart}
              isEnd={isTaskEnd}
              onResize={onTaskResize}
              onDelete={onTaskDelete}
            />
          )
        })}
      </div>
    </div>
  )
}

export function CalendarGrid({
  days,
  tasks,
  currentDate,
  onDateSelection,
  onTaskResize,
  onTaskDelete,
}: CalendarGridProps) {
  const [isSelecting, setIsSelecting] = useState(false)
  const [selectionStart, setSelectionStart] = useState<Date | null>(null)
  const [selectionEnd, setSelectionEnd] = useState<Date | null>(null)

  const handleMouseDown = useCallback((date: Date) => {
    setIsSelecting(true)
    setSelectionStart(date)
    setSelectionEnd(date)
  }, [])

  const handleMouseEnter = useCallback(
    (date: Date) => {
      if (isSelecting && selectionStart) {
        setSelectionEnd(date)
      }
    },
    [isSelecting, selectionStart],
  )

  const handleMouseUp = useCallback(() => {
    if (isSelecting && selectionStart && selectionEnd) {
      const startDate = selectionStart <= selectionEnd ? selectionStart : selectionEnd
      const endDate = selectionStart <= selectionEnd ? selectionEnd : selectionStart
      onDateSelection(startDate, endDate)
    }
    setIsSelecting(false)
    setSelectionStart(null)
    setSelectionEnd(null)
  }, [isSelecting, selectionStart, selectionEnd, onDateSelection])

  const isDateSelected = useCallback(
    (date: Date) => {
      if (!selectionStart || !selectionEnd) return false
      const start = selectionStart <= selectionEnd ? selectionStart : selectionEnd
      const end = selectionStart <= selectionEnd ? selectionEnd : selectionStart
      return date >= start && date <= end
    },
    [selectionStart, selectionEnd],
  )

  return (
    <div className="select-none bg-white">
      {/* Calendar Header */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="p-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wide border-r border-gray-200 last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div
        className="grid grid-cols-7"
        onMouseLeave={() => {
          if (isSelecting) {
            setIsSelecting(false)
            setSelectionStart(null)
            setSelectionEnd(null)
          }
        }}
      >
        {days.map((date) => (
          <DayTile
            key={date.toISOString()}
            date={date}
            currentDate={currentDate}
            isSelecting={isSelecting}
            isSelected={isDateSelected(date)}
            onMouseDown={handleMouseDown}
            onMouseEnter={handleMouseEnter}
            onMouseUp={handleMouseUp}
            tasks={tasks}
            onTaskResize={onTaskResize}
            onTaskDelete={onTaskDelete}
          />
        ))}
      </div>
    </div>
  )
}
