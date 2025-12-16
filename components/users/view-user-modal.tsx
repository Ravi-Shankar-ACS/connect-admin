"use client"

import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Mail, UserIcon, Shield, Clock, UserPlus } from "lucide-react"

interface ViewUserModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: {
    id: string
    username: string
    fullName: string
    email: string
    roles: string[]
    status: string
    lastLogin: string
    createdAt: string
    createdBy?: string
  } | null
  onEdit: () => void
  onManageRoles: () => void
  onDeactivate: () => void
}

export function ViewUserModal({ open, onOpenChange, user, onEdit, onManageRoles, onDeactivate }: ViewUserModalProps) {
  if (!user) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>User Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4 overflow-y-auto flex-1 pr-2">
          {/* Identity Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <UserIcon className="h-4 w-4" />
              Identity Information
            </h3>
            <div className="grid gap-3 pl-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="text-sm font-medium text-foreground mt-1">{user.fullName}</p>
                </div>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Mail className="h-3 w-3" />
                    Email
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">{user.email}</p>
                </div>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Username</p>
                  <p className="text-sm font-medium text-foreground mt-1">{user.username}</p>
                </div>
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <Badge
                    variant={user.status === "active" ? "default" : "secondary"}
                    className={
                      user.status === "active"
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 mt-1"
                        : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0 mt-1"
                    }
                  >
                    {user.status}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Access Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Access Control
            </h3>
            <div className="pl-6">
              <p className="text-sm text-muted-foreground mb-2">Assigned Roles</p>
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

          {/* Activity Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Activity Information
            </h3>
            <div className="grid gap-3 pl-6">
              <div>
                <p className="text-sm text-muted-foreground">Last Login</p>
                <p className="text-sm font-medium text-foreground mt-1">{user.lastLogin}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Calendar className="h-3 w-3" />
                  Created At
                </p>
                <p className="text-sm font-medium text-foreground mt-1">{user.createdAt}</p>
              </div>
              {user.createdBy && (
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <UserPlus className="h-3 w-3" />
                    Created By
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">{user.createdBy}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 border-t pt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="sm:mr-auto">
            Close
          </Button>
          <Button variant="outline" onClick={onEdit}>
            Edit User
          </Button>
          <Button variant="outline" onClick={onManageRoles}>
            Manage Roles
          </Button>
          <Button variant="destructive" onClick={onDeactivate}>
            Deactivate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
