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
import EmptyState from "@/components/empty-state"
import ConfirmationDialog from "@/components/confirmation-dialog"
import Toast, { type ToastType } from "@/components/toast-notification"
import {
  Search,
  Plus,
  MoreHorizontal,
  Building2,
  Filter,
  Trash2,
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

export default function VendorsPage() {
  const [selectedVendors, setSelectedVendors] = useState<string[]>([])
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: "", direction: null })
  const [searchTerm, setSearchTerm] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")

  const vendors = [
    {
      id: "1",
      name: "Acme IoT Solutions",
      code: "ACME",
      status: "active",
      authType: "OAuth 2.0",
      clientId: "acme_client_89f7d4",
      parameterCount: 15,
      deviceCount: 342,
      createdAt: "2024-02-10",
      lastSync: "2025-01-15 12:45",
    },
    {
      id: "2",
      name: "TechFlow Systems",
      code: "TECH",
      status: "active",
      authType: "OAuth 2.0",
      clientId: "tech_client_4a2b8e",
      parameterCount: 12,
      deviceCount: 218,
      createdAt: "2024-03-15",
      lastSync: "2025-01-15 11:30",
    },
    {
      id: "3",
      name: "Smart Devices Inc",
      code: "SMART",
      status: "pending",
      authType: "OAuth 2.0",
      clientId: "smart_client_c5d9f1",
      parameterCount: 0,
      deviceCount: 0,
      createdAt: "2025-01-12",
      lastSync: "Never",
    },
    {
      id: "4",
      name: "Legacy Manufacturing Co",
      code: "LEGACY",
      status: "inactive",
      authType: "Basic Auth",
      clientId: "N/A",
      parameterCount: 18,
      deviceCount: 124,
      createdAt: "2023-11-20",
      lastSync: "2024-12-08 09:15",
    },
    {
      id: "5",
      name: "NextGen Sensors",
      code: "NXGEN",
      status: "active",
      authType: "API Key",
      clientId: "nxgen_key_7b3e2a",
      parameterCount: 9,
      deviceCount: 89,
      createdAt: "2024-07-22",
      lastSync: "2025-01-15 13:22",
    },
    {
      id: "6",
      name: "Industrial Automation Ltd",
      code: "IAUTO",
      status: "active",
      authType: "OAuth 2.0",
      clientId: "iauto_client_9d4f1c",
      parameterCount: 22,
      deviceCount: 456,
      createdAt: "2024-01-18",
      lastSync: "2025-01-15 10:18",
    },
    {
      id: "7",
      name: "GreenTech Solutions",
      code: "GREEN",
      status: "error",
      authType: "OAuth 2.0",
      clientId: "green_client_e8a5b2",
      parameterCount: 11,
      deviceCount: 67,
      createdAt: "2024-09-05",
      lastSync: "2025-01-10 14:55",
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

  const filteredAndSortedVendors = useMemo(() => {
    const filtered = vendors.filter(
      (vendor) =>
        vendor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendor.code.toLowerCase().includes(searchTerm.toLowerCase()),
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
      ["Vendor Name", "Code", "Status", "Auth Type", "Parameters", "Devices", "Last Sync"],
      ...filteredAndSortedVendors.map((v) => [
        v.name,
        v.code,
        v.status,
        v.authType,
        v.parameterCount.toString(),
        v.deviceCount.toString(),
        v.lastSync,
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
    if (selectedVendors.length === filteredAndSortedVendors.length && filteredAndSortedVendors.length > 0) {
      setSelectedVendors([])
    } else {
      setSelectedVendors(filteredAndSortedVendors.map((v) => v.id))
    }
  }

  const toggleSelectVendor = (vendorId: string) => {
    setSelectedVendors((prev) => (prev.includes(vendorId) ? prev.filter((id) => id !== vendorId) : [...prev, vendorId]))
  }

  const toggleColumn = (column: string) => {
    setHiddenColumns((prev) => (prev.includes(column) ? prev.filter((c) => c !== column) : [...prev, column]))
  }

  const handleDelete = () => {
    setToastType("success")
    setToastMessage(`Successfully deleted ${selectedVendors.length} vendor(s)`)
    setShowToast(true)
    setSelectedVendors([])
    setShowDeleteDialog(false)
  }

  const handleAddVendor = () => {
    setToastType("info")
    setToastMessage("Add vendor dialog would open here")
    setShowToast(true)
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
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Vendors</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Manage IoT device manufacturers and integrations
          </p>
        </div>
        <Button
          onClick={handleAddVendor}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add Vendor
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search vendors..."
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <Button variant="outline" className="gap-2 bg-transparent">
            <Filter className="h-4 w-4" />
            Filter by Status
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 bg-transparent">
                <Eye className="h-4 w-4" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {["authType", "clientId", "lastSync"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "authType" ? "Auth Type" : col === "clientId" ? "Client ID" : "Last Sync"}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" className="gap-2 bg-transparent" onClick={handleExport}>
            <Download className="h-4 w-4" />
            Export
          </Button>
          {selectedVendors.length > 0 && (
            <Button variant="destructive" className="gap-2 whitespace-nowrap" onClick={() => setShowDeleteDialog(true)}>
              <Trash2 className="h-4 w-4" />
              <span className="hidden sm:inline">Delete ({selectedVendors.length})</span>
              <span className="sm:hidden">({selectedVendors.length})</span>
            </Button>
          )}
        </div>
      </div>

      {/* Vendors Table */}
      {filteredAndSortedVendors.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <EmptyState
            icon={Building2}
            title="No vendors found"
            description={
              searchTerm
                ? "Try adjusting your search terms or filters"
                : "Get started by adding your first vendor integration"
            }
            actionLabel={searchTerm ? undefined : "Add Vendor"}
            onAction={searchTerm ? undefined : handleAddVendor}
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
                        selectedVendors.length === filteredAndSortedVendors.length &&
                        filteredAndSortedVendors.length > 0
                      }
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("name")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Vendor Name <SortIcon column="name" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("code")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Code <SortIcon column="code" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("status")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Status <SortIcon column="status" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("authType") && <TableHead>Auth Type</TableHead>}
                  {!hiddenColumns.includes("clientId") && <TableHead>Client ID</TableHead>}
                  <TableHead>
                    <button
                      onClick={() => handleSort("parameterCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Parameters <SortIcon column="parameterCount" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      onClick={() => handleSort("deviceCount")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Devices <SortIcon column="deviceCount" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("lastSync") && <TableHead>Last Sync</TableHead>}
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedVendors.map((vendor) => (
                  <TableRow key={vendor.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedVendors.includes(vendor.id)}
                        onCheckedChange={() => toggleSelectVendor(vendor.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{vendor.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{vendor.code}</code>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="default"
                        className={
                          vendor.status === "active"
                            ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                            : vendor.status === "pending"
                              ? "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0"
                              : vendor.status === "error"
                                ? "bg-gradient-to-r from-red-500 to-rose-500 text-white border-0"
                                : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                        }
                      >
                        {vendor.status}
                      </Badge>
                    </TableCell>
                    {!hiddenColumns.includes("authType") && (
                      <TableCell className="text-muted-foreground text-sm">{vendor.authType}</TableCell>
                    )}
                    {!hiddenColumns.includes("clientId") && (
                      <TableCell>
                        <code className="text-xs font-mono text-muted-foreground">{vendor.clientId}</code>
                      </TableCell>
                    )}
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{vendor.parameterCount}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">{vendor.deviceCount}</span>
                    </TableCell>
                    {!hiddenColumns.includes("lastSync") && (
                      <TableCell className="text-muted-foreground text-sm">{vendor.lastSync}</TableCell>
                    )}
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>View Details</DropdownMenuItem>
                          <DropdownMenuItem>Edit Vendor</DropdownMenuItem>
                          <DropdownMenuItem>Configure Auth</DropdownMenuItem>
                          <DropdownMenuItem>Manage Parameters</DropdownMenuItem>
                          <DropdownMenuItem>Sync Now</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive">Delete Vendor</DropdownMenuItem>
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
        title="Delete Vendors"
        description={`Are you sure you want to delete ${selectedVendors.length} vendor(s)? All associated devices and configurations will be removed.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleDelete}
      />

      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}
