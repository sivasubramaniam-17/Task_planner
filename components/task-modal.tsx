"use client"

import type React from "react"
import type { Task } from "../app/page"
import { useState } from "react"
import { format } from "date-fns"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Clock, Palette } from "lucide-react"

interface TaskModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (name: string, category: Task["category"]) => void
  selectedDates: Date[]
  categories: readonly { name: string; color: string }[]
}

export function TaskModal({ isOpen, onClose, onSubmit, selectedDates, categories }: TaskModalProps) {
  const [taskName, setTaskName] = useState("")
  const [category, setCategory] = useState<Task["category"]>("Personal")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (taskName.trim()) {
      onSubmit(taskName.trim(), category)
      setTaskName("")
      setCategory("Personal")
    }
  }

  const handleClose = () => {
    setTaskName("")
    setCategory("Personal")
    onClose()
  }

  if (selectedDates.length !== 2) return null

  const startDate = selectedDates[0]
  const endDate = selectedDates[1]
  const selectedCategory = categories.find((c) => c.name === category)

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md font-sans">
        <DialogHeader>
          <DialogTitle className="text-xl font-normal text-gray-900">Add event</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Input
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="Add title"
              autoFocus
              className="text-lg border-0 border-b border-gray-300 rounded-none px-0 py-3 focus:border-blue-500 focus:ring-0 placeholder:text-gray-400"
            />
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <Calendar className="w-5 h-5" />
            <div className="text-sm">
              {format(startDate, "EEE, MMM d")} - {format(endDate, "EEE, MMM d, yyyy")}
            </div>
          </div>

          <div className="flex items-center gap-3 text-gray-600">
            <Clock className="w-5 h-5" />
            <div className="text-sm">All day</div>
          </div>

          <div className="flex items-center gap-3">
            <Palette className="w-5 h-5 text-gray-600" />
            <Select value={category} onValueChange={(value) => setCategory(value as Task["category"])}>
              <SelectTrigger className="border-0 p-0 h-auto focus:ring-0">
                <SelectValue>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: selectedCategory?.color }} />
                    <span className="text-sm">{category}</span>
                  </div>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.name} value={cat.name}>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                      <span>{cat.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="ghost" onClick={handleClose} className="text-blue-600 hover:bg-blue-50">
              Cancel
            </Button>
            <Button type="submit" disabled={!taskName.trim()} className="bg-blue-600 hover:bg-blue-700 text-white px-6">
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
