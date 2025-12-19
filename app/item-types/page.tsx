"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Pagination } from "@/components/pagination"
import { ConfirmationDialog } from "@/components/confirmation-dialog"
import { Toast, type ToastType } from "@/components/toast-notification"
import { CreateItemTypeModal } from "@/components/item-types/create-item-type-modal"
import { ViewItemTypeModal } from "@/components/item-types/view-item-type-modal"
import { EditItemTypeModal } from "@/components/item-types/edit-item-type-modal"
import { DeleteItemTypeModal } from "@/components/item-types/delete-item-type-modal"
import {
  Search,
  Plus,
  MoreHorizontal,
  Settings,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
  Trash2,
  Loader2,
  Lock,
} from "lucide-react"

// API Integration
import { itemTypeAPI, type UIItemType } from "@/lib/item-type-api"
import { vendorAPI } from "@/lib/vendor-api"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function ItemTypesPage() {
  // Loading States
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Data State
  const [itemTypes, setItemTypes] = useState<UIItemType[]>([])
  const [totalItemTypes, setTotalItemTypes] = useState(0)
  const [vendors, setVendors] = useState<any[]>([])

  // Selection State
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedItemType, setSelectedItemType] = useState<UIItemType | null>(null)

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false)

  // Filter & Search States
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [vendorFilter, setVendorFilter] = useState("all")

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [totalPages, setTotalPages] = useState(1)

  // Sort State
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: "name",
    direction: "asc",
  })

  // Column Visibility
  const [visibleColumns, setVisibleColumns] = useState({
    name: true,
    vendor: true,
    status: true,
    policies: true,
    parameters: true,
    devices: true,
    createdAt: true,
  })

  // Toast State
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")

  // ============================================
  // FETCH DATA FROM API
  // ============================================

  const fetchItemTypes = async () => {
    try {
      setIsRefreshing(true)
      
      const response = await itemTypeAPI.getItemTypes({
        page: currentPage,
        limit: pageSize,
        status: statusFilter !== 'all' ? statusFilter as any : undefined,
        vendor_id: vendorFilter !== 'all' ? vendorFilter : undefined,
        search: searchTerm || undefined,
        sortBy: sortConfig.key as any,
        sortOrder: sortConfig.direction || 'asc'
      })

      if (response.success && response.data) {
        // Transform backend data to UI format
        const transformedData = response.data.item_types.map(itemTypeAPI.transformItemTypeForUI)
        setItemTypes(transformedData)
        setTotalItemTypes(response.data.pagination.total)
        setTotalPages(response.data.pagination.total_pages)
      } else {
        throw new Error(response.error || 'Failed to fetch item types')
      }
    } catch (error: any) {
      console.error('Fetch error:', error)
      setToastMessage(itemTypeAPI.handleItemTypeAPIError(error))
      setToastType('error')
      setShowToast(true)
      setItemTypes([])
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  const fetchVendors = async () => {
    try {
      const response = await vendorAPI.getVendors({ 
        status: 'active',
        limit: 100 
      })
      
      if (response.success && response.data) {
        setVendors(response.data.vendors)
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error)
    }
  }

  // ============================================
  // EFFECTS
  // ============================================

  useEffect(() => {
    fetchVendors()
  }, [])

  useEffect(() => {
    fetchItemTypes()
  }, [currentPage, pageSize, statusFilter, vendorFilter, searchTerm, sortConfig])

  // ============================================
  // HANDLERS
  // ============================================

  const handleSort = (key: string) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }))
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? itemTypes.map((it) => it.id) : [])
  }

  const handleSelectItem = (id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((itemId) => itemId !== id)
    )
  }

  const handleView = (itemType: UIItemType) => {
    setSelectedItemType(itemType)
    setShowViewModal(true)
  }

  const handleEdit = (itemType: UIItemType) => {
    setSelectedItemType(itemType)
    setShowEditModal(true)
  }

  const handleDelete = (itemType: UIItemType) => {
    setSelectedItemType(itemType)
    setShowDeleteModal(true)
  }

  const handleAddSuccess = async () => {
    setShowAddModal(false)
    setToastMessage("Item type created successfully")
    setToastType("success")
    setShowToast(true)
    await fetchItemTypes()
  }

  const handleUpdateSuccess = async () => {
    setShowEditModal(false)
    setToastMessage("Item type updated successfully")
    setToastType("success")
    setShowToast(true)
    await fetchItemTypes()
  }

  const handleDeleteSuccess = async (action: "delete" | "deactivate") => {
    setShowDeleteModal(false)
    setToastMessage(
      action === "delete" 
        ? "Item type deleted successfully" 
        : "Item type deactivated successfully"
    )
    setToastType("success")
    setShowToast(true)
    setSelectedIds([])
    await fetchItemTypes()
  }

  const handleBulkDelete = async () => {
    try {
      const response = await itemTypeAPI.bulkDeactivateItemTypes(selectedIds)
      
      if (response.success) {
        setToastMessage(response.message || "Bulk operation completed")
        setToastType("success")
        setSelectedIds([])
        await fetchItemTypes()
      } else {
        throw new Error(response.error)
      }
    } catch (error: any) {
      setToastMessage(itemTypeAPI.handleItemTypeAPIError(error))
      setToastType("error")
    } finally {
      setShowToast(true)
      setShowBulkDeleteDialog(false)
    }
  }

  const handleExport = () => {
    // Export visible data to CSV
    const csvContent = itemTypes.map(it => ({
      Name: it.name,
      Vendor: it.vendor,
      Status: it.status,
      Parameters: it.parametersCount,
      Devices: it.devicesCount,
      'Created At': it.createdAt
    }))

    const csv = [
      Object.keys(csvContent[0]).join(','),
      ...csvContent.map(row => Object.values(row).join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `item-types-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const getSortIcon = (columnKey: string) => {
    if (sortConfig.key !== columnKey) return <ArrowUpDown className="h-4 w-4" />
    return sortConfig.direction === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      Active: "default",
      Inactive: "secondary",
      Locked: "outline",
    }
    return (
      <Badge variant={variants[status] || "default"} className="gap-1">
        {status === "Locked" && <Lock className="h-3 w-3" />}
        {status}
      </Badge>
    )
  }

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Item Types</h1>
          <p className="text-muted-foreground">
            Manage device models and configurations
          </p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Item Type
        </Button>
      </div>

      {/* Filters & Actions */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search item types..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="locked">Locked</SelectItem>
          </SelectContent>
        </Select>

        <Select value={vendorFilter} onValueChange={setVendorFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by vendor" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Vendors</SelectItem>
            {vendors.map((vendor) => (
              <SelectItem key={vendor.id} value={vendor.id}>
                {vendor.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="outline" size="icon" onClick={handleExport}>
          <Download className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="p-2">
              <p className="mb-2 text-sm font-medium">Toggle Columns</p>
              {Object.entries(visibleColumns).map(([key, visible]) => (
                <label key={key} className="flex items-center gap-2 py-1.5">
                  <Checkbox
                    checked={visible}
                    onCheckedChange={(checked) =>
                      setVisibleColumns((prev) => ({ ...prev, [key]: checked as boolean }))
                    }
                  />
                  <span className="text-sm capitalize">{key}</span>
                </label>
              ))}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2 rounded-md bg-muted p-2">
          <span className="text-sm text-muted-foreground">
            {selectedIds.length} item type(s) selected
          </span>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowBulkDeleteDialog(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Deactivate Selected
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="rounded-md border">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedIds.length === itemTypes.length && itemTypes.length > 0}
                    onCheckedChange={handleSelectAll}
                  />
                </TableHead>
                {visibleColumns.name && (
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort("name")}>
                      Name {getSortIcon("name")}
                    </Button>
                  </TableHead>
                )}
                {visibleColumns.vendor && <TableHead>Vendor</TableHead>}
                {visibleColumns.status && <TableHead>Status</TableHead>}
                {visibleColumns.policies && <TableHead>Policies</TableHead>}
                {visibleColumns.parameters && <TableHead>Parameters</TableHead>}
                {visibleColumns.devices && <TableHead>Devices</TableHead>}
                {visibleColumns.createdAt && (
                  <TableHead>
                    <Button variant="ghost" onClick={() => handleSort("createdAt")}>
                      Created {getSortIcon("createdAt")}
                    </Button>
                  </TableHead>
                )}
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {itemTypes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12">
                    <p className="text-muted-foreground">No item types found</p>
                  </TableCell>
                </TableRow>
              ) : (
                itemTypes.map((itemType) => (
                  <TableRow key={itemType.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(itemType.id)}
                        onCheckedChange={(checked) => handleSelectItem(itemType.id, checked as boolean)}
                      />
                    </TableCell>
                    {visibleColumns.name && (
                      <TableCell className="font-medium">{itemType.name}</TableCell>
                    )}
                    {visibleColumns.vendor && <TableCell>{itemType.vendor}</TableCell>}
                    {visibleColumns.status && <TableCell>{getStatusBadge(itemType.status)}</TableCell>}
                    {visibleColumns.policies && (
                      <TableCell>
                        {itemType.defaultCommPolicy || itemType.defaultMsgPolicy ? (
                          <span className="text-sm">
                            {[itemType.defaultCommPolicy, itemType.defaultMsgPolicy]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    )}
                    {visibleColumns.parameters && <TableCell>{itemType.parametersCount}</TableCell>}
                    {visibleColumns.devices && <TableCell>{itemType.devicesCount}</TableCell>}
                    {visibleColumns.createdAt && <TableCell>{itemType.createdAt}</TableCell>}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleView(itemType)}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(itemType)}>
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDelete(itemType)}
                            className="text-destructive"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </div>

      {!isLoading && totalItemTypes > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItemTypes} // Added this missing prop
          onPageChange={setCurrentPage}
          pageSize={pageSize}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setCurrentPage(1)
          }}
        />
      )}

      {/* Modals */}
      <CreateItemTypeModal
        open={showAddModal}
        onOpenChange={setShowAddModal}
        onSuccess={handleAddSuccess}
      />

      {selectedItemType && (
        <>
          <ViewItemTypeModal
            open={showViewModal}
            onOpenChange={setShowViewModal}
            itemType={selectedItemType}
            onEdit={() => {
              setShowViewModal(false)
              setShowEditModal(true)
            }}
          />

          <EditItemTypeModal
            open={showEditModal}
            onOpenChange={setShowEditModal}
            itemType={selectedItemType}
            onSuccess={handleUpdateSuccess}
          />

          <DeleteItemTypeModal
            open={showDeleteModal}
            onOpenChange={setShowDeleteModal}
            itemType={selectedItemType}
            onSuccess={handleDeleteSuccess}
          />
        </>
      )}

      <ConfirmationDialog
        open={showBulkDeleteDialog}
        onOpenChange={setShowBulkDeleteDialog}
        onConfirm={handleBulkDelete}
        title="Deactivate Multiple Item Types"
        description={`Are you sure you want to deactivate ${selectedIds.length} item type(s)?`}
      />

    {/* Toast Component - FIXED */}
    {showToast && (
      <Toast
        type={toastType}
        message={toastMessage}
        onClose={() => setShowToast(false)}
      />
    )}
    </div>
  )
}