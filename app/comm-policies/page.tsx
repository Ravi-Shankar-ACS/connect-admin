"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Plus,
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  Edit2,
  Trash2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Columns3,
  Radio,
  Loader2,
} from "lucide-react"
import { CreateCommPolicyModal } from "@/components/comm-policies/create-comm-policy-modal"
import { ViewCommPolicyModal } from "@/components/comm-policies/view-comm-policy-modal"
import { EditCommPolicyModal } from "@/components/comm-policies/edit-comm-policy-modal"
import { DeleteCommPolicyModal } from "@/components/comm-policies/delete-comm-policy-modal"
import { commPolicyAPI, type CommPolicy } from "@/lib/comm-policy-api"

type ToastType = "success" | "error"

export default function CommunicationPoliciesPage() {
  // ============================================================================
  // STATE
  // ============================================================================
  const [policies, setPolicies] = useState<CommPolicy[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPolicy, setSelectedPolicy] = useState<CommPolicy | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [hiddenColumns, setHiddenColumns] = useState<string[]>([])
  const [sortConfig, setSortConfig] = useState<{
    key: string
    direction: "asc" | "desc" | null
  }>({ key: "", direction: null })
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  
  // Toast
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [toastType, setToastType] = useState<ToastType>("success")

  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false)

  // Filters
  const [protocolFilter, setProtocolFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [formatFilter, setFormatFilter] = useState("all")

  // ============================================================================
  // LOAD POLICIES FROM API
  // ============================================================================
  useEffect(() => {
    loadPolicies()
  }, [currentPage, pageSize, protocolFilter, statusFilter, searchTerm, sortConfig])

  const loadPolicies = async () => {
    try {
      setLoading(true)
      const result = await commPolicyAPI.getAllPolicies({
        page: currentPage,
        limit: pageSize,
        protocol: protocolFilter !== 'all' ? protocolFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: searchTerm || undefined,
        sortBy: sortConfig.key || undefined,
        sortOrder: sortConfig.direction || undefined,
      })
      
      setPolicies(result.policies)
      setTotalPages(result.pagination.totalPages)
      setTotalCount(result.pagination.total)
    } catch (error: any) {
      console.error('Failed to load policies:', error)
      showToastMessage('Failed to load communication policies', 'error')
    } finally {
      setLoading(false)
    }
  }

  // ============================================================================
  // HELPER FUNCTIONS
  // ============================================================================
  const showToastMessage = (message: string, type: ToastType = "success") => {
    setToastMessage(message)
    setToastType(type)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  // ============================================================================
  // SORTING
  // ============================================================================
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

  const SortIcon = ({ column }: { column: string }) => {
    if (sortConfig.key !== column || !sortConfig.direction) {
      return <ArrowUpDown className="h-4 w-4 opacity-50" />
    }
    return sortConfig.direction === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
  }

  // ============================================================================
  // CLIENT-SIDE FILTERING (for format filter only, as backend doesn't support it)
  // ============================================================================
  const filteredPolicies = useMemo(() => {
    if (formatFilter === "all") return policies
    return policies.filter(p => p.messageFormat === formatFilter)
  }, [policies, formatFilter])

  // ============================================================================
  // EXPORT
  // ============================================================================
  const handleExport = () => {
    const csv = [
      ["Name", "Protocol", "Message Format", "Topic", "Group", "Status", "Linked Items", "Created"],
      ...filteredPolicies.map((p) => [
        p.name,
        p.protocol,
        p.messageFormat,
        p.topic || '',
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

  // ============================================================================
  // SELECTION
  // ============================================================================
  const toggleSelectAll = () => {
    if (selectedIds.length === filteredPolicies.length && filteredPolicies.length > 0) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredPolicies.map((p) => p.id))
    }
  }

  const toggleSelectPolicy = (policyId: string) => {
    setSelectedIds((prev) =>
      prev.includes(policyId) ? prev.filter((id) => id !== policyId) : [...prev, policyId]
    )
  }

  // ============================================================================
  // COLUMN VISIBILITY
  // ============================================================================
  const toggleColumn = (column: string) => {
    setHiddenColumns((prev) => (prev.includes(column) ? prev.filter((c) => c !== column) : [...prev, column]))
  }

  // ============================================================================
  // CRUD HANDLERS
  // ============================================================================
  const handleCreatePolicy = async (newPolicyData: Partial<CommPolicy>) => {
    try {
      const createdPolicy = await commPolicyAPI.createPolicy(newPolicyData)
      showToastMessage(`Communication Policy "${createdPolicy.name}" created successfully`, "success")
      setShowAddModal(false)
      loadPolicies() // Reload list
    } catch (error: any) {
      console.error('Failed to create policy:', error)
      showToastMessage(error.message || 'Failed to create communication policy', 'error')
    }
  }

  const handleEditPolicy = async (updatedPolicyData: Partial<CommPolicy>) => {
    if (!selectedPolicy) return
    
    try {
      const updatedPolicy = await commPolicyAPI.updatePolicy(selectedPolicy.id, updatedPolicyData)
      showToastMessage(`Communication Policy "${updatedPolicy.name}" updated successfully`, "success")
      setShowEditModal(false)
      setSelectedPolicy(null)
      loadPolicies() // Reload list
    } catch (error: any) {
      console.error('Failed to update policy:', error)
      showToastMessage(error.message || 'Failed to update communication policy', 'error')
    }
  }

  const handleDeletePolicy = async (action: "delete" | "deprecate") => {
    if (!selectedPolicy) return
    
    try {
      if (action === "delete") {
        await commPolicyAPI.deletePolicy(selectedPolicy.id)
        showToastMessage(`Policy "${selectedPolicy.name}" deleted successfully`, "success")
      } else {
        await commPolicyAPI.deprecatePolicy(selectedPolicy.id)
        showToastMessage(`Policy "${selectedPolicy.name}" deprecated successfully`, "success")
      }
      
      setShowDeleteModal(false)
      setSelectedPolicy(null)
      loadPolicies() // Reload list
    } catch (error: any) {
      console.error(`Failed to ${action} policy:`, error)
      showToastMessage(error.message || `Failed to ${action} communication policy`, 'error')
    }
  }

  const handleBulkDeprecate = async () => {
    if (selectedIds.length === 0) return
    
    try {
      await commPolicyAPI.bulkDeprecate(selectedIds)
      showToastMessage(`${selectedIds.length} policies deprecated successfully`, "success")
      setSelectedIds([])
      setShowBulkDeleteDialog(false)
      loadPolicies() // Reload list
    } catch (error: any) {
      console.error('Failed to bulk deprecate:', error)
      showToastMessage(error.message || 'Failed to deprecate policies', 'error')
    }
  }

  // ============================================================================
  // VIEW/EDIT/DELETE ACTIONS
  // ============================================================================
  const handleViewPolicy = (policy: CommPolicy) => {
    setSelectedPolicy(policy)
    setShowViewModal(true)
  }

  const handleEditPolicyClick = (policy: CommPolicy) => {
    setSelectedPolicy(policy)
    setShowEditModal(true)
  }

  const handleDeletePolicyClick = (policy: CommPolicy) => {
    setSelectedPolicy(policy)
    setShowDeleteModal(true)
  }

  // ============================================================================
  // RENDER
  // ============================================================================
  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Toast Notification */}
      {showToast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg ${
            toastType === "success"
              ? "bg-green-500 text-white"
              : "bg-red-500 text-white"
          }`}
        >
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Communication Policies</h1>
          <p className="text-muted-foreground">
            Manage transport-level device connectivity configurations
          </p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Policy
        </Button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search policies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={protocolFilter} onValueChange={setProtocolFilter}>
          <SelectTrigger className="w-[180px]">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Protocol" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Protocols</SelectItem>
            <SelectItem value="MQTT">MQTT</SelectItem>
            <SelectItem value="HTTP">HTTP</SelectItem>
            <SelectItem value="WEBSOCKET">WebSocket</SelectItem>
            <SelectItem value="TCP">TCP</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="Deprecated">Deprecated</SelectItem>
          </SelectContent>
        </Select>

        <Select value={formatFilter} onValueChange={setFormatFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Formats</SelectItem>
            <SelectItem value="JSON">JSON</SelectItem>
            <SelectItem value="ARRAY">ARRAY</SelectItem>
          </SelectContent>
        </Select>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Columns3 className="h-4 w-4" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuCheckboxItem
              checked={!hiddenColumns.includes("protocol")}
              onCheckedChange={() => toggleColumn("protocol")}
            >
              Protocol
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={!hiddenColumns.includes("messageFormat")}
              onCheckedChange={() => toggleColumn("messageFormat")}
            >
              Format
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={!hiddenColumns.includes("topic")}
              onCheckedChange={() => toggleColumn("topic")}
            >
              Topic
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={!hiddenColumns.includes("groupName")}
              onCheckedChange={() => toggleColumn("groupName")}
            >
              Group Name
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant="outline" onClick={handleExport} className="gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <span className="text-sm font-medium">
            {selectedIds.length} policy(ies) selected
          </span>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setShowBulkDeleteDialog(true)}
          >
            Deprecate Selected
          </Button>
        </div>
      )}

      {/* Table */}
      <div className="border rounded-lg">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <input
                    type="checkbox"
                    checked={
                      selectedIds.length === filteredPolicies.length &&
                      filteredPolicies.length > 0
                    }
                    onChange={toggleSelectAll}
                    className="rounded"
                  />
                </TableHead>
                <TableHead className="min-w-[200px]">
                  <button
                    onClick={() => handleSort("name")}
                    className="flex items-center gap-2 hover:text-foreground transition-colors"
                  >
                    Name <SortIcon column="name" />
                  </button>
                </TableHead>
                {!hiddenColumns.includes("protocol") && (
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("protocol")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Protocol <SortIcon column="protocol" />
                    </button>
                  </TableHead>
                )}
                {!hiddenColumns.includes("messageFormat") && (
                  <TableHead className="min-w-[120px]">
                    <button
                      onClick={() => handleSort("messageFormat")}
                      className="flex items-center gap-2 hover:text-foreground transition-colors"
                    >
                      Format <SortIcon column="messageFormat" />
                    </button>
                  </TableHead>
                )}
                {!hiddenColumns.includes("topic") && (
                  <TableHead className="min-w-[120px]">Topic</TableHead>
                )}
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
                <TableHead className="min-w-[120px]">
                  <button
                    onClick={() => handleSort("createdAt")}
                    className="flex items-center gap-2 hover:text-foreground transition-colors"
                  >
                    Created <SortIcon column="createdAt" />
                  </button>
                </TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Loading policies...</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : filteredPolicies.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                    No communication policies found
                  </TableCell>
                </TableRow>
              ) : (
                filteredPolicies.map((policy) => (
                  <TableRow key={policy.id}>
                    <TableCell>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(policy.id)}
                        onChange={() => toggleSelectPolicy(policy.id)}
                        className="rounded"
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Radio className="h-4 w-4 text-blue-500" />
                        <span className="font-medium">{policy.name}</span>
                      </div>
                    </TableCell>
                    {!hiddenColumns.includes("protocol") && (
                      <TableCell>
                        <Badge variant="outline">{policy.protocol}</Badge>
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("messageFormat") && (
                      <TableCell>
                        <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0">
                          {policy.messageFormat}
                        </Badge>
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("topic") && (
                      <TableCell>
                        <span className="text-sm text-muted-foreground">
                          {policy.topic || policy.centricType}
                        </span>
                      </TableCell>
                    )}
                    {!hiddenColumns.includes("groupName") && (
                      <TableCell>
                        <span className="text-sm">{policy.groupName}</span>
                      </TableCell>
                    )}
                    <TableCell>
                      <Badge variant="secondary">{policy.linkedItems}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={policy.status === "Active" ? "default" : "secondary"}
                        className={
                          policy.status === "Active"
                            ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0"
                            : policy.status === "Draft"
                              ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                              : "bg-gradient-to-r from-gray-500 to-slate-500 text-white border-0"
                        }
                      >
                        {policy.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {policy.createdAt}
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleViewPolicy(policy)}>
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEditPolicyClick(policy)}>
                            <Edit2 className="h-4 w-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDeletePolicyClick(policy)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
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
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-4 border-t">
          <div className="text-sm text-muted-foreground">
            Showing {filteredPolicies.length} of {totalCount} policies
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1 || loading}
            >
              Previous
            </Button>
            <span className="text-sm">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || loading}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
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
            onConfirm={handleDeletePolicy}
          />
        </>
      )}

      {/* Bulk Delete Confirmation Dialog */}
      {showBulkDeleteDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-2">Deprecate Selected Policies</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Are you sure you want to deprecate {selectedIds.length} selected policy(ies)?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowBulkDeleteDialog(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleBulkDeprecate}
              >
                Deprecate All
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}