"use client"

import type React from "react"
import { useState, useEffect } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { 
  X, Radio, Camera, FileJson, Code, Wifi,
  BatteryCharging, Zap, Car, Music, Lightbulb, Fan,
  Video, Music as AudioIcon, Bike, Truck, Package,
  WifiOff, Cpu, Globe, Code2, Braces, Database,
  FileText, FileCode, AlertCircle, Lock
} from "lucide-react"

interface EditCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: any
  onSuccess: (policy: any) => void
}

export function EditCommPolicyModal({ open, onOpenChange, policy, onSuccess }: EditCommPolicyModalProps) {
  // Default JSON structures
  const defaultMessageStructure = `{
  "schema": "v1",
  "type": "telemetry",
  "fields": [
    {
      "name": "temperature",
      "type": "float",
      "unit": "°C"
    },
    {
      "name": "humidity",
      "type": "float",
      "unit": "%"
    }
  ]
}`

  const defaultConfirmationStructure = `{
  "schema": "v1",
  "type": "confirmation",
  "ack": true,
  "timestamp": "ISO8601",
  "messageId": "uuid"
}`

  const defaultPayloadMessageStructure = `{
  "schema": "payload_v1",
  "format": "array",
  "elements": [
    {
      "id": "sensor_1",
      "type": "reading",
      "dataType": "numeric"
    }
  ]
}`

  const defaultPayloadConfirmationStructure = `{
  "schema": "payload_v1",
  "type": "acknowledgment",
  "required": true,
  "fields": [
    {
      "name": "status",
      "type": "string"
    },
    {
      "name": "receivedAt",
      "type": "timestamp"
    }
  ]
}`

  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    groupName: "",
    firmwareControlled: false,
    itemType: "",
    protocol: "",
    messageFormat: "",
    centricType: "TOPIC",
    messageStructure: defaultMessageStructure,
    needConfirmation: false,
    confirmationStructure: defaultConfirmationStructure,
    payloadTopics: [""],
    payloadMessageStructure: defaultPayloadMessageStructure,
    payloadConfirmationStructure: defaultPayloadConfirmationStructure,
  })

  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  // Reset form when policy changes
  useEffect(() => {
    if (policy) {
      setFormData({
        name: policy.name || "",
        icon: policy.icon || "",
        groupName: policy.groupName || "",
        firmwareControlled: policy.firmwareControlled || false,
        itemType: policy.itemType || "",
        protocol: policy.protocol || "",
        messageFormat: policy.messageFormat || "",
        centricType: policy.centricType || "TOPIC",
        messageStructure: policy.messageStructure || defaultMessageStructure,
        needConfirmation: !!policy.confirmationStructure,
        confirmationStructure: policy.confirmationStructure || defaultConfirmationStructure,
        payloadTopics: Array.isArray(policy.payloadTopics) && policy.payloadTopics.length > 0 
          ? policy.payloadTopics 
          : [""],
        payloadMessageStructure: policy.payloadMessageStructure || defaultPayloadMessageStructure,
        payloadConfirmationStructure: policy.payloadConfirmationStructure || defaultPayloadConfirmationStructure,
      })
    }
  }, [policy])

  // Handle payload topics
  const handleAddTopic = () => {
    setFormData({
      ...formData,
      payloadTopics: [...formData.payloadTopics, ""]
    })
  }

  const handleRemoveTopic = (index: number) => {
    const newTopics = formData.payloadTopics.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      payloadTopics: newTopics
    })
  }

  const handleTopicChange = (index: number, value: string) => {
    const newTopics = [...formData.payloadTopics]
    newTopics[index] = value
    setFormData({
      ...formData,
      payloadTopics: newTopics
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const updatedPolicy = {
      ...policy,
      ...formData,
      confirmationStructure: formData.centricType === "TOPIC" && formData.needConfirmation ? formData.confirmationStructure : null,
      payloadTopics: formData.centricType === "PAYLOAD" ? formData.payloadTopics.filter((t: string) => t && t.trim()) : [],
      payloadMessageStructure: formData.centricType === "PAYLOAD" ? formData.payloadMessageStructure : null,
      payloadConfirmationStructure: formData.centricType === "PAYLOAD" ? formData.payloadConfirmationStructure : null,
    }

    onSuccess(updatedPolicy)
    onOpenChange(false)
  }

  // Icon options for dropdown
  const iconOptions = [
    { value: "charger", label: "Charger", icon: BatteryCharging },
    { value: "sensor", label: "Sensor", icon: Wifi },
    { value: "light", label: "Light", icon: Lightbulb },
    { value: "fan", label: "Fan", icon: Fan },
    { value: "music", label: "Music", icon: Music },
    { value: "switch", label: "Switch", icon: Zap },
    { value: "drone", label: "Drone", icon: Package },
    { value: "car", label: "Car", icon: Car },
    { value: "energy", label: "Energy", icon: Zap },
    { value: "video", label: "Video", icon: Video },
    { value: "audio", label: "Audio", icon: AudioIcon },
    { value: "bike", label: "Bike", icon: Bike },
    { value: "truck", label: "Truck", icon: Truck },
    { value: "device", label: "Device", icon: Package },
    { value: "thing", label: "Thing", icon: WifiOff },
    { value: "cpu", label: "CPU", icon: Cpu },
    { value: "globe", label: "Globe", icon: Globe },
    { value: "radio", label: "Radio", icon: Radio },
    { value: "code", label: "Code", icon: Code2 },
    { value: "json", label: "JSON", icon: Braces },
    { value: "database", label: "Database", icon: Database },
  ]

  const hasLinkedItems = policy?.linkedItems > 0

  // Helper function to safely check if a string is not empty
  const isStringNotEmpty = (str: string | null | undefined): boolean => {
    return str !== null && str !== undefined && typeof str === 'string' && str.trim().length > 0
  }

  // Helper function to safely get string value
  const getSafeString = (str: string | null | undefined, defaultValue: string = ""): string => {
    return str !== null && str !== undefined && typeof str === 'string' ? str : defaultValue
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Edit Communication Policy</DialogTitle>
          <DialogDescription>
            Update transport-level device connectivity behavior
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Section 1: Alert for linked items */}
            {hasLinkedItems && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  This policy has {policy.linkedItems} linked item(s). Some fields may be restricted.
                </AlertDescription>
              </Alert>
            )}

            {/* ✅ Section 2: Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Basic Information
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={hasLinkedItems}
                    className="h-11 w-full"
                    required
                  />
                  {hasLinkedItems && (
                    <p className="text-xs text-muted-foreground">
                      <Lock className="h-3 w-3 inline mr-1" />
                      Name cannot be changed while items are linked
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-icon">
                    Icon <span className="text-destructive">*</span>
                  </Label>
                  <Select 
                    value={formData.icon} 
                    onValueChange={(value) => setFormData({ ...formData, icon: value })}
                  >
                    <SelectTrigger id="edit-icon" className="h-11 w-full">
                      <SelectValue placeholder="Select an icon" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64">
                      {iconOptions.map((iconOption) => {
                        const IconComponent = iconOption.icon
                        return (
                          <SelectItem key={iconOption.value} value={iconOption.value}>
                            <div className="flex items-center gap-2">
                              <IconComponent className="h-4 w-4" />
                              <span>{iconOption.label}</span>
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 3: Group Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Group Configuration
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="edit-groupName">
                  Group Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="edit-groupName"
                  value={formData.groupName}
                  onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                  disabled={hasLinkedItems}
                  className="h-11 w-full"
                  required
                />
                {hasLinkedItems && (
                  <p className="text-xs text-muted-foreground">
                    <Lock className="h-3 w-3 inline mr-1" />
                    Group name cannot be changed while items are linked
                  </p>
                )}
              </div>
            </div>

            <Separator />

            {/* ✅ Section 4: Firmware Control */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Firmware Control
              </h3>
              
              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div className="space-y-0.5">
                  <Label className="text-base">Need us to provide firmware?</Label>
                  <p className="text-sm text-muted-foreground">
                    Firmware Controlled
                  </p>
                </div>
                <Switch
                  checked={formData.firmwareControlled}
                  onCheckedChange={(checked) => setFormData({ ...formData, firmwareControlled: checked })}
                />
              </div>
            </div>

            <Separator />

            {/* ✅ Section 5: Read-only Technical Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Technical Information (Read-only)
              </h3>
              
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Item Type</p>
                  <Badge variant="outline" className="text-xs">
                    {policy?.itemType || "—"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Protocol</p>
                  <Badge variant="outline" className="text-xs">
                    {policy?.protocol || "—"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Message Format</p>
                  <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 text-xs">
                    {policy?.messageFormat || "—"}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Centric Type</p>
                  <Badge variant="secondary" className="text-xs">
                    {policy?.centricType || "—"}
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Technical configuration cannot be changed after creation
              </p>
            </div>

            <Separator />

            {/* ✅ Section 6: Centric Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Centric Configuration
              </h3>
              
              <div className="space-y-2">
                <Label>
                  Centric Type: <span className="font-medium">{formData.centricType}</span>
                </Label>
                <div className="p-3 bg-muted/20 rounded-lg">
                  <p className="text-sm">
                    Current centric type: <Badge variant="secondary">{formData.centricType}</Badge>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Centric type cannot be changed after creation
                  </p>
                </div>
              </div>
            </div>

            {/* ✅ CONDITIONAL FIELDS BASED ON CENTRIC TYPE */}
            
            {/* BRANCH A: TOPIC Centric Type */}
            {formData.centricType === "TOPIC" && (
              <>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Topic Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-messageStructure">
                        Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">JSON/Structure Definition</span>
                          <Badge variant="outline" className="text-xs">
                            <FileCode className="h-3 w-3 mr-1" />
                            Structure
                          </Badge>
                        </div>
                        <Textarea
                          id="edit-messageStructure"
                          value={formData.messageStructure}
                          onChange={(e) => setFormData({ ...formData, messageStructure: e.target.value })}
                          placeholder={`{
  "schema": "v1",
  "fields": [...]
}`}
                          className="min-h-[180px] w-full font-mono text-sm"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Define the message structure schema in JSON format</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <div className="space-y-0.5">
                        <Label className="text-base">Need confirmation message structure?</Label>
                        <p className="text-sm text-muted-foreground">
                          Toggle on/off for confirmation structure
                        </p>
                      </div>
                      <Switch
                        checked={formData.needConfirmation}
                        onCheckedChange={(checked) => setFormData({ ...formData, needConfirmation: checked })}
                      />
                    </div>

                    {formData.needConfirmation && (
                      <div className="space-y-2">
                        <Label htmlFor="edit-confirmationStructure">
                          Confirmation Message Structure <span className="text-destructive">*</span>
                        </Label>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Confirmation Schema</span>
                            <Badge variant="outline" className="text-xs">
                              <FileText className="h-3 w-3 mr-1" />
                              Confirmation
                            </Badge>
                          </div>
                          <Textarea
                            id="edit-confirmationStructure"
                            value={formData.confirmationStructure}
                            onChange={(e) => setFormData({ ...formData, confirmationStructure: e.target.value })}
                            placeholder={`{
  "schema": "v1",
  "type": "confirmation",
  "fields": [...]
}`}
                            className="min-h-[180px] w-full font-mono text-sm"
                            required={formData.needConfirmation}
                          />
                          <p className="text-xs text-muted-foreground">Define the confirmation message structure schema</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* BRANCH B: PAYLOAD Centric Type */}
            {formData.centricType === "PAYLOAD" && (
              <>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Payload Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-payloadTopics">
                        Payload Centric Topics <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        {formData.payloadTopics.map((topic: string, index: number) => (
                          <div key={index} className="flex gap-2">
                            <Input
                              value={topic}
                              onChange={(e) => handleTopicChange(index, e.target.value)}
                              placeholder="Enter Topic"
                              className="h-11 w-full"
                              required={index === 0}
                            />
                            {index > 0 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-11 w-11"
                                onClick={() => handleRemoveTopic(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAddTopic}
                        className="mt-2"
                      >
                        + Add Topic
                      </Button>
                      <p className="text-xs text-muted-foreground">Add multiple topics as needed</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="edit-payloadMessageStructure">
                        Payload Centric Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Payload Structure Schema</span>
                          <Badge variant="outline" className="text-xs">
                            <Database className="h-3 w-3 mr-1" />
                            Payload Schema
                          </Badge>
                        </div>
                        <Textarea
                          id="edit-payloadMessageStructure"
                          value={formData.payloadMessageStructure}
                          onChange={(e) => setFormData({ ...formData, payloadMessageStructure: e.target.value })}
                          placeholder={`{
  "schema": "payload_v1",
  "format": "array",
  "elements": [...]
}`}
                          className="min-h-[180px] w-full font-mono text-sm"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Define the payload message structure schema</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="edit-payloadConfirmationStructure">
                        Payload Centric Confirmation Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Payload Confirmation Schema</span>
                          <Badge variant="outline" className="text-xs">
                            <FileText className="h-3 w-3 mr-1" />
                            Required
                          </Badge>
                        </div>
                        <Textarea
                          id="edit-payloadConfirmationStructure"
                          value={formData.payloadConfirmationStructure}
                          onChange={(e) => setFormData({ ...formData, payloadConfirmationStructure: e.target.value })}
                          placeholder={`{
  "schema": "payload_v1",
  "type": "acknowledgment",
  "fields": [...]
}`}
                          className="min-h-[180px] w-full font-mono text-sm"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Confirmation message structures will be required</p>
                      </div>
                    </div>
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* BRANCH C: HYBRID Centric Type */}
            {formData.centricType === "HYBRID" && (
              <>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Hybrid Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Hybrid - Topic Section */}
                    <div className="space-y-2">
                      <Label className="text-base">Topic Configuration</Label>
                      <div className="space-y-2">
                        <Label htmlFor="edit-hybridMessageStructure">
                          Message Structure
                        </Label>
                        <Textarea
                          id="edit-hybridMessageStructure"
                          value={formData.messageStructure}
                          onChange={(e) => setFormData({ ...formData, messageStructure: e.target.value })}
                          placeholder="Enter topic message structure"
                          className="min-h-[120px] w-full font-mono text-sm"
                        />
                      </div>
                    </div>

                    {/* Hybrid - Payload Section */}
                    <div className="space-y-2">
                      <Label className="text-base">Payload Configuration</Label>
                      <div className="space-y-2">
                        <Label htmlFor="edit-hybridPayloadStructure">
                          Payload Message Structure
                        </Label>
                        <Textarea
                          id="edit-hybridPayloadStructure"
                          value={formData.payloadMessageStructure}
                          onChange={(e) => setFormData({ ...formData, payloadMessageStructure: e.target.value })}
                          placeholder="Enter payload message structure"
                          className="min-h-[120px] w-full font-mono text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* ✅ Section 7: Read-only System Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                System Information
              </h3>
              
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium">{policy?.createdAt || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Linked Items</p>
                  <p className="text-sm font-medium">{policy?.linkedItems || 0}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Version</p>
                  <p className="text-sm font-medium">{policy?.version || "—"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge 
                    variant={policy?.status === "Active" ? "default" : "secondary"}
                    className={
                      policy?.status === "Active"
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                        : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                    }
                  >
                    {policy?.status || "—"}
                  </Badge>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 8: Information Alert */}
            <Alert>
              <AlertDescription className="text-xs">
                Some fields are restricted when items are linked. Technical configuration cannot be changed after creation.
              </AlertDescription>
            </Alert>
          </form>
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
              disabled={
                !isStringNotEmpty(formData.name) || 
                !isStringNotEmpty(formData.icon) || 
                !isStringNotEmpty(formData.groupName) ||
                (formData.centricType === "TOPIC" && !isStringNotEmpty(formData.messageStructure)) ||
                (formData.centricType === "TOPIC" && formData.needConfirmation && !isStringNotEmpty(formData.confirmationStructure)) ||
                (formData.centricType === "PAYLOAD" && (
                  formData.payloadTopics.length === 0 ||
                  !isStringNotEmpty(formData.payloadTopics[0]) ||
                  !isStringNotEmpty(formData.payloadMessageStructure) ||
                  !isStringNotEmpty(formData.payloadConfirmationStructure)
                ))
              }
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