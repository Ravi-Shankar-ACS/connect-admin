"use client"

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, Lock, Trash2, Ban, Network } from "lucide-react"

interface DeleteItemModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: any
  onSuccess: (action: "delete" | "deactivate") => void
}

export function DeleteItemModal({ open, onOpenChange, item, onSuccess }: DeleteItemModalProps) {
  const hasConnections = item.devicesCount > 0

  const handleAction = (action: "delete" | "deactivate") => {
    onSuccess(action)
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            {hasConnections ? "Cannot Delete Item" : "Delete Item"}
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4">
          {hasConnections ? (
            <>
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  This item cannot be deleted because it has {item.devicesCount} active connection(s)
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">Dependencies:</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li className="flex items-center justify-between">
                      <span>Active Connections</span>
                      <span className="font-medium">{item.devicesCount}</span>
                    </li>
                    <li className="flex items-center justify-between">
                      <span>Communication Policy</span>
                      <span className="font-medium">{item.communicationPolicy}</span>
                    </li>
                    {item.gateway && (
                      <li className="flex items-center justify-between">
                        <span>Gateway</span>
                        <span className="font-medium">{item.gateway}</span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">Recommended Action:</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li>Deactivate instead of delete</li>
                    <li>Keep existing connections functional</li>
                    <li>Prevent new connections to this item</li>
                    <li>Preserve all historical data</li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2 text-sm">
                <p>
                  Are you sure you want to permanently delete{" "}
                  <span className="font-medium">{item?.name}</span>?
                </p>
                <p className="text-muted-foreground">
                  This item has no active connections and can be safely deleted.
                </p>
              </div>

              <div className="space-y-2 text-sm bg-muted/30 p-3 rounded-lg">
                <p className="font-medium text-foreground">Item Details:</p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Item Code</p>
                    <p className="font-medium">{item.itemCode}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Type</p>
                    <p className="font-medium">{item.itemType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Vendor</p>
                    <p className="font-medium">{item.vendor}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="font-medium">{item.status}</p>
                  </div>
                </div>
              </div>

              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  Consider deactivating instead to preserve historical data and configurations.
                </AlertDescription>
              </Alert>
            </>
          )}
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          
          {hasConnections ? (
            <Button 
              variant="destructive" 
              onClick={() => handleAction("deactivate")}
              className="gap-2 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700"
            >
              <Ban className="h-4 w-4" />
              Deactivate Instead
            </Button>
          ) : (
            <Button 
              variant="destructive" 
              onClick={() => handleAction("delete")}
              className="gap-2 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete Item
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}