"use client"

import type React from "react"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Edit2, Lock, AlertTriangle } from "lucide-react"

interface Permission {
  id: string
  name: string
  description: string
  scope: string
  type: string
  status?: string
}

interface EditPermissionModalProps {
  open: boolean
  onClose: () => void
  permission: Permission | null
  onSave: (updatedPermission: any) => void
}

export default function EditPermissionModal({ open, onClose, permission, onSave }: EditPermissionModalProps) {
  const [formData, setFormData] = useState({
    description: "",
    status: true,
  })

  useEffect(() => {
    if (permission) {
      setFormData({
        description: permission.description,
        status: permission.status !== "Inactive",
      })
    }
  }, [permission])

  if (!permission) return null

  const isSeeded = permission.type === "seeded"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    onSave({
      ...permission,
      description: formData.description,
      status: formData.status ? "Active" : "Inactive",
    })

    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Edit2 className="h-5 w-5" />
            Edit Permission
          </DialogTitle>
          <DialogDescription>Modify permission metadata without breaking dependencies</DialogDescription>
        </DialogHeader>

        {isSeeded ? (
          <div className="py-8">
            <Alert className="bg-orange-50 border-orange-200">
              <Lock className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-sm text-orange-800">
                Seeded permissions are fully read-only and cannot be edited. This is a system-level protection to ensure
                platform stability.
              </AlertDescription>
            </Alert>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              {/* Permission Key (Immutable) */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Permission Key (Immutable)</Label>
                <Input value={permission.name} disabled className="bg-muted font-mono text-sm" />
              </div>

              {/* Description (Editable) */}
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              {/* Scope (Immutable) */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Scope (Immutable)</Label>
                <Input value={permission.scope} disabled className="bg-muted" />
              </div>

              {/* Status Switch */}
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div>
                  <Label htmlFor="status" className="cursor-pointer">
                    Status
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Status change is immediately enforced across all roles
                  </p>
                </div>
                <Switch
                  id="status"
                  checked={formData.status}
                  onCheckedChange={(checked) => setFormData({ ...formData, status: checked })}
                />
              </div>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  Changes to this permission will be audited and tracked in the system logs.
                </AlertDescription>
              </Alert>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              >
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        )}

        {isSeeded && (
          <DialogFooter>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
