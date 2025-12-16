"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Shield } from "lucide-react"
import { Separator } from "@/components/ui/separator"

interface ManageRolesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: {
    id: string
    fullName: string
    email: string
    roles: string[]
  } | null
  onSubmit: (roleId: string) => void
}

export function ManageRolesModal({ open, onOpenChange, user, onSubmit }: ManageRolesModalProps) {
  const [selectedRole, setSelectedRole] = useState<string>("")

  const availableRoles = [
    { id: "admin", name: "Admin", status: "active", description: "Full system access" },
    { id: "manager", name: "Manager", status: "active", description: "Manage users and devices" },
    { id: "operator", name: "Operator", status: "active", description: "Operate devices and view data" },
    { id: "viewer", name: "Viewer", status: "active", description: "Read-only access" },
    { id: "auditor", name: "Auditor", status: "disabled", description: "Audit logs access only" },
  ]

  useEffect(() => {
    if (user && user.roles.length > 0) {
      setSelectedRole(user.roles[0].toLowerCase())
    }
  }, [user])

  const handleSubmit = () => {
    if (selectedRole) {
      onSubmit(selectedRole)
    }
  }

  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Manage User Roles</DialogTitle>
          <DialogDescription>Assign a role to {user.fullName}. Changes take effect immediately.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4 overflow-y-auto flex-1 pr-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Current Assignment
            </h3>
            <div className="pl-6">
              {user.roles.length > 0 ? (
                <div className="flex gap-2 flex-wrap">
                  {user.roles.map((role) => (
                    <Badge key={role} variant="secondary" className="text-xs">
                      {role}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No role assigned</p>
              )}
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">Available Roles</h3>
            <RadioGroup value={selectedRole} onValueChange={setSelectedRole} className="space-y-3">
              {availableRoles.map((role) => (
                <div
                  key={role.id}
                  className={`flex items-start space-x-3 p-3 rounded-lg border ${
                    role.status === "disabled"
                      ? "bg-gray-50 opacity-60 cursor-not-allowed"
                      : "bg-card hover:bg-accent/50 cursor-pointer"
                  }`}
                >
                  <RadioGroupItem value={role.id} id={role.id} disabled={role.status === "disabled"} className="mt-1" />
                  <div className="flex-1">
                    <Label
                      htmlFor={role.id}
                      className={`font-medium ${role.status === "disabled" ? "cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      {role.name}
                      {role.status === "disabled" && (
                        <Badge variant="secondary" className="ml-2 text-xs">
                          Disabled
                        </Badge>
                      )}
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">{role.description}</p>
                  </div>
                </div>
              ))}
            </RadioGroup>
          </div>

          <Alert className="bg-amber-50 border-amber-200">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800 text-sm">
              Changing roles updates user access immediately. This action is audited and logged.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter className="border-t pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedRole}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            Update Role
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
