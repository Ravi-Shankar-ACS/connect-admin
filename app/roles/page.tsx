"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Search,
  Plus,
  MoreHorizontal,
  Shield,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
} from "lucide-react"
import EmptyState from "@/components/empty-state"
import ConfirmationDialog from "@/components/confirmation-dialog"
import Toast, { type ToastType } from "@/components/toast-notification"
import { CreateRoleModal, type CreateRoleFormData } from "@/components/roles/create-role-modal"
import { ViewRoleModal } from "@/components/roles/view-role-modal"
import { EditRoleModal, type EditRoleFormData } from "@/components/roles/edit-role-modal"
import { ManagePermissionsModal } from "@/components/roles/manage-permissions-modal"
import { CloneRoleModal, type CloneRoleFormData } from "@/components/roles/clone-role-modal"
import { DeactivateRoleModal } from "@/components/roles/deactivate-role-modal"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function RolesPage() {
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "", direction: null })
  const [searchTerm, setSearchTerm] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showManagePermissionsModal, setShowManagePermissionsModal] = useState(false)
  const [showCloneModal, setShowCloneModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [selectedRole, setSelectedRole] = useState<(typeof roles)[0] | null>(null)

  const roles = [
    {
      id: "1",
      name: "Super Admin",
      description: "Full system access with all permissions",
      permissionCount: 52,
      userCount: 2,
      type: "system",
      createdAt: "2024-01-01",
      lastModified: "2024-01-01",
    },
    {
      id: "2",
      name: "Admin",
      description: "Administrative access for user and vendor management",
      permissionCount: 45,
      userCount: 5,
      type: "system",
      createdAt: "2024-01-01",
      lastModified: "2024-08-15",
    },
    {
      id: "3",
      name: "Device Manager",
      description: "Manage devices, vendors, and parameters",
      permissionCount: 32,
      userCount: 12,
      type: "custom",
      createdAt: "2024-02-15",
      lastModified: "2025-01-10",
    },
    {
      id: "4",
      name: "Operator",
      description: "View and operate devices",
      permissionCount: 18,
      userCount: 28,
      type: "custom",
      createdAt: "2024-03-10",
      lastModified: "2024-11-22",
    },
  ]

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" | null = "asc"
    if (sortConfig.key === key) {
      if (sortConfig.direction === "asc") direction = "desc"
      else if (sortConfig.direction === "desc") direction = null
    }
    setSortConfig({ key, direction })
  }

  const filteredAndSortedRoles = useMemo(() => {
    const filtered = roles.filter(
      (role) =>
        role.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        role.description.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    if (sortConfig.direction) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof typeof a]
        const bValue = b[sortConfig.key as keyof typeof b]

        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1
        return 0
      })
    }

    return filtered
  }, [searchTerm, sortConfig])

  const handleExport = () => {
    const csv = [
      ["Role Name", "Description", "Type", "Permissions", "Users", "Created", "Last Modified"],
      ...filteredAndSortedRoles.map((r) => [
        r.name,
        r.description,
        r.type,
        r.permissionCount.toString(),
        r.userCount.toString(),
        r.createdAt,
        r.lastModified,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "roles.csv"
    a.click()
  }

  const handleAddRole = () => {
    setShowCreateModal(true)
  }

  const handleCreateRoleSubmit = (data: CreateRoleFormData) => {
    setToastType("success")
    setToastMessage(`Role "${data.name}" created successfully`)
    setShowToast(true)
    setShowCreateModal(false)
  }

  const handleViewRole = (role: (typeof roles)[0]) => {
    setSelectedRole(role)
    setShowViewModal(true)
  }

  const handleEditRole = (role: (typeof roles)[0]) => {
    setSelectedRole(role)
    setShowEditModal(true)
    setShowViewModal(false)
  }

  const handleEditRoleSubmit = (data: EditRoleFormData) => {
    setToastType("success")
    setToastMessage(`Role "${data.name}" updated successfully`)
    setShowToast(true)
    setShowEditModal(false)
  }

  const handleManagePermissions = (role: (typeof roles)[0]) => {
    setSelectedRole(role)
    setShowManagePermissionsModal(true)
    setShowViewModal(false)
  }

  const handleManagePermissionsSubmit = (permissionIds: string[]) => {
    setToastType("success")
    setToastMessage(`Permissions updated for "${selectedRole?.name}"`)
    setShowToast(true)
    setShowManagePermissionsModal(false)
  }

  const handleCloneRole = (role: (typeof roles)[0]) => {
    setSelectedRole(role)
    setShowCloneModal(true)
    setShowViewModal(false)
  }

  const handleCloneRoleSubmit = (data: CloneRoleFormData) => {
    setToastType("success")
    setToastMessage(`Role "${data.name}" cloned successfully`)
    setShowToast(true)
    setShowCloneModal(false)
  }

  const handleDeactivateRole = (role: (typeof roles)[0]) => {
    setSelectedRole(role)
    setShowDeactivateModal(true)
    setShowViewModal(false)
  }

  const handleDeactivateConfirm = () => {
    setToastType("success")
    setToastMessage(`Role "${selectedRole?.name}" deactivated successfully`)
    setShowToast(true)
    setShowDeactivateModal(false)
    setSelectedRole(null)
  }

  const toggleSelectAll = () => {
    if (selectedRoles.length === filteredAndSortedRoles.length) {
      setSelectedRoles([])
    } else {
      setSelectedRoles(filteredAndSortedRoles.map((r) => r.id))
    }
  }

  const toggleSelectRole = (roleId: string) => {
    setSelectedRoles((prev) => (prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]))
  }

  const toggleColumn = (column: string) => {
    setHiddenColumns((prev) => (prev.includes(column) ? prev.filter((c) => c !== column) : [...prev, column]))
  }

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column || !sortConfig.direction) {
      return <ArrowUpDown className="h-4 w-4 opacity-50" />
    }
    return sortConfig.direction === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Roles</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Define and configure user roles and permissions
          </p>
        </div>
        <Button
          onClick={handleAddRole}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Create Role
        </Button>
      </div>

      {/* Search and Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search roles..."
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Eye className="h-4 w-4" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["description", "createdAt", "lastModified"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "description" ? "Description" : col === "createdAt" ? "Created" : "Last Modified"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" className="gap-2 bg-transparent" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export
          </Button>
          {selectedRoles.length > 0 && (
            <Button variant="destructive" className="gap-2 whitespace-nowrap" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Delete ({selectedRoles.length})</span>
              <span className="sm:hidden">({selectedRoles.length})</span>
            </Button>
          )}
        </div>
      </div>

      {filteredAndSortedRoles.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <EmptyState
            icon={Shield}
            title="No roles found"
            description={searchTerm ? "Try adjusting your search terms" : "Get started by creating your first role"}
            actionLabel={searchTerm ? undefined : "Create Role"}
            onAction={searchTerm ? undefined : handleAddRole}
          />
        </div>
      ) : (
        <div className="border border-border rounded-lg bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={
                        selectedRoles.length === filteredAndSortedRoles.length && filteredAndSortedRoles.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="min-w-[180px]">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Role Name <SortIcon column="name" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("description") && (
                    <TableHead className="min-w-[300px]">Description</TableHead>
                  )}
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("type")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Type <SortIcon column="type" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("permissionCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Permissions <SortIcon column="permissionCount" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[80px]">
                    <button
                      onClick={() => handleSort("userCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Users <SortIcon column="userCount" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("createdAt") && (
                    <TableHead className="min-w-[100px]">
                      <button
                        onClick={() => handleSort("createdAt")}
                        className="flex items-center gap-2 hover:text-foreground transition-colors"
                      >
                        Created <SortIcon column="createdAt" />
                      </button>
                    </TableHead>
                  )}
                  {!hiddenColumns.includes("lastModified") && (
                    <TableHead className="min-w-[120px]">
                      <button
                        onClick={() => handleSort("lastModified")}
                        className="flex items-center gap-2 hover:text-foreground transition-colors"
                      >
                        Last Modified <SortIcon column="lastModified" />
                      </button>
                    </TableHead>
                  )}
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedRoles.map((role) => (
                  <TableRow key={role.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedRoles.includes(role.id)}
                        onCheckedChange={() => toggleSelectRole(role.id)}
                        disabled={role.type === "system"}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{role.name}</span>
                      </div>
                    </TableCell>
                    {!hiddenColumns.includes("description") && (
                      <TableCell className="text-muted-foreground text-sm">{role.description}</TableCell>
                    )}
                    <TableCell>
                      <Badge
                        variant={role.type === "system" ? "default" : "secondary"}
                        className={
                          role.type === "system"
                            ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                            : ""
                        }
                      >
                        {role.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{role.permissionCount}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{role.userCount}</span>
                    </TableCell>
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="text-muted-foreground text-sm">{role.createdAt}</TableCell>
                    )}
                    {!hiddenColumns.includes("lastModified") && (
                      <TableCell className="text-muted-foreground text-sm">{role.lastModified}</TableCell>
                    )}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewRole(role)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditRole(role)} disabled={role.type === "system"}>
                            Edit Role
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleManagePermissions(role)}>
                            Manage Permissions
                          </DropdownMenuItem>
                          {role.type === "custom" && (
                            <DropdownMenuItem onClick={() => handleCloneRole(role)}>Clone Role</DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          {role.type === "custom" && (
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDeactivateRole(role)}>
                              Deactivate Role
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Roles"
        description={`Are you sure you want to delete ${selectedRoles.length} role(s)? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={() => {
          setToastType("success")
          setToastMessage(`Successfully deleted ${selectedRoles.length} role(s)`)
          setShowToast(true)
          setSelectedRoles([])
          setShowDeleteDialog(false)
        }}
      />

      <CreateRoleModal open={showCreateModal} onOpenChange={setShowCreateModal} onSubmit={handleCreateRoleSubmit} />

      <ViewRoleModal
        open={showViewModal}
        onOpenChange={setShowViewModal}
        role={selectedRole}
        onEdit={() => handleEditRole(selectedRole!)}
        onManagePermissions={() => handleManagePermissions(selectedRole!)}
        onClone={() => handleCloneRole(selectedRole!)}
        onDeactivate={() => handleDeactivateRole(selectedRole!)}
      />

      <EditRoleModal
        open={showEditModal}
        onOpenChange={setShowEditModal}
        role={selectedRole}
        onSubmit={handleEditRoleSubmit}
      />

      <ManagePermissionsModal
        open={showManagePermissionsModal}
        onOpenChange={setShowManagePermissionsModal}
        role={selectedRole}
        onSubmit={handleManagePermissionsSubmit}
      />

      <CloneRoleModal
        open={showCloneModal}
        onOpenChange={setShowCloneModal}
        role={selectedRole}
        onSubmit={handleCloneRoleSubmit}
      />

      <DeactivateRoleModal
        open={showDeactivateModal}
        onOpenChange={setShowDeactivateModal}
        role={selectedRole}
        onConfirm={handleDeactivateConfirm}
      />

      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}
