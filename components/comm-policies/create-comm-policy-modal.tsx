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
  Braces, FileText, ChevronDown,
  FileCode, Database, Layers
} from "lucide-react"

interface CreateCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (policy: any) => void
}

export function CreateCommPolicyModal({ open, onOpenChange, onSuccess }: CreateCommPolicyModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    groupName: "",
    firmwareControlled: false,
    itemType: "",
    protocol: "",
    messageFormat: "",
    centricType: "TOPIC",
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
      if (file.size > 2 * 1024 * 1024) {
        alert("File size must be less than 2MB")
        return
      }
      setImageFile(file)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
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

    const newPolicy = {
      id: Date.now().toString(),
      name: formData.name,
      icon: formData.icon,
      groupName: formData.groupName,
      firmwareControlled: formData.firmwareControlled,
      itemType: formData.itemType,
      protocol: formData.protocol,
      messageFormat: formData.messageFormat,
      centricType: formData.centricType,
      messageStructure: formData.centricType === "TOPIC" ? formData.messageStructure : null,
      confirmationStructure: formData.centricType === "TOPIC" && formData.needConfirmation ? formData.confirmationStructure : null,
      payloadTopics: formData.centricType === "PAYLOAD" ? formData.payloadTopics.filter(t => t.trim()) : [],
      payloadMessageStructure: formData.centricType === "PAYLOAD" ? formData.payloadMessageStructure : null,
      payloadConfirmationStructure: formData.centricType === "PAYLOAD" ? formData.payloadConfirmationStructure : null,
      status: "Draft",
      linkedItems: 0,
      version: "v1.0",
      description: `Communication policy for ${formData.protocol} with ${formData.centricType} centric type`,
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    }

    onSuccess(newPolicy)
    onOpenChange(false)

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
    { value: "layers", label: "Layers", icon: Layers },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Create Communication Policy</DialogTitle>
          <DialogDescription>
            Define transport-level device connectivity behavior
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Section 1: Alert */}
            <Alert>
              <AlertDescription>
                Communication policies handle transport only, never payload semantics
              </AlertDescription>
            </Alert>

            {/* ✅ Section 2: Basic Information */}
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
                    <div className="relative inline-block">
                      <img
                        src={imagePreview || "/placeholder.svg"}
                        alt="Preview"
                        className="h-32 w-32 rounded-lg border object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute -right-2 -top-2 h-6 w-6"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <label
                        htmlFor="image-upload"
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-8 text-center hover:bg-accent w-full justify-center"
                      >
                        <Camera className="h-4 w-4" />
                        <span className="text-sm">Drop Policy Icon Here, or Browse</span>
                        <input
                          id="image-upload"
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                      </label>
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">Supports PNG, JPG & WEBP up to 2MB</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="icon">
                    Icon <span className="text-destructive">*</span>
                  </Label>
                  <Select 
                    value={formData.icon} 
                    onValueChange={(value) => setFormData({ ...formData, icon: value })}
                  >
                    <SelectTrigger id="icon" className="h-11 w-full">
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

            {/* ✅ Section 5: Item Type */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Item Type
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="itemType">
                  Item Type <span className="text-destructive">*</span>
                </Label>
                <Select 
                  value={formData.itemType} 
                  onValueChange={(value) => setFormData({ ...formData, itemType: value })}
                >
                  <SelectTrigger id="itemType" className="h-11 w-full">
                    <SelectValue placeholder="Select item type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="OTTGBM_ABS25001">OTTGBM_ABS25001</SelectItem>
                    <SelectItem value="OTTGBM_AB255X01">OTTGBM_AB255X01</SelectItem>
                    <SelectItem value="OTTGBM_ABS26001">OTTGBM_ABS26001</SelectItem>
                    <SelectItem value="OTTGBM_AB265X01">OTTGBM_AB265X01</SelectItem>
                    <SelectItem value="ELEVATE_2_SC">ELEVATE 2 SC</SelectItem>
                    <SelectItem value="SENSOR_ARRAY">Sensor Array</SelectItem>
                    <SelectItem value="WATER_METER">Water Meter</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 6: Protocol */}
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
                    <SelectItem value="WEBSOCKET">WEBSOCKET</SelectItem>
                    <SelectItem value="TCP">TCP</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 7: Message Format */}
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
                        <Layers className="h-4 w-4" />
                        <span>ARRAY</span>
                      </div>
                    </SelectItem>
                    {formData.protocol === "TCP" && (
                      <SelectItem value="BINARY">
                        <div className="flex items-center gap-2">
                          <Code className="h-4 w-4" />
                          <span>BINARY</span>
                        </div>
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
                {!formData.protocol && (
                  <p className="text-xs text-muted-foreground">Select protocol first to enable message format options</p>
                )}
              </div>
            </div>

            <Separator />

            {/* ✅ Section 8: Centric Type (MAJOR BRANCHING POINT) */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Centric Configuration
              </h3>
              
              <div className="space-y-2">
                <Label>
                  Centric Type <span className="text-destructive">*</span>
                </Label>
                <RadioGroup 
                  value={formData.centricType} 
                  onValueChange={(value: "HYBRID" | "TOPIC" | "PAYLOAD") => setFormData({ ...formData, centricType: value })}
                  className="grid grid-cols-3 gap-4"
                >
                  <div>
                    <RadioGroupItem value="HYBRID" id="hybrid" className="sr-only" />
                    <Label
                      htmlFor="hybrid"
                      className={`flex flex-col items-center justify-center rounded-lg border-2 p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${
                        formData.centricType === "HYBRID"
                          ? "border-primary bg-primary/10"
                          : "border-input"
                      }`}
                    >
                      <Wifi className="h-6 w-6 mb-2" />
                      <span className="font-medium">HYBRID</span>
                      <span className="text-xs text-muted-foreground mt-1 text-center">Mixed approach</span>
                    </Label>
                  </div>
                  
                  <div>
                    <RadioGroupItem value="TOPIC" id="topic" className="sr-only" />
                    <Label
                      htmlFor="topic"
                      className={`flex flex-col items-center justify-center rounded-lg border-2 p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${
                        formData.centricType === "TOPIC"
                          ? "border-primary bg-primary/10"
                          : "border-input"
                      }`}
                    >
                      <Radio className="h-6 w-6 mb-2" />
                      <span className="font-medium">TOPIC</span>
                      <span className="text-xs text-muted-foreground mt-1 text-center">Topic-based</span>
                    </Label>
                  </div>
                  
                  <div>
                    <RadioGroupItem value="PAYLOAD" id="payload" className="sr-only" />
                    <Label
                      htmlFor="payload"
                      className={`flex flex-col items-center justify-center rounded-lg border-2 p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer ${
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
                        <Label htmlFor="confirmationStructure">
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
                      <p className="text-xs text-muted-foreground">Add multiple topics as needed</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="payloadMessageStructure">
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
                        <p className="text-xs text-muted-foreground">Define the payload message structure schema</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="payloadConfirmationStructure">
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
                    <Alert className="bg-amber-50 border-amber-200">
                      <AlertDescription className="text-amber-700">
                        Hybrid configuration combines both topic and payload approaches. 
                        Configure both sections as needed.
                      </AlertDescription>
                    </Alert>

                    {/* Hybrid - Topic Section */}
                    <div className="space-y-2">
                      <Label className="text-base">Topic Configuration</Label>
                      <div className="space-y-2">
                        <Label htmlFor="hybridMessageStructure">
                          Message Structure
                        </Label>
                        <Textarea
                          id="hybridMessageStructure"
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
                        <Label htmlFor="hybridPayloadStructure">
                          Payload Message Structure
                        </Label>
                        <Textarea
                          id="hybridPayloadStructure"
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

            {/* ✅ Section 9: Information Alert */}
            <Alert>
              <AlertDescription className="text-xs">
                All required fields must be completed. Centric Type selection determines the configuration options available.
                Message structures should be defined in JSON or structured format.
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
              type="submit" 
              onClick={handleSubmit}
              disabled={
                !formData.name || 
                !formData.icon || 
                !formData.groupName || 
                !formData.itemType || 
                !formData.protocol || 
                !formData.messageFormat ||
                (formData.centricType === "TOPIC" && !formData.messageStructure.trim()) ||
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