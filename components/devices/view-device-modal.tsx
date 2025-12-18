"use client"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import Link from "next/link"

interface ViewDeviceModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  device: any
  onEdit: () => void
}

export function ViewDeviceModal({ open, onOpenChange, device, onEdit }: ViewDeviceModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Device Details</DialogTitle>
          <DialogDescription>View complete device configuration and status</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Identity */}
          <div className="space-y-4">
            <h3 className="font-semibold">Identity</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Device Name</p>
                <p className="font-medium">{device.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Serial Number</p>
                <code className="rounded bg-muted px-2 py-1 text-xs">{device.serialNumber}</code>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant={device.status === "Active" ? "default" : "secondary"}>{device.status}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Seen</p>
                <p className="text-sm">{device.lastSeen}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Connection */}
          <div className="space-y-4">
            <h3 className="font-semibold">Connection & Modeling</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Item Type</p>
                <p>{device.itemType}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Connection Type</p>
                <Badge variant="outline">{device.connectionType}</Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Project */}
          <div className="space-y-4">
            <h3 className="font-semibold">Project</h3>
            <div>
              <p className="text-sm text-muted-foreground">Project</p>
              <p>{device.project}</p>
            </div>
          </div>

          <Separator />

          {/* Location */}
          <div className="space-y-4">
            <h3 className="font-semibold">Location</h3>
            <div>
              <p className="text-sm text-muted-foreground">Address</p>
              <p className="text-sm">{device.address}</p>
            </div>
          </div>

          <Separator />

          {/* Metadata */}
          <div className="space-y-4">
            <h3 className="font-semibold">Metadata</h3>
            <div>
              <p className="text-sm text-muted-foreground">Created At</p>
              <p className="text-sm">{device.createdAt}</p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/devices/${device.id}/provisioning`}>View Provisioning</Link>
          </Button>
          <Button onClick={onEdit}>Edit Device</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
