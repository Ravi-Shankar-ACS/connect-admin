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
import { CreateCommPolicyModal } from "@/components/comm-policies/create-comm-policy-modal"
import { ViewCommPolicyModal } from "@/components/comm-policies/view-comm-policy-modal"
import { EditCommPolicyModal } from "@/components/comm-policies/edit-comm-policy-modal"
import { DeleteCommPolicyModal } from "@/components/comm-policies/delete-comm-policy-modal"
import {
  Search,
  Plus,
  MoreHorizontal,
  Radio,
  Filter,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Download,
  Eye,
  EyeOff,
  Trash2,
  Cpu,
} from "lucide-react"

type SortConfig = {
  key: string
  direction: "asc" | "desc" | null
}

export default function CommPoliciesPage() {
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [selectedPolicy, setSelectedPolicy] = useState<any>(null)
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

  const [protocolFilter, setProtocolFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [formatFilter, setFormatFilter] = useState("all")

  const policies = [
    {
      id: "1",
      name: "MQTT JSON Telemetry",
      icon: "radio",
      groupName: "mqtt-cluster-01",
      firmwareControlled: true,
      itemType: "OTTGBM_ABS25001",
      protocol: "MQTT",
      messageFormat: "JSON",
      topic: "RWLOAD",
      messageStructure: 1,
      payloadConfiguration: true,
      confirmationMessage: false,
      status: "Active",
      linkedItems: 3,
      version: "v1.2",
      description: "MQTT-based telemetry with JSON payload",
      createdAt: "2025-01-05",
    },
    {
      id: "2",
      name: "HTTP ABRAP Push",
      icon: "radio",
      groupName: "http-cluster-01",
      firmwareControlled: false,
      itemType: "OTTGBM_AB255X01",
      protocol: "HTTP",
      messageFormat: "ABRAP",
      topic: "TELEMETRY",
      messageStructure: 2,
      payloadConfiguration: true,
      confirmationMessage: true,
      status: "Active",
      linkedItems: 2,
      version: "v2.0",
      description: "HTTP push with ABRAP message format",
      createdAt: "2025-01-08",
    },
    {
      id: "3",
      name: "WebSocket JSON Real-time",
      icon: "radio",
      groupName: "ws-cluster-01",
      firmwareControlled: false,
      itemType: "OTTGBM_ABS25001",
      protocol: "WebSocket",
      messageFormat: "JSON",
      topic: "REALTIME",
      messageStructure: 1,
      payloadConfiguration: false,
      confirmationMessage: false,
      status: "Draft",
      linkedItems: 0,
      version: "v1.0",
      description: "Real-time bidirectional WebSocket communication",
      createdAt: "2025-01-15",
    },
    {
      id: "4",
      name: "MQTT ABRAP Commands",
      icon: "radio",
      groupName: "mqtt-cluster-02",
      firmwareControlled: true,
      itemType: "OTTGBM_ABS25001",
      protocol: "MQTT",
      messageFormat: "ABRAP",
      topic: "COMMANDS",
      messageStructure: 3,
      payloadConfiguration: true,
      confirmationMessage: true,
      status: "Active",
      linkedItems: 1,
      version: "v1.5",
      description: "Command and control with ABRAP format",
      createdAt: "2025-01-20",
    },
    {
      id: "5",
      name: "TCP Binary Stream",
      icon: "radio",
      groupName: "tcp-cluster-01",
      firmwareControlled: true,
      itemType: "OTTGBM_ABS25001",
      protocol: "TCP",
      messageFormat: "Binary",
      topic: "STREAM",
      messageStructure: 1,
      payloadConfiguration: false,
      confirmationMessage: false,
      status: "Deprecated",
      linkedItems: 0,
      version: "v0.9",
      description: "Binary data streaming over TCP",
      createdAt: "2025-01-25",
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

  const filteredAndSortedPolicies = useMemo(() => {
    const filtered = policies.filter((policy) => {
      const matchesSearch =
        policy.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        policy.groupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        policy.description.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesProtocol = protocolFilter === "all" || policy.protocol === protocolFilter
      const matchesStatus = statusFilter === "all" || policy.status === statusFilter
      const matchesFormat = formatFilter === "all" || policy.messageFormat === formatFilter

      return matchesSearch && matchesProtocol && matchesStatus && matchesFormat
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
  }, [policies, searchTerm, sortConfig, protocolFilter, statusFilter, formatFilter])

  const handleExport = () => {
    const csv = [
      ["Name", "Protocol", "Message Format", "Topic", "Group", "Status", "Linked Items", "Created"],
      ...filteredAndSortedPolicies.map((p) => [
        p.name,
        p.protocol,
        p.messageFormat,
        p.topic,
        p.groupName,
        p.status,
        p.linkedItems,
        p.createdAt,
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "communication-policies.csv"
    a.click()
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredAndSortedPolicies.length && filteredAndSortedPolicies.length > 0) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredAndSortedPolicies.map((p) => p.id))
    }
  }

  const toggleSelectPolicy = (policyId: string) => {
    setSelectedIds((prev) =>
      prev.includes(policyId) ? prev.filter((id) => id !== policyId) : [...prev, policyId]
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

  const handleCreatePolicy = (newPolicy: any) => {
    setToastType("success")
    setToastMessage(`Communication Policy "${newPolicy.name}" created successfully`)
    setShowToast(true)
    setShowAddModal(false)
  }

  const handleEditPolicy = (updatedPolicy: any) => {
    setToastType("success")
    setToastMessage(`Communication Policy "${updatedPolicy.name}" updated successfully`)
    setShowToast(true)
    setShowEditModal(false)
  }

  const handleDeletePolicy = (action: "delete" | "deprecate") => {
    setToastType("success")
    setToastMessage(`Policy ${action === "delete" ? "deleted" : "deprecated"} successfully`)
    setShowToast(true)
    setShowDeleteModal(false)
    setSelectedPolicy(null)
  }

  const handleBulkDelete = () => {
    setToastType("success")
    setToastMessage(`Successfully deprecated ${selectedIds.length} policy/policies`)
    setShowToast(true)
    setSelectedIds([])
    setShowBulkDeleteDialog(false)
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      Active: "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0",
      Draft: "bg-gradient-to-r from-yellow-400 to-amber-500 text-white border-0",
      Deprecated: "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0",
    }

    return <Badge className={variants[status]}>{status}</Badge>
  }

  const getFormatBadge = (format: string) => {
    const variants: Record<string, string> = {
      JSON: "bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0",
      ABRAP: "bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0",
      Binary: "bg-gradient-to-r from-gray-600 to-slate-700 text-white border-0",
    }

    return <Badge className={variants[format] || "bg-gray-100 text-gray-800"}>{format}</Badge>
  }

  const totalItems = filteredAndSortedPolicies.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedPolicies = filteredAndSortedPolicies.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  )

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">Communication Policies</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Define transport-level device connectivity behavior
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Create Policy
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search policies..."
            className="pl-9 bg-background"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          <Select value={protocolFilter} onValueChange={setProtocolFilter}>
            <SelectTrigger className="w-[140px] bg-transparent">
              <SelectValue placeholder="Protocol" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Protocols</SelectItem>
              <SelectItem value="MQTT">MQTT</SelectItem>
              <SelectItem value="HTTP">HTTP</SelectItem>
              <SelectItem value="WebSocket">WebSocket</SelectItem>
              <SelectItem value="TCP">TCP</SelectItem>
            </SelectContent>
          </Select>

          <Select value={formatFilter} onValueChange={setFormatFilter}>
            <SelectTrigger className="w-[140px] bg-transparent">
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Formats</SelectItem>
              <SelectItem value="JSON">JSON</SelectItem>
              <SelectItem value="ABRAP">ABRAP</SelectItem>
              <SelectItem value="Binary">Binary</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px] bg-transparent">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Deprecated">Deprecated</SelectItem>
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
              {["description", "itemType", "firmware", "version", "groupName", "createdAt"].map((col) => (
                <DropdownMenuItem key={col} onClick={() => toggleColumn(col)}>
                  {hiddenColumns.includes(col) ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                  {col === "description" ? "Description" : 
                   col === "itemType" ? "Item Type" :
                   col === "firmware" ? "Firmware" :
                   col === "version" ? "Version" :
                   col === "groupName" ? "Group Name" :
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
              <span className="hidden sm:inline">Deprecate ({selectedIds.length})</span>
              <span className="sm:hidden">({selectedIds.length})</span>
            </Button>
          )}
        </div>
      </div>

      {/* Policies Table */}
      {filteredAndSortedPolicies.length === 0 ? (
        <div className="border border-border rounded-lg bg-card">
          <div className="flex flex-col items-center justify-center py-12">
            <Radio className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No communication policies found</h3>
            <p className="text-muted-foreground text-center mb-6">
              {searchTerm || protocolFilter !== "all" || formatFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your search terms or filters"
                : "Get started by creating your first communication policy"}
            </p>
            {!searchTerm && protocolFilter === "all" && formatFilter === "all" && statusFilter === "all" && (
              <Button onClick={() => setShowAddModal(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Policy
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
                        selectedIds.length === filteredAndSortedPolicies.length &&
                        filteredAndSortedPolicies.length > 0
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
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("protocol")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Protocol <SortIcon column="protocol" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("messageFormat")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Format <SortIcon column="messageFormat" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[120px]">Topic</TableHead>
                  {!hiddenColumns.includes("groupName") && (
                    <TableHead className="min-w-[140px]">
                      <button
                        onClick={() => handleSort("groupName")}
                        className="flex items-center gap-2 hover:text-foreground transition-colors"
                      >
                        Group Name <SortIcon column="groupName" />
                      </button>
                    </TableHead>
                  )}
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("linkedItems")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Linked Items <SortIcon column="linkedItems" />
                    </button>
                  </TableHead>
                  <TableHead className="min-w-[100px]">
                    <button
                      onClick={() => handleSort("status")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Status <SortIcon column="status" />
                    </button>
                  </TableHead>
                  {!hiddenColumns.includes("firmware") && (
                    <TableHead className="min-w-[100px]">Firmware</TableHead>
                  )}
                  {!hiddenColumns.includes("version") && (
                    <TableHead className="min-w-[100px]">Version</TableHead>
                  )}
                  {!hiddenColumns.includes("itemType") && (
                    <TableHead className="min-w-[140px]">Item Type</TableHead>
                  )}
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
                {paginatedPolicies.map((policy) => (
                  <TableRow key={policy.id} className="hover:bg-muted/50">
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.includes(policy.id)}
                        onCheckedChange={() => toggleSelectPolicy(policy.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Radio className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{policy.name}</p>
                          {!hiddenColumns.includes("description") && policy.description && (
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {policy.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {policy.protocol}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {getFormatBadge(policy.messageFormat)}
                    </TableCell>
                    <TableCell>
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{policy.topic}</code>
                    </TableCell>
                    {!hiddenColumns.includes("groupName") && (
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {policy.groupName}
                        </Badge>
                      </TableCell>
                    )}
                    <TableCell>
                      <span className="text-sm font-medium">{policy.linkedItems}</span>
                    </TableCell>
                    <TableCell>{getStatusBadge(policy.status)}</TableCell>
                    {!hiddenColumns.includes("firmware") && (
                      <TableCell>
                        {policy.firmwareControlled ? (
                          <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0">
                            <Cpu className="h-3 w-3 mr-1" />
                            Yes
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs">
                            No
                          </Badge>
                        )}
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("version") && (
                      <TableCell>
                        <code className="text-xs font-mono bg-muted px-2 py-1 rounded">{policy.version}</code>
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("itemType") && (
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {policy.itemType}
                        </Badge>
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("createdAt") && (
                      <TableCell className="text-muted-foreground text-sm">
                        {policy.createdAt}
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
                            setSelectedPolicy(policy)
                            setShowViewModal(true)
                          }}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            setSelectedPolicy(policy)
                            setShowEditModal(true)
                          }}>
                            Edit Policy
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => {
                              setSelectedPolicy(policy)
                              setShowDeleteModal(true)
                            }}
                          >
                            Deprecate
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
      <CreateCommPolicyModal 
        open={showAddModal} 
        onOpenChange={setShowAddModal} 
        onSuccess={handleCreatePolicy} 
      />

      {selectedPolicy && (
        <>
          <ViewCommPolicyModal
            open={showViewModal}
            onOpenChange={setShowViewModal}
            policy={selectedPolicy}
            onEdit={() => {
              setShowViewModal(false)
              setShowEditModal(true)
            }}
          />

          <EditCommPolicyModal
            open={showEditModal}
            onOpenChange={setShowEditModal}
            policy={selectedPolicy}
            onSuccess={handleEditPolicy}
          />

          <DeleteCommPolicyModal
            open={showDeleteModal}
            onOpenChange={setShowDeleteModal}
            policy={selectedPolicy}
            onSuccess={handleDeletePolicy}
          />
        </>
      )}

      {/* ✅ Bulk Delete Confirmation */}
      <ConfirmationDialog
        open={showBulkDeleteDialog}
        onOpenChange={setShowBulkDeleteDialog}
        title={`Deprecate ${selectedIds.length} Policy${selectedIds.length > 1 ? 's' : ''}`}
        description={`Are you sure you want to deprecate ${selectedIds.length} selected polic${selectedIds.length > 1 ? 'ies' : 'y'}? This will prevent new items from using these policies.`}
        confirmLabel="Deprecate"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleBulkDelete}
      />

      {/* Toast Notification */}
      {showToast && <Toast type={toastType} message={toastMessage} onClose={() => setShowToast(false)} />}
    </div>
  )
}