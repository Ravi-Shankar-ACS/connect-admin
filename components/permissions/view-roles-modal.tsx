"use client"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import EmptyState from "@/components/empty-state"
import { Shield, ExternalLink } from "lucide-react"

interface Permission {
  id: string
  name: string
  roleCount: number
}

interface ViewRolesModalProps {
  open: boolean
  onClose: () => void
  permission: Permission | null
}

const mockRoles = [
  { id: "1", name: "Super Administrator", type: "system", status: "Active", userCount: 3 },
  { id: "2", name: "Device Manager", type: "custom", status: "Active", userCount: 12 },
  { id: "3", name: "Support Agent", type: "custom", status: "Active", userCount: 8 },
  { id: "4", name: "Viewer", type: "system", status: "Active", userCount: 45 },
  { id: "5", name: "API Administrator", type: "custom", status: "Inactive", userCount: 2 },
  { id: "6", name: "Security Auditor", type: "custom", status: "Active", userCount: 5 },
  { id: "7", name: "Integration Manager", type: "custom", status: "Active", userCount: 7 },
]

export default function ViewRolesModal({ open, onClose, permission }: ViewRolesModalProps) {
  if (!permission) return null

  // Get roles based on permission roleCount
  const roles = mockRoles.slice(0, permission.roleCount)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Roles Using This Permission
          </DialogTitle>
          <DialogDescription>
            View the impact radius of{" "}
            <code className="font-mono text-xs bg-muted px-2 py-0.5 rounded">{permission.name}</code>
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {roles.length === 0 ? (
            <EmptyState
              icon={Shield}
              title="No roles assigned"
              description="This permission is not currently assigned to any roles"
            />
          ) : (
            <div className="border border-border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Users</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium">
                        <button className="hover:text-green-600 transition-colors text-left">{role.name}</button>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={role.type === "system" ? "default" : "secondary"}
                          className={
                            role.type === "system"
                              ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0"
                              : ""
                          }
                        >
                          {role.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            role.status === "Active"
                              ? "bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-700 border-green-500/20"
                              : "bg-gradient-to-r from-pink-500/10 to-rose-500/10 text-pink-700 border-pink-500/20"
                          }
                        >
                          {role.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">{role.userCount}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {roles.length > 0 && (
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                This permission is actively used by <strong>{roles.length}</strong> role{roles.length !== 1 ? "s" : ""}{" "}
                affecting <strong>{roles.reduce((sum, r) => sum + r.userCount, 0)}</strong> users total.
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
