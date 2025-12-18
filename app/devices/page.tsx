"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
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
import { CreateDeviceModal } from "@/components/devices/create-device-modal"
import { ViewDeviceModal } from "@/components/devices/view-device-modal"
import { EditDeviceModal } from "@/components/devices/edit-device-modal"
import { useToast } from "@/hooks/use-toast"

const mockDevices = [
  {
    id: "1",
    name: "Sensor-Plant-A-001",
    serialNumber: "SN-TS100-2025-001",
    itemType: "Industrial Temperature Sensor",
    connectionType: "MQTT",
    status: "Active",
    project: "Manufacturing Plant A",
    address: "Building 12, Bay 3, San Jose, CA",
    lastSeen: "2 mins ago",
    createdAt: "2025-01-10",
  },
  {
    id: "2",
    name: "Meter-Office-B-045",
    serialNumber: "SN-EM200-2025-045",
    itemType: "Smart Energy Meter",
    connectionType: "HTTP",
    status: "Pending Activation",
    project: "Office Complex B",
    address: "Floor 5, Suite 502, New York, NY",
    lastSeen: "Never",
    createdAt: "2025-01-15",
  },
  {
    id: "3",
    name: "Sensor-Warehouse-C-012",
    serialNumber: "SN-TS100-2025-012",
    itemType: "Industrial Temperature Sensor",
    connectionType: "MQTT",
    status: "Suspended",
    project: "Warehouse C",
    address: "Aisle 8, Zone C, Chicago, IL",
    lastSeen: "3 days ago",
    createdAt: "2025-01-08",
  },
]

export default function DevicesPage() {
  const { toast } = useToast()

  const [devices, setDevices] = useState(mockDevices)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [itemTypeFilter, setItemTypeFilter] = useState("all")

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const [selectedDevice, setSelectedDevice] = useState<any>(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isViewOpen, setIsViewOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isBulkSuspendOpen, setIsBulkSuspendOpen] = useState(false)

  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      const matchesSearch =
        device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        device.serialNumber.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesStatus = statusFilter === "all" || device.status === statusFilter
      const matchesItemType = itemTypeFilter === "all" || device.itemType === itemTypeFilter

      return matchesSearch && matchesStatus && matchesItemType
    })
  }, [devices, searchQuery, statusFilter, itemTypeFilter])

  const totalItems = filteredDevices.length
  const totalPages = Math.ceil(totalItems / pageSize)
  const paginatedDevices = filteredDevices.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredDevices.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(filteredDevices.map((d) => d.id))
    }
  }

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleBulkSuspend = () => {
    setDevices((prev) =>
      prev.map((d) => (selectedIds.includes(d.id) ? { ...d, status: "Suspended" } : d)),
    )

    toast({
      title: "Devices Suspended",
      description: `${selectedIds.length} device(s) suspended successfully.`,
    })

    setSelectedIds([])
    setIsBulkSuspendOpen(false)
  }

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      Active: "bg-gradient-to-r from-green-500 to-emerald-500 text-white",
      "Pending Activation": "bg-gradient-to-r from-yellow-400 to-amber-500 text-white",
      "Credentials Issued": "bg-gradient-to-r from-blue-400 to-sky-500 text-white",
      Suspended: "bg-gradient-to-r from-pink-500 to-rose-500 text-white",
      Decommissioned: "bg-muted text-muted-foreground",
    }
    return <Badge className={styles[status]}>{status}</Badge>
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Devices</h1>
          <p className="text-muted-foreground">Manage device instances and their lifecycle</p>
        </div>
        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <Button variant="destructive" onClick={() => setIsBulkSuspendOpen(true)}>
              <Trash2 className="mr-2 h-4 w-4" />
              Suspend ({selectedIds.length})
            </Button>
          )}
          <Button variant="outline" asChild>
            <Link href="/devices/bulk">Bulk Onboarding</Link>
          </Button>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Device
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or serial number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Pending Activation">Pending Activation</SelectItem>
            <SelectItem value="Credentials Issued">Credentials Issued</SelectItem>
            <SelectItem value="Suspended">Suspended</SelectItem>
            <SelectItem value="Decommissioned">Decommissioned</SelectItem>
          </SelectContent>
        </Select>

        <Select value={itemTypeFilter} onValueChange={setItemTypeFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Item Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Item Types</SelectItem>
            <SelectItem value="Industrial Temperature Sensor">Industrial Temperature Sensor</SelectItem>
            <SelectItem value="Smart Energy Meter">Smart Energy Meter</SelectItem>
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
                  checked={selectedIds.length === filteredDevices.length && filteredDevices.length > 0}
                  onCheckedChange={toggleSelectAll}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Serial</TableHead>
              <TableHead>Item Type</TableHead>
              <TableHead>Connection</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Last Seen</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>

          <TableBody>
            {paginatedDevices.map((device) => (
              <TableRow key={device.id}>
                <TableCell>
                  <Checkbox
                    checked={selectedIds.includes(device.id)}
                    onCheckedChange={() => toggleSelectOne(device.id)}
                  />
                </TableCell>
                <TableCell className="font-medium">{device.name}</TableCell>
                <TableCell>
                  <code className="rounded bg-muted px-2 py-1 text-xs">{device.serialNumber}</code>
                </TableCell>
                <TableCell>{device.itemType}</TableCell>
                <TableCell>
                  <Badge variant="outline">{device.connectionType}</Badge>
                </TableCell>
                <TableCell>{getStatusBadge(device.status)}</TableCell>
                <TableCell>{device.project}</TableCell>
                <TableCell className="text-muted-foreground">{device.lastSeen}</TableCell>
                <TableCell className="text-muted-foreground">{device.createdAt}</TableCell>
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
                          setSelectedDevice(device)
                          setIsViewOpen(true)
                        }}
                      >
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedDevice(device)
                          setIsEditOpen(true)
                        }}
                      >
                        Edit Device
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={`/devices/${device.id}/provisioning`}>Provisioning Status</Link>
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
      <CreateDeviceModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSuccess={(newDevice) => {
          setDevices((prev) => [...prev, newDevice])
          toast({
            title: "Device Created",
            description: `${newDevice.name} has been created successfully.`,
          })
        }}
      />

      {selectedDevice && (
        <>
          <ViewDeviceModal
            open={isViewOpen}
            onOpenChange={setIsViewOpen}
            device={selectedDevice}
            onEdit={() => {
              setIsViewOpen(false)
              setIsEditOpen(true)
            }}
          />

          <EditDeviceModal
            open={isEditOpen}
            onOpenChange={setIsEditOpen}
            device={selectedDevice}
            onSuccess={(updatedDevice) => {
              setDevices((prev) =>
                prev.map((d) => (d.id === updatedDevice.id ? updatedDevice : d)),
              )
              toast({
                title: "Device Updated",
                description: "Changes have been saved successfully.",
              })
            }}
          />
        </>
      )}

      {/* Bulk confirmation */}
      <ConfirmationDialog
        open={isBulkSuspendOpen}
        onOpenChange={setIsBulkSuspendOpen}
        title="Suspend Devices"
        description={`Are you sure you want to suspend ${selectedIds.length} device(s)?`}
        confirmLabel="Suspend"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleBulkSuspend}
      />
    </div>
  )
}
