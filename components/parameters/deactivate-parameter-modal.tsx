// /components/parameters/deactivate-parameter-modal.tsx
"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Trash2, Ban, Loader2, ShieldAlert } from "lucide-react"
import { parameterAPI } from "@/lib/parameter-api"
import { handleParameterAPIError } from "@/lib/parameter-api"
import type { UIParameter } from "@/lib/types"

interface DeactivateParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: UIParameter
  onConfirm: (success: boolean, action: "deactivate" | "delete", message?: string) => void
}

export default function DeactivateParameterModal({
  open,
  onOpenChange,
  parameter,
  onConfirm,
}: DeactivateParameterModalProps) {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [dependencies, setDependencies] = useState<any>(null)
  const [error, setError] = useState<string>("")
  const [linkedVendors, setLinkedVendors] = useState<any[]>([])

  const hasVendors = dependencies?.hasDependencies || parameter?.vendorCount > 0
  const canDelete = !hasVendors

  // ============================================
  // FETCH DEPENDENCIES ON OPEN
  // ============================================
  useEffect(() => {
    if (open && parameter) {
      fetchDependencies()
      fetchLinkedVendors()
    }
  }, [open, parameter])

  // ============================================
  // FETCH DEPENDENCY DATA
  // ============================================
  const fetchDependencies = async () => {
    try {
      setLoading(true)
      const response = await parameterAPI.checkDependencies(parameter.id)
      if (response.success && response.data) {
        setDependencies(response.data)
      } else {
        // Fallback to vendor count
        setDependencies({
          hasDependencies: parameter.vendorCount > 0,
          details: {
            vendors: parameter.vendorCount,
            vendor_parameters: 0
          }
        })
      }
    } catch (error) {
      console.error("Failed to fetch dependencies:", error)
      // Fallback to vendor count
      setDependencies({
        hasDependencies: parameter.vendorCount > 0,
        details: {
          vendors: parameter.vendorCount,
          vendor_parameters: 0
        }
      })
    } finally {
      setLoading(false)
    }
  }

  // ============================================
  // FETCH LINKED VENDORS
  // ============================================
  const fetchLinkedVendors = async () => {
    try {
      const response = await parameterAPI.getLinkedVendors(parameter.id)
      if (response.success && response.data?.vendors) {
        setLinkedVendors(response.data.vendors)
      }
    } catch (error) {
      console.error("Failed to fetch linked vendors:", error)
      // Keep empty array - we'll still show vendor count
    }
  }

  // ============================================
  // HANDLE DEACTIVATE ACTION - FIXED
  // ============================================
  const handleDeactivate = async () => {
    try {
      setSubmitting(true)
      setError("")

      console.log("[DEACTIVATE_MODAL] Starting deactivation...")

      const response = await parameterAPI.deactivateParameter(parameter.id)
      
      console.log("[DEACTIVATE_MODAL] Deactivate response:", response)
      
      if (response.success) {
        console.log("[DEACTIVATE_MODAL] Deactivation successful")
        
        // CRITICAL FIX: Call parent handler FIRST
        onConfirm(true, "deactivate", "Parameter deactivated successfully")
        
        // Then close modal after short delay
        setTimeout(() => {
          onOpenChange(false)
        }, 500)
      } else {
        console.error("[DEACTIVATE_MODAL] Deactivation failed:", response.message)
        setError(response.message || "Failed to deactivate parameter")
      }
    } catch (error: any) {
      console.error("[DEACTIVATE_MODAL] Deactivate error:", error)
      const errorMessage = handleParameterAPIError(error)
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  // ============================================
  // HANDLE DELETE ACTION - FIXED
  // ============================================
  const handleDelete = async () => {
    try {
      setSubmitting(true)
      setError("")

      console.log("[DEACTIVATE_MODAL] Starting deletion...")

      const response = await parameterAPI.deleteParameter(parameter.id, true) // true = permanent delete
      
      console.log("[DEACTIVATE_MODAL] Delete response:", response)
      
      if (response.success) {
        console.log("[DEACTIVATE_MODAL] Deletion successful")
        
        // CRITICAL FIX: Call parent handler FIRST
        onConfirm(true, "delete", "Parameter deleted successfully")
        
        // Then close modal after short delay
        setTimeout(() => {
          onOpenChange(false)
        }, 500)
      } else {
        console.error("[DEACTIVATE_MODAL] Deletion failed:", response.message)
        setError(response.message || "Failed to delete parameter")
      }
    } catch (error: any) {
      console.error("[DEACTIVATE_MODAL] Delete error:", error)
      const errorMessage = handleParameterAPIError(error)
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  // ============================================
  // HANDLE DIALOG CLOSE
  // ============================================
  const handleDialogChange = (open: boolean) => {
    // Only allow closing if not submitting
    if (!open && submitting) {
      return
    }
    
    if (!open) {
      // Reset state when closing
      setError("")
      setSubmitting(false)
      setDependencies(null)
      setLinkedVendors([])
    }
    onOpenChange(open)
  }

  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            {canDelete ? "Delete Parameter" : "Deactivate Parameter"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Error Alert */}
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-sm text-muted-foreground">Checking dependencies...</span>
            </div>
          ) : (
            <>
              {/* Parameter Info */}
              <div className="p-3 bg-muted rounded-lg">
                <p className="font-semibold">{parameter.name}</p>
                <code className="text-sm font-mono text-muted-foreground">{parameter.key}</code>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant={parameter.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                    {parameter.status === 'active' ? 'Active' : 'Inactive'}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {parameter.dataType}
                  </Badge>
                </div>
              </div>

              {/* Warning Message */}
              {hasVendors ? (
                <Alert variant="destructive">
                  <ShieldAlert className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    This parameter is used by <strong>{dependencies?.details?.vendors || parameter.vendorCount} vendor(s)</strong>. 
                    Deletion is not allowed. Deactivation is recommended to preserve data integrity.
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    This parameter is not linked to any vendors. It can be safely deleted.
                  </AlertDescription>
                </Alert>
              )}

              {/* Impact Information */}
              <div className="space-y-2">
                <p className="text-sm font-semibold">Impact:</p>
                {hasVendors ? (
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>• Parameter will be marked as inactive</p>
                    <p>• {dependencies?.details?.vendors || parameter.vendorCount} vendor integration(s) will be preserved</p>
                    <p>• Can be reactivated later if needed</p>
                    <p>• Full audit trail maintained</p>
                    <p>• Will not appear in active parameter lists</p>
                  </div>
                ) : (
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>• Parameter will be permanently removed from the system</p>
                    <p>• This action cannot be undone</p>
                    <p>• No vendor integrations will be affected</p>
                    <p>• All associated data will be deleted</p>
                    <p>• Audit trail will remain for compliance</p>
                  </div>
                )}
              </div>

              {/* Linked Vendors (if any) */}
              {hasVendors && linkedVendors.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-semibold">Linked Vendors:</p>
                  <div className="flex flex-wrap gap-2">
                    {linkedVendors.slice(0, 3).map((vendor: any) => (
                      <Badge key={vendor.id} variant="outline" className="text-xs">
                        {vendor.name}
                      </Badge>
                    ))}
                    {linkedVendors.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{linkedVendors.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>
              )}

              {/* Dependency Details */}
              {dependencies && (
                <div className="text-xs text-muted-foreground p-2 bg-muted/30 rounded">
                  <p>
                    Found {dependencies.details?.vendors || 0} vendor link(s) and {dependencies.details?.vendor_parameters || 0} mapping(s)
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button 
            variant="outline" 
            onClick={() => handleDialogChange(false)} 
            className="w-full sm:w-auto"
            disabled={submitting || loading}
          >
            Cancel
          </Button>
          
          {hasVendors ? (
            <Button 
              variant="destructive" 
              onClick={handleDeactivate} 
              className="gap-2 w-full sm:w-auto"
              disabled={submitting || loading}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deactivating...
                </>
              ) : (
                <>
                  <Ban className="h-4 w-4" />
                  Deactivate Parameter
                </>
              )}
            </Button>
          ) : (
            <Button 
              variant="destructive" 
              onClick={handleDelete} 
              className="gap-2 w-full sm:w-auto"
              disabled={submitting || loading}
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Parameter
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}