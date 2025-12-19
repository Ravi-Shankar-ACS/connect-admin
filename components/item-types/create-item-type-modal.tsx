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
import { Checkbox } from "@/components/ui/checkbox"
import { Upload, X, Tag, Loader2, AlertCircle } from "lucide-react"

// API Integration
import { itemTypeAPI } from "@/lib/item-type-api"
import { vendorAPI } from "@/lib/vendor-api"
import { parameterAPI } from "@/lib/parameter-api"

interface CreateItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (newItemType: any) => void
}

export function CreateItemTypeModal({ open, onOpenChange, onSuccess }: CreateItemTypeModalProps) {
  // Form Data
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    vendor: "",
    image: null as File | null,
    synonyms: [] as string[],
  })

  // Dropdown Data
  const [vendors, setVendors] = useState<any[]>([])
  const [parameters, setParameters] = useState<any[]>([])
  const [selectedParameters, setSelectedParameters] = useState<string[]>([])

  // Loading States
  const [isLoadingVendors, setIsLoadingVendors] = useState(false)
  const [isLoadingParameters, setIsLoadingParameters] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // UI States
  const [synonymInput, setSynonymInput] = useState("")
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [error, setError] = useState("")

  // Fetch vendors and parameters when modal opens
  useEffect(() => {
    if (open) {
      fetchVendors()
      fetchParameters()
    }
  }, [open])

  const fetchVendors = async () => {
    setIsLoadingVendors(true)
    try {
      const response = await vendorAPI.getVendors({ 
        status: 'active', 
        limit: 100 
      })
      
      if (response.success && response.data) {
        setVendors(response.data.vendors)
      }
    } catch (error) {
      console.error('Failed to fetch vendors:', error)
    } finally {
      setIsLoadingVendors(false)
    }
  }

  const fetchParameters = async () => {
    setIsLoadingParameters(true)
    try {
      const response = await parameterAPI.getParameters({ 
        status: 'active', 
        limit: 100 
      })
      
      if (response.success && response.data) {
        setParameters(response.data.parameters)
      }
    } catch (error) {
      console.error('Failed to fetch parameters:', error)
    } finally {
      setIsLoadingParameters(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData({ ...formData, image: file })
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setFormData({ ...formData, image: null })
    setImagePreview(null)
  }

  const handleAddSynonym = () => {
    if (synonymInput.trim() && !formData.synonyms.includes(synonymInput.trim())) {
      setFormData({
        ...formData,
        synonyms: [...formData.synonyms, synonymInput.trim()],
      })
      setSynonymInput("")
    }
  }

  const removeSynonym = (synonym: string) => {
    setFormData({
      ...formData,
      synonyms: formData.synonyms.filter((s) => s !== synonym),
    })
  }

  const toggleParameter = (paramId: string) => {
    setSelectedParameters(prev =>
      prev.includes(paramId)
        ? prev.filter(id => id !== paramId)
        : [...prev, paramId]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    // Validation
    if (!formData.name.trim()) {
      setError("Item type name is required")
      return
    }

    if (!formData.vendor) {
      setError("Please select a vendor")
      return
    }

    setIsSubmitting(true)

    try {
      // Prepare payload
      const payload = {
        name: formData.name.trim(),
        vendor: formData.vendor,
        description: formData.description.trim() || undefined,
        synonyms: formData.synonyms,
        tags: formData.synonyms,
        image: imagePreview || undefined,
        icon: imagePreview || undefined,
        // Map selected parameters to backend format
        parameters: selectedParameters.map((paramId, index) => ({
          parameter_id: paramId,
          is_required: false,  // Default to not required
          display_order: index
        }))
      }

      console.log('[Create Modal] Submitting:', payload)

      // Call API
      const response = await itemTypeAPI.createItemType(payload)

      if (response.success && response.data) {
        // Transform backend response to UI format
        const uiItemType = itemTypeAPI.transformItemTypeForUI(response.data)
        
        // Call success handler
        onSuccess(uiItemType)
        
        // Close modal
        onOpenChange(false)
        
        // Reset form
        resetForm()
      } else {
        throw new Error(response.error || 'Failed to create item type')
      }
    } catch (error: any) {
      console.error('Create item type error:', error)
      setError(itemTypeAPI.handleItemTypeAPIError(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      vendor: "",
      image: null,
      synonyms: [],
    })
    setSelectedParameters([])
    setSynonymInput("")
    setImagePreview(null)
    setError("")
  }

  const handleDialogChange = (open: boolean) => {
    if (!open && !isSubmitting) {
      resetForm()
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Create Item Type</DialogTitle>
          <DialogDescription>
            Define a device model blueprint. You can link parameters now or later.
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

            {/* Info Alert */}
            <Alert>
              <AlertDescription>
                Item Types define device models and can inherit default policies. Parameters and policies are optional during creation.
              </AlertDescription>
            </Alert>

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
                    placeholder="e.g., Smart Temperature Sensor v2"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    disabled={isSubmitting}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe this device model..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    disabled={isSubmitting}
                    rows={3}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* Vendor Selection */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Vendor <span className="text-destructive">*</span>
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="vendor">Select Vendor</Label>
                {isLoadingVendors ? (
                  <div className="flex items-center justify-center h-11 border rounded-md">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                ) : (
                  <Select
                    value={formData.vendor}
                    onValueChange={(value) => setFormData({ ...formData, vendor: value })}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Choose vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      {vendors.length === 0 ? (
                        <div className="p-2 text-sm text-muted-foreground">
                          No vendors available
                        </div>
                      ) : (
                        vendors.map((vendor) => (
                          <SelectItem key={vendor.id} value={vendor.id}>
                            {vendor.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </div>

            <Separator />

            {/* Parameter Selection (Optional) */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Parameters (Optional)
              </h3>
              
              <div className="space-y-2">
                <Label>Link Parameters</Label>
                {isLoadingParameters ? (
                  <div className="flex items-center justify-center h-24 border rounded-md">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto border rounded-md p-3 space-y-2">
                    {parameters.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No parameters available</p>
                    ) : (
                      parameters.map((param) => (
                        <label
                          key={param.id}
                          className="flex items-center gap-2 p-2 hover:bg-muted/50 rounded cursor-pointer"
                        >
                          <Checkbox
                            checked={selectedParameters.includes(param.id)}
                            onCheckedChange={() => toggleParameter(param.id)}
                            disabled={isSubmitting}
                          />
                          <div className="flex-1">
                            <p className="text-sm font-medium">{param.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {param.key} • {param.variable_type}
                            </p>
                          </div>
                        </label>
                      ))
                    )}
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  Select parameters that devices of this type will use. You can add more later.
                </p>
              </div>
            </div>

            <Separator />

            {/* Synonyms/Tags */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Synonyms / Tags (Optional)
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

                {formData.synonyms.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.synonyms.map((synonym) => (
                      <Badge key={synonym} variant="secondary" className="gap-1">
                        <Tag className="h-3 w-3" />
                        {synonym}
                        <button
                          type="button"
                          onClick={() => removeSynonym(synonym)}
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
                Image (Optional)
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
            disabled={isSubmitting || !formData.name || !formData.vendor}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              "Create Item Type"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}