"use client"

import { useState, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Search, Shield, AlertTriangle, Key } from "lucide-react"

interface Permission {
  id: string
  name: string
  description: string
  module: string
  status: "active" | "inactive"
}

interface Role {
  id: string
  name: string
  type: string
}

interface ManagePermissionsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
  onSubmit: (permissionIds: string[]) => void
}

export function ManagePermissionsModal({ open, onOpenChange, role, onSubmit }: ManagePermissionsModalProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(["1", "2", "5", "6"])

  // Mock permissions data grouped by module
  const permissions: Permission[] = [
    { id: "1", name: "user.view", description: "View user accounts", module: "Administration", status: "active" },
    { id: "2", name: "user.create", description: "Create new users", module: "Administration", status: "active" },
    { id: "3", name: "user.edit", description: "Edit user details", module: "Administration", status: "active" },
    { id: "4", name: "user.delete", description: "Delete users", module: "Administration", status: "active" },
    { id: "5", name: "role.view", description: "View roles", module: "Administration", status: "active" },
    { id: "6", name: "role.create", description: "Create roles", module: "Administration", status: "active" },
    { id: "7", name: "device.view", description: "View devices", module: "Configuration", status: "active" },
    { id: "8", name: "device.create", description: "Create devices", module: "Configuration", status: "active" },
    { id: "9", name: "device.edit", description: "Edit devices", module: "Configuration", status: "active" },
    { id: "10", name: "vendor.manage", description: "Manage vendors", module: "Configuration", status: "active" },
    {
      id: "11",
      name: "parameter.configure",
      description: "Configure parameters",
      module: "Configuration",
      status: "active",
    },
  ]

  const filteredPermissions = useMemo(() => {
    return permissions.filter(
      (perm) =>
        perm.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        perm.description.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [searchTerm, permissions])

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, Permission[]> = {}
    filteredPermissions.forEach((perm) => {
      if (!groups[perm.module]) {
        groups[perm.module] = []
      }
      groups[perm.module].push(perm)
    })
    return groups
  }, [filteredPermissions])

  if (!role) return null

  const togglePermission = (permissionId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId) ? prev.filter((id) => id !== permissionId) : [...prev, permissionId],
    )
  }

  const handleSubmit = () => {
    onSubmit(selectedPermissions)
    handleClose()
  }

  const handleClose = () => {
    setSearchTerm("")
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <Key className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl">Manage Permissions</DialogTitle>
              <div className="flex items-center gap-2 mt-1">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{role.name}</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <Alert className="bg-amber-50 border-amber-200">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800 text-sm">
            Permission changes apply immediately to all users assigned to this role.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search permissions..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Summary */}
          <div className="flex items-center justify-between px-1">
            <span className="text-sm text-muted-foreground">
              {selectedPermissions.length} of {permissions.length} permissions selected
            </span>
            <Badge variant="secondary" className="text-xs">
              {selectedPermissions.length} selected
            </Badge>
          </div>
        </div>

        <Separator />

        {/* Permission Groups */}
        <div className="flex-1 overflow-y-auto pr-2">
          <Accordion type="multiple" defaultValue={Object.keys(groupedPermissions)} className="space-y-2">
            {Object.entries(groupedPermissions).map(([module, perms]) => (
              <AccordionItem key={module} value={module} className="border rounded-lg px-3">
                <AccordionTrigger className="hover:no-underline py-3">
                  <div className="flex items-center justify-between w-full pr-2">
                    <span className="font-medium">{module}</span>
                    <Badge variant="outline" className="text-xs">
                      {perms.filter((p) => selectedPermissions.includes(p.id)).length}/{perms.length}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-2 pb-3">
                  {perms.map((permission) => (
                    <div
                      key={permission.id}
                      className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        id={permission.id}
                        checked={selectedPermissions.includes(permission.id)}
                        onCheckedChange={() => togglePermission(permission.id)}
                        disabled={permission.status === "inactive"}
                      />
                      <label htmlFor={permission.id} className="flex-1 cursor-pointer space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium font-mono">{permission.name}</span>
                          {permission.status === "inactive" && (
                            <Badge variant="outline" className="text-xs">
                              inactive
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{permission.description}</p>
                      </label>
                    </div>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <Separator />

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            Update Permissions
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ManagePermissionsModal
