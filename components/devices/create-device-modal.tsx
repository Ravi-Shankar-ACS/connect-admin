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
import { Separator } from "@/components/ui/separator"
import { Upload, X } from "lucide-react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

interface CreateDeviceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (device: any) => void
}

export function CreateDeviceModal({ open, onOpenChange, onSuccess }: CreateDeviceModalProps) {
  const [formData, setFormData] = useState({
    // Identity
    name: "",
    serialNumber: "",
    foreignId: "",
    gatewayForeignId: "",
    // Connection
    connectionType: "",
    itemType: "",
    itemConfiguration: "",
    // Project
    project: "",
    // Location
    address: "",
    houseNo: "",
    block: "",
    street: "",
    city: "",
    state: "",
    country: "",
    zipCode: "",
    // Visual
    image: null as File | null,
    icon: "",
    // Metadata
    metadata: "",
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("File size must be less than 10MB")
        return
      }

      setFormData({ ...formData, image: file })

      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setFormData({ ...formData, image: null })
    setImagePreview(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newDevice = {
      id: Date.now().toString(),
      name: formData.name,
      serialNumber: formData.serialNumber,
      itemType: formData.itemType,
      connectionType: formData.connectionType,
      status: "Created",
      project: formData.project,
      address: `${formData.houseNo}, ${formData.street}, ${formData.city}, ${formData.state}`,
      lastSeen: "Never",
      createdAt: new Date().toISOString().slice(0, 10),
    }

    onSuccess(newDevice)
    onOpenChange(false)

    // Reset form
    setFormData({
      name: "",
      serialNumber: "",
      foreignId: "",
      gatewayForeignId: "",
      connectionType: "",
      itemType: "",
      itemConfiguration: "",
      project: "",
      address: "",
      houseNo: "",
      block: "",
      street: "",
      city: "",
      state: "",
      country: "",
      zipCode: "",
      image: null,
      icon: "",
      metadata: "",
    })
    setImagePreview(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Device</DialogTitle>
          <DialogDescription>Register a new device instance with full identity and location</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 py-4">
            <Alert>
              <AlertDescription>
                Device creation does not provision credentials. Use Provision action after creation.
              </AlertDescription>
            </Alert>

            {/* Device Identity */}
            <div className="space-y-4">
              <h3 className="font-semibold">Device Identity</h3>

              <div className="space-y-2">
                <Label htmlFor="name">
                  Device Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Sensor-Plant-A-001"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="serialNumber">
                  Serial Number <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="serialNumber"
                  value={formData.serialNumber}
                  onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                  placeholder="Globally unique identifier"
                  required
                />
                <p className="text-xs text-muted-foreground">Must be globally unique and immutable</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="foreignId">Foreign ID</Label>
                  <Input
                    id="foreignId"
                    value={formData.foreignId}
                    onChange={(e) => setFormData({ ...formData, foreignId: e.target.value })}
                    placeholder="External system reference"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gatewayForeignId">Gateway Foreign ID</Label>
                  <Input
                    id="gatewayForeignId"
                    value={formData.gatewayForeignId}
                    onChange={(e) => setFormData({ ...formData, gatewayForeignId: e.target.value })}
                    placeholder="Parent gateway reference"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Connection & Modeling */}
            <div className="space-y-4">
              <h3 className="font-semibold">Connection & Modeling</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="connectionType">
                    Connection Type <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.connectionType}
                    onValueChange={(value) => setFormData({ ...formData, connectionType: value })}
                  >
                    <SelectTrigger id="connectionType">
                      <SelectValue placeholder="Select connection" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MQTT">MQTT</SelectItem>
                      <SelectItem value="HTTP">HTTP</SelectItem>
                      <SelectItem value="WebSocket">WebSocket</SelectItem>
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
                    <SelectTrigger id="itemType">
                      <SelectValue placeholder="Select item type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Industrial Temperature Sensor">Industrial Temperature Sensor</SelectItem>
                      <SelectItem value="Smart Energy Meter">Smart Energy Meter</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="itemConfiguration">
                  Item Configuration <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.itemConfiguration}
                  onValueChange={(value) => setFormData({ ...formData, itemConfiguration: value })}
                  disabled={!formData.itemType}
                >
                  <SelectTrigger id="itemConfiguration">
                    <SelectValue placeholder="Select configuration variant" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Standard">Standard</SelectItem>
                    <SelectItem value="Regional-US">Regional - US</SelectItem>
                    <SelectItem value="Regional-EU">Regional - EU</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">Disabled until item type is selected</p>
              </div>
            </div>

            <Separator />

            {/* Project Association */}
            <div className="space-y-4">
              <h3 className="font-semibold">Project Association</h3>

              <div className="space-y-2">
                <Label htmlFor="project">
                  Project <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={formData.project}
                  onValueChange={(value) => setFormData({ ...formData, project: value })}
                >
                  <SelectTrigger id="project">
                    <SelectValue placeholder="Select project" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Manufacturing Plant A">Manufacturing Plant A</SelectItem>
                    <SelectItem value="Office Complex B">Office Complex B</SelectItem>
                    <SelectItem value="Warehouse C">Warehouse C</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Location & Address */}
            <div className="space-y-4">
              <h3 className="font-semibold">Location & Address</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="houseNo">
                    House / Building No. <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="houseNo"
                    value={formData.houseNo}
                    onChange={(e) => setFormData({ ...formData, houseNo: e.target.value })}
                    placeholder="Building 12"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="block">Block</Label>
                  <Input
                    id="block"
                    value={formData.block}
                    onChange={(e) => setFormData({ ...formData, block: e.target.value })}
                    placeholder="Bay 3"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="street">
                  Street <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="street"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  placeholder="123 Industrial Parkway"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="San Jose"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">
                    State <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="CA"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="country">
                    Country <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="country"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="USA"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="zipCode">
                    ZIP Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="zipCode"
                    value={formData.zipCode}
                    onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                    placeholder="95110"
                    required
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Advanced Options */}
            <Accordion type="single" collapsible>
              <AccordionItem value="advanced">
                <AccordionTrigger>Advanced Options</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>Image</Label>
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
                          className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-8 text-center hover:bg-accent"
                        >
                          <Upload className="h-4 w-4" />
                          <span className="text-sm">Upload Image</span>
                          <input
                            id="image-upload"
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            className="hidden"
                            onChange={handleImageUpload}
                          />
                        </label>
                        <p className="text-xs text-muted-foreground">PNG, JPG, WEBP ≤ 10MB</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="icon">Icon</Label>
                    <Select value={formData.icon} onValueChange={(value) => setFormData({ ...formData, icon: value })}>
                      <SelectTrigger id="icon">
                        <SelectValue placeholder="Select icon" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sensor">Sensor</SelectItem>
                        <SelectItem value="meter">Meter</SelectItem>
                        <SelectItem value="gateway">Gateway</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="metadata">Metadata (JSON)</Label>
                    <Textarea
                      id="metadata"
                      value={formData.metadata}
                      onChange={(e) => setFormData({ ...formData, metadata: e.target.value })}
                      placeholder='{"installation_notes": "Near HVAC unit"}'
                      rows={4}
                      className="font-mono text-sm"
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !formData.name ||
                !formData.serialNumber ||
                !formData.connectionType ||
                !formData.itemType ||
                !formData.project ||
                !formData.houseNo ||
                !formData.street ||
                !formData.city ||
                !formData.state ||
                !formData.country ||
                !formData.zipCode
              }
            >
              Create Device
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
