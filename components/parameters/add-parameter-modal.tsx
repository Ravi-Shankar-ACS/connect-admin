"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Info, Loader2 } from "lucide-react"
import { vendorAPI } from "@/lib/vendor-api"
import type { UIVendor } from "@/lib/types"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (data: any) => Promise<void>
}

const VARIABLE_TYPES = [
  "STRING",
  "INTEGER",
  "FLOAT",
  "BOOLEAN",
  "ARRAY",
  "INTEGER_RANGE",
  "FLOAT_RANGE",
  "ENUM",
  "JSON",
]

interface FormState {
  name: string
  key: string
  vendor: string
  type: string
  isConstant: boolean
  value: string
  min: string
  max: string
  enumElementType: string
  enumValues: string
  pinCount: string
  pinType: string
  unit: string
  validationRules: string
  defaultValue: string
  description: string
}

export default function CreateParameterModal({
  open,
  onOpenChange,
  onCreate,
}: Props) {
  const initialFormState: FormState = {
    name: "",
    key: "",
    vendor: "none",
    type: "",
    isConstant: false,
    value: "",
    min: "",
    max: "",
    enumElementType: "",
    enumValues: "",
    pinCount: "",
    pinType: "",
    unit: "",
    validationRules: "",
    defaultValue: "",
    description: "",
  }

  const [form, setForm] = useState<FormState>(initialFormState)
  const [vendors, setVendors] = useState<UIVendor[]>([])
  const [loadingVendors, setLoadingVendors] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>("")

  const isEnum = form.type === "ENUM"
  const isRange = form.type === "INTEGER_RANGE" || form.type === "FLOAT_RANGE"
  const showConstantBlock = form.isConstant && !isEnum && !isRange

  // Fetch vendors from API
  useEffect(() => {
    if (open) {
      fetchVendors()
      setError("") // Clear errors when modal opens
    }
  }, [open])

  // CRITICAL FIX: Reset form when modal closes
  useEffect(() => {
    if (!open) {
      // Reset form to initial state
      setForm(initialFormState)
      setError("")
      setSubmitting(false)
    }
  }, [open])

  const fetchVendors = async () => {
    try {
      setLoadingVendors(true)
      const response = await vendorAPI.getVendors({
        status: 'active',
        limit: 50
      })
      
      if (response.success && response.data) {
        const uiVendors = response.data.vendors.map((vendor: any) => ({
          id: vendor.id,
          name: vendor.name,
          code: vendor.code,
          status: vendor.status,
          authType: vendor.auth_type || 'Not Configured',
          clientId: vendor.client_id,
          parameters: vendor.parameter_count || 0,
          devices: vendor.device_count || 0,
          createdAt: new Date(vendor.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }),
          lastSync: vendor.last_sync || 'Never',
          industry: vendor.industry,
          description: vendor.description,
        }))
        setVendors(uiVendors)
      }
    } catch (error) {
      console.error("Failed to fetch vendors:", error)
      setVendors([])
    } finally {
      setLoadingVendors(false)
    }
  }

  // Generate key from name
  useEffect(() => {
    if (form.name && !form.key) {
      const generatedKey = form.name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '')
      setForm((prev: FormState) => ({ ...prev, key: generatedKey }))
    }
  }, [form.name])

  const handleSubmit = async () => {
    // Validation
    if (!form.name || !form.key || !form.type) {
      setError("Name, Key, and Type are required")
      return
    }
    
    if (form.key.length < 2) {
      setError("Key must be at least 2 characters")
      return
    }

    if (form.key.length > 100) {
      setError("Key must not exceed 100 characters")
      return
    }

    if (!/^[a-z][a-z0-9_]*$/.test(form.key)) {
      setError("Key must start with a lowercase letter and contain only lowercase letters, numbers, and underscores")
      return
    }

    if (isEnum && (!form.enumElementType || !form.enumValues)) {
      setError("Enum Element Type and Values are required")
      return
    }

    try {
      setSubmitting(true)
      setError("")
      
      // Prepare the data for API
      const parameterData = {
        name: form.name.trim(),
        key: form.key,
        type: form.type,
        isConstant: form.isConstant,
        value: form.value,
        min: form.min,
        max: form.max,
        enumElementType: form.enumElementType,
        enumValues: form.enumValues,
        pinCount: form.pinCount,
        pinType: form.pinType,
        unit: form.unit,
        validationRules: form.validationRules,
        defaultValue: form.defaultValue,
        description: form.description,
        // FIXED: Send vendor only if it's not "none"
        vendor: form.vendor === "none" ? undefined : form.vendor,
      }

      console.log("[ADD_MODAL] Creating parameter with data:", parameterData)
      
      // Call parent handler and wait for completion
      await onCreate(parameterData)
      
      // CRITICAL: Don't close modal here or reset form
      // Let the parent handle modal close after all operations complete
      
    } catch (error) {
      console.error("[ADD_MODAL] Error in form submission:", error)
      setError("Failed to create parameter. Please try again.")
      setSubmitting(false) // Re-enable button on error
    }
  }

  const handleDialogChange = (open: boolean) => {
    // Only allow closing if not submitting
    if (!open && submitting) {
      return // Prevent closing while submitting
    }
    
    if (!open) {
      setError("")
      setSubmitting(false)
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-w-xl h-[90vh] p-0 flex flex-col">
        {/* HEADER */}
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Create New Parameter</DialogTitle>
        </DialogHeader>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <Info className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* INFO */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Define the parameter structure. You can link to a vendor now or later.
            </AlertDescription>
          </Alert>

          {/* PARAMETER NAME */}
          <div className="space-y-2">
            <Label>Parameter Name *</Label>
            <Input
              className="h-11 w-full"
              placeholder="Enter Parameter Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              disabled={submitting}
            />
          </div>

          {/* PARAMETER KEY */}
          <div className="space-y-2">
            <Label>Parameter Key *</Label>
            <Input
              className="h-11 w-full"
              placeholder="Unique key (auto-generated)"
              value={form.key}
              onChange={(e) =>
                setForm({ ...form, key: e.target.value })
              }
              disabled={submitting}
            />
            <p className="text-xs text-muted-foreground">
              Unique identifier. Auto-generated from name. Use lowercase with underscores.
            </p>
          </div>

          {/* VENDORS - OPTIONAL LINKING */}
          <div className="space-y-2">
            <Label>Link to Vendor (Optional)</Label>
            {loadingVendors ? (
              <div className="flex items-center justify-center h-11 border rounded-md bg-muted/50">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-sm text-muted-foreground">Loading vendors...</span>
              </div>
            ) : (
              <Select
                value={form.vendor}
                onValueChange={(v) =>
                  setForm({ ...form, vendor: v })
                }
                disabled={submitting}
              >
                <SelectTrigger className="h-11 w-full">
                  <SelectValue placeholder={
                    vendors.length === 0 
                      ? "No active vendors available" 
                      : "Select a vendor (optional)..."
                  } />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None (link later)</SelectItem>
                  {vendors.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.name} {v.code ? `(${v.code})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {vendors.length === 0 && !loadingVendors && (
              <p className="text-xs text-muted-foreground">
                No active vendors found. You can still create the parameter and link vendors later.
              </p>
            )}
          </div>

          {/* VARIABLE TYPE + CONSTANT */}
          <div className="grid grid-cols-[1fr_auto] gap-6 items-end">
            <div className="space-y-2">
              <Label>Variable Type *</Label>
              <Select
                value={form.type}
                onValueChange={(v) =>
                  setForm({
                    ...form,
                    type: v,
                    isConstant: v === "ENUM" ? false : form.isConstant,
                  })
                }
                disabled={submitting}
              >
                <SelectTrigger className="h-11 w-full">
                  <SelectValue placeholder="Select Type..." />
                </SelectTrigger>
                <SelectContent>
                  {VARIABLE_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {form.type && !isEnum && !isRange && (
              <div className="flex items-center gap-2 pb-2">
                <Switch
                  id="constant-switch"
                  checked={form.isConstant}
                  onCheckedChange={(checked) =>
                    setForm({ ...form, isConstant: checked })
                  }
                  disabled={submitting}
                />
                <Label htmlFor="constant-switch" className="cursor-pointer">
                  Is Constant
                </Label>
              </div>
            )}
          </div>

          {/* CONSTANT VALUE BLOCK */}
          {showConstantBlock && (
            <div className="space-y-2">
              <Label>Constant Value *</Label>
              <Input
                className="h-11 w-full"
                placeholder="Enter constant value"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: e.target.value })}
                disabled={submitting}
              />
            </div>
          )}

          {/* RANGE FIELDS */}
          {isRange && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Min Value *</Label>
                <Input
                  type="number"
                  className="h-11 w-full"
                  placeholder="Min"
                  value={form.min}
                  onChange={(e) => setForm({ ...form, min: e.target.value })}
                  disabled={submitting}
                />
              </div>
              <div className="space-y-2">
                <Label>Max Value *</Label>
                <Input
                  type="number"
                  className="h-11 w-full"
                  placeholder="Max"
                  value={form.max}
                  onChange={(e) => setForm({ ...form, max: e.target.value })}
                  disabled={submitting}
                />
              </div>
            </div>
          )}

          {/* ENUM FIELDS */}
          {isEnum && (
            <>
              <div className="space-y-2">
                <Label>Enum Element Type *</Label>
                <RadioGroup
                  value={form.enumElementType}
                  onValueChange={(v) =>
                    setForm({ ...form, enumElementType: v })
                  }
                  disabled={submitting}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="STRING" id="string" />
                      <Label htmlFor="string" className="cursor-pointer">
                        STRING
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="NUMBER" id="number" />
                      <Label htmlFor="number" className="cursor-pointer">
                        NUMBER
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="BOOLEAN" id="boolean" />
                      <Label htmlFor="boolean" className="cursor-pointer">
                        BOOLEAN
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>

              <div className="space-y-2">
                <Label>Enum Values *</Label>
                <Textarea
                  className="w-full min-h-[80px]"
                  placeholder="Enter comma-separated values (e.g., value1, value2, value3)"
                  value={form.enumValues}
                  onChange={(e) =>
                    setForm({ ...form, enumValues: e.target.value })
                  }
                  disabled={submitting}
                />
              </div>
            </>
          )}

          {/* DEFAULT VALUE */}
          <div className="space-y-2">
            <Label>Default Value</Label>
            <Textarea
              className="w-full min-h-[60px]"
              placeholder="Enter default value"
              value={form.defaultValue}
              onChange={(e) =>
                setForm({ ...form, defaultValue: e.target.value })
              }
              disabled={submitting}
            />
          </div>

          {/* DESCRIPTION */}
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              className="w-full min-h-[80px]"
              placeholder="Enter parameter description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              disabled={submitting}
            />
          </div>

          {/* ADVANCED OPTIONS */}
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="advanced">
              <AccordionTrigger className="text-sm font-medium">
                Advanced Options
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                {/* PIN CONFIGURATION */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Pin Count</Label>
                    <Input
                      type="number"
                      className="h-11 w-full"
                      placeholder="e.g., 4"
                      value={form.pinCount}
                      onChange={(e) =>
                        setForm({ ...form, pinCount: e.target.value })
                      }
                      disabled={submitting}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Pin Type</Label>
                    <Select
                      value={form.pinType}
                      onValueChange={(v) =>
                        setForm({ ...form, pinType: v })
                      }
                      disabled={submitting}
                    >
                      <SelectTrigger className="h-11 w-full">
                        <SelectValue placeholder="Select..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GPIO">GPIO</SelectItem>
                        <SelectItem value="ANALOG">ANALOG</SelectItem>
                        <SelectItem value="DIGITAL">DIGITAL</SelectItem>
                        <SelectItem value="PWM">PWM</SelectItem>
                        <SelectItem value="I2C">I2C</SelectItem>
                        <SelectItem value="SPI">SPI</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* UNIT */}
                <div className="space-y-2">
                  <Label>Unit</Label>
                  <Input
                    className="h-11 w-full"
                    placeholder="e.g., °C, V, A"
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    disabled={submitting}
                  />
                </div>

                {/* VALIDATION RULES */}
                <div className="space-y-2">
                  <Label>Validation Rules</Label>
                  <Textarea
                    className="w-full min-h-[60px]"
                    placeholder="Enter validation rules"
                    value={form.validationRules}
                    onChange={(e) =>
                      setForm({ ...form, validationRules: e.target.value })
                    }
                    disabled={submitting}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-6 py-4 border-t">
          <Button
            variant="outline"
            onClick={() => handleDialogChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={submitting || !form.name || !form.key || !form.type}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Creating...
              </>
            ) : (
              "Create Parameter"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}