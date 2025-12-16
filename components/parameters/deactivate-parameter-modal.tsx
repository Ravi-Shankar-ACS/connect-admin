"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Trash2, Ban } from "lucide-react"

interface DeactivateParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: any
  onConfirm: (action: "deactivate" | "delete") => void
}

export default function DeactivateParameterModal({
  open,
  onOpenChange,
  parameter,
  onConfirm,
}: DeactivateParameterModalProps) {
  if (!parameter) return null

  const hasVendors = parameter.vendorCount > 0
  const canDelete = !hasVendors

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            {canDelete ? "Delete Parameter" : "Deactivate Parameter"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Parameter Info */}
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-semibold">{parameter.name}</p>
            <code className="text-sm font-mono text-muted-foreground">{parameter.key}</code>
          </div>

          {/* Warning Message */}
          {hasVendors ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                This parameter is used by <strong>{parameter.vendorCount} vendor(s)</strong>. Deletion is not allowed.
                Deactivation is recommended to preserve data integrity.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                This parameter is not linked to any vendors. It can be safely deleted.
              </AlertDescription>
            </Alert>
          )}

          {/* Impact Information */}
          <div className="space-y-2">
            <p className="text-sm font-semibold">Impact:</p>
            {hasVendors ? (
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>• Parameter will be marked as inactive</p>
                <p>• Vendor integrations will be preserved</p>
                <p>• Can be reactivated later if needed</p>
                <p>• Full audit trail maintained</p>
              </div>
            ) : (
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>• Parameter will be permanently removed</p>
                <p>• This action cannot be undone</p>
                <p>• No vendor integrations will be affected</p>
              </div>
            )}
          </div>

          {/* Linked Vendors (if any) */}
          {hasVendors && (
            <div className="space-y-2">
              <p className="text-sm font-semibold">Linked Vendors:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Acme IoT Systems</Badge>
                <Badge variant="outline">TechCorp Sensors</Badge>
                <Badge variant="outline">SmartDevice Inc.</Badge>
                {parameter.vendorCount > 3 && <Badge variant="secondary">+{parameter.vendorCount - 3} more</Badge>}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
            Cancel
          </Button>
          {hasVendors ? (
            <Button variant="destructive" onClick={() => onConfirm("deactivate")} className="gap-2 w-full sm:w-auto">
              <Ban className="h-4 w-4" />
              Deactivate Parameter
            </Button>
          ) : (
            <Button variant="destructive" onClick={() => onConfirm("delete")} className="gap-2 w-full sm:w-auto">
              <Trash2 className="h-4 w-4" />
              Delete Parameter
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
