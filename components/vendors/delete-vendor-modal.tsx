"use client"

import { useState, useEffect } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Lock, Loader2 } from "lucide-react"
import { vendorAPI, handleAPIError } from "@/lib/vendor-api"

interface Vendor {
  id: string
  name: string
  devices: number
  parameters: number
}

interface DeleteVendorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vendor: Vendor
  onSuccess: (action: "delete" | "deactivate") => void
}

export function DeleteVendorModal({
  open,
  onOpenChange,
  vendor,
  onSuccess,
}: DeleteVendorModalProps) {
  const [dependencies, setDependencies] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isFetchingDeps, setIsFetchingDeps] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch dependencies when modal opens
  useEffect(() => {
    const fetchDependencies = async () => {
      if (!open || !vendor?.id) return
      
      setIsFetchingDeps(true)
      setError(null)
      
      try {
        const response = await vendorAPI.getVendorDependencies(vendor.id)
        
        if (response.success && response.data) {
          const depsData = response.data.dependencies || response.data
          setDependencies(depsData)
        } else {
          throw new Error(response.error || "Failed to fetch dependencies")
        }
      } catch (error: any) {
        console.error('Error fetching dependencies:', error)
        setError(handleAPIError(error))
        // Fallback to using vendor props if API fails
        setDependencies({
          hasDependencies: vendor.devices > 0 || vendor.parameters > 0,
          details: {
            devices: vendor.devices,
            parameters: vendor.parameters,
            syncs: 0
          }
        })
      } finally {
        setIsFetchingDeps(false)
      }
    }

    fetchDependencies()
  }, [open, vendor])

  const hasDevices = dependencies?.details?.devices > 0 || vendor.devices > 0
  const hasParameters = dependencies?.details?.parameters > 0 || vendor.parameters > 0
  const hasSyncs = dependencies?.details?.syncs > 0
  const hasDependencies = dependencies?.hasDependencies || hasDevices || hasParameters || hasSyncs

  const handleDeactivate = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await vendorAPI.deactivateVendor(vendor.id)
      
      if (response.success) {
        onSuccess("deactivate")
        onOpenChange(false)
      } else {
        throw new Error(response.error || "Failed to deactivate vendor")
      }
    } catch (error: any) {
      console.error('Deactivate vendor error:', error)
      setError(handleAPIError(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      // First check if we can delete (no dependencies)
      if (hasDependencies) {
        throw new Error("Cannot delete vendor with active dependencies")
      }

      // Check dependencies one more time before deleting
      const depsResponse = await vendorAPI.getVendorDependencies(vendor.id)
      
      if (depsResponse.success && depsResponse.data) {
        const depsData = depsResponse.data.dependencies || depsResponse.data
        if (depsData.hasDependencies) {
          throw new Error("Cannot delete vendor with active dependencies")
        }
      }

      // Delete vendor permanently
      const response = await vendorAPI.deleteVendor(vendor.id, true)
      
      if (response.success) {
        onSuccess("delete")
        onOpenChange(false)
      } else {
        throw new Error(response.error || "Failed to delete vendor")
      }
    } catch (error: any) {
      console.error('Delete vendor error:', error)
      setError(handleAPIError(error))
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            {hasDependencies ? "Vendor Has Active Dependencies" : "Delete Vendor"}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {hasDependencies
              ? "This vendor cannot be deleted due to active dependencies."
              : "This action cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-4">
          {error && (
            <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {isFetchingDeps ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground mr-2" />
              <span className="text-muted-foreground">Checking dependencies...</span>
            </div>
          ) : hasDependencies ? (
            <>
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  Vendor deletion is blocked while dependencies exist.
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">
                    Active Dependencies Preventing Deletion:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    {hasDevices && (
                      <li className="flex items-center justify-between">
                        <span>Active Devices</span>
                        <span className="font-medium">
                          {dependencies?.details?.devices || vendor.devices || 0}
                        </span>
                      </li>
                    )}
                    {hasParameters && (
                      <li className="flex items-center justify-between">
                        <span>Linked Parameters</span>
                        <span className="font-medium">
                          {dependencies?.details?.parameters || vendor.parameters || 0}
                        </span>
                      </li>
                    )}
                    {hasSyncs && (
                      <li className="flex items-center justify-between">
                        <span>Sync History Records</span>
                        <span className="font-medium">
                          {dependencies?.details?.syncs || 0}
                        </span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">Required Actions:</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    {hasDevices && <li>Remove or transfer all devices first</li>}
                    {hasParameters && <li>Unlink all parameters first</li>}
                    {hasSyncs && <li>Sync history will be preserved</li>}
                    <li>Contact support if you need assistance</li>
                  </ul>
                </div>

                <Alert className="bg-blue-50 border-blue-200">
                  <AlertDescription className="text-blue-700">
                    <strong>Note:</strong> You can deactivate this vendor instead to preserve all data while preventing new connections.
                  </AlertDescription>
                </Alert>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2 text-sm">
                <p>
                  Are you sure you want to permanently delete{" "}
                  <span className="font-medium">{vendor.name}</span>?
                </p>
                <p className="text-muted-foreground">
                  This vendor has no active dependencies and can be safely deleted.
                </p>
              </div>

              <Alert className="bg-amber-50 border-amber-200">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  <strong>Warning:</strong> This action is permanent and cannot be undone.
                  All vendor data will be permanently removed from the system.
                </AlertDescription>
              </Alert>

              <Alert className="bg-blue-50 border-blue-200">
                <AlertDescription className="text-blue-700">
                  <strong>Recommendation:</strong> Consider deactivating instead to preserve historical data and allow reactivation if needed.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading || isFetchingDeps}>
            Cancel
          </AlertDialogCancel>

          {hasDependencies ? (
            // ✅ When dependencies exist: Only Close button
            <AlertDialogAction asChild>
              <Button 
                variant="outline" 
                onClick={handleClose}
                disabled={isLoading || isFetchingDeps}
              >
                Close
              </Button>
            </AlertDialogAction>
          ) : (
            // ✅ When NO dependencies: Both Deactivate (amber) and Delete (red)
            <>
              <AlertDialogAction asChild>
                <Button 
                  variant="outline" 
                  onClick={handleDeactivate}
                  className="border-amber-500 text-amber-600 hover:bg-amber-50 hover:text-amber-700"
                  disabled={isLoading || isFetchingDeps}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Deactivating...
                    </>
                  ) : (
                    "Deactivate Instead"
                  )}
                </Button>
              </AlertDialogAction>

              <AlertDialogAction asChild>
                <Button 
                  variant="destructive" 
                  onClick={handleDelete}
                  className="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700"
                  disabled={isLoading || isFetchingDeps}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Deleting...
                    </>
                  ) : (
                    "Delete Vendor"
                  )}
                </Button>
              </AlertDialogAction>
            </>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}