"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { X, AlertTriangle } from "lucide-react"

interface EditParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: any
  onSave: (parameter: any) => void
}

const VENDORS = [
  { id: "1", name: "Acme IoT Systems" },
  { id: "2", name: "TechCorp Sensors" },
  { id: "3", name: "SmartDevice Inc." },
  { id: "4", name: "IoT Solutions Ltd" },
]

export default function EditParameterModal({ open, onOpenChange, parameter, onSave }: EditParameterModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    isConstant: false,
    unit: "",
    minValue: "",
    maxValue: "",
    enumValues: "",
    regex: "",
    defaultValue: "",
  })
  const [selectedVendors, setSelectedVendors] = useState<string[]>([])
  const [showTypeWarning, setShowTypeWarning] = useState(false)
  const [showConstantWarning, setShowConstantWarning] = useState(false)

  useEffect(() => {
    if (parameter) {
      setFormData({
        name: parameter.name,
        isConstant: parameter.isConstant || false,
        unit: parameter.unit || "",
        minValue: "",
        maxValue: "",
        enumValues: "",
        regex: "",
        defaultValue: parameter.defaultValue || "",
      })
      setSelectedVendors(["1", "2"]) // Mock linked vendors
    }
  }, [parameter])

  const toggleVendor = (vendorId: string) => {
    setSelectedVendors((prev) => (prev.includes(vendorId) ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]))
  }

  const handleSubmit = () => {
    onSave({
      ...parameter,
      ...formData,
      vendors: selectedVendors,
    })
    onOpenChange(false)
  }

  const isReferenced = parameter?.vendorCount > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Parameter</DialogTitle>
        </DialogHeader>

        {isReferenced && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              This parameter is referenced by {parameter.vendorCount} vendor(s). Type changes are not allowed.
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          {/* Parameter Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Parameter Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={isReferenced}
            />
            {isReferenced && <p className="text-xs text-muted-foreground">Name cannot be changed while referenced</p>}
          </div>

          {/* Key (Read-only) */}
          <div className="space-y-2">
            <Label>Key</Label>
            <code className="block text-sm font-mono bg-muted px-3 py-2 rounded">{parameter?.key}</code>
            <p className="text-xs text-muted-foreground">Key cannot be modified</p>
          </div>

          {/* Variable Type (Read-only if referenced) */}
          <div className="space-y-2">
            <Label>Variable Type</Label>
            <div className="flex items-center gap-2">
              <Badge variant="outline">{parameter?.dataType}</Badge>
              <p className="text-xs text-muted-foreground">
                {isReferenced ? "Type cannot be changed while referenced" : "Type is locked after creation"}
              </p>
            </div>
          </div>

          {/* Is Constant */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="isConstant">Is Constant</Label>
              <p className="text-xs text-muted-foreground">
                {showConstantWarning && "Changing this may affect vendor integrations"}
              </p>
            </div>
            <Switch
              id="isConstant"
              checked={formData.isConstant}
              onCheckedChange={(checked) => {
                setFormData({ ...formData, isConstant: checked })
                setShowConstantWarning(checked !== parameter?.isConstant)
              }}
            />
          </div>

          {/* Unit */}
          <div className="space-y-2">
            <Label htmlFor="unit">Unit</Label>
            <Input
              id="unit"
              placeholder="e.g., °C, V, %"
              value={formData.unit}
              onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
            />
          </div>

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

          {/* Validation Rules (Warning only) */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-sm">
              Validation rule changes may break existing vendor integrations. Proceed with caution.
            </AlertDescription>
          </Alert>

          {/* Vendors */}
          <div className="space-y-2">
            <Label>Linked Vendors</Label>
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
            <p className="text-xs text-muted-foreground">Vendor linking can always be modified</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!formData.name}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
