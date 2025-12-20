"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { 
  AlertCircle, 
  AlertTriangle,
  Trash2, 
  Archive,
  Loader2,
  CheckCircle2,
  XCircle
} from "lucide-react"
import type { CommPolicy } from "@/lib/comm-policy-api"

interface DeleteCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: CommPolicy
  onConfirm: (action: "delete" | "deprecate") => void
}

export function DeleteCommPolicyModal({ 
  open, 
  onOpenChange, 
  policy, 
  onConfirm 
}: DeleteCommPolicyModalProps) {
  const [confirmName, setConfirmName] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  // Check if policy can be deleted (no linked items)
  const canDelete = policy.linkedItems === 0

  const handleConfirm = async (action: "delete" | "deprecate") => {
    setIsSubmitting(true)
    try {
      await onConfirm(action)
      setConfirmName("")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setConfirmName("")
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {canDelete ? (
              <>
                <Trash2 className="h-5 w-5 text-red-500" />
                Delete Communication Policy
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Cannot Delete Policy
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {canDelete 
              ? "This action cannot be undone. Please confirm deletion."
              : "This policy has linked item types and cannot be deleted."
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {canDelete ? (
            /* CAN DELETE - Show confirmation flow */
            <>
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-900">
                  <p className="font-medium mb-1">Warning: Permanent Deletion</p>
                  <p className="text-sm">
                    You are about to permanently delete <strong>{policy.name}</strong>.
                  </p>
                </AlertDescription>
              </Alert>

              {/* Policy Details Summary */}
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Policy Name</span>
                  <span className="text-sm font-medium">{policy.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Group Name</span>
                  <span className="text-sm font-medium">{policy.groupName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Protocol</span>
                  <Badge variant="outline" className="text-xs">{policy.protocol}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge 
                    className={
                      policy.status === "Active"
                        ? "bg-green-500 text-white text-xs"
                        : policy.status === "Draft"
                          ? "bg-pink-500 text-white text-xs"
                          : "bg-gray-500 text-white text-xs"
                    }
                  >
                    {policy.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Linked Items</span>
                  <Badge variant="secondary" className="text-xs">
                    {policy.linkedItems}
                  </Badge>
                </div>
              </div>

              {/* Confirmation Input */}
              <div className="space-y-2">
                <Label htmlFor="confirmName" className="text-sm">
                  Type <strong className="text-red-600">{policy.name}</strong> to confirm:
                </Label>
                <Input
                  id="confirmName"
                  value={confirmName}
                  onChange={(e) => setConfirmName(e.target.value)}
                  placeholder="Enter policy name"
                  className="h-11"
                  disabled={isSubmitting}
                />
                {confirmName && confirmName !== policy.name && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <XCircle className="h-3 w-3" />
                    Name does not match
                  </p>
                )}
                {confirmName === policy.name && (
                  <p className="text-xs text-green-600 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Confirmed
                  </p>
                )}
              </div>

              {/* What will happen */}
              <div className="space-y-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-900">What will happen:</p>
                <ul className="text-sm text-blue-700 space-y-1 ml-4 list-disc">
                  <li>Policy will be permanently deleted</li>
                  <li>Policy cannot be recovered</li>
                  <li>All configuration data will be lost</li>
                </ul>
              </div>
            </>
          ) : (
            /* CANNOT DELETE - Show deprecate option */
            <>
              <Alert className="bg-amber-50 border-amber-200">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-900">
                  <p className="font-medium mb-1">Policy Has Dependencies</p>
                  <p className="text-sm">
                    This policy is linked to <strong>{policy.linkedItems}</strong> item type(s) and cannot be deleted.
                  </p>
                </AlertDescription>
              </Alert>

              {/* Policy Details Summary */}
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg border">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Policy Name</span>
                  <span className="text-sm font-medium">{policy.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Group Name</span>
                  <span className="text-sm font-medium">{policy.groupName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Protocol</span>
                  <Badge variant="outline" className="text-xs">{policy.protocol}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Linked Items</span>
                  <Badge variant="destructive" className="text-xs">
                    {policy.linkedItems} linked
                  </Badge>
                </div>
              </div>

              {/* Recommended Action */}
              <div className="space-y-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <Archive className="h-4 w-4 text-green-600" />
                  <p className="text-sm font-medium text-green-900">Recommended Action: Deprecate</p>
                </div>
                <p className="text-sm text-green-700">
                  You can deprecate this policy instead. Deprecation will:
                </p>
                <ul className="text-sm text-green-700 space-y-1 ml-6 list-disc">
                  <li>Prevent new item types from using this policy</li>
                  <li>Keep existing devices functional</li>
                  <li>Maintain connectivity for linked items</li>
                  <li>Mark the policy as obsolete</li>
                  <li>Allow you to delete it later when items are unlinked</li>
                </ul>
              </div>

              {/* Steps to Delete */}
              <div className="space-y-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm font-medium text-blue-900">To delete this policy:</p>
                <ol className="text-sm text-blue-700 space-y-1 ml-4 list-decimal">
                  <li>Unlink all {policy.linkedItems} item type(s) from this policy</li>
                  <li>Ensure no devices are actively using it</li>
                  <li>Then you can safely delete the policy</li>
                </ol>
              </div>
            </>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button 
            variant="outline" 
            onClick={handleClose}
            disabled={isSubmitting}
            className="h-11"
          >
            Cancel
          </Button>
          
          {canDelete ? (
            <Button
              variant="destructive"
              onClick={() => handleConfirm("delete")}
              disabled={confirmName !== policy.name || isSubmitting}
              className="h-11 gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete Policy
                </>
              )}
            </Button>
          ) : (
            <Button
              variant="default"
              className="h-11 bg-amber-500 hover:bg-amber-600 gap-2"
              onClick={() => handleConfirm("deprecate")}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Deprecating...
                </>
              ) : (
                <>
                  <Archive className="h-4 w-4" />
                  Deprecate Policy
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}