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
import { MoreVertical, Plus, Search, Trash2 } from "lucide-react"
import { CreateMsgPolicyModal } from "@/components/msg-policies/create-msg-policy-modal"
import { ViewMsgPolicyModal } from "@/components/msg-policies/view-msg-policy-modal"
import { EditMsgPolicyModal } from "@/components/msg-policies/edit-msg-policy-modal"
import { DeleteMsgPolicyModal } from "@/components/msg-policies/delete-msg-policy-modal"
import { useToast } from "@/hooks/use-toast"

const mockMsgPolicies = [
  {
    id: "1",
    name: "Standard Telemetry v1",
    itemTypes: ["Industrial Temperature Sensor"],
    commPolicy: "MQTT over TLS",
    status: "Active",
    version: "v1.0",
    messageType: "Telemetry",
    linkedDevices: 120,
    createdAt: "2025-01-08 10:00",
  },
  {
    id: "2",
    name: "Energy Metrics v2",
    itemTypes: ["Smart Energy Meter"],
    commPolicy: "HTTP Push",
    status: "Active",
    version: "v2.0",
    messageType: "Telemetry",
    linkedDevices: 85,
    createdAt: "2025-01-10 14:30",
  },
  {
    id: "3",
    name: "Command Protocol v1",
    itemTypes: ["Industrial Temperature Sensor"],
    commPolicy: "MQTT over TLS",
    status: "Draft",
    version: "v1.0",
    messageType: "Command",
    linkedDevices: 0,
    createdAt: "2025-01-15 09:00",
  },
]

export default function MsgPoliciesPage() {
  const { toast } = useToast()

  const [policies, setPolicies] = useState(mockMsgPolicies)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [selectedPolicy, setSelectedPolicy] = useState<any>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [isBulkDeprecateOpen, setIsBulkDeprecateOpen] = useState(false)

  const filteredPolicies = useMemo(() => {
    return policies.filter((policy) => {
      const matchesSearch =
        policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        policy.itemTypes.some((it: string) => it.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesStatus = statusFilter === "all" || policy.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [policies, searchQuery, statusFilter])

  const totalItems = filteredPolicies.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedPolicies = filteredPolicies.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredPolicies.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredPolicies.map((p) => p.id))
    }
  }

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleBulkDeprecate = () => {
    setPolicies((prev) =>
      prev.map((p) => (selectedIds.includes(p.id) ? { ...p, status: "Deprecated" } : p)),
    )

    toast({
      title: "Policies Deprecated",
      description: `${selectedIds.length} messaging policy(s) deprecated.`,
    })

    setSelectedIds([])
    setIsBulkDeprecateOpen(false)
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      Active: "bg-gradient-to-r from-green-500 to-emerald-500 text-white",
      Draft: "bg-gradient-to-r from-yellow-400 to-amber-500 text-white",
      Deprecated: "bg-gradient-to-r from-pink-500 to-rose-500 text-white",
    }
    return <Badge className={styles[status]}>{status}</Badge>
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Messaging Policies</h1>
          <p className="text-muted-foreground">Define message interpretation and payload semantics</p>
        </div>
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <Button variant="destructive" onClick={() => setIsBulkDeprecateOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Deprecate ({selectedIds.length})
            </Button>
          )}
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Policy
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or item type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="Deprecated">Deprecated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={selectedIds.length === filteredPolicies.length && filteredPolicies.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Item Types</TableHead>
              <TableHead>Comm Policy</TableHead>
              <TableHead>Message Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Version</TableHead>
              <TableHead>Devices</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>

          <TableBody>
            {paginatedPolicies.map((policy) => (
              <TableRow key={policy.id}>
                <TableCell>
                  <Checkbox
                    checked={selectedIds.includes(policy.id)}
                    onCheckedChange={() => toggleSelectOne(policy.id)}
                  />
                </TableCell>
                <TableCell className="font-medium">{policy.name}</TableCell>
                <TableCell className="text-sm">
                  {policy.itemTypes.map((it) => (
                    <div key={it}>{it}</div>
                  ))}
                </TableCell>
                <TableCell>{policy.commPolicy}</TableCell>
                <TableCell>
                  <Badge variant="outline">{policy.messageType}</Badge>
                </TableCell>
                <TableCell>{getStatusBadge(policy.status)}</TableCell>
                <TableCell>
                  <code className="rounded bg-muted px-2 py-1 text-xs">{policy.version}</code>
                </TableCell>
                <TableCell>{policy.linkedDevices}</TableCell>
                <TableCell className="text-muted-foreground">{policy.createdAt}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedPolicy(policy)
                          setIsViewOpen(true)
                        }}
                      >
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedPolicy(policy)
                          setIsEditOpen(true)
                        }}
                      >
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => {
                          setSelectedPolicy(policy)
                          setIsDeleteOpen(true)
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

      {/* Modals */}
      <CreateMsgPolicyModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={(newPolicy) => {
          setPolicies((prev) => [...prev, newPolicy])
          toast({
            title: "Policy Created",
            description: `${newPolicy.name} has been created successfully.`,
          })
        }}
      />

      {selectedPolicy && (
        <>
          <ViewMsgPolicyModal
            open={isViewOpen}
            onOpenChange={setIsViewOpen}
            policy={selectedPolicy}
            onEdit={() => {
              setIsViewOpen(false)
              setIsEditOpen(true)
            }}
          />

          <EditMsgPolicyModal
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
            policy={selectedPolicy}
            onSuccess={(updatedPolicy) => {
              setPolicies((prev) =>
                prev.map((p) => (p.id === updatedPolicy.id ? updatedPolicy : p)),
              )
              toast({
                title: "Policy Updated",
                description: "Changes have been saved successfully.",
              })
            }}
          />

          <DeleteMsgPolicyModal
            open={isDeleteOpen}
            onOpenChange={setIsDeleteOpen}
            policy={selectedPolicy}
            onSuccess={() => {
              setPolicies((prev) =>
                prev.map((p) => (p.id === selectedPolicy.id ? { ...p, status: "Deprecated" } : p)),
              )
              toast({
                title: "Policy Deprecated",
                description: "Messaging policy has been deprecated.",
              })
            }}
          />
        </>
      )}

      {/* Bulk confirmation */}
      <ConfirmationDialog
        open={isBulkDeprecateOpen}
        onOpenChange={setIsBulkDeprecateOpen}
        title="Deprecate Messaging Policies"
        description={`Are you sure you want to deprecate ${selectedIds.length} policy(s)?`}
        confirmLabel="Deprecate"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleBulkDeprecate}
      />
    </div>
  )
}
