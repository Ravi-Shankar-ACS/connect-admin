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

interface ViewMsgPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: any
  onEdit: () => void
}

export function ViewMsgPolicyModal({ open, onOpenChange, policy, onEdit }: ViewMsgPolicyModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Messaging Policy Details</DialogTitle>
          <DialogDescription>View message interpretation and payload semantics</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Identity */}
          <div className="space-y-4">
            <h3 className="font-semibold">Identity</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Policy Name</p>
                <p className="font-medium">{policy.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant={policy.status === "Active" ? "default" : "secondary"}>{policy.status}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Version</p>
                <code className="rounded bg-muted px-2 py-1 text-xs">{policy.version}</code>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Message Type</p>
                <Badge variant="outline">{policy.messageType}</Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Associations */}
          <div className="space-y-4">
            <h3 className="font-semibold">Associations</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Item Type(s)</p>
                {policy.itemTypes.map((it: string) => (
                  <p key={it} className="text-sm">
                    {it}
                  </p>
                ))}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Communication Policy</p>
                <p className="text-sm">{policy.commPolicy}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Usage */}
          <div className="space-y-4">
            <h3 className="font-semibold">Usage</h3>
            <div>
              <p className="text-sm text-muted-foreground">Linked Devices</p>
              <p className="text-2xl font-bold">{policy.linkedDevices}</p>
            </div>
          </div>

          <Separator />

          {/* Metadata */}
          <div className="space-y-4">
            <h3 className="font-semibold">Metadata</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Created At</p>
                <p className="text-sm">{policy.createdAt}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={onEdit}>Edit Policy</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
