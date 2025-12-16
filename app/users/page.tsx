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
import { Pagination } from "@/components/pagination"
import { EmptyState } from "@/components/empty-state"
import { ConfirmationDialog } from "@/components/confirmation-dialog"
import { Toast, type ToastType } from "@/components/toast-notification"
import {
  Search,
  Plus,
  MoreHorizontal,
  Filter,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
  Users,
} from "lucide-react"
import { AddUserModal, type UserFormData } from "@/components/users/add-user-modal"
import { ViewUserModal } from "@/components/users/view-user-modal"
import { EditUserModal, type EditUserFormData } from "@/components/users/edit-user-modal"
import { ManageRolesModal } from "@/components/users/manage-roles-modal"
import { DeactivateUserModal } from "@/components/users/deactivate-user-modal"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function UsersPage() {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "", direction: null })
  const [searchTerm, setSearchTerm] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showManageRolesModal, setShowManageRolesModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState<(typeof users)[0] | null>(null)

  const users = [
    {
      id: "1",
      username: "john.doe",
      fullName: "John Doe",
      email: "john.doe@example.com",
      roles: ["Admin", "Manager"],
      status: "active",
      lastLogin: "2025-01-15 14:32",
      createdAt: "2024-01-15",
    },
    {
      id: "2",
      username: "sarah.johnson",
      fullName: "Sarah Johnson",
      email: "sarah.j@acme.com",
      roles: ["Operator"],
      status: "active",
      lastLogin: "2025-01-15 09:15",
      createdAt: "2024-03-20",
    },
    {
      id: "3",
      username: "michael.chen",
      fullName: "Michael Chen",
      email: "m.chen@tech.io",
      roles: ["Manager"],
      status: "active",
      lastLogin: "2025-01-15 11:48",
      createdAt: "2024-06-05",
    },
    {
      id: "4",
      username: "emily.rodriguez",
      fullName: "Emily Rodriguez",
      email: "emily.r@smart.com",
      roles: ["Viewer"],
      status: "active",
      lastLogin: "2025-01-14 16:22",
      createdAt: "2024-07-12",
    },
    {
      id: "5",
      username: "david.kim",
      fullName: "David Kim",
      email: "dkim@croner.io",
      roles: ["Viewer"],
      status: "inactive",
      lastLogin: "2024-12-28 16:45",
      createdAt: "2024-08-18",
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

  const filteredAndSortedUsers = useMemo(() => {
    const filtered = users.filter(
      (user) =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()),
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
      ["Username", "Full Name", "Email", "Roles", "Status", "Last Login", "Created"],
      ...filteredAndSortedUsers.map((u) => [
        u.username,
        u.fullName,
        u.email,
        u.roles.join("; "),
        u.status,
        u.lastLogin,
        u.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "users.csv"
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedUsers.length === filteredAndSortedUsers.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers(filteredAndSortedUsers.map((u) => u.id))
    }
  }

  const toggleSelectUser = (userId: string) => {
    setSelectedUsers((prev) => (prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]))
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

  const handleAddUser = () => {
    setShowAddModal(true)
  }

  const handleAddUserSubmit = (data: UserFormData) => {
    setToastType("success")
    setToastMessage(`User ${data.fullName} created successfully`)
    setShowToast(true)
    setShowAddModal(false)
  }

  const handleViewUser = (user: (typeof users)[0]) => {
    setSelectedUser(user)
    setShowViewModal(true)
  }

  const handleEditUser = (user: (typeof users)[0]) => {
    setSelectedUser(user)
    setShowEditModal(true)
    setShowViewModal(false)
  }

  const handleEditUserSubmit = (data: EditUserFormData) => {
    setToastType("success")
    setToastMessage(`User ${data.fullName} updated successfully`)
    setShowToast(true)
    setShowEditModal(false)
  }

  const handleManageRoles = (user: (typeof users)[0]) => {
    setSelectedUser(user)
    setShowManageRolesModal(true)
    setShowViewModal(false)
  }

  const handleManageRolesSubmit = (roleId: string) => {
    setToastType("success")
    setToastMessage(`Role updated successfully`)
    setShowToast(true)
    setShowManageRolesModal(false)
  }

  const handleDeactivateUser = (user: (typeof users)[0]) => {
    setSelectedUser(user)
    setShowDeactivateModal(true)
    setShowViewModal(false)
  }

  const handleDeactivateConfirm = () => {
    setToastType("success")
    setToastMessage(`User ${selectedUser?.fullName} deactivated successfully`)
    setShowToast(true)
    setShowDeactivateModal(false)
    setSelectedUser(null)
  }

  const handleDeactivate = () => {
    setToastType("success")
    setToastMessage(`Successfully deactivated ${selectedUsers.length} user(s)`)
    setShowToast(true)
    setSelectedUsers([])
    setShowDeleteDialog(false)
  }

  const totalItems = filteredAndSortedUsers.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedUsers = filteredAndSortedUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Users</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">Manage user accounts and authentication</p>
        </div>
        <Button
          onClick={handleAddUser}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by username or email..."
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap">
            <Filter className="h-4 w-4" />
            <span className="hidden sm:inline">Filters</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap">
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Columns</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["lastLogin", "createdAt", "roles"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "lastLogin" ? "Last Login" : col === "createdAt" ? "Created" : "Roles"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap" onClick={handleExport}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          {selectedUsers.length > 0 && (
            <Button variant="destructive" className="gap-2 whitespace-nowrap" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Deactivate ({selectedUsers.length})</span>
              <span className="sm:hidden">({selectedUsers.length})</span>
            </Button>
          )}
        </div>
      </div>

      {filteredAndSortedUsers.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <EmptyState
            icon={Users}
            title="No users found"
            description={
              searchTerm
                ? "Try adjusting your search terms or filters"
                : "Get started by creating your first user account"
            }
            actionLabel={searchTerm ? undefined : "Add User"}
            onAction={searchTerm ? undefined : handleAddUser}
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
                        selectedUsers.length === filteredAndSortedUsers.length && filteredAndSortedUsers.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("username")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Username <SortIcon column="username" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[150px]">
                    <button
                      onClick={() => handleSort("fullName")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Full Name <SortIcon column="fullName" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[200px]">
                    <button
                      onClick={() => handleSort("email")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Email <SortIcon column="email" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("roles") && <TableHead className="min-w-[150px]">Roles</TableHead>}
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("status")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Status <SortIcon column="status" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("lastLogin") && (
                    <TableHead className="min-w-[140px]">
                      <button
                        onClick={() => handleSort("lastLogin")}
                        className="flex items-center gap-2 hover:text-foreground transition-colors"
                      >
                        Last Login <SortIcon column="lastLogin" />
                      </button>
                    </TableHead>
                  )}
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
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedUsers.includes(user.id)}
                        onCheckedChange={() => toggleSelectUser(user.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{user.username}</TableCell>
                    <TableCell className="text-foreground">{user.fullName}</TableCell>
                    <TableCell className="text-muted-foreground">{user.email}</TableCell>
                    {!hiddenColumns.includes("roles") && (
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {user.roles.map((role) => (
                            <Badge key={role} variant="secondary" className="text-xs">
                              {role}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                    )}
                    <TableCell>
                      <Badge
                        variant={user.status === "active" ? "default" : "secondary"}
                        className={
                          user.status === "active"
                            ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                            : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                        }
                      >
                        {user.status}
                      </Badge>
                    </TableCell>
                    {!hiddenColumns.includes("lastLogin") && (
                      <TableCell className="text-muted-foreground text-sm">{user.lastLogin}</TableCell>
                    )}
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="text-muted-foreground text-sm">{user.createdAt}</TableCell>
                    )}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewUser(user)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditUser(user)}>Edit User</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleManageRoles(user)}>Manage Roles</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => handleDeactivateUser(user)}>
                            Deactivate
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            pageSize={pageSize}
            totalItems={totalItems}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setCurrentPage(1)
            }}
          />
        </div>
      )}

      <AddUserModal open={showAddModal} onOpenChange={setShowAddModal} onSubmit={handleAddUserSubmit} />

      <ViewUserModal
        open={showViewModal}
        onOpenChange={setShowViewModal}
        user={selectedUser}
        onEdit={() => handleEditUser(selectedUser!)}
        onManageRoles={() => handleManageRoles(selectedUser!)}
        onDeactivate={() => handleDeactivateUser(selectedUser!)}
      />

      <EditUserModal
        open={showEditModal}
        onOpenChange={setShowEditModal}
        user={selectedUser}
        onSubmit={handleEditUserSubmit}
      />

      <ManageRolesModal
        open={showManageRolesModal}
        onOpenChange={setShowManageRolesModal}
        user={selectedUser}
        onSubmit={handleManageRolesSubmit}
      />

      <DeactivateUserModal
        open={showDeactivateModal}
        onOpenChange={setShowDeactivateModal}
        user={selectedUser}
        onConfirm={handleDeactivateConfirm}
      />

      <ConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Deactivate Users"
        description={`Are you sure you want to deactivate ${selectedUsers.length} user(s)? They will no longer be able to access the system.`}
        confirmLabel="Deactivate"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleDeactivate}
      />

      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}
