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
} from "lucide-react"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function ItemTypesPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedItemType, setSelectedItemType] = useState<any>(null)
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "", direction: null })
  const [searchTerm, setSearchTerm] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  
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

  const itemTypes = [
    {
      id: "1",
      name: "Industrial Temperature Sensor",
      vendor: "Acme IoT Solutions",
      parametersCount: 8,
      defaultCommPolicy: "MQTT over TLS",
      defaultMsgPolicy: "Standard Telemetry v1",
      status: "Active",
      devicesCount: 120,
      synonyms: ["Temp Sensor", "TS-100"],
      description: "High-precision industrial temperature monitoring device",
      createdAt: "2025-01-10",
    },
    {
      id: "2",
      name: "Smart Energy Meter",
      vendor: "SmartTech Systems",
      parametersCount: 15,
      defaultCommPolicy: "HTTP Push",
      defaultMsgPolicy: "Energy Metrics v2",
      status: "Active",
      devicesCount: 85,
      synonyms: ["Energy Meter", "EM-200"],
      description: "Real-time energy consumption tracking device",
      createdAt: "2025-01-12",
    },
    {
      id: "3",
      name: "Humidity Sensor Proto",
      vendor: "Acme IoT Solutions",
      parametersCount: 5,
      defaultCommPolicy: "Not Configured",
      defaultMsgPolicy: "Not Configured",
      status: "Inactive",
      devicesCount: 0,
      synonyms: [],
      description: "Prototype humidity monitoring device",
      createdAt: "2025-01-15",
    },
    {
      id: "4",
      name: "GPS Tracker",
      vendor: "GeoSystems",
      parametersCount: 12,
      defaultCommPolicy: "MQTT over TLS",
      defaultMsgPolicy: "Location Tracking v3",
      status: "Active",
      devicesCount: 45,
      synonyms: ["GPS Device", "Tracker"],
      description: "Real-time location tracking device",
      createdAt: "2025-01-18",
    },
    {
      id: "5",
      name: "Smart Water Meter",
      vendor: "HydroTech",
      parametersCount: 10,
      defaultCommPolicy: "HTTP Push",
      defaultMsgPolicy: "Water Metrics v1",
      status: "Active",
      devicesCount: 67,
      synonyms: ["Water Meter", "WM-100"],
      description: "Water consumption monitoring device",
      createdAt: "2025-01-20",
    },
  ]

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

  const filteredAndSortedItemTypes = useMemo(() => {
    const filtered = itemTypes.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.synonyms.some((s: string) => s.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.vendor.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === "all" || item.status === statusFilter
      const matchesVendor = vendorFilter === "all" || item.vendor === vendorFilter

      return matchesSearch && matchesStatus && matchesVendor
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
  }, [itemTypes, searchTerm, sortConfig, statusFilter, vendorFilter])

  const handleExport = () => {
    const csv = [
      ["Name", "Vendor", "Parameters", "Comm Policy", "Msg Policy", "Status", "Devices", "Created"],
      ...filteredAndSortedItemTypes.map((i) => [
        i.name,
        i.vendor,
        i.parametersCount,
        i.defaultCommPolicy,
        i.defaultMsgPolicy,
        i.status,
        i.devicesCount,
        i.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "item-types.csv"
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredAndSortedItemTypes.length && filteredAndSortedItemTypes.length > 0) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredAndSortedItemTypes.map((i) => i.id))
    }
  }

  const toggleSelectItemType = (itemTypeId: string) => {
    setSelectedIds((prev) =>
      prev.includes(itemTypeId) ? prev.filter((id) => id !== itemTypeId) : [...prev, itemTypeId]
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

  const handleCreateItemType = (newItemType: any) => {
    setToastType("success")
    setToastMessage(`Item Type "${newItemType.name}" created successfully`)
    setShowToast(true)
    setShowAddModal(false)
  }

  const handleEditItemType = (updatedItemType: any) => {
    setToastType("success")
    setToastMessage(`Item Type "${updatedItemType.name}" updated successfully`)
    setShowToast(true)
    setShowEditModal(false)
  }

  const handleDeleteItemType = (action: "delete" | "deactivate") => {
    setToastType("success")
    setToastMessage(`Item Type ${action === "delete" ? "deleted" : "deactivated"} successfully`)
    setShowToast(true)
    setShowDeleteModal(false)
    setSelectedItemType(null)
  }

  const handleBulkDelete = () => {
    setToastType("success")
    setToastMessage(`Successfully deactivated ${selectedIds.length} item type(s)`)
    setShowToast(true)
    setSelectedIds([])
    setShowBulkDeleteDialog(false)
  }

  const getStatusBadge = (status: string) => (
    <Badge
      variant={status === "Active" ? "default" : "secondary"}
      className={
        status === "Active"
          ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
          : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
      }
    >
      {status}
    </Badge>
  )

  const totalItems = filteredAndSortedItemTypes.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedItemTypes = filteredAndSortedItemTypes.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Item Types</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Define device models and configurations
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Create Item Type
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search item types..."
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] bg-transparent">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>

          <Select value={vendorFilter} onValueChange={setVendorFilter}>
            <SelectTrigger className="w-[160px] bg-transparent">
              <SelectValue placeholder="Vendor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Vendors</SelectItem>
              <SelectItem value="Acme IoT Solutions">Acme IoT Solutions</SelectItem>
              <SelectItem value="SmartTech Systems">SmartTech Systems</SelectItem>
              <SelectItem value="GeoSystems">GeoSystems</SelectItem>
              <SelectItem value="HydroTech">HydroTech</SelectItem>
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap">
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Columns</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["description", "synonyms", "createdAt"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "description" ? "Description" : 
                   col === "synonyms" ? "Synonyms" : 
                   "Created"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap" onClick={handleExport}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>

          {selectedIds.length > 0 && (
            <Button
              variant="destructive"
              className="gap-2 whitespace-nowrap"
              onClick={() => setShowBulkDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Deactivate ({selectedIds.length})</span>
              <span className="sm:hidden">({selectedIds.length})</span>
            </Button>
          )}
        </div>
      </div>

      {/* Item Types Table */}
      {filteredAndSortedItemTypes.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <div className="flex flex-col items-center justify-center py-12">
            <Settings className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No item types found</h3>
            <p className="text-muted-foreground text-center mb-6">
              {searchTerm || statusFilter !== "all" || vendorFilter !== "all"
                ? "Try adjusting your search terms or filters"
                : "Get started by creating your first item type"}
            </p>
            {!searchTerm && statusFilter === "all" && vendorFilter === "all" && (
              <Button onClick={() => setShowAddModal(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Item Type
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
                  <TableHead className="w-[50px]">
                    <Checkbox
                      checked={
                        selectedIds.length === filteredAndSortedItemTypes.length &&
                        filteredAndSortedItemTypes.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="min-w-[220px]">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Name <SortIcon column="name" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[150px]">
                    <button
                      onClick={() => handleSort("vendor")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Vendor <SortIcon column="vendor" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("parametersCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Parameters <SortIcon column="parametersCount" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[140px]">Comm Policy</TableHead>
                  <TableHead className="min-w-[140px]">Msg Policy</TableHead>
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("status")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Status <SortIcon column="status" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("devicesCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Devices <SortIcon column="devicesCount" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("createdAt") && (
                    <TableHead className="min-w-[120px]">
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
                {paginatedItemTypes.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/50">
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={() => toggleSelectItemType(item.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{item.name}</p>
                          {item.synonyms?.length > 0 && !hiddenColumns.includes("synonyms") && (
                            <p className="text-xs text-muted-foreground">
                              {item.synonyms.slice(0, 2).join(", ")}
                              {item.synonyms.length > 2 && ` +${item.synonyms.length - 2}`}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {item.vendor}
                      </Badge>
                    </TableCell>
                    <TableCell>{item.parametersCount}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={
                          item.defaultCommPolicy === "Not Configured" 
                            ? "text-amber-600 border-amber-200 bg-amber-50" 
                            : "text-blue-600 border-blue-200 bg-blue-50"
                        }
                      >
                        {item.defaultCommPolicy}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={
                          item.defaultMsgPolicy === "Not Configured" 
                            ? "text-amber-600 border-amber-200 bg-amber-50" 
                            : "text-blue-600 border-blue-200 bg-blue-50"
                        }
                      >
                        {item.defaultMsgPolicy}
                      </Badge>
                    </TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell>
                      <span className="text-sm font-medium">{item.devicesCount}</span>
                    </TableCell>
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="text-muted-foreground text-sm">
                        {item.createdAt}
                      </TableCell>
                    )}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            setSelectedItemType(item)
                            setShowViewModal(true)
                          }}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedItemType(item)
                            setShowEditModal(true)
                          }}>
                            Edit Item Type
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setSelectedItemType(item)
                              setShowDeleteModal(true)
                            }}
                          >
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
      <CreateItemTypeModal 
        open={showAddModal} 
        onOpenChange={setShowAddModal} 
        onSuccess={handleCreateItemType} 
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
            onSuccess={handleEditItemType}
          />

          <DeleteItemTypeModal
            open={showDeleteModal}
            onOpenChange={setShowDeleteModal}
            itemType={selectedItemType}
            onSuccess={handleDeleteItemType}
          />
        </>
      )}

      {/* ✅ Bulk Delete Confirmation */}
      <ConfirmationDialog
        open={showBulkDeleteDialog}
        onOpenChange={setShowBulkDeleteDialog}
        title={`Deactivate ${selectedIds.length} Item Type${selectedIds.length > 1 ? 's' : ''}`}
        description={`Are you sure you want to deactivate ${selectedIds.length} selected item type${selectedIds.length > 1 ? 's' : ''}? This will prevent new devices from using these models.`}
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