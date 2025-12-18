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
import { AlertCircle, X, Settings, Upload } from "lucide-react"

interface EditItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemType: any
  onSuccess: (itemType: any) => void
}

export function EditItemTypeModal({ open, onOpenChange, itemType, onSuccess }: EditItemTypeModalProps) {
  const [formData, setFormData] = useState({
    name: itemType.name,
    description: itemType.description || "",
    defaultCommPolicy: itemType.defaultCommPolicy,
    defaultMsgPolicy: itemType.defaultMsgPolicy,
    status: itemType.status,
  })

  const [synonymInput, setSynonymInput] = useState("")
  const [synonyms, setSynonyms] = useState<string[]>(itemType.synonyms || [])
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const hasDevices = itemType.devicesCount > 0

  const handleAddSynonym = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && synonymInput.trim()) {
      e.preventDefault()
      if (!synonyms.includes(synonymInput.trim())) {
        setSynonyms([...synonyms, synonymInput.trim()])
      }
      setSynonymInput("")
    }
  }

  const handleRemoveSynonym = (synonym: string) => {
    setSynonyms(synonyms.filter((s) => s !== synonym))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB")
        return
      }
      // In a real app, you would upload the file here
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setImagePreview(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const updatedItemType = {
      ...itemType,
      ...formData,
      synonyms,
      parametersCount: itemType.parametersCount, // Keep existing
    }

    onSuccess(updatedItemType)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Edit Item Type</DialogTitle>
          <DialogDescription>
            Update device model configuration and policies
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Section 1: Alert */}
            {hasDevices && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  This item type has {itemType.devicesCount} devices. Name changes are restricted.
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
                    Item Type Name <span className="text-destructive">*</span>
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
                      Name cannot be changed while devices exist
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-description">Description</Label>
                  <Textarea
                    id="edit-description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the device model"
                    className="min-h-[88px] w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-synonyms">Synonyms</Label>
                  <Input
                    id="edit-synonyms"
                    value={synonymInput}
                    onChange={(e) => setSynonymInput(e.target.value)}
                    onKeyDown={handleAddSynonym}
                    placeholder="Enter alternate names and press Enter"
                    className="h-11 w-full"
                  />
                  {synonyms.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {synonyms.map((synonym) => (
                        <Badge key={synonym} variant="secondary" className="gap-1">
                          {synonym}
                          <button
                            type="button"
                            onClick={() => handleRemoveSynonym(synonym)}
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
            </div>

            <Separator />

            {/* ✅ Section 3: Image */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Visual Representation
              </h3>
              
              <div className="space-y-2">
                <Label>Device Image</Label>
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
                      htmlFor="edit-image-upload"
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-8 text-center hover:bg-accent w-full justify-center"
                    >
                      <Upload className="h-4 w-4" />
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
                <p className="text-xs text-muted-foreground">PNG, JPG, WEBP ≤ 5MB</p>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 4: Default Policies */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Default Policies
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="comm-policy">Default Communication Policy</Label>
                  <Select
                    value={formData.defaultCommPolicy}
                    onValueChange={(value) => setFormData({ ...formData, defaultCommPolicy: value })}
                  >
                    <SelectTrigger id="comm-policy" className="h-11 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Configured">Not Configured</SelectItem>
                      <SelectItem value="MQTT over TLS">MQTT over TLS</SelectItem>
                      <SelectItem value="HTTP Push">HTTP Push</SelectItem>
                      <SelectItem value="WebSocket">WebSocket</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="msg-policy">Default Messaging Policy</Label>
                  <Select
                    value={formData.defaultMsgPolicy}
                    onValueChange={(value) => setFormData({ ...formData, defaultMsgPolicy: value })}
                  >
                    <SelectTrigger id="msg-policy" className="h-11 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Not Configured">Not Configured</SelectItem>
                      <SelectItem value="Standard Telemetry v1">Standard Telemetry v1</SelectItem>
                      <SelectItem value="Energy Metrics v2">Energy Metrics v2</SelectItem>
                      <SelectItem value="Location Tracking v3">Location Tracking v3</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 5: Status */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Status
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger id="status" className="h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 6: Read-only Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                System Information
              </h3>
              
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Vendor</p>
                  <p className="text-sm font-medium">{itemType.vendor}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Parameters</p>
                  <p className="text-sm font-medium">{itemType.parametersCount}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Devices</p>
                  <p className="text-sm font-medium">{itemType.devicesCount}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium">{itemType.createdAt}</p>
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