"use client"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog"
import { AlertTriangle } from "lucide-react"

interface Permission {
  id: string
  name: string
  type: string
  roleCount: number
}

interface DeactivatePermissionModalProps {
  open: boolean
  onClose: () => void
  permission: Permission | null
  onConfirm: () => void
}

export default function DeactivatePermissionModal({
  open,
  onClose,
  permission,
  onConfirm,
}: DeactivatePermissionModalProps) {
  if (!permission) return null

  const isSeeded = permission.type === "seeded"

  // Block deactivation if seeded
  if (isSeeded) {
    return (
      <AlertDialog open={open} onOpenChange={onClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Cannot Deactivate Seeded Permission
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              The permission <code className="font-mono bg-muted px-2 py-0.5 rounded">{permission.name}</code> is a
              seeded system permission and cannot be deactivated.
              <br />
              <br />
              Seeded permissions are critical to platform operation and are protected from modification.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  }

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Deactivate Permission?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-base space-y-3">
            <p>You are about to deactivate the permission:</p>
            <code className="block font-mono bg-muted px-3 py-2 rounded text-sm">{permission.name}</code>
            <p className="font-semibold text-foreground">
              Deactivating this permission will immediately remove it from all {permission.roleCount} assigned role
              {permission.roleCount !== 1 ? "s" : ""}. Existing assignments will be ignored.
            </p>
            <p>This action is audited and can be reversed by reactivating the permission.</p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-destructive hover:bg-destructive/90">
            Deactivate Permission
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
