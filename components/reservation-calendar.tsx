"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

interface ReservationCalendarProps {
  onDateSelect: (date: string) => void
  selectedDate: string | null
  bookedDates?: string[]
}

export function ReservationCalendar({ onDateSelect, selectedDate, bookedDates = [] }: ReservationCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    return { daysInMonth, startingDayOfWeek, year, month }
  }

  const { daysInMonth, startingDayOfWeek, year, month } = getDaysInMonth(currentMonth)

  const monthNames = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ]

  const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"]

  const handlePreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const isDatePast = (day: number) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const checkDate = new Date(year, month, day)
    return checkDate < today
  }

  const isDateSelected = (day: number) => {
    const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    return selectedDate === dateString
  }

  const isDateBooked = (day: number) => {
    const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
    return bookedDates.includes(dateString)
  }

  const handleDateClick = (day: number) => {
    if (!isDatePast(day)) {
      const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
      onDateSelect(dateString)
    }
  }

  const emptyDays = Array.from({ length: startingDayOfWeek }, (_, i) => i)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)

  return (
    <Card className="p-6 bg-background">
      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-xl font-semibold text-primary">
          {monthNames[month]} {year}
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePreviousMonth}
            className="h-8 w-8 border-primary/20 hover:bg-primary/10 bg-transparent"
          >
            <ChevronLeft className="h-4 w-4 text-primary" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={handleNextMonth}
            className="h-8 w-8 border-primary/20 hover:bg-primary/10 bg-transparent"
          >
            <ChevronRight className="h-4 w-4 text-primary" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {dayNames.map((day) => (
          <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}

        {emptyDays.map((_, index) => (
          <div key={`empty-${index}`} />
        ))}

        {days.map((day) => {
          const isPast = isDatePast(day)
          const isSelected = isDateSelected(day)
          const isBooked = isDateBooked(day)

          return (
            <button
              key={day}
              onClick={() => handleDateClick(day)}
              disabled={isPast}
              className={cn(
                "aspect-square p-2 text-sm rounded-lg transition-all",
                "hover:bg-primary/10 focus:outline-none focus:ring-2 focus:ring-primary",
                isPast && "opacity-40 cursor-not-allowed hover:bg-transparent",
                !isPast && !isSelected && "bg-background text-primary border border-primary/20",
                isSelected && "bg-primary text-primary-foreground font-semibold",
                isBooked && !isSelected && "bg-accent/20 border-accent",
              )}
            >
              {day}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex gap-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-primary" />
          <span className="text-muted-foreground">Seleccionado</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-accent/20 border border-accent" />
          <span className="text-muted-foreground">Con reservas</span>
        </div>
      </div>
    </Card>
  )
}
