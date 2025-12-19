// /components/parameters/view-vendors-modal.tsx
"use client"

import { useState, useEffect, useCallback } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ExternalLink, Loader2, Info, AlertTriangle, RefreshCw } from "lucide-react"
import { parameterAPI } from "@/lib/parameter-api"
import { formatDateForUI } from "@/lib/types"
import type { UIParameter } from "@/lib/types"

interface ViewVendorsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: UIParameter | null
}

interface LinkedVendor {
  id: string
  name: string
  code: string
  status: string
  linked_at: string
  is_required?: boolean
  default_value?: any
  validation_rules?: any
  display_order?: number
}

export default function ViewVendorsModal({ open, onOpenChange, parameter }: ViewVendorsModalProps) {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [linkedVendors, setLinkedVendors] = useState<LinkedVendor[]>([])
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState<string>("")

  // ============================================
  // FETCH LINKED VENDORS
  // ============================================
  const fetchLinkedVendors = useCallback(async () => {
    if (!parameter?.id) {
      setError("No parameter selected")
      return
    }

    try {
      setLoading(true)
      setError("")
      setSuccess("")

      const response = await parameterAPI.getLinkedVendors(parameter.id)
      
      console.log("Linked vendors response:", response) // Debug log
      
      if (response.success && response.data?.vendors) {
        setLinkedVendors(response.data.vendors)
        if (response.data.vendors.length === 0) {
          setError("No vendors linked to this parameter")
        }
      } else if (response.message) {
        setError(response.message)
      } else {
        setLinkedVendors([])
        setError("No vendors linked to this parameter")
      }
    } catch (error: any) {
      console.error("Fetch linked vendors error:", error)
      setError("An error occurred while loading vendor data")
      setLinkedVendors([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [parameter?.id])

  // ============================================
  // EFFECTS
  // ============================================
  useEffect(() => {
    if (open && parameter?.id) {
      fetchLinkedVendors()
    } else {
      // Reset state when modal closes
      setLinkedVendors([])
      setError("")
      setSuccess("")
    }
  }, [open, parameter?.id, fetchLinkedVendors])

  // ============================================
  // HELPER FUNCTIONS
  // ============================================
  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return (
          <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0">
            Active
          </Badge>
        )
      case 'inactive':
        return (
          <Badge className="bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0">
            Inactive
          </Badge>
        )
      case 'pending':
        return (
          <Badge variant="secondary" className="bg-amber-500 text-white border-0">
            Pending
          </Badge>
        )
      default:
        return (
          <Badge variant="outline" className="text-xs">
            {status || 'Unknown'}
          </Badge>
        )
    }
  }

  const formatLinkedAt = (dateString: string) => {
    try {
      return formatDateForUI(dateString)
    } catch {
      return dateString || 'Unknown'
    }
  }

  const handleViewVendor = (vendorId: string) => {
    // Navigate to vendor details page
    window.open(`/vendors/${vendorId}`, '_blank')
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchLinkedVendors()
  }

  const handleExportCSV = () => {
    if (linkedVendors.length === 0) return

    const csv = [
      ['Vendor Name', 'Code', 'Status', 'Linked At', 'Required', 'Custom Validation', 'Display Order'],
      ...linkedVendors.map(v => [
        v.name,
        v.code || "N/A",
        v.status,
        v.linked_at,
        v.is_required ? 'Yes' : 'No',
        v.validation_rules ? 'Yes' : 'No',
        v.display_order || '0'
      ])
    ].map(row => row.join(',')).join('\n')
    
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `vendors-using-${parameter?.key || 'parameter'}.csv`
    a.click()
  }

  // Clear messages after 3 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("")
        setSuccess("")
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [error, success])

  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* HEADER */}
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">Vendors Using: {parameter.name}</DialogTitle>
              <p className="text-sm text-muted-foreground">
                Parameter Key: <code className="ml-1 bg-muted px-2 py-1 rounded text-xs">{parameter.key}</code>
              </p>
            </div>
            <Badge variant="outline" className="text-sm">
              {linkedVendors.length} linked vendor{linkedVendors.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </DialogHeader>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 min-h-0 overflow-hidden px-6 py-4">
          {/* Error Alert */}
          {error && (
            <Alert variant={error.includes("No vendors linked") ? "default" : "destructive"} className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Success Alert */}
          {success && (
            <Alert className="mb-4 bg-green-50 border-green-200">
              <Info className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-700">{success}</AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mb-3" />
              <p className="text-muted-foreground">Loading vendor data...</p>
            </div>
          ) : linkedVendors.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full">
              <Info className="h-12 w-12 text-muted-foreground mb-3" />
              <h3 className="text-lg font-medium mb-1">No Vendors Linked</h3>
              <p className="text-muted-foreground text-center max-w-md mb-6">
                This parameter is not currently linked to any vendors.
                You can link it to vendors from the Edit Parameter screen.
              </p>
              <Button 
                variant="outline" 
                onClick={handleRefresh}
                disabled={refreshing}
              >
                {refreshing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Checking...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Check Again
                  </>
                )}
              </Button>
            </div>
          ) : (
            <>
              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-muted/30 p-4 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Active Vendors</p>
                  <p className="text-2xl font-bold">
                    {linkedVendors.filter(v => v.status?.toLowerCase() === 'active').length}
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Required</p>
                  <p className="text-2xl font-bold">
                    {linkedVendors.filter(v => v.is_required).length}
                  </p>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Custom Rules</p>
                  <p className="text-2xl font-bold">
                    {linkedVendors.filter(v => v.validation_rules).length}
                  </p>
                </div>
              </div>

              {/* Vendors Table */}
              <div className="h-[400px] border border-border rounded-lg overflow-hidden">
                <div className="overflow-y-auto h-full">
                  <Table>
                    <TableHeader className="sticky top-0 bg-background">
                      <TableRow>
                        <TableHead className="min-w-[180px]">Vendor Name</TableHead>
                        <TableHead className="min-w-[100px]">Code</TableHead>
                        <TableHead className="min-w-[100px]">Status</TableHead>
                        <TableHead className="min-w-[120px]">Linked At</TableHead>
                        <TableHead className="min-w-[100px]">Required</TableHead>
                        <TableHead className="w-[50px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {linkedVendors.map((vendor) => (
                        <TableRow key={vendor.id} className="hover:bg-muted/50">
                          <TableCell className="font-medium">
                            <div>
                              <p className="font-medium">{vendor.name}</p>
                              {vendor.validation_rules && (
                                <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                                  Custom rules applied
                                </p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                              {vendor.code || "N/A"}
                            </code>
                          </TableCell>
                          <TableCell>
                            {getStatusBadge(vendor.status)}
                          </TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {formatLinkedAt(vendor.linked_at)}
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={vendor.is_required ? "default" : "outline"} 
                              className={`text-xs ${vendor.is_required ? "bg-blue-500 text-white border-0" : ""}`}
                            >
                              {vendor.is_required ? "Required" : "Optional"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8"
                              onClick={() => handleViewVendor(vendor.id)}
                              title="View vendor details"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
              
              {/* Summary info at bottom */}
              <div className="text-sm text-muted-foreground pt-4 mt-4 border-t">
                <div className="flex justify-between items-center">
                  <div>
                    Showing {linkedVendors.length} vendor{linkedVendors.length !== 1 ? 's' : ''}
                    <span className="ml-2">
                      • {linkedVendors.filter(v => v.status?.toLowerCase() === "active").length} active
                      • {linkedVendors.filter(v => v.status?.toLowerCase() === "inactive").length} inactive
                      • {linkedVendors.filter(v => v.status?.toLowerCase() === "pending").length} pending
                    </span>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Display Order</p>
                      <p className="font-medium">
                        {linkedVendors.filter(v => v.display_order && v.display_order > 0).length} set
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Default Values</p>
                      <p className="font-medium">
                        {linkedVendors.filter(v => v.default_value).length} customized
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* FOOTER */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              onClick={() => onOpenChange(false)}
              className="h-11"
              disabled={loading}
            >
              Close
            </Button>
            
            <div className="flex gap-2">
              <Button 
                variant="outline" 
                className="h-11"
                onClick={handleRefresh}
                disabled={loading || refreshing}
              >
                {refreshing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Refreshing...
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh
                  </>
                )}
              </Button>
              
              {linkedVendors.length > 0 && (
                <Button 
                  variant="default"
                  className="h-11 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                  onClick={handleExportCSV}
                >
                  Export CSV
                </Button>
              )}
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}