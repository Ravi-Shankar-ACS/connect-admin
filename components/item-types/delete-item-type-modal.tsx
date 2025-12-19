"use client"

import { useState, useEffect } from "react"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Lock, Trash2, Ban, Loader2 } from "lucide-react"

// API Integration
import { itemTypeAPI, type UIItemType } from "@/lib/item-type-api"

interface DeleteItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemType: UIItemType
  onSuccess: (action: "delete" | "deactivate") => void
}

export function DeleteItemTypeModal({ open, onOpenChange, itemType, onSuccess }: DeleteItemTypeModalProps) {
  // States
  const [isChecking, setIsChecking] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [dependencies, setDependencies] = useState<any>(null)
  const [error, setError] = useState("")

  // Check dependencies when modal opens
  useEffect(() => {
    if (open && itemType?.id) {
      checkDependencies()
    }
  }, [open, itemType?.id])

  const checkDependencies = async () => {
    setIsChecking(true)
    setError("")
    
    try {
      const response = await itemTypeAPI.checkItemTypeDependencies(itemType.id)
      
      if (response.success && response.data) {
        setDependencies(response.data)
      } else {
        throw new Error(response.error || 'Failed to check dependencies')
      }
    } catch (error: any) {
      console.error('Check dependencies error:', error)
      setError(itemTypeAPI.handleItemTypeAPIError(error))
    } finally {
      setIsChecking(false)
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    setError("")

    try {
      // If has dependencies, can only deactivate
      if (dependencies?.has_dependencies) {
        const response = await itemTypeAPI.deactivateItemType(itemType.id)
        
        if (response.success) {
          onSuccess("deactivate")
          onOpenChange(false)
        } else {
          throw new Error(response.error || 'Failed to deactivate item type')
        }
      } else {
        // Can delete permanently
        const response = await itemTypeAPI.deleteItemType(itemType.id, false) // Soft delete
        
        if (response.success) {
          onSuccess("delete")
          onOpenChange(false)
        } else {
          throw new Error(response.error || 'Failed to delete item type')
        }
      }
    } catch (error: any) {
      console.error('Delete/deactivate error:', error)
      setError(itemTypeAPI.handleItemTypeAPIError(error))
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDeactivate = async () => {
    setIsDeleting(true)
    setError("")

    try {
      const response = await itemTypeAPI.deactivateItemType(itemType.id)
      
      if (response.success) {
        onSuccess("deactivate")
        onOpenChange(false)
      } else {
        throw new Error(response.error || 'Failed to deactivate item type')
      }
    } catch (error: any) {
      console.error('Deactivate error:', error)
      setError(itemTypeAPI.handleItemTypeAPIError(error))
    } finally {
      setIsDeleting(false)
    }
  }

  const hasDevices = dependencies?.details?.items_count > 0 || itemType.devicesCount > 0
  const canDelete = dependencies?.can_delete ?? !hasDevices
  const mustDeactivate = dependencies?.must_deactivate ?? hasDevices

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            {hasDevices ? "Cannot Delete Item Type" : "Delete Item Type"}
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4">
          {/* Loading State */}
          {isChecking && (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          )}

          {/* Error State */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Has Dependencies - Cannot Delete */}
          {!isChecking && hasDevices && (
            <>
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  This item type cannot be deleted because it has{" "}
                  {dependencies?.details?.items_count || itemType.devicesCount} linked device(s)
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">Dependencies:</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li className="flex items-center justify-between">
                      <span>Active Devices</span>
                      <span className="font-medium">
                        {dependencies?.details?.items_count || itemType.devicesCount}
                      </span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Linked Parameters</span>
                      <span className="font-medium">{itemType.parametersCount}</span>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">Recommended Action:</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li>Deactivate instead of delete</li>
                    <li>Keep existing devices functional</li>
                    <li>Prevent new devices from using this model</li>
                    <li>Preserve all historical data</li>
                  </ul>
                </div>
              </div>

              {/* Item Type Details */}
              <div className="p-4 bg-muted/30 rounded-md space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Item Type</span>
                  <span className="font-medium">{itemType.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Vendor</span>
                  <span className="font-medium">{itemType.vendor}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span className="font-medium">{itemType.status}</span>
                </div>
              </div>
            </>
          )}

          {/* No Dependencies - Can Delete */}
          {!isChecking && !hasDevices && (
            <>
              <div className="space-y-2 text-sm">
                <p>
                  Are you sure you want to permanently delete{" "}
                  <span className="font-medium">{itemType.name}</span>?
                </p>
                
                <Alert variant="destructive" className="bg-destructive/10 border-destructive/30">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <ul className="list-disc pl-4 space-y-1 mt-2">
                      <li>This action cannot be undone</li>
                      <li>All configurations will be permanently removed</li>
                      <li>Parameter links will be severed</li>
                    </ul>
                  </AlertDescription>
                </Alert>
              </div>

              {/* Item Type Details */}
              <div className="p-4 bg-muted/30 rounded-md space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Item Type</span>
                  <span className="font-medium">{itemType.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Vendor</span>
                  <span className="font-medium">{itemType.vendor}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Parameters</span>
                  <span className="font-medium">{itemType.parametersCount}</span>
                </div>
              </div>
            </>
          )}
        </div>

        <AlertDialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting || isChecking}
          >
            Cancel
          </Button>
          
          {hasDevices ? (
            <Button
              variant="destructive"
              onClick={handleDeactivate}
              disabled={isDeleting || isChecking}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deactivating...
                </>
              ) : (
                <>
                  <Ban className="mr-2 h-4 w-4" />
                  Deactivate Item Type
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting || isChecking}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Item Type
                </>
              )}
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}