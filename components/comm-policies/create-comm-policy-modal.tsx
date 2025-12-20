"use client"

import type React from "react"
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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { 
  Upload, X, Plus, Radio, Camera,
  FileJson, Code, Wifi, Globe, Cpu,
  BatteryCharging, Zap, Car, Music, 
  Lightbulb, Fan, Video, Music as AudioIcon, 
  Bike, Truck, Package, WifiOff, Code2,
  Braces, FileText, FileCode, Database, Layers
} from "lucide-react"
import type { CommPolicy } from "@/lib/comm-policy-api"

interface CreateCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (policy: Partial<CommPolicy>) => void
}

// Icon options for selection
const iconOptions = [
  { value: "radio", label: "Radio", icon: Radio },
  { value: "wifi", label: "Wifi", icon: Wifi },
  { value: "globe", label: "Globe", icon: Globe },
  { value: "cpu", label: "CPU", icon: Cpu },
  { value: "battery", label: "Battery", icon: BatteryCharging },
  { value: "zap", label: "Zap", icon: Zap },
  { value: "car", label: "Car", icon: Car },
  { value: "music", label: "Music", icon: Music },
  { value: "lightbulb", label: "Lightbulb", icon: Lightbulb },
  { value: "fan", label: "Fan", icon: Fan },
  { value: "video", label: "Video", icon: Video },
  { value: "audio", label: "Audio", icon: AudioIcon },
  { value: "bike", label: "Bike", icon: Bike },
  { value: "truck", label: "Truck", icon: Truck },
  { value: "package", label: "Package", icon: Package },
]

export function CreateCommPolicyModal({ open, onOpenChange, onSuccess }: CreateCommPolicyModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    groupName: "",
    firmwareControlled: false,
    itemType: "",
    protocol: "",
    messageFormat: "",
    centricType: "TOPIC" as "TOPIC" | "PAYLOAD",
    topic: "",
    messageStructure: `{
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
}`,
    needConfirmation: false,
    confirmationStructure: `{
  "schema": "v1",
  "type": "confirmation",
  "ack": true,
  "timestamp": "ISO8601",
  "messageId": "uuid"
}`,
    payloadTopics: [""],
    payloadMessageStructure: `{
  "schema": "payload_v1",
  "format": "array",
  "elements": [
    {
      "id": "sensor_1",
      "type": "reading",
      "dataType": "numeric"
    }
  ]
}`,
    payloadConfirmationStructure: `{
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
}`,
  })
  
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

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

    // Build the policy data to send to API
    const policyData: Partial<CommPolicy> = {
      name: formData.name,
      icon: formData.icon,
      imageUrl: imagePreview || undefined,
      groupName: formData.groupName,
      firmwareControlled: formData.firmwareControlled,
      itemType: formData.itemType,
      protocol: formData.protocol as CommPolicy['protocol'],
      messageFormat: formData.messageFormat as CommPolicy['messageFormat'],
      centricType: formData.centricType,
      status: "Draft",
      description: `Communication policy for ${formData.protocol} with ${formData.centricType} centric type`,
    }

    // Add TOPIC-centric fields
    if (formData.centricType === "TOPIC") {
      policyData.topic = formData.topic
      policyData.messageStructure = formData.messageStructure
      policyData.needConfirmation = formData.needConfirmation
      if (formData.needConfirmation) {
        policyData.confirmationStructure = formData.confirmationStructure
      }
    }

    // Add PAYLOAD-centric fields
    if (formData.centricType === "PAYLOAD") {
      policyData.payloadTopics = formData.payloadTopics.filter(t => t.trim())
      policyData.payloadMessageStructure = formData.payloadMessageStructure
      policyData.payloadConfirmationStructure = formData.payloadConfirmationStructure
    }

    onSuccess(policyData)

    // Reset form
    setFormData({
      name: "",
      icon: "",
      groupName: "",
      firmwareControlled: false,
      itemType: "",
      protocol: "",
      messageFormat: "",
      centricType: "TOPIC",
      topic: "",
      messageStructure: `{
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
}`,
      needConfirmation: false,
      confirmationStructure: `{
  "schema": "v1",
  "type": "confirmation",
  "ack": true,
  "timestamp": "ISO8601",
  "messageId": "uuid"
}`,
      payloadTopics: [""],
      payloadMessageStructure: `{
  "schema": "payload_v1",
  "format": "array",
  "elements": [
    {
      "id": "sensor_1",
      "type": "reading",
      "dataType": "numeric"
    }
  ]
}`,
      payloadConfirmationStructure: `{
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
}`,
    })
    setImageFile(null)
    setImagePreview(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Create New Communication Policy</DialogTitle>
          <DialogDescription>
            Define transport-level device connectivity behavior
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Alert */}
            <Alert>
              <AlertDescription>
                Communication policies handle transport only, never payload semantics
              </AlertDescription>
            </Alert>

            {/* Section 1: Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Basic Information
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter Communication Policy Name"
                    className="h-11 w-full"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Policy Icon</Label>
                  {imagePreview ? (
                    <div className="relative w-24 h-24 border rounded-lg overflow-hidden">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => {
                          setImageFile(null)
                          setImagePreview(null)
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Label htmlFor="image-upload" className="cursor-pointer">
                        <div className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-muted transition-colors">
                          <Upload className="h-4 w-4" />
                          <span className="text-sm">Upload Image</span>
                        </div>
                      </Label>
                      <input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      <span className="text-sm text-muted-foreground self-center">or</span>
                      <Select 
                        value={formData.icon} 
                        onValueChange={(value) => setFormData({ ...formData, icon: value })}
                      >
                        <SelectTrigger className="w-[200px]">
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
                  )}
                </div>
              </div>
            </div>

            <Separator />

            {/* Section 2: Group Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Group Configuration
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="groupName">
                  Group Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="groupName"
                  value={formData.groupName}
                  onChange={(e) => setFormData({ ...formData, groupName: e.target.value })}
                  placeholder="Enter Group Name (unique across cluster)"
                  className="h-11 w-full"
                  required
                />
              </div>
            </div>

            <Separator />

            {/* Section 3: Firmware Control */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Firmware Control
              </h3>
              
              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div className="space-y-0.5">
                  <Label htmlFor="firmware-controlled" className="font-medium">
                    Need to provide firmware?
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Enable if firmware updates are required
                  </p>
                </div>
                <Switch
                  id="firmware-controlled"
                  checked={formData.firmwareControlled}
                  onCheckedChange={(checked) => setFormData({ ...formData, firmwareControlled: checked })}
                />
              </div>
            </div>

            <Separator />

            {/* Section 4: Item Type */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Item Type
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="itemType">
                  Item Type <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="itemType"
                  value={formData.itemType}
                  onChange={(e) => setFormData({ ...formData, itemType: e.target.value })}
                  placeholder="Enter Item Type (e.g., OTTGBM_ABS25001)"
                  className="h-11 w-full"
                  required
                />
              </div>
            </div>

            <Separator />

            {/* Section 5: Protocol */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Protocol
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="protocol">
                  Protocol <span className="text-destructive">*</span>
                </Label>
                <Select 
                  value={formData.protocol} 
                  onValueChange={(value) => setFormData({ ...formData, protocol: value, messageFormat: "" })}
                >
                  <SelectTrigger id="protocol" className="h-11 w-full">
                    <SelectValue placeholder="Select protocol" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MQTT">MQTT</SelectItem>
                    <SelectItem value="HTTP">HTTP</SelectItem>
                    <SelectItem value="WEBSOCKET">WebSocket</SelectItem>
                    <SelectItem value="TCP">TCP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Section 6: Message Format */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Message Format
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="messageFormat">
                  Message Format <span className="text-destructive">*</span>
                </Label>
                <Select 
                  value={formData.messageFormat} 
                  onValueChange={(value) => setFormData({ ...formData, messageFormat: value })}
                  disabled={!formData.protocol}
                >
                  <SelectTrigger id="messageFormat" className="h-11 w-full">
                    <SelectValue placeholder="Select message format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="JSON">
                      <div className="flex items-center gap-2">
                        <FileJson className="h-4 w-4" />
                        <span>JSON</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="ARRAY">
                      <div className="flex items-center gap-2">
                        <Braces className="h-4 w-4" />
                        <span>ARRAY</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Section 7: Centric Type */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Centric Type
              </h3>
              
              <div className="space-y-2">
                <Label>
                  Centric <span className="text-destructive">*</span>
                </Label>
                <RadioGroup
                  value={formData.centricType}
                  onValueChange={(value: "TOPIC" | "PAYLOAD") => setFormData({ ...formData, centricType: value })}
                  className="grid grid-cols-2 gap-4"
                >
                  <div>
                    <RadioGroupItem value="TOPIC" id="topic" className="peer sr-only" />
                    <Label
                      htmlFor="topic"
                      className={`flex flex-col items-center justify-center rounded-lg border-2 p-4 cursor-pointer transition-all ${
                        formData.centricType === "TOPIC"
                          ? "border-primary bg-primary/10"
                          : "border-input"
                      }`}
                    >
                      <FileText className="h-6 w-6 mb-2" />
                      <span className="font-medium">TOPIC</span>
                      <span className="text-xs text-muted-foreground mt-1 text-center">Topic-based</span>
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem value="PAYLOAD" id="payload" className="peer sr-only" />
                    <Label
                      htmlFor="payload"
                      className={`flex flex-col items-center justify-center rounded-lg border-2 p-4 cursor-pointer transition-all ${
                        formData.centricType === "PAYLOAD"
                          ? "border-primary bg-primary/10"
                          : "border-input"
                      }`}
                    >
                      <Package className="h-6 w-6 mb-2" />
                      <span className="font-medium">PAYLOAD</span>
                      <span className="text-xs text-muted-foreground mt-1 text-center">Payload-based</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>

            {/* TOPIC Configuration */}
            {formData.centricType === "TOPIC" && (
              <>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Topic Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Topic Field */}
                    <div className="space-y-2">
                      <Label htmlFor="topic">
                        Topic <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="topic"
                        value={formData.topic}
                        onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                        placeholder="e.g., devices/{device_id}/telemetry"
                        className="h-11 w-full font-mono"
                        required
                      />
                    </div>

                    {/* Message Structure */}
                    <div className="space-y-2">
                      <Label htmlFor="messageStructure">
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
                          id="messageStructure"
                          value={formData.messageStructure}
                          onChange={(e) => setFormData({ ...formData, messageStructure: e.target.value })}
                          placeholder={`{
  "schema": "v1",
  "fields": [...]
}`}
                          className="min-h-[180px] w-full font-mono text-sm"
                          required
                        />
                      </div>
                    </div>

                    {/* Need Confirmation */}
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="needConfirmation"
                        checked={formData.needConfirmation}
                        onCheckedChange={(checked) => setFormData({ ...formData, needConfirmation: checked })}
                      />
                      <Label htmlFor="needConfirmation">
                        Confirmation message structure will be optional
                      </Label>
                    </div>

                    {/* Confirmation Structure */}
                    {formData.needConfirmation && (
                      <div className="space-y-2">
                        <Label htmlFor="confirmationStructure">
                          Confirmation Structure <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                          id="confirmationStructure"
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
                      </div>
                    )}
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* PAYLOAD Configuration */}
            {formData.centricType === "PAYLOAD" && (
              <>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Payload Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Payload Topics */}
                    <div className="space-y-2">
                      <Label htmlFor="payloadTopics">
                        Payload Centric Topics <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        {formData.payloadTopics.map((topic, index) => (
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
                    </div>

                    {/* Payload Message Structure */}
                    <div className="space-y-2">
                      <Label htmlFor="payloadMessageStructure">
                        Payload Centric Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="payloadMessageStructure"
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
                    </div>

                    {/* Payload Confirmation Structure */}
                    <div className="space-y-2">
                      <Label htmlFor="payloadConfirmationStructure">
                        Payload Confirmation Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        id="payloadConfirmationStructure"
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
                    </div>
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* Information Alert */}
            <Alert>
              <AlertDescription className="text-xs">
                All required fields must be completed. Centric Type selection determines the configuration options available.
                Message structures should be defined in JSON or structured format.
              </AlertDescription>
            </Alert>
          </form>
        </div>

        {/* Fixed Footer */}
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
              type="submit" 
              onClick={handleSubmit}
              disabled={
                !formData.name || 
                !formData.icon || 
                !formData.groupName || 
                !formData.itemType || 
                !formData.protocol || 
                !formData.messageFormat ||
                (formData.centricType === "TOPIC" && (!formData.topic || !formData.messageStructure.trim())) ||
                (formData.centricType === "TOPIC" && formData.needConfirmation && !formData.confirmationStructure.trim()) ||
                (formData.centricType === "PAYLOAD" && (
                  formData.payloadTopics.length === 0 ||
                  !formData.payloadTopics[0] ||
                  !formData.payloadMessageStructure.trim() ||
                  !formData.payloadConfirmationStructure.trim()
                ))
              }
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Policy
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}