"use client"

import type React from "react"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Shield, Users, Calendar, Clock, Edit, Key, Copy, XCircle } from "lucide-react"

interface Role {
  id: string
  name: string
  description: string
  type: string
  permissionCount: number
  userCount: number
  createdAt: string
  lastModified: string
}

interface ViewRoleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
  onEdit: () => void
  onManagePermissions: () => void
  onClone: () => void
  onDeactivate: () => void
}

export function ViewRoleModal({
  open,
  onOpenChange,
  role,
  onEdit,
  onManagePermissions,
  onClone,
  onDeactivate,
}: ViewRoleModalProps) {
  if (!role) return null

  const isSystemRole = role.type === "system"

  // Mock permissions for display
  const permissions = ["user.view", "user.create", "device.view", "device.edit", "vendor.manage", "parameter.configure"]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <Shield className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl">{role.name}</DialogTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge
                  variant={isSystemRole ? "default" : "secondary"}
                  className={isSystemRole ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0" : ""}
                >
                  {role.type}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  ID: {role.id}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {/* Role Identity */}
          <Card className="border-border">
            <CardContent className="pt-4 space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Description</Label>
                <p className="text-sm mt-1">{role.description}</p>
              </div>
            </CardContent>
          </Card>

          {/* Permissions Summary */}
          <Card className="border-border">
            <CardContent className="pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-xs text-muted-foreground">Permissions</Label>
                <Badge variant="secondary" className="text-xs">
                  {role.permissionCount} total
                </Badge>
              </div>
              {role.permissionCount > 0 ? (
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                  {permissions.map((perm) => (
                    <Badge key={perm} variant="outline" className="text-xs font-mono">
                      {perm}
                    </Badge>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3 text-center">
                  No permissions assigned yet
                </div>
              )}
            </CardContent>
          </Card>

          {/* Usage */}
          <Card className="border-border">
            <CardContent className="pt-4 space-y-3">
              <Label className="text-xs text-muted-foreground">Usage & Timeline</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Assigned Users</p>
                    <p className="text-sm font-medium">{role.userCount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Created</p>
                    <p className="text-sm font-medium">{role.createdAt}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Last Modified</p>
                    <p className="text-sm font-medium">{role.lastModified}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        <DialogFooter className="gap-2 flex-row justify-between">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onEdit} disabled={isSystemRole} className="gap-2 bg-transparent">
              <Edit className="h-4 w-4" />
              Edit
            </Button>
            <Button variant="outline" onClick={onManagePermissions} className="gap-2 bg-transparent">
              <Key className="h-4 w-4" />
              Permissions
            </Button>
            {!isSystemRole && (
              <>
                <Button variant="outline" onClick={onClone} className="gap-2 bg-transparent">
                  <Copy className="h-4 w-4" />
                  Clone
                </Button>
                <Button variant="destructive" onClick={onDeactivate} className="gap-2">
                  <XCircle className="h-4 w-4" />
                  Deactivate
                </Button>
              </>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <label className={`text-sm font-medium ${className}`}>{children}</label>
}

export default ViewRoleModal
