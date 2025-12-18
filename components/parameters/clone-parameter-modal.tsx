"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Info, Copy, Check, X, Settings } from "lucide-react"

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
      setKeyError("Key must start with a letter and contain only lowercase letters, numbers, and underscores")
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
      id: Date.now().toString(),
      vendorCount: 0,
      vendors: [],
      createdAt: new Date().toISOString().split("T")[0],
    })

    onOpenChange(false)
  }

  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Clone Parameter
          </DialogTitle>
          <DialogDescription>
            Create a copy of "{parameter.name}" with a new key and name
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* ✅ Alert Section */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Cloning copies the schema and validation rules but clears vendor linkages and usage history.
            </AlertDescription>
          </Alert>

          {/* ✅ Summary Strip */}
          <div className="p-4 bg-muted/30 rounded-lg space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Source Parameter
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Name</p>
                <p className="font-medium">{parameter.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Key</p>
                <code className="text-sm font-mono bg-background px-2 py-1 rounded">{parameter.key}</code>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Data Type</p>
                <Badge variant="outline" className="text-xs">
                  {parameter.dataType}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Vendors</p>
                <p className="font-medium">{parameter.vendorCount}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ What's Being Copied Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              What's Being Copied
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Schema & Structure</p>
                  <p className="text-sm text-muted-foreground">Data type, validation rules, and configuration</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Validation Rules</p>
                  <p className="text-sm text-muted-foreground">{parameter.validationRules}</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Default Configuration</p>
                  <p className="text-sm text-muted-foreground">
                    {parameter.unit && `Unit: ${parameter.unit}, `}
                    Default: {parameter.defaultValue}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ What's Cleared Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              What's Cleared
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <X className="h-4 w-4 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Vendor Linkages</p>
                  <p className="text-sm text-muted-foreground">
                    {parameter.vendorCount} vendor{parameter.vendorCount !== 1 ? 's' : ''} will NOT be copied
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <X className="h-4 w-4 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Usage History</p>
                  <p className="text-sm text-muted-foreground">All usage data and historical references</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <X className="h-4 w-4 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Audit Trail</p>
                  <p className="text-sm text-muted-foreground">Creation/modification history will start fresh</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ New Parameter Details */}
          <div className="space-y-6">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              New Parameter Details
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Parameter Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter new parameter name"
                  className="h-11 w-full"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="key">
                  Parameter Key <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="key"
                  value={formData.key}
                  onChange={(e) => handleKeyChange(e.target.value)}
                  placeholder="e.g., temperature_new"
                  className={`h-11 w-full ${keyError ? "border-destructive" : ""}`}
                  required
                />
                {keyError ? (
                  <p className="text-xs text-destructive">{keyError}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Use snake_case format (lowercase letters, numbers, underscores)
                  </p>
                )}
              </div>
            </div>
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
              disabled={!formData.name || !formData.key || !!keyError}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2"
            >
              <Copy className="h-4 w-4" />
              Create Parameter
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}