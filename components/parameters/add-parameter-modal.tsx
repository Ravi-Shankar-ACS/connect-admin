"use client"

import { useState } from "react"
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
import { Info } from "lucide-react"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (data: any) => void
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

const VENDORS = [
  { id: "1", name: "Acme IoT Systems" },
  { id: "2", name: "TechCorp Sensors" },
  { id: "3", name: "SmartDevice Inc." },
]

export default function CreateParameterModal({
  open,
  onOpenChange,
  onCreate,
}: Props) {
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
  })

  const isEnum = form.type === "ENUM"
  const isRange =
    form.type === "INTEGER_RANGE" || form.type === "FLOAT_RANGE"

  const showConstantBlock =
    form.isConstant &&
    !isEnum &&
    !isRange

  const handleSubmit = () => {
    if (!form.name || !form.vendor || !form.type) return
    if (isEnum && (!form.enumElementType || !form.enumValues)) return
    onCreate(form)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] p-0 flex flex-col">

        {/* HEADER */}
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle>Create New Parameter</DialogTitle>
        </DialogHeader>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">

          {/* INFO */}
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              Define the parameter structure. Usage is configured elsewhere.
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
            />
          </div>

          {/* VENDORS */}
          <div className="space-y-2">
            <Label>Vendors *</Label>
            <Select
              value={form.vendor}
              onValueChange={(v) =>
                setForm({ ...form, vendor: v })
              }
            >
              <SelectTrigger className="h-11 w-full">
                <SelectValue placeholder="Select Vendors..." />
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
              >
                <SelectTrigger className="h-11 w-full">
                  <SelectValue placeholder="Select Variable Type" />
                </SelectTrigger>
                <SelectContent>
                  {VARIABLE_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3 pb-1">
              <Label className="text-sm text-muted-foreground">
                Is Constant
              </Label>
              <Switch
                checked={form.isConstant}
                disabled={isEnum}
                onCheckedChange={(v) =>
                  setForm({ ...form, isConstant: v })
                }
              />
            </div>
          </div>

          {/* ENUM CONFIG */}
          {isEnum && (
            <div className="rounded-lg border bg-muted/30 p-4 space-y-5">
              <div className="space-y-2">
                <Label>Element Type *</Label>
                <RadioGroup
                  className="flex gap-6"
                  value={form.enumElementType}
                  onValueChange={(v) =>
                    setForm({ ...form, enumElementType: v })
                  }
                >
                  {["STRING", "NUMBER", "BOOLEAN"].map((t) => (
                    <div key={t} className="flex items-center gap-2">
                      <RadioGroupItem value={t} />
                      <Label className="font-normal">{t}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {form.enumElementType && (
                <div className="space-y-2">
                  <Label>Value *</Label>
                  <Input
                    className="h-11 w-full"
                    placeholder={
                      form.enumElementType === "NUMBER"
                        ? "e.g. 1, -5, 3.14"
                        : form.enumElementType === "BOOLEAN"
                        ? "true, false"
                        : "e.g. online, offline, error"
                    }
                    value={form.enumValues}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        enumValues: e.target.value,
                      })
                    }
                  />
                </div>
              )}
            </div>
          )}

          {/* CONSTANT VALUE */}
          {showConstantBlock && (
            <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
              <Label>Value</Label>

              {(form.type === "STRING" ||
                form.type === "INTEGER" ||
                form.type === "FLOAT") && (
                <Input
                  className="h-11 w-full"
                  type={form.type === "STRING" ? "text" : "number"}
                  placeholder="Enter value"
                  onChange={(e) =>
                    setForm({ ...form, value: e.target.value })
                  }
                />
              )}

              {form.type === "BOOLEAN" && (
                <div className="flex items-center justify-between rounded-md border px-4 py-3">
                  <span className="text-sm">Value</span>
                  <Switch
                    checked={!!form.value}
                    onCheckedChange={(v) =>
                      setForm({ ...form, value: v })
                    }
                  />
                </div>
              )}

              {(form.type === "ARRAY" || form.type === "JSON") && (
                <Textarea
                  className="min-h-[120px] font-mono text-sm"
                  placeholder={form.type === "ARRAY" ? "[]" : "{}"}
                />
              )}
            </div>
          )}

          {/* RANGE */}
          {isRange && (
            <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
              <Label>Range</Label>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  className="h-11 w-full"
                  type="number"
                  placeholder="Minimum Value"
                  onChange={(e) =>
                    setForm({ ...form, min: e.target.value })
                  }
                />
                <Input
                  className="h-11 w-full"
                  type="number"
                  placeholder="Maximum Value"
                  onChange={(e) =>
                    setForm({ ...form, max: e.target.value })
                  }
                />
              </div>
            </div>
          )}

          {/* ADVANCED OPTIONS */}
          <Accordion type="single" collapsible>
            <AccordionItem
              value="advanced"
              className="rounded-lg border"
            >
              <AccordionTrigger className="px-4 py-3 text-sm font-medium">
                Advanced Options
              </AccordionTrigger>

              <AccordionContent className="px-4 pb-6 pt-4 space-y-6">
                <div className="space-y-2">
                  <Label>Pin Count</Label>
                  <Input
                    className="h-11 w-full"
                    placeholder="Enter Pin Count"
                    onChange={(e) =>
                      setForm({
                        ...form,
                        pinCount: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label>Pin Type</Label>
                  <Select
                    onValueChange={(v) =>
                      setForm({ ...form, pinType: v })
                    }
                  >
                    <SelectTrigger className="h-11 w-full">
                      <SelectValue placeholder="Select Pin Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="GPIO">GPIO</SelectItem>
                      <SelectItem value="ANALOG">Analog</SelectItem>
                      <SelectItem value="DIGITAL">Digital</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-6 py-4 border-t">
          <Button className="w-full h-11" onClick={handleSubmit}>
            Create Parameter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
