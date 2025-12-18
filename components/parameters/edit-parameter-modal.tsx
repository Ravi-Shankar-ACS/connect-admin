"use client"

import { useEffect, useState } from "react"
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
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Info, AlertTriangle, Lock, Settings, Type, Hash, List, Minus } from "lucide-react"

interface EditParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: any
  onSave: (data: any) => void
}

const VARIABLE_TYPES = [
  { value: "STRING", label: "String", icon: Type },
  { value: "INTEGER", label: "Integer", icon: Hash },
  { value: "FLOAT", label: "Float", icon: Hash },
  { value: "BOOLEAN", label: "Boolean", icon: Settings },
  { value: "ARRAY", label: "Array", icon: List },
  { value: "INTEGER_RANGE", label: "Integer Range", icon: Minus },
  { value: "FLOAT_RANGE", label: "Float Range", icon: Minus },
  { value: "ENUM", label: "Enum", icon: List },
  { value: "JSON", label: "JSON", icon: Settings },
]
const VENDORS = [
  { id: "1", name: "Acme IoT Systems" },
  { id: "2", name: "TechCorp Sensors" },
  { id: "3", name: "SmartDevice Inc." },
  { id: "4", name: "IoT Solutions Ltd" },
  { id: "5", name: "Smart Grid Tech" },
]

export default function EditParameterModal({ open, onOpenChange, parameter, onSave }: EditParameterModalProps) {
  const [form, setForm] = useState<any>({
    name: "",
    vendor: "",
    type: "",
    isConstant: false,
    value: "",
    min: "",
    max: "",
    enumElementType: "",
    enumValues: "",
    pinCount: "",
    pinType: "",
    description: "",
  })

  const isReferenced = parameter?.vendorCount > 0

  useEffect(() => {
    if (!parameter) return

    setForm({
      name: parameter.name ?? "",
      vendor: parameter.vendorId ?? "",
      type: parameter.type ?? "",
      isConstant: parameter.isConstant ?? false,
      value: parameter.value ?? "",
      min: parameter.min ?? "",
      max: parameter.max ?? "",
      enumElementType: parameter.enumElementType ?? "",
      enumValues: parameter.enumValues ?? "",
      pinCount: parameter.pinCount ?? "",
      pinType: parameter.pinType ?? "",
      description: parameter.description ?? "",
    })
  }, [parameter])

  const isEnum = form.type === "ENUM"
  const isRange = form.type === "INTEGER_RANGE" || form.type === "FLOAT_RANGE"
  const showConstantBlock = form.isConstant && !isEnum && !isRange

  const handleSubmit = () => {
    if (!form.name || !form.vendor || !form.type) return
    if (isEnum && (!form.enumElementType || !form.enumValues)) return

    onSave({
      ...parameter,
      ...form,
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
            <Settings className="h-5 w-5" />
            Edit Parameter
          </DialogTitle>
          <DialogDescription>
            Update parameter configuration and structure
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* ✅ Section 1: Alerts & Warnings */}
          <div className="space-y-3">
            {isReferenced && (
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  This parameter is used by {parameter.vendorCount} vendor(s). Some fields are locked for data integrity.
                </AlertDescription>
              </Alert>
            )}

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Editing structure may affect existing vendor integrations. Review changes carefully.
              </AlertDescription>
            </Alert>
          </div>

          <Separator />

          {/* ✅ Section 2: Parameter Identity */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              Parameter Identity
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Parameter Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  disabled={isReferenced}
                  className="h-11 w-full"
                  required
                />
                {isReferenced && (
                  <p className="text-xs text-muted-foreground">Name cannot be changed while parameter is in use</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="vendor">
                  Primary Vendor <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.vendor}
                  onValueChange={(v) => setForm({ ...form, vendor: v })}
                >
                  <SelectTrigger id="vendor" className="h-11 w-full">
                    <SelectValue placeholder="Select primary vendor..." />
                  </SelectTrigger>
                  <SelectContent>
                    {VENDORS.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the purpose and usage of this parameter"
                  className="min-h-[88px] w-full"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 3: Data Type Configuration */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              Data Type Configuration
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-[1fr_auto] gap-6 items-end">
                <div className="space-y-2">
                  <Label htmlFor="type">
                    Variable Type <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={form.type}
                    disabled={isReferenced}
                    onValueChange={(v) =>
                      setForm({
                        ...form,
                        type: v,
                        isConstant: v === "ENUM" ? false : form.isConstant,
                      })
                    }
                  >
                    <SelectTrigger id="type" className="h-11 w-full">
                      <SelectValue placeholder="Select variable type" />
                    </SelectTrigger>
                    <SelectContent>
                      {VARIABLE_TYPES.map(({ value, label, icon: Icon }) => (
                        <SelectItem key={value} value={value} className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {isReferenced && (
                    <p className="text-xs text-muted-foreground">Data type cannot be changed while parameter is in use</p>
                  )}
                </div>

                <div className="flex items-center gap-3 pb-1">
                  <Label className="text-sm text-muted-foreground whitespace-nowrap">
                    Is Constant
                  </Label>
                  <Switch
                    checked={form.isConstant}
                    disabled={isEnum || isReferenced}
                    onCheckedChange={(v) => setForm({ ...form, isConstant: v })}
                  />
                </div>
              </div>

              {/* ✅ Enum Configuration */}
              {isEnum && (
                <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
                  <div className="space-y-2">
                    <Label>Element Type <span className="text-destructive">*</span></Label>
                    <RadioGroup
                      className="flex gap-6"
                      value={form.enumElementType}
                      onValueChange={(v) => setForm({ ...form, enumElementType: v })}
                    >
                      {["STRING", "NUMBER", "BOOLEAN"].map((t) => (
                        <div key={t} className="flex items-center gap-2">
                          <RadioGroupItem value={t} id={`enum-${t}`} />
                          <Label htmlFor={`enum-${t}`} className="font-normal cursor-pointer">
                            {t}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>

                  {form.enumElementType && (
                    <div className="space-y-2">
                      <Label htmlFor="enumValues">
                        Allowed Values <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="enumValues"
                        value={form.enumValues}
                        onChange={(e) => setForm({ ...form, enumValues: e.target.value })}
                        placeholder={
                          form.enumElementType === "NUMBER"
                            ? "e.g., 1, -5, 3.14"
                            : form.enumElementType === "BOOLEAN"
                            ? "true, false"
                            : "e.g., online, offline, error"
                        }
                        className="h-11 w-full"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ✅ Constant Value Configuration */}
              {showConstantBlock && (
                <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
                  <Label>Constant Value</Label>

                  {(form.type === "STRING" || form.type === "INTEGER" || form.type === "FLOAT") && (
                    <Input
                      value={form.value}
                      onChange={(e) => setForm({ ...form, value: e.target.value })}
                      type={form.type === "STRING" ? "text" : "number"}
                      placeholder="Enter constant value"
                      className="h-11 w-full"
                    />
                  )}

                  {form.type === "BOOLEAN" && (
                    <div className="flex items-center justify-between rounded-md border px-4 py-3">
                      <span className="text-sm">Value</span>
                      <Switch
                        checked={form.value === "true"}
                        onCheckedChange={(v) => setForm({ ...form, value: v ? "true" : "false" })}
                      />
                    </div>
                  )}

                  {(form.type === "ARRAY" || form.type === "JSON") && (
                    <Textarea
                      value={form.value}
                      onChange={(e) => setForm({ ...form, value: e.target.value })}
                      placeholder={form.type === "ARRAY" ? "Enter array in JSON format" : "Enter JSON object"}
                      className="min-h-[120px] font-mono text-sm"
                    />
                  )}
                </div>
              )}

              {/* ✅ Range Configuration */}
              {isRange && (
                <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
                  <Label>Range Limits</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="min">Minimum Value</Label>
                      <Input
                        id="min"
                        type="number"
                        value={form.min}
                        onChange={(e) => setForm({ ...form, min: e.target.value })}
                        className="h-11 w-full"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max">Maximum Value</Label>
                      <Input
                        id="max"
                        type="number"
                        value={form.max}
                        onChange={(e) => setForm({ ...form, max: e.target.value })}
                        className="h-11 w-full"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* ✅ Section 4: Advanced Options (Progressive Disclosure) */}
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="advanced">
              <AccordionTrigger className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Advanced Options
              </AccordionTrigger>
              <AccordionContent className="pt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pinCount">Pin Count</Label>
                  <Input
                    id="pinCount"
                    value={form.pinCount}
                    onChange={(e) => setForm({ ...form, pinCount: e.target.value })}
                    placeholder="Enter pin count"
                    className="h-11 w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pinType">Pin Type</Label>
                  <Select
                    value={form.pinType}
                    onValueChange={(v) => setForm({ ...form, pinType: v })}
                  >
                    <SelectTrigger id="pinType" className="h-11 w-full">
                      <SelectValue placeholder="Select pin type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GPIO">GPIO</SelectItem>
                      <SelectItem value="ANALOG">Analog</SelectItem>
                      <SelectItem value="DIGITAL">Digital</SelectItem>
                      <SelectItem value="PWM">PWM</SelectItem>
                      <SelectItem value="I2C">I2C</SelectItem>
                      <SelectItem value="SPI">SPI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Separator />

          {/* ✅ Section 5: Read-only Information (System Info) */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              System Information
            </h3>
            
            <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Parameter Key</p>
                <p className="font-mono text-sm font-medium">{parameter.key}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500" />
                  <p className="text-sm font-medium">Active</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Linked Vendors</p>
                <p className="text-sm font-medium">{parameter.vendorCount}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm font-medium">{parameter.createdAt}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Default Value</p>
                <code className="text-xs font-mono bg-background px-2 py-1 rounded">
                  {parameter.defaultValue}
                </code>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Unit</p>
                <p className="text-sm font-medium">{parameter.unit || "—"}</p>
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
              disabled={!form.name || !form.vendor || !form.type || (isEnum && (!form.enumElementType || !form.enumValues))}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              Save Changes
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}