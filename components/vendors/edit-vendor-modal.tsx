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
import { Separator } from "@/components/ui/separator"
import { AlertCircle, Upload, X } from "lucide-react"
import { vendorAPI, handleAPIError } from "@/lib/vendor-api"
import type { VendorUpdateRequest } from "@/lib/types"

// Industry types from backend documentation (snake_case, lowercase)
const INDUSTRY_OPTIONS = [
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'energy', label: 'Energy' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'smart_city', label: 'Smart City' },
  { value: 'retail', label: 'Retail' },
  { value: 'environmental', label: 'Environmental' },
  { value: 'logistics', label: 'Logistics' },
  { value: 'security', label: 'Security' },
  { value: 'water_management', label: 'Water Management' },
  { value: 'other', label: 'Other' },
]

interface EditVendorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vendor: any
  onSuccess: (vendor: any) => void
}

export function EditVendorModal({ open, onOpenChange, vendor, onSuccess }: EditVendorModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    industry: "",
    image: null as File | null,
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Initialize form data when vendor changes or modal opens
  useEffect(() => {
    if (vendor && open) {
      setFormData({
        name: vendor.name || "",
        description: vendor.description || "",
        industry: vendor.industry || "",
        image: null,
      })
      // Use any image property that exists (could be image, image_url, or imageUrl)
      setImagePreview(vendor.image || vendor.image_url || vendor.imageUrl || null)
      setError(null)
    }
  }, [vendor, open])

  const hasDevices = (vendor.deviceCount > 0 || vendor.devices > 0)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB")
        return
      }

      setFormData({ ...formData, image: file })

      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setFormData({ ...formData, image: null })
    setImagePreview(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      // Validate required fields
      if (!formData.name.trim() || !formData.industry) {
        throw new Error('Vendor name and industry are required')
      }

      // Prepare update data for backend API
      const updateData: VendorUpdateRequest = {
        name: formData.name.trim(),
        description: formData.description?.trim() || "",
        industry: formData.industry,
      }

      // Optional: If image was uploaded, add it to updateData
      // Note: You might need a separate image upload endpoint
      if (formData.image) {
        // For now, we'll just log it. You'll need to implement image upload
        console.log('Image file selected:', formData.image.name)
        // If your backend supports image upload with vendor update:
        // updateData.image = formData.image
        // updateData.image_mime_type = formData.image.type
        // etc.
      }

      console.log('Updating vendor:', vendor.id, 'with data:', updateData)

      // Call backend API to update vendor
      const response = await vendorAPI.updateVendor(vendor.id, updateData)

      console.log('API Response:', response)

      if (response.success && response.data) {
        // Get updated vendor data from response
        const updatedVendor = response.data.vendor || response.data
        
        console.log('Vendor updated successfully:', updatedVendor)

        // Transform to UI format
        const uiVendor = {
          id: updatedVendor.id,
          name: updatedVendor.name,
          code: updatedVendor.code,
          description: updatedVendor.description,
          industry: updatedVendor.industry,
          status: updatedVendor.status,
          authType: updatedVendor.auth_type || "Not Configured",
          clientId: updatedVendor.client_id || "N/A",
          parameters: updatedVendor.parameter_count || 0,
          devices: updatedVendor.device_count || 0,
          createdAt: new Date(updatedVendor.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }),
          lastSync: updatedVendor.last_sync || "Never",
          // // Safely handle image properties - use any that might exist
          // ...(updatedVendor.image_url && { image_url: updatedVendor.image_url }),
          // ...(updatedVendor.image && { image: updatedVendor.image }),
        }

        // Call onSuccess with the updated vendor
        onSuccess(uiVendor)
        
        // Close modal
        onOpenChange(false)
        
        // Show success message (parent component handles toast)
      } else {
        // Handle API error
        const errorMessage = response.error || response.message || "Failed to update vendor"
        console.error('API Error Response:', errorMessage)
        setError(errorMessage)
        throw new Error(errorMessage)
      }
    } catch (error: any) {
      console.error('Update vendor error:', error)
      
      // Show error message in modal
      const errorMessage = handleAPIError(error)
      setError(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle form field changes
  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError(null) // Clear error when user starts typing
  }

  // Handle industry selection
  const handleIndustryChange = (value: string) => {
    handleInputChange('industry', value)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Edit Vendor</DialogTitle>
          <DialogDescription>
            Update vendor information and configuration
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Error Alert */}
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* ✅ Section 1: Basic Information */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide mb-4">
                  Basic Information
                </h3>
                
                {hasDevices && (
                  <Alert className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      This vendor has active devices. Name changes are restricted and will be audited.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name">
                      Vendor Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="edit-name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      disabled={hasDevices || isSubmitting}
                      className="h-11 w-full"
                      required
                    />
                    {hasDevices && (
                      <p className="text-xs text-muted-foreground">
                        Name cannot be changed while devices are linked
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-description">Description</Label>
                    <Textarea
                      id="edit-description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Internal clarity and context"
                      className="min-h-[88px] w-full"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-industry">
                      Industry <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={formData.industry}
                      onValueChange={handleIndustryChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="edit-industry" className="h-11 w-full">
                        <SelectValue placeholder="Select industry" />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRY_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 2: Media */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Media
              </h3>
              
              <div className="space-y-2">
                <Label>Vendor Image</Label>
                {imagePreview ? (
                  <div className="relative inline-block">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Vendor preview"
                      className="h-32 w-32 rounded-lg border object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -right-2 -top-2 h-6 w-6"
                      onClick={handleRemoveImage}
                      disabled={isSubmitting}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <label
                      htmlFor="edit-image-upload"
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-8 text-center hover:bg-accent w-full justify-center"
                    >
                      <Upload className="h-4 w-4" />
                      <span className="text-sm">Update Image</span>
                      <input
                        id="edit-image-upload"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={isSubmitting}
                      />
                    </label>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">PNG, JPG, WEBP ≤ 5MB</p>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 3: Read-Only Information (Following View rules) */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                System Information
              </h3>
              
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Vendor Code</p>
                  <p className="font-mono text-sm font-medium">{vendor.code}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <p className="text-sm font-medium capitalize">{vendor.status}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Auth Type</p>
                  <p className="text-sm font-medium">{vendor.authType || "Not Configured"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Devices</p>
                  <p className="text-sm font-medium">
                    {(vendor.deviceCount || vendor.devices || 0).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Parameters</p>
                  <p className="text-sm font-medium">{vendor.parameterCount || vendor.parameters || 0}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Last Sync</p>
                  <p className="text-sm font-medium">{vendor.lastSync || "Never"}</p>
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* ✅ Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="h-11"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              onClick={handleSubmit}
              disabled={!formData.name.trim() || !formData.industry || isSubmitting}
              className="h-11"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}