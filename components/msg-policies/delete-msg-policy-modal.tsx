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

interface DeleteMsgPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: any
  onSuccess: (action: "delete" | "deprecate") => void
}

export function DeleteMsgPolicyModal({ open, onOpenChange, policy, onSuccess }: DeleteMsgPolicyModalProps) {
  const hasLinkedDevices = policy?.linkedDevices > 0

  const handleAction = (action: "delete" | "deprecate") => {
    onSuccess(action)
    onOpenChange(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {hasLinkedDevices ? "Cannot Delete Messaging Policy" : "Delete Messaging Policy"}
          </AlertDialogTitle>
        </AlertDialogHeader>

        <div className="space-y-4">
          {hasLinkedDevices ? (
            <>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>This policy cannot be deleted because it has linked devices</AlertDescription>
              </Alert>

              <div className="space-y-2">
                <p className="text-sm font-medium">Dependencies:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>{policy.linkedDevices} devices using this policy</li>
                </ul>
              </div>

              <div className="rounded-lg bg-muted p-3">
                <p className="text-sm font-medium mb-2">Recommended Action:</p>
                <p className="text-sm text-muted-foreground">Deprecate this policy instead. This will:</p>
                <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                  <li>Prevent new devices from using it</li>
                  <li>Keep existing devices functional</li>
                  <li>Preserve all message interpretation logic</li>
                </ul>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Are you sure you want to delete <strong>{policy?.name}</strong>? This action cannot be undone.
              </p>

              <Alert>
                <AlertDescription>No devices are using this policy. Deletion is safe.</AlertDescription>
              </Alert>
            </>
          )}
        </div>

        <AlertDialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          {hasLinkedDevices ? (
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
