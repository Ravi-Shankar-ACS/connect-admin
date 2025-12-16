"use client"

import type React from "react"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Lock, Shield, Calendar, User } from "lucide-react"

interface Permission {
  id: string
  name: string
  description: string
  scope: string
  type: string
  roleCount: number
  createdAt: string
  status?: string
}

interface ViewPermissionModalProps {
  open: boolean
  onClose: () => void
  permission: Permission | null
  onViewRoles: () => void
  onEdit: () => void
  onDeactivate: () => void
}

export default function ViewPermissionModal({
  open,
  onClose,
  permission,
  onViewRoles,
  onEdit,
  onDeactivate,
}: ViewPermissionModalProps) {
  if (!permission) return null

  const isSeeded = permission.type === "seeded"
  const assignedRoles = ["Super Administrator", "Device Manager", "Support Agent", "Viewer"].slice(
    0,
    permission.roleCount,
  )

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Permission Details
          </DialogTitle>
          <DialogDescription>Complete information about this permission and its usage</DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* A. Permission Identity */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <Label className="text-xs text-muted-foreground">Permission Key</Label>
                <code className="text-base font-mono bg-muted px-3 py-1.5 rounded block mt-1">{permission.name}</code>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Description</Label>
                <p className="text-sm mt-1">{permission.description}</p>
              </div>

              <div className="flex gap-4 flex-wrap">
                <div>
                  <Label className="text-xs text-muted-foreground">Scope</Label>
                  <div className="mt-1">
                    <Badge variant="outline">{permission.scope}</Badge>
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Type</Label>
                  <div className="mt-1">
                    <Badge
                      variant={isSeeded ? "default" : "secondary"}
                      className={isSeeded ? "bg-gradient-to-r from-orange-500 to-red-500 text-white border-0" : ""}
                    >
                      {permission.type}
                    </Badge>
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Status</Label>
                  <div className="mt-1">
                    <Badge
                      variant="outline"
                      className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-700 border-green-500/20"
                    >
                      {permission.status || "Active"}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* B. Usage Summary */}
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-medium">Usage Summary</h3>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground">Assigned Roles</Label>
                <p className="text-2xl font-semibold mt-1">{permission.roleCount}</p>
              </div>

              <div>
                <Label className="text-xs text-muted-foreground mb-2 block">Roles Using This Permission</Label>
                <div className="flex flex-wrap gap-2">
                  {assignedRoles.map((role, index) => (
                    <Badge key={index} variant="secondary">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* C. Metadata */}
          <Card>
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-medium">Metadata</h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Created At</Label>
                  <p className="text-sm mt-1">{permission.createdAt}</p>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Created By</Label>
                  <p className="text-sm mt-1 flex items-center gap-1">
                    <User className="h-3 w-3" />
                    System Admin
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {isSeeded && (
            <Alert className="bg-orange-50 border-orange-200">
              <Lock className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-sm text-orange-800">
                This is a seeded permission and cannot be edited or deactivated.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="flex-row justify-between sm:justify-between">
          <div className="flex gap-2">
            <Button variant="outline" onClick={onViewRoles}>
              View Roles
            </Button>
            {!isSeeded && (
              <>
                <Button variant="outline" onClick={onEdit}>
                  Edit Permission
                </Button>
                <Button variant="destructive" onClick={onDeactivate}>
                  Deactivate
                </Button>
              </>
            )}
          </div>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <label className={`text-sm font-medium ${className}`}>{children}</label>
}

function Alert({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex gap-3 p-4 rounded-lg border ${className}`}>{children}</div>
}

function AlertDescription({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>
}
