"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Shield, AlertCircle } from "lucide-react"

export interface EditRoleFormData {
  name: string
  description: string
  status: "active" | "inactive"
}

interface Role {
  id: string
  name: string
  description: string
  type: string
  permissionCount: number
  userCount: number
  createdAt: string
  lastModified: string
}

interface EditRoleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
  onSubmit: (data: EditRoleFormData) => void
}

export function EditRoleModal({ open, onOpenChange, role, onSubmit }: EditRoleModalProps) {
  const [formData, setFormData] = useState<EditRoleFormData>({
    name: "",
    description: "",
    status: "active",
  })
  const [errors, setErrors] = useState<Partial<Record<keyof EditRoleFormData, string>>>({})

  useEffect(() => {
    if (role) {
      setFormData({
        name: role.name,
        description: role.description,
        status: "active",
      })
    }
  }, [role])

  if (!role) return null

  const isSystemRole = role.type === "system"

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Partial<Record<keyof EditRoleFormData, string>> = {}

    if (!isSystemRole && !formData.name.trim()) {
      newErrors.name = "Role name is required"
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onSubmit(formData)
    handleClose()
  }

  const handleClose = () => {
    setErrors({})
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <Shield className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl">Edit Role</DialogTitle>
              <Badge
                variant={isSystemRole ? "default" : "secondary"}
                className={
                  isSystemRole ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 mt-1" : "mt-1"
                }
              >
                {role.type}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto space-y-6 pr-2">
          {isSystemRole && (
            <Alert className="bg-amber-50 border-amber-200">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 text-sm">
                System roles have limited editing capabilities. Name and status cannot be changed.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Role Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value })
                  setErrors({ ...errors, name: undefined })
                }}
                placeholder="e.g., Device Manager"
                disabled={isSystemRole}
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              {isSystemRole && <p className="text-xs text-muted-foreground">System role names cannot be changed</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe the responsibilities and purpose of this role..."
                rows={3}
                className="resize-none"
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="status" className="text-sm font-medium">
                  Status
                </Label>
                <p className="text-xs text-muted-foreground">
                  {isSystemRole ? "System roles cannot be deactivated" : "Changes apply immediately to all users"}
                </p>
              </div>
              <Switch
                id="status"
                checked={formData.status === "active"}
                onCheckedChange={(checked) => setFormData({ ...formData, status: checked ? "active" : "inactive" })}
                disabled={isSystemRole}
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sticky bottom-0 bg-background pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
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
      </DialogContent>
    </Dialog>
  )
}

export default EditRoleModal
