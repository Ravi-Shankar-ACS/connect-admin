"use client"

import type React from "react"
import { useState, useEffect } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { AlertCircle, X, Upload, Loader2, Lock, Tag } from "lucide-react"

// API Integration
import { itemTypeAPI, type UIItemType } from "@/lib/item-type-api"

interface EditItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemType: UIItemType
  onSuccess: (itemType: UIItemType) => void
}

export function EditItemTypeModal({ open, onOpenChange, itemType, onSuccess }: EditItemTypeModalProps) {
  // Form Data - Initialize from itemType
  const [formData, setFormData] = useState({
    name: itemType.name,
    description: itemType.description || "",
    defaultCommPolicy: itemType.defaultCommPolicy || "",
    defaultMsgPolicy: itemType.defaultMsgPolicy || "",
    status: itemType.status,
  })

  // UI States
  const [synonymInput, setSynonymInput] = useState("")
  const [synonyms, setSynonyms] = useState<string[]>(itemType.synonyms || [])
  const [imagePreview, setImagePreview] = useState<string | null>(itemType.image || null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  
  // Loading & Error States
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  // Determine if item type is locked
  const isLocked = itemType.status === "Locked"
  const hasDevices = itemType.devicesCount > 0

  // Reset form when itemType changes
  useEffect(() => {
    if (open) {
      setFormData({
        name: itemType.name,
        description: itemType.description || "",
        defaultCommPolicy: itemType.defaultCommPolicy || "",
        defaultMsgPolicy: itemType.defaultMsgPolicy || "",
        status: itemType.status,
      })
      setSynonyms(itemType.synonyms || [])
      setImagePreview(itemType.image || null)
      setError("")
    }
  }, [open, itemType])

  const handleAddSynonym = () => {
    if (synonymInput.trim() && !synonyms.includes(synonymInput.trim())) {
      setSynonyms([...synonyms, synonymInput.trim()])
      setSynonymInput("")
    }
  }

  const handleRemoveSynonym = (synonym: string) => {
    setSynonyms(synonyms.filter((s) => s !== synonym))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!formData.name.trim()) {
      setError("Item type name is required")
      return
    }

    // Locked validation
    if (isLocked && formData.name !== itemType.name) {
      setError("Cannot change name of locked item type with devices")
      return
    }

    setIsSubmitting(true)

    try {
      // Prepare payload - only send changed fields
      const updates: any = {}

      if (formData.name !== itemType.name) {
        updates.name = formData.name.trim()
      }

      if (formData.description !== (itemType.description || "")) {
        updates.description = formData.description.trim()
      }

      if (formData.status !== itemType.status) {
        updates.status = formData.status
      }

      if (JSON.stringify(synonyms) !== JSON.stringify(itemType.synonyms || [])) {
        updates.synonyms = synonyms
        updates.tags = synonyms
      }

      if (imagePreview !== itemType.image) {
        updates.image = imagePreview
        updates.icon = imagePreview
      }

      if (formData.defaultCommPolicy !== (itemType.defaultCommPolicy || "")) {
        updates.communicationPolicy = formData.defaultCommPolicy
        updates.defaultCommPolicy = formData.defaultCommPolicy
      }

      if (formData.defaultMsgPolicy !== (itemType.defaultMsgPolicy || "")) {
        updates.messagingPolicy = formData.defaultMsgPolicy
        updates.defaultMsgPolicy = formData.defaultMsgPolicy
      }

      console.log('[Edit Modal] Submitting updates:', updates)

      // If no changes, just close
      if (Object.keys(updates).length === 0) {
        onOpenChange(false)
        return
      }

      // Call API
      const response = await itemTypeAPI.updateItemType(itemType.id, updates)

      if (response.success && response.data) {
        // Transform backend response to UI format
        const updatedItemType = itemTypeAPI.transformItemTypeForUI(response.data)
        
        // Call success handler
        onSuccess(updatedItemType)
        
        // Close modal
        onOpenChange(false)
      } else {
        throw new Error(response.error || 'Failed to update item type')
      }
    } catch (error: any) {
      console.error('Update item type error:', error)
      setError(itemTypeAPI.handleItemTypeAPIError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDialogChange = (open: boolean) => {
    if (!open && !isSubmitting) {
      setError("")
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl flex items-center gap-2">
            Edit Item Type
            {isLocked && (
              <Badge variant="outline" className="gap-1">
                <Lock className="h-3 w-3" />
                Locked
              </Badge>
            )}
          </DialogTitle>
          <DialogDescription>
            Modify device model configuration
            {isLocked && " (Some fields are restricted due to active devices)"}
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Alert */}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Locked Warning */}
            {isLocked && (
              <Alert className="bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
                <Lock className="h-4 w-4 text-amber-600 dark:text-amber-500" />
                <AlertDescription className="text-amber-900 dark:text-amber-100">
                  This item type is locked because it has {hasDevices} active device(s). 
                  Name changes are blocked. Policies and descriptions can still be updated.
                </AlertDescription>
              </Alert>
            )}

            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Basic Information
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Item Type Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={isSubmitting || isLocked}
                    className="h-11"
                  />
                  {isLocked && (
                    <p className="text-xs text-muted-foreground">
                      Name cannot be changed for locked item types
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={isSubmitting}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Vendor (Read-only) */}
            <div className="space-y-2">
              <Label>Vendor (Cannot be changed)</Label>
              <div className="p-3 bg-muted/30 rounded-md">
                <p className="font-medium">{itemType.vendor}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Vendor cannot be changed after creation
                </p>
              </div>
            </div>

            <Separator />

            {/* Default Policies */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Default Policies
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="commPolicy">Communication Policy</Label>
                  <Input
                    id="commPolicy"
                    placeholder="Policy ID or name"
                    value={formData.defaultCommPolicy}
                    onChange={(e) => setFormData({ ...formData, defaultCommPolicy: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="msgPolicy">Messaging Policy</Label>
                  <Input
                    id="msgPolicy"
                    placeholder="Policy ID or name"
                    value={formData.defaultMsgPolicy}
                    onChange={(e) => setFormData({ ...formData, defaultMsgPolicy: e.target.value })}
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Status */}
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as any })}
                disabled={isSubmitting}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  {isLocked && <SelectItem value="Locked">Locked</SelectItem>}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Synonyms/Tags */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Synonyms / Tags
              </h3>
              
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add synonym or tag"
                    value={synonymInput}
                    onChange={(e) => setSynonymInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        handleAddSynonym()
                      }
                    }}
                    disabled={isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddSynonym}
                    disabled={isSubmitting}
                  >
                    <Tag className="h-4 w-4" />
                  </Button>
                </div>

                {synonyms.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {synonyms.map((synonym) => (
                      <Badge key={synonym} variant="secondary" className="gap-1">
                        <Tag className="h-3 w-3" />
                        {synonym}
                        <button
                          type="button"
                          onClick={() => handleRemoveSynonym(synonym)}
                          className="ml-1 hover:text-destructive"
                          disabled={isSubmitting}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* Image Upload */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Image
              </h3>
              
              <div className="space-y-2">
                {imagePreview ? (
                  <div className="relative inline-block">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-32 h-32 object-cover rounded-md border"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 hover:bg-destructive/90"
                      disabled={isSubmitting}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed rounded-md p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <Label
                      htmlFor="image-upload"
                      className="cursor-pointer text-sm text-muted-foreground hover:text-foreground"
                    >
                      Click to upload image
                    </Label>
                    <Input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                  </div>
                )}
              </div>
            </div>
          </form>
        </div>

        {/* Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <Button
            variant="outline"
            onClick={() => handleDialogChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !formData.name}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}