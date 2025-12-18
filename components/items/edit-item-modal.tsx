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
  Upload, X, Package, BatteryCharging, 
  Wifi, Lock, Tag, ChevronDown, ChevronUp,
  Camera, AlertCircle, ChevronDown as ChevronDownIcon,
  ChevronUp as ChevronUpIcon
} from "lucide-react"

interface EditItemModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: any
  onSuccess: (item: any) => void
}

export function EditItemModal({ open, onOpenChange, item, onSuccess }: EditItemModalProps) {
  const [formData, setFormData] = useState({
    name: item.name,
    itemCode: item.itemCode,
    description: item.description || "",
    metadataCount: item.metadataCount || 1,
    pollingConfigCount: item.pollingConfigCount || 1,
    icon: item.icon || "",
    componentCount: item.componentCount || 0,
    secureItem: item.secureCommunication || false,
    vendor: item.vendor,
    itemType: item.itemType,
    communicationPolicy: item.communicationPolicy || "",
    gateway: item.gateway || "",
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [tagInput, setTagInput] = useState("")
  const [tags, setTags] = useState<string[]>(item.tags || [])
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

    const updatedItem = {
      ...item,
      ...formData,
      tags: tags,
      secureCommunication: formData.secureItem,
    }

    onSuccess(updatedItem)
    onOpenChange(false)
  }

  const hasDevices = item.devicesCount > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Edit Item</DialogTitle>
          <DialogDescription>
            Update device configuration and settings
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Section 1: Alert for devices */}
            {hasDevices && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  This item has {item.devicesCount} active connections. Some fields may be restricted.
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
                    disabled={hasDevices}
                    className="h-11 w-full"
                    required
                  />
                  {hasDevices && (
                    <p className="text-xs text-muted-foreground">
                      Name cannot be changed while active connections exist
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-itemCode">
                    Item Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="edit-itemCode"
                    value={formData.itemCode}
                    onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                    className="h-11 w-full"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea
                    id="edit-description"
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
                        htmlFor="edit-image-upload"
                        className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-8 text-center hover:bg-accent w-full justify-center"
                      >
                        <Camera className="h-4 w-4" />
                        <span className="text-sm">Update Image</span>
                        <input
                          id="edit-image-upload"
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
                  <Label htmlFor="edit-icon">
                    Icon <span className="text-destructive">*</span>
                  </Label>
                  <Select 
                    value={formData.icon} 
                    onValueChange={(value) => setFormData({ ...formData, icon: value })}
                  >
                    <SelectTrigger id="edit-icon" className="h-11 w-full">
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
                <Label htmlFor="edit-tags">Tags</Label>
                <Input
                  id="edit-tags"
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
                  <Label htmlFor="edit-componentCount">Component Count</Label>
                  <Input
                    id="edit-componentCount"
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
                  <Label htmlFor="edit-vendor">
                    Vendor <span className="text-destructive">*</span>
                  </Label>
                  <Select 
                    value={formData.vendor} 
                    onValueChange={(value) => setFormData({ ...formData, vendor: value })}
                    disabled={hasDevices}
                  >
                    <SelectTrigger id="edit-vendor" className="h-11 w-full">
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
                  <Label htmlFor="edit-itemType">
                    Item Type <span className="text-destructive">*</span>
                  </Label>
                  <Select 
                    value={formData.itemType} 
                    onValueChange={(value) => setFormData({ ...formData, itemType: value })}
                    disabled={hasDevices}
                  >
                    <SelectTrigger id="edit-itemType" className="h-11 w-full">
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
                <Label htmlFor="edit-communicationPolicy">
                  Communication Policy <span className="text-destructive">*</span>
                </Label>
                <Select 
                  value={formData.communicationPolicy} 
                  onValueChange={(value) => setFormData({ ...formData, communicationPolicy: value })}
                >
                  <SelectTrigger id="edit-communicationPolicy" className="h-11 w-full">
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
                  {showAdvanced ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
                </Button>
              </div>
              
              {showAdvanced && (
                <div className="space-y-2">
                  <Label htmlFor="edit-gateway">Gateway</Label>
                  <Select 
                    value={formData.gateway} 
                    onValueChange={(value) => setFormData({ ...formData, gateway: value })}
                  >
                    <SelectTrigger id="edit-gateway" className="h-11 w-full">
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

            {/* ✅ Section 10: Read-only Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                System Information
              </h3>
              
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium">{item.createdAt}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge 
                    variant={item.status === "Active" ? "default" : "secondary"}
                    className={
                      item.status === "Active"
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                        : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                    }
                  >
                    {item.status}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Active Connections</p>
                  <p className="text-sm font-medium">{item.devicesCount || 0}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="text-sm font-medium">Today</p>
                </div>
              </div>
            </div>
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