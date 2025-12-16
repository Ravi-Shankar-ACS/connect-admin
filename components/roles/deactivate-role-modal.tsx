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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Shield, Users } from "lucide-react"

interface Role {
  id: string
  name: string
  type: string
  userCount: number
}

interface DeactivateRoleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
  onConfirm: () => void
}

export function DeactivateRoleModal({ open, onOpenChange, role, onConfirm }: DeactivateRoleModalProps) {
  if (!role) return null

  const isSystemRole = role.type === "system"
  const hasUsers = role.userCount > 0

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-destructive/10 border border-destructive/20">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <AlertDialogTitle className="text-xl">Deactivate Role</AlertDialogTitle>
          </div>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{role.name}</span>
                <Badge
                  variant={isSystemRole ? "default" : "secondary"}
                  className={isSystemRole ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0" : ""}
                >
                  {role.type}
                </Badge>
              </div>

              {isSystemRole ? (
                <Alert className="bg-amber-50 border-amber-200">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800 text-sm">
                    System roles cannot be deactivated as they are essential for platform operations.
                  </AlertDescription>
                </Alert>
              ) : hasUsers ? (
                <Alert className="bg-destructive/10 border-destructive/20">
                  <Users className="h-4 w-4 text-destructive" />
                  <AlertDescription className="text-destructive text-sm">
                    This role is assigned to {role.userCount} user{role.userCount !== 1 ? "s" : ""}. Deactivating it
                    will immediately remove all permissions from these users.
                  </AlertDescription>
                </Alert>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Are you sure you want to deactivate this role? This action can be reversed by editing the role later.
                </p>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          {!isSystemRole && (
            <AlertDialogAction
              onClick={onConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Deactivate Role
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default DeactivateRoleModal
