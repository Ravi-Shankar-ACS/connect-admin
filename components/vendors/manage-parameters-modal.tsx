"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Search } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

// Mock parameters data
const mockParameters = [
  { id: "1", name: "Temperature", dataType: "number", status: "Active" },
  { id: "2", name: "Humidity", dataType: "number", status: "Active" },
  { id: "3", name: "Battery Voltage", dataType: "number", status: "Active" },
  { id: "4", name: "GPS Location", dataType: "geopoint", status: "Active" },
  { id: "5", name: "Device Status", dataType: "enum", status: "Active" },
  { id: "6", name: "Error Code", dataType: "string", status: "Active" },
  { id: "7", name: "Firmware Version", dataType: "string", status: "Active" },
  { id: "8", name: "Signal Strength", dataType: "number", status: "Inactive" },
  { id: "9", name: "Power Consumption", dataType: "number", status: "Active" },
  { id: "10", name: "Network Latency", dataType: "number", status: "Active" },
  { id: "11", name: "CPU Usage", dataType: "number", status: "Active" },
  { id: "12", name: "Memory Usage", dataType: "number", status: "Active" },
  { id: "13", name: "Disk Space", dataType: "number", status: "Inactive" },
  { id: "14", name: "Uptime", dataType: "number", status: "Active" },
]

interface ManageParametersModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vendor: any
  onSuccess: () => void
}

export function ManageParametersModal({ open, onOpenChange, vendor, onSuccess }: ManageParametersModalProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedParameters, setSelectedParameters] = useState<string[]>(["1", "2", "3", "4"])

  const handleToggleParameter = (parameterId: string) => {
    setSelectedParameters((prev) =>
      prev.includes(parameterId) ? prev.filter((id) => id !== parameterId) : [...prev, parameterId],
    )
  }

  const handleSubmit = () => {
    onSuccess()
    onOpenChange(false)
  }

  const filteredParameters = mockParameters.filter((param) =>
    param.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Manage Parameters</DialogTitle>
          <DialogDescription>
            Link global parameters to {vendor.name}
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Main content with explicit height calculation */}
        <div className="flex-1 flex flex-col min-h-0 px-6 py-4">
          {/* Search Input - Fixed at top */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search parameters..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-11 w-full"
            />
          </div>

          {/* ✅ ScrollArea with explicit max-height */}
          <div className="flex-1 min-h-0 overflow-hidden">
            <ScrollArea className="h-full">
              <div className="pr-4 space-y-3">
                {filteredParameters.map((parameter) => {
                  const isLinked = selectedParameters.includes(parameter.id)
                  const isInactive = parameter.status === "Inactive"

                  return (
                    <div 
                      key={parameter.id} 
                      className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <Checkbox
                          checked={isLinked}
                          onCheckedChange={() => handleToggleParameter(parameter.id)}
                          disabled={isInactive}
                          className="shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium truncate">{parameter.name}</p>
                          <p className="text-sm text-muted-foreground truncate">{parameter.dataType}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge 
                          variant={parameter.status === "Active" ? "default" : "outline"}
                          className={
                            parameter.status === "Active"
                              ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                              : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                          }
                        >
                          {parameter.status}
                        </Badge>
                        {isLinked && (
                          <Badge 
                            variant="secondary" 
                            className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0"
                          >
                            Linked
                          </Badge>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </ScrollArea>
          </div>

          {/* Selection count - Fixed at bottom of content area */}
          <div className="text-sm text-muted-foreground pt-4 mt-4 border-t">
            {selectedParameters.length} of {filteredParameters.length} parameters selected
          </div>
        </div>

        {/* ✅ Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="h-11"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              Update Parameters
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}