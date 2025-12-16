"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Info, Copy } from "lucide-react"

interface CloneParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: any
  onClone: (parameter: any) => void
}

export default function CloneParameterModal({ open, onOpenChange, parameter, onClone }: CloneParameterModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    key: "",
  })
  const [keyError, setKeyError] = useState("")

  useEffect(() => {
    if (parameter) {
      setFormData({
        name: `${parameter.name} (Copy)`,
        key: `${parameter.key}_copy`,
      })
    }
  }, [parameter])

  const handleKeyChange = (value: string) => {
    const snakeCaseValue = value.toLowerCase().replace(/[^a-z0-9_]/g, "_")
    setFormData({ ...formData, key: snakeCaseValue })

    if (snakeCaseValue && !/^[a-z][a-z0-9_]*$/.test(snakeCaseValue)) {
      setKeyError("Key must be in snake_case format")
    } else {
      setKeyError("")
    }
  }

  const handleSubmit = () => {
    if (!formData.name || !formData.key || keyError) {
      return
    }

    onClone({
      ...parameter,
      ...formData,
      id: Date.now().toString(), // Generate new ID
      vendorCount: 0, // Reset vendor count
      vendors: [], // Clear vendors
      createdAt: new Date().toISOString().split("T")[0],
    })

    onOpenChange(false)
  }

  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Clone Parameter
          </DialogTitle>
        </DialogHeader>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Cloning copies the schema and validation rules but clears vendor linkages and usage history.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          {/* Source Parameter */}
          <div className="space-y-2">
            <Label>Cloning From</Label>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <code className="text-sm font-mono">{parameter.key}</code>
              <Badge variant="outline">{parameter.dataType}</Badge>
            </div>
          </div>

          {/* What's Copied */}
          <div className="space-y-2">
            <Label>What's Being Copied</Label>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>✓ Data Type: {parameter.dataType}</p>
              <p>✓ Validation Rules: {parameter.validationRules}</p>
              {parameter.unit && <p>✓ Unit: {parameter.unit}</p>}
              {parameter.defaultValue && <p>✓ Default Value: {parameter.defaultValue}</p>}
            </div>
          </div>

          {/* What's Cleared */}
          <div className="space-y-2">
            <Label>What's Cleared</Label>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>✗ Vendor Linkages ({parameter.vendorCount} vendors will NOT be copied)</p>
              <p>✗ Usage History</p>
            </div>
          </div>

          {/* New Parameter Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              New Parameter Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          {/* New Key */}
          <div className="space-y-2">
            <Label htmlFor="key">
              New Key <span className="text-destructive">*</span>
            </Label>
            <Input
              id="key"
              value={formData.key}
              onChange={(e) => handleKeyChange(e.target.value)}
              className={keyError ? "border-destructive" : ""}
            />
            {keyError && <p className="text-xs text-destructive">{keyError}</p>}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.name || !formData.key || !!keyError}
            className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            <Copy className="h-4 w-4" />
            Create Parameter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
