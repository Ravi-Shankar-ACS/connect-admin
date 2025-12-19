// /components/parameters/clone-parameter-modal.tsx
"use client"

import { useState, useEffect } from "react"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Info, 
  Copy, 
  Check, 
  X, 
  Settings,
  Loader2
} from "lucide-react"
import { parameterAPI } from "@/lib/parameter-api"
import { handleParameterAPIError } from "@/lib/parameter-api"
import type { UIParameter } from "@/lib/types"

interface CloneParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: UIParameter
  onClone: (success: boolean, message?: string) => void
}

export default function CloneParameterModal({ 
  open, 
  onOpenChange, 
  parameter, 
  onClone 
}: CloneParameterModalProps) {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [formData, setFormData] = useState({
    name: "",
    key: "",
  })
  const [keyError, setKeyError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // ============================================
  // INITIALIZE FORM
  // ============================================
  useEffect(() => {
    if (open && parameter) {
      initializeForm()
    }
  }, [open, parameter])

  const initializeForm = () => {
    // Generate a unique key by appending timestamp
    const timestamp = Date.now().toString().slice(-4)
    const baseKey = parameter.key.replace(/_copy\d*$/, '') // Remove any existing _copy suffix
    const newKey = `${baseKey}_copy_${timestamp}`
    
    setFormData({
      name: `${parameter.name} (Copy)`,
      key: newKey.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
    })
    setKeyError("")
    setError("")
  }

  // ============================================
  // KEY VALIDATION
  // ============================================
  const handleKeyChange = (value: string) => {
    const snakeCaseValue = value.toLowerCase().replace(/[^a-z0-9_]/g, "_")
    setFormData({ ...formData, key: snakeCaseValue })

    if (snakeCaseValue && !/^[a-z][a-z0-9_]*$/.test(snakeCaseValue)) {
      setKeyError("Key must start with a letter and contain only lowercase letters, numbers, and underscores")
    } else if (snakeCaseValue.length < 2) {
      setKeyError("Key must be at least 2 characters long")
    } else if (snakeCaseValue.length > 100) {
      setKeyError("Key must not exceed 100 characters")
    } else {
      setKeyError("")
    }
  }

  // ============================================
  // VALIDATE KEY AVAILABILITY
  // ============================================
  const validateKeyAvailability = async (key: string): Promise<boolean> => {
    try {
      const response = await parameterAPI.validateParameterKey(key, parameter.id)
      return response.success ? (response.data?.available === true) : false
    } catch (error) {
      console.error("Key validation error:", error)
      return false
    }
  }

  // ============================================
  // HANDLE FORM SUBMISSION - FIXED
  // ============================================
  const handleSubmit = async () => {
    // Validate form
    if (!formData.name || !formData.key) {
      setError("Parameter name and key are required")
      return
    }

    if (keyError) {
      return
    }

    // Validate name length
    if (formData.name.trim().length < 2) {
      setError("Parameter name must be at least 2 characters long")
      return
    }

    if (formData.name.trim().length > 255) {
      setError("Parameter name must not exceed 255 characters")
      return
    }

    try {
      setSubmitting(true)
      setError("")

      console.log("[CLONE_MODAL] Starting clone...")

      // Check if key is available
      const isKeyAvailable = await validateKeyAvailability(formData.key)
      if (!isKeyAvailable) {
        setError("This key is already in use. Please choose a different key.")
        setSubmitting(false)
        return
      }

      // Call API to clone parameter
      const response = await parameterAPI.cloneParameter(parameter.id, {
        name: formData.name.trim(),
        key: formData.key
      })

      console.log("[CLONE_MODAL] Clone response:", response)

      if (response.success) {
        console.log("[CLONE_MODAL] Clone successful")
        
        // CRITICAL FIX: Call parent handler FIRST
        onClone(true, `Parameter "${formData.name}" cloned successfully`)
        
        // Then close modal after short delay
        setTimeout(() => {
          onOpenChange(false)
        }, 500)
      } else {
        console.error("[CLONE_MODAL] Clone failed:", response.message)
        setError(response.message || "Failed to clone parameter")
      }
    } catch (error: any) {
      console.error("[CLONE_MODAL] Clone error:", error)
      const errorMessage = handleParameterAPIError(error)
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  // ============================================
  // HANDLE DIALOG CLOSE
  // ============================================
  const handleDialogChange = (open: boolean) => {
    // Only allow closing if not submitting
    if (!open && submitting) {
      return
    }
    
    if (!open) {
      // Reset state when closing
      setError("")
      setSubmitting(false)
      setKeyError("")
    }
    onOpenChange(open)
  }

  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Clone Parameter
          </DialogTitle>
          <DialogDescription>
            Create a copy of "{parameter.name}" with a new key and name
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <Info className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Information Alert */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Cloning copies the schema and validation rules but clears vendor linkages and usage history.
            </AlertDescription>
          </Alert>

          {/* Summary Strip */}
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

          {/* What's Being Copied Section */}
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
                  <p className="text-sm text-muted-foreground">{parameter.validationRules || "No validation rules"}</p>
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
                    Default: {parameter.defaultValue !== undefined ? String(parameter.defaultValue) : "Not set"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-sm">Advanced Settings</p>
                  <p className="text-sm text-muted-foreground">
                    {parameter.pinCount && `Pin count: ${parameter.pinCount}, `}
                    {parameter.pinType && `Pin type: ${parameter.pinType}`}
                    {!parameter.pinCount && !parameter.pinType && "No advanced settings"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* What's Cleared Section */}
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

          {/* New Parameter Details */}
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
                  disabled={submitting}
                />
                <p className="text-xs text-muted-foreground">
                  Use a descriptive name that reflects the parameter's purpose
                </p>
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
                  disabled={submitting}
                />
                {keyError ? (
                  <p className="text-xs text-destructive">{keyError}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Use snake_case format (lowercase letters, numbers, underscores starting with a letter)
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleDialogChange(false)}
              className="h-11"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={
                submitting || 
                !formData.name || 
                !formData.key || 
                !!keyError ||
                formData.name.trim().length < 2 ||
                formData.key.length < 2
              }
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Create Parameter
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}