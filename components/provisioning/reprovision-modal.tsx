"use client"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle } from "lucide-react"

interface ReprovisionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  device: any
  onSuccess: () => void
}

export function ReprovisionModal({ open, onOpenChange, device, onSuccess }: ReprovisionModalProps) {
  const handleConfirm = () => {
    onSuccess()
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>Re-Provision Device</AlertDialogTitle>
          <AlertDialogDescription>
            Rotate credentials for {device.deviceName} ({device.serialNumber})
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          <Alert className="border-yellow-200 bg-yellow-50">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800 text-sm">
              <strong>Warning:</strong> This will revoke existing credentials immediately. The device will need new
              credentials to reconnect.
            </AlertDescription>
          </Alert>

          <div className="space-y-2 text-sm">
            <p className="font-medium">What happens next:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2">
              <li>Old credentials will be revoked immediately</li>
              <li>New credentials will be generated</li>
              <li>Device state will return to "Credentials Issued"</li>
              <li>Audit entry will be created</li>
            </ul>
          </div>

          <p className="text-sm text-muted-foreground">This action is logged and auditable.</p>
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white"
          >
            Re-Issue Credentials
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
