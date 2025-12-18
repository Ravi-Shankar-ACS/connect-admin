"use client"

import { useState } from "react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertTriangle } from "lucide-react"

interface DecommissionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  device: any
  onSuccess: () => void
}

export function DecommissionModal({ open, onOpenChange, device, onSuccess }: DecommissionModalProps) {
  const [confirmText, setConfirmText] = useState("")

  const handleConfirm = () => {
    if (confirmText === device.serialNumber) {
      onSuccess()
      onOpenChange(false)
      setConfirmText("")
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle>Decommission Device</AlertDialogTitle>
          <AlertDialogDescription>
            Permanently retire {device.deviceName} ({device.serialNumber})
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800 text-sm">
              <strong>Irreversible Action:</strong> This device will be permanently blocked and can never reconnect.
              History will be preserved for audit.
            </AlertDescription>
          </Alert>

          <div className="space-y-2 text-sm">
            <p className="font-medium">Consequences:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2">
              <li>All credentials will be revoked</li>
              <li>Device will be blocked from reconnecting</li>
              <li>State marked as "Decommissioned" permanently</li>
              <li>Historical data preserved</li>
              <li>Cannot be undone</li>
            </ul>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmText">
              Type the serial number <span className="font-mono font-bold">{device.serialNumber}</span> to confirm
            </Label>
            <Input
              id="confirmText"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Enter serial number"
              className="font-mono"
            />
          </div>
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={confirmText !== device.serialNumber}
            className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white"
          >
            Decommission Device
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
