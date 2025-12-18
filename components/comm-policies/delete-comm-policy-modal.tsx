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
import { AlertCircle } from "lucide-react"

interface DeleteCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: any
  onSuccess: (action: "delete" | "deprecate") => void
}

export function DeleteCommPolicyModal({ open, onOpenChange, policy, onSuccess }: DeleteCommPolicyModalProps) {
  const hasLinkedItemTypes = policy?.linkedItemTypes > 0

  const handleAction = (action: "delete" | "deprecate") => {
    onSuccess(action)
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {hasLinkedItemTypes ? "Cannot Delete Communication Policy" : "Delete Communication Policy"}
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4">
          {hasLinkedItemTypes ? (
            <>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>This policy cannot be deleted because it has linked item types</AlertDescription>
              </Alert>

              <div className="space-y-2">
                <p className="text-sm font-medium">Dependencies:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>{policy.linkedItemTypes} item types using this policy</li>
                </ul>
              </div>

              <div className="rounded-lg bg-muted p-3">
                <p className="text-sm font-medium mb-2">Recommended Action:</p>
                <p className="text-sm text-muted-foreground">Deprecate this policy instead. This will:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                  <li>Prevent new item types from using it</li>
                  <li>Keep existing devices functional</li>
                  <li>Preserve all connectivity behavior</li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete <strong>{policy?.name}</strong>? This action cannot be undone.
              </p>

              <Alert>
                <AlertDescription>No item types are using this policy. Deletion is safe.</AlertDescription>
              </Alert>
            </>
          )}
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {hasLinkedItemTypes ? (
            <Button variant="destructive" onClick={() => handleAction("deprecate")}>
              Deprecate Instead
            </Button>
          ) : (
            <Button variant="destructive" onClick={() => handleAction("delete")}>
              Delete Policy
            </Button>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
