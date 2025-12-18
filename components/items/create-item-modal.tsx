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
import { 
  Upload, X, Plus, Package, BatteryCharging, 
  Wifi, Lock, Tag, ChevronDown, ChevronUp,
  Camera, Image as ImageIcon
} from "lucide-react"

interface CreateItemModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (item: any) => void
}

export function CreateItemModal({ open, onOpenChange, onSuccess }: CreateItemModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    itemCode: "",
    description: "",
    metadataCount: 1,
    pollingConfigCount: 1,
    icon: "",
    componentCount: 0,
    secureItem: false,
    vendor: "FE-TURTLE",
    itemType: "",
    communicationPolicy: "",
    gateway: "",
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [tagInput, setTagInput] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [showAdvanced, setShowAdvanced] = useState(false)

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("File size must be less than 10MB")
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

  // Handle tag input
  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && tagInput.trim()) {
      e.preventDefault()
      if (!tags.includes(tagInput.trim().toLowerCase())) {
        setTags([...tags, tagInput.trim().toLowerCase()])
      }
      setTagInput("")
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag))
  }

  // Handle counter changes
  const handleCounterChange = (field: 'metadataCount' | 'pollingConfigCount' | 'componentCount', value: number) => {
    const newValue = Math.max(0, value)
    setFormData({ ...formData, [field]: newValue })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newItem = {
      id: Date.now().toString(),
      name: formData.name,
      itemCode: formData.itemCode,
      description: formData.description,
      metadataCount: formData.metadataCount,
      pollingConfigCount: formData.pollingConfigCount,
      icon: formData.icon,
      tags: tags,
      componentCount: formData.componentCount,
      secureCommunication: formData.secureItem,
      vendor: formData.vendor,
      itemType: formData.itemType,
      communicationPolicy: formData.communicationPolicy,
      gateway: formData.gateway || null,
      status: "Active",
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    }

    onSuccess(newItem)
    onOpenChange(false)

    // Reset form
    setFormData({
      name: "",
      itemCode: "",
      description: "",
      metadataCount: 1,
      pollingConfigCount: 1,
      icon: "",
      componentCount: 0,
      secureItem: false,
      vendor: "FE-TURTLE",
      itemType: "",
      communicationPolicy: "",
      gateway: "",
    })
    setTags([])
    setTagInput("")
    setImageFile(null)
    setImagePreview(null)
    setShowAdvanced(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Create Item</DialogTitle>
          <DialogDescription>
            Register a new IoT device with comprehensive configuration
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Section 1: Alert */}
            <Alert>
              <AlertDescription>
                Items are individual IoT devices with specific configurations and policies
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
                    placeholder="Enter Item Name"
                    className="h-11 w-full"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="itemCode">
                    Item Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="itemCode"
                    value={formData.itemCode}
                    onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                    placeholder="Enter Item Code"
                    className="h-11 w-full"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter Item Description"
                    className="min-h-[88px] w-full"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 3: Counters */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Configuration Counters
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Metadata</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-10 w-10"
                      onClick={() => handleCounterChange('metadataCount', formData.metadataCount - 1)}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      value={formData.metadataCount}
                      onChange={(e) => handleCounterChange('metadataCount', parseInt(e.target.value) || 0)}
                      className="h-11 text-center"
                      min="0"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-10 w-10"
                      onClick={() => handleCounterChange('metadataCount', formData.metadataCount + 1)}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Item Polling Config</Label>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-10 w-10"
                      onClick={() => handleCounterChange('pollingConfigCount', formData.pollingConfigCount - 1)}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      value={formData.pollingConfigCount}
                      onChange={(e) => handleCounterChange('pollingConfigCount', parseInt(e.target.value) || 0)}
                      className="h-11 text-center"
                      min="0"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="h-10 w-10"
                      onClick={() => handleCounterChange('pollingConfigCount', formData.pollingConfigCount + 1)}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 4: Visual Representation */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Visual Representation
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Image</Label>
                  {imagePreview ? (
                    <div className="relative inline-block">
                      <img
                        src={imagePreview}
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
                        <span className="text-sm">Upload Image</span>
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
                  <p className="text-xs text-muted-foreground">PNG, JPG, WEBP ≤ 10MB</p>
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
                      <SelectValue placeholder="Select icon" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="charger">
                        <div className="flex items-center gap-2">
                          <BatteryCharging className="h-4 w-4" />
                          <span>Charger</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="sensor">
                        <div className="flex items-center gap-2">
                          <Wifi className="h-4 w-4" />
                          <span>Sensor</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="meter">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          <span>Meter</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="tracker">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          <span>Tracker</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 5: Tags */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Tags & Categorization
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleAddTag}
                  placeholder="Add Tags"
                  className="h-11 w-full"
                />
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1">
                        <Tag className="h-3 w-3" />
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* ✅ Section 6: Components & Security */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Components & Security
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="componentCount">Component Count</Label>
                  <Input
                    id="componentCount"
                    type="number"
                    value={formData.componentCount}
                    onChange={(e) => setFormData({ ...formData, componentCount: parseInt(e.target.value) || 0 })}
                    placeholder="Enter Component Count"
                    className="h-11 w-full"
                    min="0"
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Secure Item</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable if this Item requires Secure Communication
                    </p>
                  </div>
                  <Switch
                    checked={formData.secureItem}
                    onCheckedChange={(checked) => setFormData({ ...formData, secureItem: checked })}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 7: Vendor & Type */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Vendor & Type
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="vendor">
                    Vendor <span className="text-destructive">*</span>
                  </Label>
                  <Select 
                    value={formData.vendor} 
                    onValueChange={(value) => setFormData({ ...formData, vendor: value })}
                  >
                    <SelectTrigger id="vendor" className="h-11 w-full">
                      <SelectValue placeholder="Select vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FE-TURTLE">FE-TURTLE</SelectItem>
                      <SelectItem value="Acme IoT">Acme IoT</SelectItem>
                      <SelectItem value="HydroTech">HydroTech</SelectItem>
                      <SelectItem value="GeoSystems">GeoSystems</SelectItem>
                      <SelectItem value="SmartTech">SmartTech</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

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
                      <SelectItem value="Elevate 2 SC">Elevate 2 SC</SelectItem>
                      <SelectItem value="Sensor Array">Sensor Array</SelectItem>
                      <SelectItem value="Water Meter">Water Meter</SelectItem>
                      <SelectItem value="GPS Tracker">GPS Tracker</SelectItem>
                      <SelectItem value="Energy Meter">Energy Meter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 8: Communication Policy */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Communication Policy
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="communicationPolicy">
                  Communication Policy <span className="text-destructive">*</span>
                </Label>
                <Select 
                  value={formData.communicationPolicy} 
                  onValueChange={(value) => setFormData({ ...formData, communicationPolicy: value })}
                >
                  <SelectTrigger id="communicationPolicy" className="h-11 w-full">
                    <SelectValue placeholder="Select communication policy" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2 SC_policy">2 SC_policy</SelectItem>
                    <SelectItem value="MQTT">MQTT</SelectItem>
                    <SelectItem value="v0">v0</SelectItem>
                    <SelectItem value="MQTT over TLS">MQTT over TLS</SelectItem>
                    <SelectItem value="HTTP Push">HTTP Push</SelectItem>
                    <SelectItem value="WebSocket">WebSocket</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 9: Advanced Options */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                  Advanced Options
                </h3>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="gap-2"
                >
                  {showAdvanced ? "Hide" : "Show"} Advanced
                  {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
              </div>
              
              {showAdvanced && (
                <div className="space-y-2">
                  <Label htmlFor="gateway">Gateway</Label>
                  <Select 
                    value={formData.gateway} 
                    onValueChange={(value) => setFormData({ ...formData, gateway: value })}
                  >
                    <SelectTrigger id="gateway" className="h-11 w-full">
                      <SelectValue placeholder="Select a gateway..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gateway-1">Gateway 1</SelectItem>
                      <SelectItem value="gateway-2">Gateway 2</SelectItem>
                      <SelectItem value="gateway-3">Gateway 3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <Separator />

            {/* ✅ Section 10: Information Alert */}
            <Alert>
              <AlertDescription className="text-xs">
                All required fields must be completed. Image and tags are optional but recommended.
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
              disabled={!formData.name || !formData.itemCode || !formData.icon || !formData.vendor || !formData.itemType || !formData.communicationPolicy}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Item
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}