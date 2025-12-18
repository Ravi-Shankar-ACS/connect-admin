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

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function ParametersPage() {
  const [selectedParameters, setSelectedParameters] = useState<string[]>([])
  const [selectedParameter, setSelectedParameter] = useState<any>(null)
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

  const parameters = [
    {
      id: "1",
      name: "Temperature",
      key: "temp",
      dataType: "Float",
      unit: "°C",
      validationRules: "Range: -50 to 150",
      vendorCount: 8,
      defaultValue: "20.0",
      createdAt: "2024-01-10",
      isConstant: false,
    },
    {
      id: "2",
      name: "Voltage",
      key: "voltage",
      dataType: "Float",
      unit: "V",
      validationRules: "Range: 0 to 500",
      vendorCount: 6,
      defaultValue: "220.0",
      createdAt: "2024-01-10",
      isConstant: false,
    },
    {
      id: "3",
      name: "Humidity",
      key: "humidity",
      dataType: "Integer",
      unit: "%",
      validationRules: "Range: 0 to 100",
      vendorCount: 7,
      defaultValue: "50",
      createdAt: "2024-01-10",
      isConstant: false,
    },
    {
      id: "4",
      name: "Device Status",
      key: "status",
      dataType: "String",
      unit: "-",
      validationRules: "Enum: online, offline, error",
      vendorCount: 12,
      defaultValue: "offline",
      createdAt: "2024-01-10",
      isConstant: false,
    },
    {
      id: "5",
      name: "Battery Level",
      key: "battery",
      dataType: "Integer",
      unit: "%",
      validationRules: "Range: 0 to 100",
      vendorCount: 9,
      defaultValue: "100",
      createdAt: "2024-02-15",
      isConstant: false,
    },
    {
      id: "6",
      name: "Power Consumption",
      key: "power_usage",
      dataType: "Float",
      unit: "W",
      validationRules: "Range: 0 to 10000",
      vendorCount: 5,
      defaultValue: "0.0",
      createdAt: "2024-03-08",
      isConstant: false,
    },
    {
      id: "7",
      name: "Pressure",
      key: "pressure",
      dataType: "Float",
      unit: "Pa",
      validationRules: "Range: 0 to 200000",
      vendorCount: 4,
      defaultValue: "101325.0",
      createdAt: "2024-03-22",
      isConstant: false,
    },
    {
      id: "8",
      name: "Signal Strength",
      key: "rssi",
      dataType: "Integer",
      unit: "dBm",
      validationRules: "Range: -120 to 0",
      vendorCount: 11,
      defaultValue: "-70",
      createdAt: "2024-04-12",
      isConstant: false,
    },
    {
      id: "9",
      name: "Firmware Version",
      key: "fw_version",
      dataType: "String",
      unit: "-",
      validationRules: "Regex: ^\\d+\\.\\d+\\.\\d+$",
      vendorCount: 10,
      defaultValue: "1.0.0",
      createdAt: "2024-05-18",
      isConstant: false,
    },
    {
      id: "10",
      name: "Location Latitude",
      key: "lat",
      dataType: "Float",
      unit: "°",
      validationRules: "Range: -90 to 90",
      vendorCount: 6,
      defaultValue: "0.0",
      createdAt: "2024-05-18",
      isConstant: false,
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

  const filteredAndSortedParameters = useMemo(() => {
    const filtered = parameters.filter(
      (parameter) =>
        parameter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        parameter.key.toLowerCase().includes(searchTerm.toLowerCase()) ||
        parameter.dataType.toLowerCase().includes(searchTerm.toLowerCase()),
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
      ["Parameter Name", "Key", "Data Type", "Unit", "Validation Rules", "Default Value", "Vendors"],
      ...filteredAndSortedParameters.map((p) => [
        p.name,
        p.key,
        p.dataType,
        p.unit,
        p.validationRules,
        p.defaultValue,
        p.vendorCount.toString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "parameters.csv"
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedParameters.length === filteredAndSortedParameters.length && filteredAndSortedParameters.length > 0) {
      setSelectedParameters([])
    } else {
      setSelectedParameters(filteredAndSortedParameters.map((p) => p.id))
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

  const handleAddParameter = (newParameter: any) => {
    setToastType("success")
    setToastMessage(`Parameter "${newParameter.name}" created successfully`)
    setShowToast(true)
    setShowAddModal(false)
  }

  const handleEditParameter = (updatedParameter: any) => {
    setToastType("success")
    setToastMessage(`Parameter "${updatedParameter.name}" updated successfully`)
    setShowToast(true)
    setShowEditModal(false)
  }

  const handleCloneParameter = (clonedParameter: any) => {
    setToastType("success")
    setToastMessage(`Parameter "${clonedParameter.name}" cloned successfully`)
    setShowToast(true)
    setShowCloneModal(false)
  }

  const handleDeactivateParameter = (action: "deactivate" | "delete") => {
    setToastType("success")
    setToastMessage(action === "deactivate" ? `Parameter deactivated successfully` : `Parameter deleted successfully`)
    setShowToast(true)
    setShowDeactivateModal(false)
  }

  const handleBulkDelete = () => {
    setToastType("success")
    setToastMessage(`Successfully deleted ${selectedParameters.length} parameter(s)`)
    setShowToast(true)
    setSelectedParameters([])
    setShowBulkDeleteDialog(false)
  }

  const totalItems = filteredAndSortedParameters.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedParameters = filteredAndSortedParameters.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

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
              {["unit", "validationRules", "defaultValue", "createdAt"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "unit" ? "Unit" : 
                   col === "validationRules" ? "Validation Rules" : 
                   col === "createdAt" ? "Created" :
                   "Default Value"}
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
      {filteredAndSortedParameters.length === 0 ? (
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
                  {!hiddenColumns.includes("unit") && (
                    <TableHead className="min-w-[80px]">Unit</TableHead>
                  )}
                  {!hiddenColumns.includes("validationRules") && (
                    <TableHead className="min-w-[160px]">Validation Rules</TableHead>
                  )}
                  {!hiddenColumns.includes("defaultValue") && (
                    <TableHead className="min-w-[120px]">Default Value</TableHead>
                  )}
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
                    {!hiddenColumns.includes("unit") && (
                      <TableCell className="text-muted-foreground text-sm">
                        {parameter.unit}
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("validationRules") && (
                      <TableCell className="text-sm text-muted-foreground">
                        <div className="max-w-[200px] truncate" title={parameter.validationRules}>
                          {parameter.validationRules}
                        </div>
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("defaultValue") && (
                      <TableCell>
                        <code className="text-xs font-mono bg-muted/50 px-2 py-1 rounded">
                          {parameter.defaultValue}
                        </code>
                      </TableCell>
                    )}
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
            parameter={selectedParameter}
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

      {/* Toast Notification */}
      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}