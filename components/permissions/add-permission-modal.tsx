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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, AlertCircle } from "lucide-react"

interface AddPermissionModalProps {
  open: boolean
  onClose: () => void
  onAdd: (permission: any) => void
}

export default function AddPermissionModal({ open, onClose, onAdd }: AddPermissionModalProps) {
  const [formData, setFormData] = useState({
    key: "",
    description: "",
    scope: "",
    status: true,
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [keyFormatValid, setKeyFormatValid] = useState(true)

  // Validate permission key format (module:action)
  useEffect(() => {
    if (formData.key) {
      const isValid = /^[a-z_]+:[a-z_]+$/.test(formData.key)
      setKeyFormatValid(isValid)
      if (!isValid && formData.key.length > 0) {
        setErrors((prev) => ({ ...prev, key: "Format must be module:action (e.g., users:create)" }))
      } else {
        setErrors((prev) => {
          const { key, ...rest } = prev
          return rest
        })
      }
    } else {
      setKeyFormatValid(true)
    }
  }, [formData.key])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: Record<string, string> = {}

    if (!formData.key) newErrors.key = "Permission key is required"
    if (!formData.description) newErrors.description = "Description is required"
    if (!formData.scope) newErrors.scope = "Scope is required"
    if (!keyFormatValid) newErrors.key = "Invalid key format"

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    onAdd({
      ...formData,
      type: "custom",
      roleCount: 0,
      createdAt: new Date().toISOString().split("T")[0],
    })

    // Reset form
    setFormData({
      key: "",
      description: "",
      scope: "",
      status: true,
    })
    setErrors({})
    onClose()
  }

  const handleClose = () => {
    setFormData({
      key: "",
      description: "",
      scope: "",
      status: true,
    })
    setErrors({})
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Add Custom Permission
          </DialogTitle>
          <DialogDescription>Create a custom atomic permission that can later be assigned to roles.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            {/* Helper Alert */}
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">
                Permissions define what can be done. They are assigned to roles, not users.
              </AlertDescription>
            </Alert>

            {/* Permission Key */}
            <div className="space-y-2">
              <Label htmlFor="key" className="flex items-center gap-2">
                Permission Key <span className="text-destructive">*</span>
              </Label>
              <Input
                id="key"
                placeholder="module:action (e.g., vendors:configure)"
                value={formData.key}
                onChange={(e) => setFormData({ ...formData, key: e.target.value.toLowerCase() })}
                className={errors.key ? "border-destructive" : ""}
              />
              {errors.key && <p className="text-xs text-destructive">{errors.key}</p>}
              {formData.key && keyFormatValid && <p className="text-xs text-muted-foreground">✓ Valid format</p>}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description" className="flex items-center gap-2">
                Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                placeholder="Human-readable description of what this permission allows"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={errors.description ? "border-destructive" : ""}
                rows={3}
              />
              {errors.description && <p className="text-xs text-destructive">{errors.description}</p>}
            </div>

            {/* Scope */}
            <div className="space-y-2">
              <Label htmlFor="scope" className="flex items-center gap-2">
                Scope <span className="text-destructive">*</span>
              </Label>
              <Select value={formData.scope} onValueChange={(value) => setFormData({ ...formData, scope: value })}>
                <SelectTrigger className={errors.scope ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select scope" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Users">Users</SelectItem>
                  <SelectItem value="Roles">Roles</SelectItem>
                  <SelectItem value="Vendors">Vendors</SelectItem>
                  <SelectItem value="Parameters">Parameters</SelectItem>
                  <SelectItem value="System">System</SelectItem>
                </SelectContent>
              </Select>
              {errors.scope && <p className="text-xs text-destructive">{errors.scope}</p>}
            </div>

            {/* Type Badge (read-only) */}
            <div className="space-y-2">
              <Label>Type</Label>
              <div>
                <Badge variant="secondary">custom</Badge>
              </div>
            </div>

            {/* Status Switch */}
            <div className="flex items-center justify-between">
              <Label htmlFor="status" className="cursor-pointer">
                Active Status
              </Label>
              <Switch
                id="status"
                checked={formData.status}
                onCheckedChange={(checked) => setFormData({ ...formData, status: checked })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              Create Permission
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
