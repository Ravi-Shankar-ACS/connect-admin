"use client"

import { useState, useMemo, useEffect } from "react"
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
import EmptyState from "@/components/empty-state"
import Toast, { type ToastType } from "@/components/toast-notification"
import AddParameterModal from "@/components/parameters/add-parameter-modal"
import ViewParameterModal from "@/components/parameters/view-parameter-modal"
import EditParameterModal from "@/components/parameters/edit-parameter-modal"
import ViewVendorsModal from "@/components/parameters/view-vendors-modal"
import CloneParameterModal from "@/components/parameters/clone-parameter-modal"
import DeactivateParameterModal from "@/components/parameters/deactivate-parameter-modal"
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
import { parameterAPI, transformParametersForUI, handleParameterAPIError } from "@/lib/parameter-api"
import type { CreateParameterRequest, UIParameter, ParameterQuery, ParameterVariableType, EnumElementType, PinType, ParameterStatus } from "@/lib/types"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function ParametersPage() {
  const [selectedParameters, setSelectedParameters] = useState<string[]>([])
  const [selectedParameter, setSelectedParameter] = useState<UIParameter | null>(null)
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
  const [showVendorsModal, setShowVendorsModal] = useState(false)
  const [showCloneModal, setShowCloneModal] = useState(false)
  const [showDeactivateModal, setShowDeactivateModal] = useState(false)
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false)

  // ============================================
  // REAL DATA STATE
  // ============================================
  const [parameters, setParameters] = useState<UIParameter[]>([])
  const [loading, setLoading] = useState(true)
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  // ============================================
  // FETCH PARAMETERS FROM API
  // ============================================
  const fetchParameters = async () => {
    try {
      setLoading(true)
      const query: ParameterQuery = {
        page: currentPage,
        limit: pageSize,
        search: searchTerm || undefined,
        sortBy: sortConfig.key as any,
        sortOrder: sortConfig.direction === 'asc' ? 'asc' : 'desc'
      }

      const response = await parameterAPI.getParameters(query)
      
      if (response.success && response.data) {
        const { parameters: uiParameters, pagination } = transformParametersForUI(response)
        setParameters(uiParameters)
        setTotalItems(pagination?.total || 0)
        setTotalPages(pagination?.totalPages || 1)
      } else {
        showErrorToast(response.message || "Failed to fetch parameters")
      }
    } catch (error) {
      console.error("Error fetching parameters:", error)
      showErrorToast(handleParameterAPIError(error))
      setParameters([])
      setTotalItems(0)
      setTotalPages(1)
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch and refetch on dependencies
  useEffect(() => {
    fetchParameters()
  }, [currentPage, pageSize, searchTerm, sortConfig])

  // ============================================
  // TOAST HELPERS
  // ============================================
  const showSuccessToast = (message: string) => {
    setToastType("success")
    setToastMessage(message)
    setShowToast(true)
  }

  const showErrorToast = (message: string) => {
    setToastType("error")
    setToastMessage(message)
    setShowToast(true)
  }

  // ============================================
  // HANDLERS (REAL API INTEGRATION)
  // ============================================
  const handleSort = (key: string) => {
    let direction: "asc" | "desc" | null = "asc"
    if (sortConfig.key === key) {
      if (sortConfig.direction === "asc") direction = "desc"
      else if (sortConfig.direction === "desc") direction = null
    }
    setSortConfig({ key, direction })
  }

  const handleExport = () => {
    const csv = [
      ["Parameter Name", "Key", "Data Type", "Vendors", "Status", "Created"],
      ...parameters.map((p) => [
        p.name,
        p.key,
        p.dataType,
        p.vendorCount.toString(),
        p.status,
        p.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `parameters-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedParameters.length === parameters.length && parameters.length > 0) {
      setSelectedParameters([])
    } else {
      setSelectedParameters(parameters.map((p) => p.id))
    }
  }

  const toggleSelectParameter = (parameterId: string) => {
    setSelectedParameters((prev) =>
      prev.includes(parameterId) ? prev.filter((id) => id !== parameterId) : [...prev, parameterId],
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

  // ============================================
  // MODAL HANDLERS - COMPLETELY FIXED
  // ============================================

  // Add Parameter Handler - FIXED ALL ISSUES
  const handleAddParameter = async (newParameter: any) => {
    try {
      console.log("[PAGE] Starting parameter creation...")
      
      // Prepare the API data
      const apiData: CreateParameterRequest = {
        name: newParameter.name,
        key: newParameter.key,
        variable_type: newParameter.type as ParameterVariableType,
        is_constant: newParameter.isConstant || false,
        default_value: newParameter.defaultValue || undefined,
        description: newParameter.description || undefined,
        status: 'active',
        // Type-specific fields
        ...(newParameter.isConstant && newParameter.value && { constant_value: newParameter.value }),
        ...(newParameter.min && { range_min: Number(newParameter.min) }),
        ...(newParameter.max && { range_max: Number(newParameter.max) }),
        ...(newParameter.enumElementType && { enum_element_type: newParameter.enumElementType as EnumElementType }),
        ...(newParameter.enumValues && { 
          enum_values: typeof newParameter.enumValues === 'string' 
            ? newParameter.enumValues.split(',').map((v: string) => v.trim()).filter((v: string) => v)
            : newParameter.enumValues 
        }),
        ...(newParameter.pinCount && { pin_count: parseInt(newParameter.pinCount) || undefined }),
        ...(newParameter.pinType && { pin_type: newParameter.pinType as PinType }),
        ...(newParameter.unit && { unit: newParameter.unit }),
        ...(newParameter.validationRules && { validation_rules: newParameter.validationRules }),
        // Vendor ID for immediate linking (optional)
        ...(newParameter.vendor && newParameter.vendor !== "none" && newParameter.vendor !== "" && { vendor_id: newParameter.vendor }),
      };

      console.log("[PAGE] Sending parameter data:", apiData);

      // Create parameter (this handles vendor linking internally in parameter-api.ts)
      const createResponse = await parameterAPI.createParameter(apiData);
      
      console.log("[PAGE] Create response:", createResponse);
      
      // CRITICAL FIX: Check response.success, not response.data
      if (createResponse.success) {
        console.log("[PAGE] Parameter created successfully, waiting for database sync...")
        
        // CRITICAL FIX: Wait for backend to complete vendor linking
        // The backend might take a moment to process the vendor link
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        console.log("[PAGE] Refreshing parameters list...")
        
        // Now refresh the parameters list to get updated vendor_count
        await fetchParameters();
        
        console.log("[PAGE] Parameters refreshed successfully")
        
        // Show success message
        showSuccessToast(`Parameter "${newParameter.name}" created successfully`);
        
        // CRITICAL FIX: Close modal ONLY after everything completes
        setShowAddModal(false);
        
      } else {
        // Response indicates failure
        console.error("[PAGE] Parameter creation failed:", createResponse)
        showErrorToast(createResponse.message || "Failed to create parameter");
      }
      
    } catch (error) {
      console.error("[PAGE] Error in handleAddParameter:", error);
      showErrorToast(handleParameterAPIError(error));
    }
  }

  // Edit Parameter Handler
  const handleEditParameter = async (success: boolean, message?: string) => {
    if (success) {
      showSuccessToast(message || "Parameter updated successfully")
      setShowEditModal(false)
      setSelectedParameter(null)
      await fetchParameters()
    } else {
      showErrorToast(message || "Failed to update parameter")
    }
  }

  // Clone Parameter Handler
  const handleCloneParameter = async (success: boolean, message?: string) => {
    if (success) {
      showSuccessToast(message || "Parameter cloned successfully")
      setShowCloneModal(false)
      setSelectedParameter(null)
      await fetchParameters()
    } else {
      showErrorToast(message || "Failed to clone parameter")
    }
  }

  // Deactivate/Delete Handler
  const handleDeactivateParameter = async (success: boolean, action: "deactivate" | "delete", message?: string) => {
    if (success) {
      showSuccessToast(message || `Parameter ${action === 'deactivate' ? 'deactivated' : 'deleted'} successfully`)
      setShowDeactivateModal(false)
      setSelectedParameter(null)
      await fetchParameters()
    } else {
      showErrorToast(message || `Failed to ${action} parameter`)
    }
  }

  const handleBulkDelete = async () => {
    if (selectedParameters.length === 0) return
    
    try {
      const response = await parameterAPI.bulkDeleteParameters(selectedParameters, false)
      
      if (response.success) {
        showSuccessToast(`Successfully processed ${selectedParameters.length} parameter(s)`)
        setSelectedParameters([])
        setShowBulkDeleteDialog(false)
        await fetchParameters()
      } else {
        showErrorToast(response.message || "Failed to delete parameters")
      }
    } catch (error) {
      showErrorToast(handleParameterAPIError(error))
    }
  }

  // Filter and sort client-side for immediate UI feedback
  const filteredAndSortedParameters = useMemo(() => {
    let filtered = [...parameters]
    
    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (parameter) =>
          parameter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          parameter.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
          parameter.dataType.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    // Sort (if no server-side sort)
    if (sortConfig.direction && !searchTerm) {
      filtered.sort((a, b) => {
        const aValue = a[sortConfig.key as keyof UIParameter]
        const bValue = b[sortConfig.key as keyof UIParameter]

        if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1
        if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1
        return 0
      })
    }

    return filtered
  }, [parameters, searchTerm, sortConfig])

  // Paginate results
  const paginatedParameters = useMemo(() => {
    if (searchTerm) {
      return filteredAndSortedParameters.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
      )
    } else {
      return filteredAndSortedParameters
    }
  }, [filteredAndSortedParameters, currentPage, pageSize, searchTerm])

  // Update pagination based on search
  const displayTotalItems = searchTerm ? filteredAndSortedParameters.length : totalItems
  const displayTotalPages = searchTerm ? Math.ceil(filteredAndSortedParameters.length / pageSize) : totalPages

  // ============================================
  // RENDER
  // ============================================
  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Parameters</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Configure global device parameters and data definitions
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add Parameter
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search parameters..."
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value)
              setCurrentPage(1)
            }}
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
              {["createdAt"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "createdAt" ? "Created" : col}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" className="gap-2 bg-transparent whitespace-nowrap" onClick={handleExport}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          {selectedParameters.length > 0 && (
            <Button
              variant="destructive"
              className="gap-2 whitespace-nowrap"
              onClick={() => setShowBulkDeleteDialog(true)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Delete ({selectedParameters.length})</span>
              <span className="sm:hidden">({selectedParameters.length})</span>
            </Button>
          )}
        </div>
      </div>

      {/* Parameters Table */}
      {loading ? (
        <div className="border border-border rounded-lg bg-card p-8">
          <div className="flex flex-col items-center justify-center space-y-4">
            <Settings className="h-12 w-12 animate-spin text-muted-foreground" />
            <p className="text-muted-foreground">Loading parameters...</p>
          </div>
        </div>
      ) : filteredAndSortedParameters.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <EmptyState
            icon={Settings}
            title="No parameters found"
            description={
              searchTerm
                ? "Try adjusting your search terms or filters"
                : "Get started by adding your first parameter definition"
            }
            actionLabel={searchTerm ? undefined : "Add Parameter"}
            onAction={searchTerm ? undefined : () => setShowAddModal(true)}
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
                        selectedParameters.length === filteredAndSortedParameters.length &&
                        filteredAndSortedParameters.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="min-w-[180px]">
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Parameter Name <SortIcon column="name" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("key")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Key <SortIcon column="key" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("dataType")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Data Type <SortIcon column="dataType" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("vendorCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Vendors <SortIcon column="vendorCount" />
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
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedParameters.map((parameter) => (
                  <TableRow key={parameter.id} className="hover:bg-muted/50">
                    <TableCell>
                      <Checkbox
                        checked={selectedParameters.includes(parameter.id)}
                        onCheckedChange={() => toggleSelectParameter(parameter.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Settings className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{parameter.name}</span>
                        {parameter.status === 'inactive' && (
                          <Badge variant="secondary" className="text-xs">Inactive</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{parameter.key}</code>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {parameter.dataType}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{parameter.vendorCount}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 px-2 text-xs"
                          onClick={() => {
                            setSelectedParameter(parameter)
                            setShowVendorsModal(true)
                          }}
                        >
                          View
                        </Button>
                      </div>
                    </TableCell>
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="text-muted-foreground text-sm">
                        {parameter.createdAt}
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
                            setSelectedParameter(parameter)
                            setShowViewModal(true)
                          }}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedParameter(parameter)
                            setShowEditModal(true)
                          }}>
                            Edit Parameter
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedParameter(parameter)
                            setShowVendorsModal(true)
                          }}>
                            View Vendors
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedParameter(parameter)
                            setShowCloneModal(true)
                          }}>
                            Clone Parameter
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setSelectedParameter(parameter)
                              setShowDeactivateModal(true)
                            }}
                          >
                            Delete Parameter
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
            totalPages={displayTotalPages}
            pageSize={pageSize}
            totalItems={displayTotalItems}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setCurrentPage(1)
            }}
          />
        </div>
      )}

      {/* MODALS */}
      <AddParameterModal 
        open={showAddModal} 
        onOpenChange={setShowAddModal} 
        onCreate={handleAddParameter} 
      />

      {selectedParameter && (
        <>
          <ViewParameterModal
            open={showViewModal}
            onOpenChange={setShowViewModal}
            parameterId={selectedParameter.id}
            onEdit={() => {
              setShowViewModal(false)
              setShowEditModal(true)
            }}
          />

          <EditParameterModal
            open={showEditModal}
            onOpenChange={setShowEditModal}
            parameter={selectedParameter}
            onSave={handleEditParameter}
          />

          <ViewVendorsModal
            open={showVendorsModal}
            onOpenChange={setShowVendorsModal}
            parameter={selectedParameter}
          />

          <CloneParameterModal
            open={showCloneModal}
            onOpenChange={setShowCloneModal}
            parameter={selectedParameter}
            onClone={handleCloneParameter}
          />

          <DeactivateParameterModal
            open={showDeactivateModal}
            onOpenChange={setShowDeactivateModal}
            parameter={selectedParameter}
            onConfirm={handleDeactivateParameter}
          />
        </>
      )}

      {/* Bulk Delete Confirmation Dialog */}
      {showBulkDeleteDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-background rounded-lg p-6 max-w-md">
            <h3 className="text-lg font-semibold mb-2">Delete Parameters</h3>
            <p className="text-muted-foreground mb-4">
              Are you sure you want to delete {selectedParameters.length} selected parameter(s)? 
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowBulkDeleteDialog(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleBulkDelete}>
                Delete {selectedParameters.length} Parameter(s)
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}