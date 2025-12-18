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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { AlertCircle } from "lucide-react"

interface EditDeviceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  device: any
  onSuccess: (device: any) => void
}

export function EditDeviceModal({ open, onOpenChange, device, onSuccess }: EditDeviceModalProps) {
  const [formData, setFormData] = useState({
    name: device.name,
    foreignId: "",
    gatewayForeignId: "",
    houseNo: "",
    street: "",
    city: device.address.split(",")[2]?.trim() || "",
    state: device.address.split(",")[3]?.trim() || "",
    metadata: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const updatedDevice = {
      ...device,
      name: formData.name,
    }

    onSuccess(updatedDevice)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Device</DialogTitle>
          <DialogDescription>Update device information and metadata</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 py-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Serial number, item type, and connection type are immutable after creation
              </AlertDescription>
            </Alert>

            {/* Editable Identity Fields */}
            <div className="space-y-4">
              <h3 className="font-semibold">Identity</h3>

              <div className="space-y-2">
                <Label htmlFor="edit-name">Device Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-foreignId">Foreign ID</Label>
                  <Input
                    id="edit-foreignId"
                    value={formData.foreignId}
                    onChange={(e) => setFormData({ ...formData, foreignId: e.target.value })}
                    placeholder="External reference"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-gatewayForeignId">Gateway Foreign ID</Label>
                  <Input
                    id="edit-gatewayForeignId"
                    value={formData.gatewayForeignId}
                    onChange={(e) => setFormData({ ...formData, gatewayForeignId: e.target.value })}
                    placeholder="Parent gateway"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Read-only Fields */}
            <div className="space-y-4">
              <h3 className="font-semibold">Read-only Fields</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Serial Number</Label>
                  <Input value={device.serialNumber} disabled />
                </div>
                <div>
                  <Label>Item Type</Label>
                  <Input value={device.itemType} disabled />
                </div>
                <div>
                  <Label>Connection Type</Label>
                  <Input value={device.connectionType} disabled />
                </div>
              </div>
            </div>

            <Separator />

            {/* Address */}
            <div className="space-y-4">
              <h3 className="font-semibold">Address</h3>
              <div className="space-y-2">
                <Label htmlFor="edit-street">Street</Label>
                <Input
                  id="edit-street"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-city">City</Label>
                  <Input
                    id="edit-city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-state">State</Label>
                  <Input
                    id="edit-state"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Metadata */}
            <div className="space-y-4">
              <h3 className="font-semibold">Metadata</h3>
              <div className="space-y-2">
                <Label htmlFor="edit-metadata">Metadata (JSON)</Label>
                <Textarea
                  id="edit-metadata"
                  value={formData.metadata}
                  onChange={(e) => setFormData({ ...formData, metadata: e.target.value })}
                  placeholder='{"notes": "Updated location"}'
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
