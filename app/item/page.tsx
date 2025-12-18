"use client"

import { useState, useMemo } from "react"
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
import { CreateItemModal } from "@/components/items/create-item-modal"
import { ViewItemModal } from "@/components/items/view-item-modal"
import { EditItemModal } from "@/components/items/edit-item-modal"
import { DeleteItemModal } from "@/components/items/delete-item-modal"
import {
  Search,
  Plus,
  MoreHorizontal,
  Package,
  Download,
  Eye,
  EyeOff,
  Trash2,
  Wifi,
  Lock,
  Calendar,
  Tag,
  BarChart,
} from "lucide-react"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function ItemsPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "", direction: null })
  const [searchTerm, setSearchTerm] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>(["tags", "components"])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")

  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false)

  const [statusFilter, setStatusFilter] = useState("all")
  const [vendorFilter, setVendorFilter] = useState("all")
  const [itemTypeFilter, setItemTypeFilter] = useState("all")

  const items = [
    {
      id: "1",
      name: "Elevate 2 SC Device",
      itemCode: "ELV-2SC-001",
      description: "Smart charger device with IoT connectivity",
      vendor: "FE-TURTLE",
      itemType: "Elevate 2 SC",
      communicationPolicy: "MQTT",
      status: "Active",
      secureCommunication: true,
      componentCount: 3,
      metadataCount: 12,
      pollingConfigCount: 1,
      tags: ["charger", "iot", "smart"],
      createdAt: "2025-01-10",
    },
    {
      id: "2",
      name: "Industrial Sensor Array",
      itemCode: "IND-SENSOR-001",
      description: "Multi-sensor industrial monitoring device",
      vendor: "Acme IoT",
      itemType: "Sensor Array",
      communicationPolicy: "HTTP Push",
      status: "Active",
      secureCommunication: false,
      componentCount: 5,
      metadataCount: 8,
      pollingConfigCount: 2,
      tags: ["sensor", "industrial"],
      createdAt: "2025-01-12",
    },
    {
      id: "3",
      name: "Smart Water Meter",
      itemCode: "SWM-100",
      description: "Wireless water consumption monitoring",
      vendor: "HydroTech",
      itemType: "Water Meter",
      communicationPolicy: "MQTT over TLS",
      status: "Inactive",
      secureCommunication: true,
      componentCount: 2,
      metadataCount: 6,
      pollingConfigCount: 1,
      tags: ["water", "meter"],
      createdAt: "2025-01-15",
    },
    {
      id: "4",
      name: "GPS Tracker Pro",
      itemCode: "GPS-PRO-001",
      description: "Advanced GPS tracking device",
      vendor: "GeoSystems",
      itemType: "GPS Tracker",
      communicationPolicy: "WebSocket",
      status: "Active",
      secureCommunication: true,
      componentCount: 4,
      metadataCount: 15,
      pollingConfigCount: 3,
      tags: ["gps", "tracker", "vehicle"],
      createdAt: "2025-01-18",
    },
    {
      id: "5",
      name: "Energy Monitor",
      itemCode: "EM-200",
      description: "Real-time energy consumption monitor",
      vendor: "SmartTech",
      itemType: "Energy Meter",
      communicationPolicy: "HTTP Push",
      status: "Active",
      secureCommunication: false,
      componentCount: 3,
      metadataCount: 10,
      pollingConfigCount: 1,
      tags: ["energy", "monitor"],
      createdAt: "2025-01-20",
    },
  ]

  const vendors = Array.from(new Set(items.map(i => i.vendor)))
  const itemTypes = Array.from(new Set(items.map(i => i.itemType)))

  const handleSort = (key: string) => {
    let direction: "asc" | "desc" | null = "asc"
    if (sortConfig.key === key) {
      direction =
        sortConfig.direction === "asc"
          ? "desc"
          : sortConfig.direction === "desc"
            ? null
            : "asc"
    }
    setSortConfig({ key, direction })
  }

  const filteredAndSortedItems = useMemo(() => {
    const filtered = items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.itemCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tags.some((tag: string) => tag.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchesStatus = statusFilter === "all" || item.status === statusFilter
      const matchesVendor = vendorFilter === "all" || item.vendor === vendorFilter
      const matchesItemType = itemTypeFilter === "all" || item.itemType === itemTypeFilter

      return matchesSearch && matchesStatus && matchesVendor && matchesItemType
    })

    if (sortConfig.direction) {
      filtered.sort((a, b) => {
        const aVal = a[sortConfig.key as keyof typeof a]
        const bVal = b[sortConfig.key as keyof typeof b]
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1
        return 0
      })
    }

    return filtered
  }, [items, searchTerm, sortConfig, statusFilter, vendorFilter, itemTypeFilter])

  const handleExport = () => {
    const csv = [
      ["Name", "Item Code", "Vendor", "Item Type", "Comm Policy", "Status", "Secure", "Components", "Created"],
      ...filteredAndSortedItems.map((i) => [
        i.name,
        i.itemCode,
        i.vendor,
        i.itemType,
        i.communicationPolicy,
        i.status,
        i.secureCommunication ? "Yes" : "No",
        i.componentCount,
        i.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "items.csv"
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredAndSortedItems.length && filteredAndSortedItems.length > 0) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredAndSortedItems.map((i) => i.id))
    }
  }

  const toggleSelectItem = (itemId: string) => {
    setSelectedIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    )
  }

  const toggleColumn = (column: string) => {
    setHiddenColumns((prev) => (prev.includes(column) ? prev.filter((c) => c !== column) : [...prev, column]))
  }

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column || !sortConfig.direction) {
      return <span className="opacity-50">↕</span>
    }
    return sortConfig.direction === "asc" ? <span>↑</span> : <span>↓</span>
  }

  const handleCreateItem = (newItem: any) => {
    setToastType("success")
    setToastMessage(`Item "${newItem.name}" created successfully`)
    setShowToast(true)
    setShowAddModal(false)
  }

  const handleEditItem = (updatedItem: any) => {
    setToastType("success")
    setToastMessage(`Item "${updatedItem.name}" updated successfully`)
    setShowToast(true)
    setShowEditModal(false)
  }

  const handleDeleteItem = (action: "delete" | "deactivate") => {
    setToastType("success")
    setToastMessage(`Item ${action === "delete" ? "deleted" : "deactivated"} successfully`)
    setShowToast(true)
    setShowDeleteModal(false)
    setSelectedItem(null)
  }

  const handleBulkDelete = () => {
    setToastType("success")
    setToastMessage(`Successfully deactivated ${selectedIds.length} item(s)`)
    setShowToast(true)
    setSelectedIds([])
    setShowBulkDeleteDialog(false)
  }

  const getStatusBadge = (status: string) => (
    <Badge
      variant={status === "Active" ? "default" : "secondary"}
      className={
        status === "Active"
          ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 text-xs px-2 py-0.5"
          : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0 text-xs px-2 py-0.5"
      }
    >
      {status}
    </Badge>
  )

  const totalItems = filteredAndSortedItems.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedItems = filteredAndSortedItems.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-foreground">Items</h1>
          <p className="text-muted-foreground mt-1 text-xs md:text-sm">
            Manage IoT devices and their configurations
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto h-10 text-sm"
        >
          <Plus className="h-4 w-4" />
          Create Item
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search items..."
              className="pl-9 bg-background h-10 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px] bg-transparent h-10 text-sm">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>

            <Select value={vendorFilter} onValueChange={setVendorFilter}>
              <SelectTrigger className="w-[140px] bg-transparent h-10 text-sm">
                <SelectValue placeholder="Vendor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vendors</SelectItem>
                {vendors.map(vendor => (
                  <SelectItem key={vendor} value={vendor}>{vendor}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={itemTypeFilter} onValueChange={setItemTypeFilter}>
              <SelectTrigger className="w-[140px] bg-transparent h-10 text-sm">
                <SelectValue placeholder="Item Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {itemTypes.map(type => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent h-10 text-sm whitespace-nowrap">
                <Eye className="h-4 w-4" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {[
                { key: "tags", label: "Tags" },
                { key: "components", label: "Components" },
                { key: "createdAt", label: "Created Date" },
                { key: "description", label: "Description" }
              ].map((col) => (
                <DropdownMenuItem key={col.key} onClick={() => toggleColumn(col.key)}>
                  {hiddenColumns.includes(col.key) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" className="gap-2 bg-transparent h-10 text-sm whitespace-nowrap" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export
          </Button>

          {selectedIds.length > 0 && (
            <Button
              variant="destructive"
              className="gap-2 h-10 text-sm whitespace-nowrap"
              onClick={() => setShowBulkDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
              Deactivate ({selectedIds.length})
            </Button>
          )}
        </div>
      </div>

      {/* Items Table */}
      {filteredAndSortedItems.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <div className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No items found</h3>
            <p className="text-muted-foreground text-center mb-6">
              {searchTerm || statusFilter !== "all" || vendorFilter !== "all" || itemTypeFilter !== "all"
                ? "Try adjusting your search terms or filters"
                : "Get started by creating your first item"}
            </p>
            {!searchTerm && statusFilter === "all" && vendorFilter === "all" && itemTypeFilter === "all" && (
              <Button onClick={() => setShowAddModal(true)} size="sm">
                <Plus className="mr-2 h-4 w-4" />
                Create Item
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="border border-border rounded-lg bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[40px] px-3">
                    <Checkbox
                      checked={
                        selectedIds.length === filteredAndSortedItems.length &&
                        filteredAndSortedItems.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                      className="h-4 w-4"
                    />
                  </TableHead>
                  <TableHead className="min-w-[180px] px-3 py-3">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-1 hover:text-foreground transition-colors text-xs font-medium"
                    >
                      Name <SortIcon column="name" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[100px] px-3 py-3 text-xs font-medium">
                    Item Code
                  </TableHead>
                  <TableHead className="min-w-[100px] px-3 py-3 text-xs font-medium">
                    Vendor
                  </TableHead>
                  <TableHead className="min-w-[100px] px-3 py-3 text-xs font-medium">
                    Item Type
                  </TableHead>
                  <TableHead className="min-w-[100px] px-3 py-3 text-xs font-medium">
                    <button
                      onClick={() => handleSort("status")}
                      className="flex items-center gap-1 hover:text-foreground transition-colors"
                    >
                      Status <SortIcon column="status" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("components") && (
                    <TableHead className="min-w-[80px] px-3 py-3 text-xs font-medium">
                      Components
                    </TableHead>
                  )}
                  {!hiddenColumns.includes("createdAt") && (
                    <TableHead className="min-w-[100px] px-3 py-3 text-xs font-medium">
                      Created
                    </TableHead>
                  )}
                  <TableHead className="w-[60px] px-3 py-3"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedItems.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/50">
                    <TableCell className="px-3 py-3">
                      <Checkbox
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={() => toggleSelectItem(item.id)}
                        className="h-4 w-4"
                      />
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-gradient-to-br from-blue-50 to-blue-100 rounded-md flex items-center justify-center border">
                          <Package className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate max-w-[150px]">{item.name}</p>
                          {!hiddenColumns.includes("description") && item.description && (
                            <p className="text-xs text-muted-foreground truncate max-w-[150px]">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <div className="bg-muted/50 px-2 py-1 rounded text-xs font-mono inline-block">
                        {item.itemCode}
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <Badge variant="outline" className="text-xs px-2 py-0.5">
                        {item.vendor}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <Badge variant="secondary" className="text-xs px-2 py-0.5">
                        {item.itemType}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      {getStatusBadge(item.status)}
                    </TableCell>
                    {!hiddenColumns.includes("components") && (
                      <TableCell className="px-3 py-3">
                        <div className="flex items-center gap-1">
                          <BarChart className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm font-medium">{item.componentCount}</span>
                        </div>
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="px-3 py-3">
                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                          <Calendar className="h-3 w-3" />
                          {item.createdAt}
                        </div>
                      </TableCell>
                    )}
                    <TableCell className="px-3 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem 
                            onClick={() => {
                              setSelectedItem(item)
                              setShowViewModal(true)
                            }}
                            className="gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => {
                              setSelectedItem(item)
                              setShowEditModal(true)
                            }}
                            className="gap-2"
                          >
                            <Package className="h-4 w-4" />
                            Edit Item
                          </DropdownMenuItem>
                          {!hiddenColumns.includes("tags") && item.tags && item.tags.length > 0 && (
                            <>
                              <DropdownMenuSeparator />
                              <div className="px-2 py-1.5">
                                <div className="flex flex-wrap gap-1">
                                  {item.tags.map((tag) => (
                                    <Badge key={tag} variant="outline" className="text-xs px-1.5 py-0.5 gap-1">
                                      <Tag className="h-2 w-2" />
                                      {tag}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive gap-2"
                            onClick={() => {
                              setSelectedItem(item)
                              setShowDeleteModal(true)
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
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

          {/* Pagination */}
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

      {/* ✅ Modals */}
      <CreateItemModal 
        open={showAddModal} 
        onOpenChange={setShowAddModal} 
        onSuccess={handleCreateItem} 
      />

      {selectedItem && (
        <>
          <ViewItemModal
            open={showViewModal}
            onOpenChange={setShowViewModal}
            item={selectedItem}
            onEdit={() => {
              setShowViewModal(false)
              setShowEditModal(true)
            }}
          />

          <EditItemModal
            open={showEditModal}
            onOpenChange={setShowEditModal}
            item={selectedItem}
            onSuccess={handleEditItem}
          />

          <DeleteItemModal
            open={showDeleteModal}
            onOpenChange={setShowDeleteModal}
            item={selectedItem}
            onSuccess={handleDeleteItem}
          />
        </>
      )}

      {/* ✅ Bulk Delete Confirmation */}
      <ConfirmationDialog
        open={showBulkDeleteDialog}
        onOpenChange={setShowBulkDeleteDialog}
        title={`Deactivate ${selectedIds.length} Item${selectedIds.length > 1 ? 's' : ''}`}
        description={`Are you sure you want to deactivate ${selectedIds.length} selected item${selectedIds.length > 1 ? 's' : ''}? This will disable their communication.`}
        confirmLabel="Deactivate"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleBulkDelete}
      />

      {/* Toast Notification */}
      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}