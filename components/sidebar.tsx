"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Plus, Calendar, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface SidebarProps {
  isOpen: boolean
  categories: readonly { name: string; color: string }[]
  categoryFilters: string[]
  setCategoryFilters: (filters: string[]) => void
  timeFilter: number | null
  setTimeFilter: (filter: number | null) => void
  taskCount: number
  totalTasks: number
}

const TIME_FILTERS = [
  { label: "Next 7 days", value: 7 },
  { label: "Next 14 days", value: 14 },
  { label: "Next 30 days", value: 30 },
] as const

export function Sidebar({
  isOpen,
  categories,
  categoryFilters,
  setCategoryFilters,
  timeFilter,
  setTimeFilter,
  taskCount,
  totalTasks,
}: SidebarProps) {
  const handleCategoryFilterChange = (category: string, checked: boolean) => {
    setCategoryFilters(checked ? [...categoryFilters, category] : categoryFilters.filter((c) => c !== category))
  }

  if (!isOpen) return null

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
      {/* Create Button */}
      <div className="p-4">
        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-3 px-6 font-medium shadow-sm flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Create
        </Button>
      </div>

      {/* Mini Calendar */}
      <div className="px-4 pb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">December 2024</span>
            <ChevronDown className="w-4 h-4 text-gray-500" />
          </div>
          <div className="grid grid-cols-7 gap-1 text-xs">
            {["S", "M", "T", "W", "T", "F", "S"].map((day) => (
              <div key={day} className="text-center text-gray-500 py-1">
                {day}
              </div>
            ))}
            {Array.from({ length: 31 }, (_, i) => (
              <div
                key={i + 1}
                className={cn(
                  "text-center py-1 text-gray-700 hover:bg-blue-100 rounded cursor-pointer",
                  i + 1 === new Date().getDate() && "bg-blue-600 text-white rounded",
                )}
              >
                {i + 1}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* My Calendars */}
      <div className="px-4 pb-4">
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          My calendars
        </h3>

        <div className="space-y-2">
          {categories.map((category) => (
            <div key={category.name} className="flex items-center space-x-3">
              <Checkbox
                id={category.name}
                checked={categoryFilters.includes(category.name)}
                onCheckedChange={(checked) => handleCategoryFilterChange(category.name, checked as boolean)}
                className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
              />
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }} />
              <Label htmlFor={category.name} className="text-sm text-gray-700 font-normal cursor-pointer flex-1">
                {category.name}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Time Filters */}
      <div className="px-4 pb-4">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Time range</h3>
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="all-time"
              checked={timeFilter === null}
              onCheckedChange={(checked) => checked && setTimeFilter(null)}
              className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
            />
            <Label htmlFor="all-time" className="text-sm text-gray-700 font-normal cursor-pointer">
              All events
            </Label>
          </div>
          {TIME_FILTERS.map((filter) => (
            <div key={filter.value} className="flex items-center space-x-3">
              <Checkbox
                id={`time-${filter.value}`}
                checked={timeFilter === filter.value}
                onCheckedChange={(checked) => checked && setTimeFilter(filter.value)}
                className="data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"
              />
              <Label htmlFor={`time-${filter.value}`} className="text-sm text-gray-700 font-normal cursor-pointer">
                {filter.label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Task Count */}
      <div className="mt-auto p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500">
          Showing {taskCount} of {totalTasks} events
        </div>
      </div>
    </aside>
  )
}
