"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import EmptyState from "@/components/empty-state"
import Toast, { type ToastType } from "@/components/toast-notification"
import AddPermissionModal from "@/components/permissions/add-permission-modal"
import ViewPermissionModal from "@/components/permissions/view-permission-modal"
import EditPermissionModal from "@/components/permissions/edit-permission-modal"
import ViewRolesModal from "@/components/permissions/view-roles-modal"
import DeactivatePermissionModal from "@/components/permissions/deactivate-permission-modal"
import {
  Search,
  Plus,
  MoreHorizontal,
  Lock,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
} from "lucide-react"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function PermissionsPage() {
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([])
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "", direction: null })
  const [searchTerm, setSearchTerm] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")

  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewRolesModal, setShowViewRolesModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [selectedPermission, setSelectedPermission] = useState<any>(null)

  const permissions = [
    {
      id: "1",
      name: "users:create",
      description: "Create new user accounts in the system",
      scope: "Users",
      type: "seeded",
      roleCount: 3,
      createdAt: "2024-01-01",
    },
    {
      id: "2",
      name: "users:read",
      description: "View user information and profiles",
      scope: "Users",
      type: "seeded",
      roleCount: 7,
      createdAt: "2024-01-01",
    },
    {
      id: "3",
      name: "users:update",
      description: "Modify existing user accounts and settings",
      scope: "Users",
      type: "seeded",
      roleCount: 4,
      createdAt: "2024-01-01",
    },
    {
      id: "4",
      name: "users:deactivate",
      description: "Deactivate user accounts (soft delete)",
      scope: "Users",
      type: "seeded",
      roleCount: 2,
      createdAt: "2024-01-01",
    },
    {
      id: "5",
      name: "roles:create",
      description: "Create new roles with permission assignments",
      scope: "Roles",
      type: "seeded",
      roleCount: 2,
      createdAt: "2024-01-01",
    },
    {
      id: "6",
      name: "roles:read",
      description: "View role configurations and permissions",
      scope: "Roles",
      type: "seeded",
      roleCount: 6,
      createdAt: "2024-01-01",
    },
    {
      id: "7",
      name: "vendors:create",
      description: "Add new vendor integrations",
      scope: "Vendors",
      type: "seeded",
      roleCount: 3,
      createdAt: "2024-01-01",
    },
    {
      id: "8",
      name: "vendors:read",
      description: "View vendor information and configurations",
      scope: "Vendors",
      type: "seeded",
      roleCount: 8,
      createdAt: "2024-01-01",
    },
    {
      id: "9",
      name: "vendors:update",
      description: "Modify vendor settings and OAuth configurations",
      scope: "Vendors",
      type: "seeded",
      roleCount: 4,
      createdAt: "2024-01-01",
    },
    {
      id: "10",
      name: "vendors:delete",
      description: "Remove vendor integrations (dependency-aware)",
      scope: "Vendors",
      type: "seeded",
      roleCount: 2,
      createdAt: "2024-01-01",
    },
    {
      id: "11",
      name: "parameters:create",
      description: "Create new global parameters",
      scope: "Parameters",
      type: "seeded",
      roleCount: 3,
      createdAt: "2024-01-01",
    },
    {
      id: "12",
      name: "parameters:read",
      description: "View parameter definitions and validation rules",
      scope: "Parameters",
      type: "seeded",
      roleCount: 7,
      createdAt: "2024-01-01",
    },
    {
      id: "13",
      name: "parameters:update",
      description: "Modify parameter configurations and data types",
      scope: "Parameters",
      type: "seeded",
      roleCount: 4,
      createdAt: "2024-01-01",
    },
    {
      id: "14",
      name: "vendor_auth:configure",
      description: "Configure OAuth 2.0 settings for vendors",
      scope: "Vendors",
      type: "custom",
      roleCount: 2,
      createdAt: "2024-06-15",
    },
    {
      id: "15",
      name: "audit_logs:read",
      description: "Access system audit logs and activity history",
      scope: "System",
      type: "custom",
      roleCount: 4,
      createdAt: "2024-05-20",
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

  const filteredAndSortedPermissions = useMemo(() => {
    const filtered = permissions.filter(
      (permission) =>
        permission.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.scope.toLowerCase().includes(searchTerm.toLowerCase()),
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
      ["Permission", "Description", "Scope", "Type", "Roles", "Created"],
      ...filteredAndSortedPermissions.map((p) => [
        p.name,
        p.description,
        p.scope,
        p.type,
        p.roleCount.toString(),
        p.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "permissions.csv"
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedPermissions.length === filteredAndSortedPermissions.length && filteredAndSortedPermissions.length > 0) {
      setSelectedPermissions([])
    } else {
      setSelectedPermissions(filteredAndSortedPermissions.map((p) => p.id))
    }
  }

  const toggleSelectPermission = (permissionId: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(permissionId) ? prev.filter((id) => id !== permissionId) : [...prev, permissionId],
    )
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

  const handleAddPermission = () => {
    setShowAddModal(true)
  }

  const handleViewDetails = (permission: any) => {
    setSelectedPermission(permission)
    setShowViewModal(true)
  }

  const handleEditPermission = (permission: any) => {
    setSelectedPermission(permission)
    setShowEditModal(true)
  }

  const handleViewRoles = (permission: any) => {
    setSelectedPermission(permission)
    setShowViewRolesModal(true)
  }

  const handleDeactivate = (permission: any) => {
    setSelectedPermission(permission)
    setShowDeactivateModal(true)
  }

  const handleAddPermissionSubmit = (newPermission: any) => {
    setToastType("success")
    setToastMessage(`Permission "${newPermission.key}" created successfully`)
    setShowToast(true)
  }

  const handleSavePermission = (updatedPermission: any) => {
    setToastType("success")
    setToastMessage(`Permission "${updatedPermission.name}" updated successfully`)
    setShowToast(true)
  }

  const handleDeactivateConfirm = () => {
    setToastType("success")
    setToastMessage(`Permission "${selectedPermission?.name}" deactivated successfully`)
    setShowToast(true)
    setShowDeactivateModal(false)
  }

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Permissions</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">Manage granular access control permissions</p>
        </div>
        <Button
          onClick={handleAddPermission}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add Permission
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search permissions..."
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap">
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filter by Scope</span>
            <span className="sm:hidden">Filter</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap">
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Columns</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["description", "createdAt"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "description" ? "Description" : "Created"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap" onClick={handleExport}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>

      {/* Permissions Table */}
      {filteredAndSortedPermissions.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <EmptyState
            icon={Lock}
            title="No permissions found"
            description={
              searchTerm
                ? "Try adjusting your search terms or filters"
                : "Permissions are pre-configured for the system"
            }
            actionLabel={searchTerm ? undefined : "Add Custom Permission"}
            onAction={searchTerm ? undefined : handleAddPermission}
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
                        selectedPermissions.length === filteredAndSortedPermissions.length &&
                        filteredAndSortedPermissions.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Permission <SortIcon column="name" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("description") && <TableHead>Description</TableHead>}
                  <TableHead>
                    <button
                      onClick={() => handleSort("scope")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Scope <SortIcon column="scope" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("type")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Type <SortIcon column="type" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("roleCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Roles <SortIcon column="roleCount" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("createdAt") && (
                    <TableHead>
                      <button
                        onClick={() => handleSort("createdAt")}
                        className="flex items-center gap-2 hover:text-foreground transition-colors"
                      >
                        Created <SortIcon column="createdAt" />
                      </button>
                    </TableHead>
                  )}
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedPermissions.map((permission) => (
                  <TableRow key={permission.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedPermissions.includes(permission.id)}
                        onCheckedChange={() => toggleSelectPermission(permission.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{permission.name}</code>
                      </div>
                    </TableCell>
                    {!hiddenColumns.includes("description") && (
                      <TableCell className="text-muted-foreground text-sm max-w-xs">{permission.description}</TableCell>
                    )}
                    <TableCell>
                      <Badge variant="outline">{permission.scope}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={permission.type === "seeded" ? "default" : "secondary"}
                        className={
                          permission.type === "seeded"
                            ? "bg-gradient-to-r from-orange-500 to-red-500 text-white border-0"
                            : ""
                        }
                      >
                        {permission.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{permission.roleCount}</span>
                    </TableCell>
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="text-muted-foreground text-sm">{permission.createdAt}</TableCell>
                    )}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewDetails(permission)}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleViewRoles(permission)}>View Roles</DropdownMenuItem>
                          {permission.type === "custom" && (
                            <>
                              <DropdownMenuItem onClick={() => handleEditPermission(permission)}>
                                Edit Permission
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeactivate(permission)}
                                className="text-destructive"
                              >
                                Deactivate
                              </DropdownMenuItem>
                            </>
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

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {filteredAndSortedPermissions.length} of 52 permissions
          {selectedPermissions.length > 0 && ` • ${selectedPermissions.length} selected`}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>
            Previous
          </Button>
          <Button variant="outline" size="sm">
            Next
          </Button>
        </div>
      </div>

      <AddPermissionModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddPermissionSubmit}
      />

      <ViewPermissionModal
        open={showViewModal}
        onClose={() => setShowViewModal(false)}
        permission={selectedPermission}
        onViewRoles={() => {
          setShowViewModal(false)
          setShowViewRolesModal(true)
        }}
        onEdit={() => {
          setShowViewModal(false)
          setShowEditModal(true)
        }}
        onDeactivate={() => {
          setShowViewModal(false)
          setShowDeactivateModal(true)
        }}
      />

      <EditPermissionModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        permission={selectedPermission}
        onSave={handleSavePermission}
      />

      <ViewRolesModal
        open={showViewRolesModal}
        onClose={() => setShowViewRolesModal(false)}
        permission={selectedPermission}
      />

      <DeactivatePermissionModal
        open={showDeactivateModal}
        onClose={() => setShowDeactivateModal(false)}
        permission={selectedPermission}
        onConfirm={handleDeactivateConfirm}
      />

      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}
