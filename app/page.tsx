"use client"

import { useState, useCallback, useMemo } from "react"
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addDays,
  isWithinInterval,
  startOfWeek,
  endOfWeek,
} from "date-fns"
import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core"
import { ChevronLeft, ChevronRight, Plus, Search, Settings, Menu, Grid3X3 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TaskModal } from "../components/task-modal"
import { CalendarGrid } from "../components/calendar-grid"
import { Sidebar } from "../components/sidebar"

export interface Task {
  id: string
  name: string
  startDate: Date
  endDate: Date
  category: "Personal" | "Work" | "Family" | "Health" | "Other"
  color: string
}

const CATEGORIES = [
  { name: "Personal", color: "#1a73e8" },
  { name: "Work", color: "#d93025" },
  { name: "Family", color: "#f9ab00" },
  { name: "Health", color: "#137333" },
  { name: "Other", color: "#9c27b0" },
] as const

export default function TaskPlanner() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [tasks, setTasks] = useState<Task[]>([])
  const [draggedTask, setDraggedTask] = useState<Task | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedDates, setSelectedDates] = useState<Date[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilters, setCategoryFilters] = useState<string[]>(CATEGORIES.map((c) => c.name))
  const [timeFilter, setTimeFilter] = useState<number | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  )

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarStart = startOfWeek(monthStart)
  const calendarEnd = endOfWeek(monthEnd)
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      // Search filter - real-time search by task name
      if (searchQuery && !task.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }
      // Category filter - multi-select checkboxes
      if (!categoryFilters.includes(task.category)) {
        return false
      }
      // Time filter - duration-based filters
      if (timeFilter) {
        const today = new Date()
        const filterEndDate = addDays(today, timeFilter)
        if (
          !isWithinInterval(task.startDate, { start: today, end: filterEndDate }) &&
          !isWithinInterval(task.endDate, { start: today, end: filterEndDate })
        ) {
          return false
        }
      }
      return true
    })
  }, [tasks, searchQuery, categoryFilters, timeFilter])

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id)
    setDraggedTask(task || null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setDraggedTask(null)

    if (!over) return

    const taskId = active.id as string
    const targetDate = new Date(over.id as string)

    // Drag & Drop Move: Move task to different day, retaining duration
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id === taskId) {
          const duration = Math.ceil((task.endDate.getTime() - task.startDate.getTime()) / (1000 * 60 * 60 * 24))
          return {
            ...task,
            startDate: targetDate,
            endDate: addDays(targetDate, duration),
          }
        }
        return task
      }),
    )
  }

  // Task Creation via drag selection
  const handleDateSelection = useCallback((startDate: Date, endDate: Date) => {
    setSelectedDates([startDate, endDate])
    setIsModalOpen(true)
  }, [])

  const handleTaskCreate = (name: string, category: Task["category"]) => {
    if (selectedDates.length === 2) {
      const categoryData = CATEGORIES.find((c) => c.name === category)
      const newTask: Task = {
        id: Date.now().toString(),
        name,
        startDate: selectedDates[0],
        endDate: selectedDates[1],
        category,
        color: categoryData?.color || "#1a73e8",
      }
      setTasks((prev) => [...prev, newTask])
    }
    setIsModalOpen(false)
    setSelectedDates([])
  }

  // Stretch to Resize: Adjust start/end dates by dragging edges
  const handleTaskResize = (taskId: string, newStartDate: Date, newEndDate: Date) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, startDate: newStartDate, endDate: newEndDate } : task)),
    )
  }

  const handleTaskDelete = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId))
  }

  // Month navigation
  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  return (
    <div className="h-screen bg-white flex flex-col font-sans">
      {/* Google Calendar-style Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 hover:bg-gray-100 rounded-full"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </Button>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Grid3X3 className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl text-gray-700 font-normal">Calendar</h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Real-time Search */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64 h-10 border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <Button variant="ghost" size="sm" className="p-2 hover:bg-gray-100 rounded-full">
            <Settings className="w-5 h-5 text-gray-600" />
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Collapsible Sidebar with Filters */}
        <Sidebar
          isOpen={sidebarOpen}
          categories={CATEGORIES}
          categoryFilters={categoryFilters}
          setCategoryFilters={setCategoryFilters}
          timeFilter={timeFilter}
          setTimeFilter={setTimeFilter}
          taskCount={filteredTasks.length}
          totalTasks={tasks.length}
        />

        {/* Main Calendar Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Calendar Navigation Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={goToToday}
                className="px-4 py-2 text-sm font-medium text-gray-700 border-gray-300 hover:bg-gray-50 rounded-md bg-transparent"
              >
                Today
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateMonth("prev")}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigateMonth("next")}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </Button>
              </div>

              <h2 className="text-xl font-normal text-gray-900">{format(currentDate, "MMMM yyyy")}</h2>
            </div>

            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium"
            >
              <Plus className="w-4 h-4" />
              Create
            </Button>
          </div>

          {/* Calendar Grid with Drag & Drop */}
          <div className="flex-1 overflow-auto bg-white">
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
              <CalendarGrid
                days={calendarDays}
                tasks={filteredTasks}
                currentDate={currentDate}
                onDateSelection={handleDateSelection}
                onTaskResize={handleTaskResize}
                onTaskDelete={handleTaskDelete}
              />
              <DragOverlay>
                {draggedTask && (
                  <div
                    className="px-2 py-1 text-xs font-medium text-white rounded shadow-lg"
                    style={{ backgroundColor: draggedTask.color }}
                  >
                    {draggedTask.name}
                  </div>
                )}
              </DragOverlay>
            </DndContext>
          </div>
        </main>
      </div>

      {/* Task Creation Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedDates([])
        }}
        onSubmit={handleTaskCreate}
        selectedDates={selectedDates}
        categories={CATEGORIES}
      />
    </div>
  )
}
