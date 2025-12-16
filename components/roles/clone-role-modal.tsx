"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Copy, Shield, Info } from "lucide-react"

export interface CloneRoleFormData {
  name: string
  description: string
}

interface Role {
  id: string
  name: string
  description: string
  type: string
  permissionCount: number
}

interface CloneRoleModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  role: Role | null
  onSubmit: (data: CloneRoleFormData) => void
}

export function CloneRoleModal({ open, onOpenChange, role, onSubmit }: CloneRoleModalProps) {
  const [formData, setFormData] = useState<CloneRoleFormData>({
    name: "",
    description: "",
  })
  const [errors, setErrors] = useState<Partial<Record<keyof CloneRoleFormData, string>>>({})

  useEffect(() => {
    if (role) {
      setFormData({
        name: `${role.name} (Copy)`,
        description: role.description,
      })
    }
  }, [role])

  if (!role) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Partial<Record<keyof CloneRoleFormData, string>> = {}

    if (!formData.name.trim()) {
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
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
              <Copy className="h-5 w-5 text-green-600" />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl">Clone Role</DialogTitle>
              <div className="flex items-center gap-2 mt-1">
                <Shield className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">From: {role.name}</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Alert className="bg-blue-50 border-blue-200">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800 text-sm">
              This will create a new custom role with all {role.permissionCount} permissions copied from "{role.name}".
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                New Role Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value })
                  setErrors({ ...errors, name: undefined })
                }}
                placeholder="e.g., Device Manager (Copy)"
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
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

            <div className="bg-muted/50 rounded-lg p-3 space-y-2">
              <Label className="text-xs text-muted-foreground">What will be copied:</Label>
              <div className="flex items-center justify-between text-sm">
                <span>Permissions</span>
                <Badge variant="secondary">{role.permissionCount} permissions</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>Type</span>
                <Badge variant="secondary">custom</Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span>User Assignments</span>
                <Badge variant="outline" className="text-xs">
                  Not copied
                </Badge>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              Create Role
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CloneRoleModal
