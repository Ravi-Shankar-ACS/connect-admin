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
import { AlertCircle, Lock, Trash2, Ban } from "lucide-react"

interface DeleteItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemType: any
  onSuccess: (action: "delete" | "deactivate") => void
}

export function DeleteItemTypeModal({ open, onOpenChange, itemType, onSuccess }: DeleteItemTypeModalProps) {
  const hasDevices = itemType?.devicesCount > 0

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
            {hasDevices ? "Cannot Delete Item Type" : "Delete Item Type"}
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4">
          {hasDevices ? (
            <>
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  This item type cannot be deleted because it has {itemType.devicesCount} linked device(s)
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="space-y-2 text-sm">
                  <p className="font-medium text-foreground">Dependencies:</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    <li className="flex items-center justify-between">
                      <span>Active Devices</span>
                      <span className="font-medium">{itemType.devicesCount}</span>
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
            </>
          ) : (
            <>
              <div className="space-y-2 text-sm">
                <p>
                  Are you sure you want to permanently delete{" "}
                  <span className="font-medium">{itemType?.name}</span>?
                </p>
                <p className="text-muted-foreground">
                  This item type has no active devices and can be safely deleted.
                </p>
              </div>

              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  Consider deactivating instead to preserve historical data.
                </AlertDescription>
              </Alert>
            </>
          )}
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          
          {hasDevices ? (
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
              Delete Item Type
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}