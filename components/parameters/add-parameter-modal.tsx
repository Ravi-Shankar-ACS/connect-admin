"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { X, Info } from "lucide-react"

interface AddParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (parameter: any) => void
}

const DATA_TYPES = [
  { value: "INTEGER", label: "Integer" },
  { value: "FLOAT", label: "Float" },
  { value: "STRING", label: "String" },
  { value: "BOOLEAN", label: "Boolean" },
  { value: "ENUM", label: "Enum" },
  { value: "JSON", label: "JSON" },
]

const VENDORS = [
  { id: "1", name: "Acme IoT Systems" },
  { id: "2", name: "TechCorp Sensors" },
  { id: "3", name: "SmartDevice Inc." },
  { id: "4", name: "IoT Solutions Ltd" },
]

export default function AddParameterModal({ open, onOpenChange, onAdd }: AddParameterModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    key: "",
    variableType: "",
    isConstant: false,
    unit: "",
    minValue: "",
    maxValue: "",
    enumValues: "",
    regex: "",
    defaultValue: "",
    pinCount: "",
    pinType: "",
  })
  const [selectedVendors, setSelectedVendors] = useState<string[]>([])
  const [keyError, setKeyError] = useState("")

  const handleKeyChange = (value: string) => {
    const snakeCaseValue = value.toLowerCase().replace(/[^a-z0-9_]/g, "_")
    setFormData({ ...formData, key: snakeCaseValue })

    // Validate snake_case
    if (snakeCaseValue && !/^[a-z][a-z0-9_]*$/.test(snakeCaseValue)) {
      setKeyError("Key must be in snake_case format (lowercase, underscores)")
    } else {
      setKeyError("")
    }
  }

  const toggleVendor = (vendorId: string) => {
    setSelectedVendors((prev) => (prev.includes(vendorId) ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]))
  }

  const handleSubmit = () => {
    if (!formData.name || !formData.key || !formData.variableType || keyError) {
      return
    }

    onAdd({
      ...formData,
      vendors: selectedVendors,
    })

    // Reset form
    setFormData({
      name: "",
      key: "",
      variableType: "",
      isConstant: false,
      unit: "",
      minValue: "",
      maxValue: "",
      enumValues: "",
      regex: "",
      defaultValue: "",
      pinCount: "",
      pinType: "",
    })
    setSelectedVendors([])
    onOpenChange(false)
  }

  const isNumeric = formData.variableType === "INTEGER" || formData.variableType === "FLOAT"
  const isEnum = formData.variableType === "ENUM"
  const isString = formData.variableType === "STRING"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Parameter</DialogTitle>
        </DialogHeader>

        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Parameters define what data exists, not who uses it. Vendor linking is optional.
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          {/* Parameter Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Parameter Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              placeholder="e.g., Temperature"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          {/* Key */}
          <div className="space-y-2">
            <Label htmlFor="key">
              Key <span className="text-destructive">*</span>
            </Label>
            <Input
              id="key"
              placeholder="e.g., temp"
              value={formData.key}
              onChange={(e) => handleKeyChange(e.target.value)}
              className={keyError ? "border-destructive" : ""}
            />
            {keyError && <p className="text-xs text-destructive">{keyError}</p>}
            <p className="text-xs text-muted-foreground">Must be in snake_case format</p>
          </div>

          {/* Variable Type */}
          <div className="space-y-2">
            <Label htmlFor="variableType">
              Variable Type <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.variableType}
              onValueChange={(value) => setFormData({ ...formData, variableType: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select data type" />
              </SelectTrigger>
              <SelectContent>
                {DATA_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Is Constant */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="isConstant">Is Constant</Label>
              <p className="text-xs text-muted-foreground">Value cannot be changed after creation</p>
            </div>
            <Switch
              id="isConstant"
              checked={formData.isConstant}
              onCheckedChange={(checked) => setFormData({ ...formData, isConstant: checked })}
            />
          </div>

          {/* Vendors (Optional) */}
          <div className="space-y-2">
            <Label>Link to Vendors (Optional)</Label>
            <div className="flex flex-wrap gap-2">
              {VENDORS.map((vendor) => (
                <Badge
                  key={vendor.id}
                  variant={selectedVendors.includes(vendor.id) ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => toggleVendor(vendor.id)}
                >
                  {vendor.name}
                  {selectedVendors.includes(vendor.id) && <X className="ml-1 h-3 w-3" />}
                </Badge>
              ))}
            </div>
          </div>

          {/* Advanced Options */}
          <Accordion type="single" collapsible>
            <AccordionItem value="advanced">
              <AccordionTrigger className="text-sm">Advanced Options</AccordionTrigger>
              <AccordionContent className="space-y-4 pt-2">
                {/* Unit (for numeric types) */}
                {isNumeric && (
                  <div className="space-y-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Input
                      id="unit"
                      placeholder="e.g., °C, V, %"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    />
                  </div>
                )}

                {/* Min/Max Value (for numeric types) */}
                {isNumeric && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="minValue">Min Value</Label>
                      <Input
                        id="minValue"
                        type="number"
                        placeholder="e.g., 0"
                        value={formData.minValue}
                        onChange={(e) => setFormData({ ...formData, minValue: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="maxValue">Max Value</Label>
                      <Input
                        id="maxValue"
                        type="number"
                        placeholder="e.g., 100"
                        value={formData.maxValue}
                        onChange={(e) => setFormData({ ...formData, maxValue: e.target.value })}
                      />
                    </div>
                  </div>
                )}

                {/* Enum Values */}
                {isEnum && (
                  <div className="space-y-2">
                    <Label htmlFor="enumValues">Enum Values</Label>
                    <Input
                      id="enumValues"
                      placeholder="e.g., online, offline, error"
                      value={formData.enumValues}
                      onChange={(e) => setFormData({ ...formData, enumValues: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">Comma-separated values</p>
                  </div>
                )}

                {/* Regex (for string types) */}
                {isString && (
                  <div className="space-y-2">
                    <Label htmlFor="regex">Regex Pattern</Label>
                    <Input
                      id="regex"
                      placeholder="e.g., ^[A-Z]{3}$"
                      value={formData.regex}
                      onChange={(e) => setFormData({ ...formData, regex: e.target.value })}
                    />
                  </div>
                )}

                {/* Default Value */}
                <div className="space-y-2">
                  <Label htmlFor="defaultValue">Default Value</Label>
                  <Input
                    id="defaultValue"
                    placeholder="Optional default value"
                    value={formData.defaultValue}
                    onChange={(e) => setFormData({ ...formData, defaultValue: e.target.value })}
                  />
                </div>

                {/* Hardware-specific fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="pinCount">Pin Count</Label>
                    <Input
                      id="pinCount"
                      type="number"
                      placeholder="e.g., 8"
                      value={formData.pinCount}
                      onChange={(e) => setFormData({ ...formData, pinCount: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pinType">Pin Type</Label>
                    <Input
                      id="pinType"
                      placeholder="e.g., GPIO"
                      value={formData.pinType}
                      onChange={(e) => setFormData({ ...formData, pinType: e.target.value })}
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.name || !formData.key || !formData.variableType || !!keyError}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            Create Parameter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
