"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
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
  Filter,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
  Building2,
  Loader2,
} from "lucide-react"
import { Pagination } from "@/components/pagination"
import { ConfirmationDialog } from "@/components/confirmation-dialog"
import { Toast, type ToastType } from "@/components/toast-notification"

// Vendor Modals
import { ViewVendorModal } from "@/components/vendors/view-vendor-modal"
import { EditVendorModal } from "@/components/vendors/edit-vendor-modal"
import { ConfigureAuthModal } from "@/components/vendors/configure-auth-modal"
import { ManageParametersModal } from "@/components/vendors/manage-parameters-modal"
import { DeleteVendorModal } from "@/components/vendors/delete-vendor-modal"
import { CreateVendorModal } from "@/components/vendors/create-vendor-modal"

// API
import { vendorAPI, transformVendorForUI, handleAPIError } from "@/lib/vendor-api"
import type { UIVendor, VendorCreateRequest, VendorUpdateRequest } from "@/lib/types"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function VendorsPage() {
  const [selectedVendors, setSelectedVendors] = useState<string[]>([])
  const [selectedVendor, setSelectedVendor] = useState<UIVendor | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [showParamsModal, setShowParamsModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false)
  
  const [searchTerm, setSearchTerm] = useState("")
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "", direction: null })
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")
  
  // State for vendors from API
  const [vendors, setVendors] = useState<UIVendor[]>([])
  const [totalVendors, setTotalVendors] = useState(0)
  const [isLoading, setIsLoading] = useState(false)

  // Fetch vendors from API
  const fetchVendors = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await vendorAPI.getVendors({
        page: currentPage,
        limit: pageSize,
        search: searchTerm || undefined,
        status: "all",
        sortBy: sortConfig.key || "name",
        sortOrder: sortConfig.direction || "asc",
      })
      
      if (response.success && response.data) {
        // Transform backend vendors to UI vendors
        const uiVendors = response.data.vendors.map(transformVendorForUI)
        setVendors(uiVendors)
        setTotalVendors(response.data.pagination.total)
      } else {
        setToastType("error")
        setToastMessage(response.error || "Failed to fetch vendors")
        setShowToast(true)
        // Fallback to mock data if API fails
        setVendors(getMockVendors())
        setTotalVendors(getMockVendors().length)
      }
    } catch (error) {
      setToastType("error")
      setToastMessage(handleAPIError(error))
      setShowToast(true)
      // Fallback to mock data if API fails
      setVendors(getMockVendors())
      setTotalVendors(getMockVendors().length)
    } finally {
      setIsLoading(false)
    }
  }, [currentPage, pageSize, searchTerm, sortConfig])

  // Load vendors on component mount and when filters change
  useEffect(() => {
    fetchVendors()
  }, [fetchVendors])

  // Mock data fallback function
  const getMockVendors = (): UIVendor[] => [
    {
      id: "1",
      name: "Acme IoT Solutions",
      code: "ACME",
      status: "active",
      authType: "OAuth 2.0",
      clientId: "acme_client",
      parameters: 15,
      devices: 342,
      createdAt: "2024-02-10",
      lastSync: "2025-01-15",
      industry: "Manufacturing",
    },
    {
      id: "2",
      name: "TechSense Systems",
      code: "TSYS",
      status: "active",
      authType: "API Key",
      clientId: "techsense_api",
      parameters: 8,
      devices: 120,
      createdAt: "2024-03-15",
      lastSync: "2025-01-14",
      industry: "Healthcare",
    },
    {
      id: "3",
      name: "GridGuard Networks",
      code: "GGNT",
      status: "inactive",
      authType: "Basic Auth",
      clientId: "gridguard_123",
      parameters: 5,
      devices: 45,
      createdAt: "2024-01-20",
      lastSync: "2024-12-10",
      industry: "Energy",
    },
    {
      id: "4",
      name: "UrbanFlow IoT",
      code: "UFLO",
      status: "active",
      authType: "OAuth 2.0",
      clientId: "urbanflow_oauth",
      parameters: 22,
      devices: 567,
      createdAt: "2024-04-05",
      lastSync: "2025-01-16",
      industry: "Smart City",
    },
    {
      id: "5",
      name: "AgriTech Sensors",
      code: "AGTS",
      status: "pending",
      authType: "Not Configured",
      clientId: "N/A",
      parameters: 0,
      devices: 0,
      createdAt: "2024-05-18",
      lastSync: "Never",
      industry: "Agriculture",
    },
  ]

  const filteredAndSortedVendors = useMemo(() => {
    const filtered = vendors.filter(
      (v) =>
        v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.industry.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    if (sortConfig.direction) {
      filtered.sort((a, b) => {
        const aVal = a[sortConfig.key as keyof UIVendor]
        const bVal = b[sortConfig.key as keyof UIVendor]
        
        // Handle undefined values
        if (aVal === undefined && bVal === undefined) return 0
        if (aVal === undefined) return sortConfig.direction === "asc" ? 1 : -1
        if (bVal === undefined) return sortConfig.direction === "asc" ? -1 : 1
        
        // Now we know both values are defined
        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1
        return 0
      })
    }

    return filtered
  }, [vendors, searchTerm, sortConfig])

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

  const handleExport = () => {
    const csv = [
      ["Vendor Name", "Code", "Industry", "Status", "Auth Type", "Devices", "Parameters", "Last Sync", "Created"],
      ...filteredAndSortedVendors.map((v) => [
        v.name,
        v.code,
        v.industry,
        v.status,
        v.authType,
        v.devices,
        v.parameters,
        v.lastSync,
        v.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "vendors.csv"
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedVendors.length === filteredAndSortedVendors.length) {
      setSelectedVendors([])
    } else {
      setSelectedVendors(filteredAndSortedVendors.map((v) => v.id))
    }
  }

  const toggleSelectVendor = (vendorId: string) => {
    setSelectedVendors((prev) => 
      prev.includes(vendorId) ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]
    )
  }

  const toggleColumn = (column: string) => {
    setHiddenColumns((prev) => 
      prev.includes(column) ? prev.filter((c) => c !== column) : [...prev, column]
    )
  }

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column || !sortConfig.direction) {
      return <ArrowUpDown className="h-4 w-4 opacity-50" />
    }
    return sortConfig.direction === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
  }

  const handleCreateVendor = async (newVendor: any) => {
    try {
      // Show success message
      setToastType("success")
      setToastMessage(`Vendor "${newVendor.name}" created successfully!`)
      setShowToast(true)
      
      // Close the modal
      setShowCreateModal(false)
      
      // Refresh the vendors list to show the new vendor
      await fetchVendors()
    } catch (error) {
      setToastType("error")
      setToastMessage(handleAPIError(error))
      setShowToast(true)
    }
  }

  const handleEditVendor = async (updatedVendor: any) => {
    if (!selectedVendor) return

    try {
      const vendorData: VendorUpdateRequest = {
        name: updatedVendor.name,
        description: updatedVendor.description,
        industry: updatedVendor.industry,
      }

      const response = await vendorAPI.updateVendor(selectedVendor.id, vendorData)

      if (response.success) {
        setToastType("success")
        setToastMessage(`Vendor ${updatedVendor.name} updated successfully`)
        setShowToast(true)
        setShowEditModal(false)
        await fetchVendors() // Refresh the list
      } else {
        setToastType("error")
        setToastMessage(response.error || "Failed to update vendor")
        setShowToast(true)
      }
    } catch (error) {
      setToastType("error")
      setToastMessage(handleAPIError(error))
      setShowToast(true)
    }
  }

  const handleConfigureAuth = async () => {
    // Show success message
    setToastType("success")
    setToastMessage("Authentication configured successfully")
    setShowToast(true)
    
    // Close the modal
    setShowAuthModal(false)
    
    // Refresh the vendors list to update auth type display
    await fetchVendors()
  }

  const handleDeleteVendor = async (action: "delete" | "deactivate") => {
    // Show success message
    setToastType("success")
    setToastMessage(`Vendor ${selectedVendor?.name} ${action === "delete" ? "deleted" : "deactivated"} successfully`)
    setShowToast(true)
    
    // Close the modal
    setShowDeleteModal(false)
    setSelectedVendor(null)
    
    // Refresh the vendors list
    await fetchVendors()
  }

  const handleBulkDelete = async () => {
    if (selectedVendors.length === 0) return

    try {
      // For bulk delete, we'll deactivate vendors
      const results = await Promise.allSettled(
        selectedVendors.map(id => vendorAPI.deactivateVendor(id))
      )

      const successCount = results.filter(r => r.status === 'fulfilled').length
      
      if (successCount === selectedVendors.length) {
        setToastType("success")
        setToastMessage(`Successfully deactivated ${selectedVendors.length} vendor(s)`)
      } else {
        setToastType("warning")
        setToastMessage(`Deactivated ${successCount} of ${selectedVendors.length} vendor(s)`)
      }
      
      setShowToast(true)
      setSelectedVendors([])
      setShowBulkDeleteDialog(false)
      await fetchVendors() // Refresh the list
    } catch (error) {
      setToastType("error")
      setToastMessage(handleAPIError(error))
      setShowToast(true)
    }
  }

  const totalItems = totalVendors
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedVendors = filteredAndSortedVendors.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Vendors</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Manage IoT manufacturers and integrations
            {totalVendors > 0 && ` • ${totalVendors} vendor${totalVendors !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <Button 
          onClick={() => setShowCreateModal(true)}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Vendor
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search vendors..."
            className="pl-9"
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
              {["industry", "authType", "parameters", "createdAt", "lastSync"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? 
                    <EyeOff className="h-4 w-4 mr-2" /> : 
                    <Eye className="h-4 w-4 mr-2" />
                  }
                  {col === "authType" ? "Auth Type" : 
                   col === "parameters" ? "Parameters" : 
                   col === "createdAt" ? "Created" : 
                   col === "lastSync" ? "Last Sync" : 
                   "Industry"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap" onClick={handleExport}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          {selectedVendors.length > 0 && (
            <Button 
              variant="destructive" 
              className="gap-2 whitespace-nowrap" 
              onClick={() => setShowBulkDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Delete ({selectedVendors.length})</span>
              <span className="sm:hidden">({selectedVendors.length})</span>
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="border rounded-lg bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">
                  <Checkbox
                    checked={selectedVendors.length === filteredAndSortedVendors.length && filteredAndSortedVendors.length > 0}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead className="min-w-[180px]">
                  <button onClick={() => handleSort("name")} className="flex items-center gap-2 hover:text-foreground transition-colors">
                    Vendor <SortIcon column="name" />
                  </button>
                </TableHead>
                <TableHead className="min-w-[100px]">Code</TableHead>
                {!hiddenColumns.includes("industry") && (
                  <TableHead className="min-w-[120px]">
                    <button onClick={() => handleSort("industry")} className="flex items-center gap-2 hover:text-foreground transition-colors">
                      Industry <SortIcon column="industry" />
                    </button>
                  </TableHead>
                )}
                <TableHead className="min-w-[100px]">
                  <button onClick={() => handleSort("status")} className="flex items-center gap-2 hover:text-foreground transition-colors">
                    Status <SortIcon column="status" />
                  </button>
                </TableHead>
                {!hiddenColumns.includes("authType") && (
                  <TableHead className="min-w-[120px]">Auth Type</TableHead>
                )}
                <TableHead className="min-w-[100px]">
                  <button onClick={() => handleSort("devices")} className="flex items-center gap-2 hover:text-foreground transition-colors">
                    Devices <SortIcon column="devices" />
                  </button>
                </TableHead>
                {!hiddenColumns.includes("parameters") && (
                  <TableHead className="min-w-[100px]">
                    <button onClick={() => handleSort("parameters")} className="flex items-center gap-2 hover:text-foreground transition-colors">
                      Parameters <SortIcon column="parameters" />
                    </button>
                  </TableHead>
                )}
                {!hiddenColumns.includes("lastSync") && (
                  <TableHead className="min-w-[120px]">Last Sync</TableHead>
                )}
                {!hiddenColumns.includes("createdAt") && (
                  <TableHead className="min-w-[100px]">
                    <button onClick={() => handleSort("createdAt")} className="flex items-center gap-2 hover:text-foreground transition-colors">
                      Created <SortIcon column="createdAt" />
                    </button>
                  </TableHead>
                )}
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Loading vendors...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : paginatedVendors.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    {searchTerm ? "No vendors found matching your search" : "No vendors found"}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedVendors.map((vendor) => (
                  <TableRow key={vendor.id} className="hover:bg-muted/50">
                    <TableCell>
                      <Checkbox
                        checked={selectedVendors.includes(vendor.id)}
                        onCheckedChange={() => toggleSelectVendor(vendor.id)}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{vendor.name}</TableCell>
                    <TableCell>
                      <code className="bg-muted px-2 py-1 rounded text-xs font-mono">{vendor.code}</code>
                    </TableCell>
                    {!hiddenColumns.includes("industry") && (
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {vendor.industry}
                        </Badge>
                      </TableCell>
                    )}
                    <TableCell>
                      <Badge
                        variant={vendor.status === "active" ? "default" : "secondary"}
                        className={
                          vendor.status === "active"
                            ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                            : vendor.status === "inactive"
                            ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                            : "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0"
                        }
                      >
                        {vendor.status}
                      </Badge>
                    </TableCell>
                    {!hiddenColumns.includes("authType") && (
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {vendor.authType}
                        </Badge>
                      </TableCell>
                    )}
                    <TableCell>{vendor.devices.toLocaleString()}</TableCell>
                    {!hiddenColumns.includes("parameters") && (
                      <TableCell>{vendor.parameters || 0}</TableCell>
                    )}
                    {!hiddenColumns.includes("lastSync") && (
                      <TableCell className="text-muted-foreground text-sm">
                        {vendor.lastSync}
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="text-muted-foreground text-sm">
                        {vendor.createdAt}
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
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVendor(vendor)
                              setShowViewModal(true)
                            }}
                          >
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVendor(vendor)
                              setShowEditModal(true)
                            }}
                          >
                            Edit Vendor
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVendor(vendor)
                              setShowAuthModal(true)
                            }}
                          >
                            Configure Auth
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedVendor(vendor)
                              setShowParamsModal(true)
                            }}
                          >
                            Manage Parameters
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setSelectedVendor(vendor)
                              setShowDeleteModal(true)
                            }}
                          >
                            Delete Vendor
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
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

      {/* ✅ Modals */}
      {selectedVendor && (
        <>
          <ViewVendorModal
            open={showViewModal}
            onOpenChange={setShowViewModal}
            vendor={selectedVendor}
            onEdit={() => {
              setShowViewModal(false)
              setShowEditModal(true)
            }}
          />

          <EditVendorModal
            open={showEditModal}
            onOpenChange={setShowEditModal}
            vendor={selectedVendor}
            onSuccess={handleEditVendor}
          />

          <ConfigureAuthModal
            open={showAuthModal}
            onOpenChange={setShowAuthModal}
            vendor={selectedVendor}
            onSuccess={handleConfigureAuth}
          />

          {/* ✅ FIXED: Correct onUpdate callback signature */}
          <ManageParametersModal
            open={showParamsModal}
            onOpenChange={setShowParamsModal}
            vendor={selectedVendor}
            onUpdate={(success, message) => {
              if (success) {
                setToastType("success")
                setToastMessage(message || "Parameters updated successfully")
                setShowToast(true)
                fetchVendors() // ✅ Refresh to update parameter counts
              }
            }}
          />

          <DeleteVendorModal
            open={showDeleteModal}
            onOpenChange={setShowDeleteModal}
            vendor={selectedVendor}
            onSuccess={handleDeleteVendor}
          />
        </>
      )}

      {/* ✅ Add CreateVendorModal */}
      <CreateVendorModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onSuccess={handleCreateVendor}
      />

      {/* ✅ Bulk Delete Confirmation */}
      <ConfirmationDialog
        open={showBulkDeleteDialog}
        onOpenChange={setShowBulkDeleteDialog}
        title={`Delete ${selectedVendors.length} Vendor${selectedVendors.length > 1 ? 's' : ''}`}
        description={`Are you sure you want to delete ${selectedVendors.length} selected vendor${selectedVendors.length > 1 ? 's' : ''}? This action cannot be undone.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleBulkDelete}
      />

      {/* Toast Notification */}
      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}