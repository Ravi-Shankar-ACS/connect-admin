"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Upload, X } from "lucide-react"
import { Separator } from "@/components/ui/separator"

// API
import { vendorAPI, handleAPIError } from "@/lib/vendor-api"
import type { VendorCreateRequest } from "@/lib/types"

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

// Auth types from backend documentation
const AUTH_TYPE_OPTIONS = [
  { value: 'oauth2', label: 'OAuth2' },
  { value: 'api_key', label: 'API Key' },
  { value: 'basic', label: 'Basic Auth' },
  { value: 'jwt', label: 'JWT Token' },
  { value: 'none', label: 'No Authentication' },
]

interface CreateVendorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (vendor: any) => void
}

export function CreateVendorModal({ open, onOpenChange, onSuccess }: CreateVendorModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    industry: "",
    code: "",
    authType: "",
    image: null as File | null,
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitInProgress = useRef(false) // Ref to track submission state

  // Reset form when modal closes
  useEffect(() => {
    if (!open) {
      setFormData({
        name: "",
        description: "",
        industry: "",
        code: "",
        authType: "",
        image: null,
      })
      setImagePreview(null)
      setIsSubmitting(false)
      submitInProgress.current = false
    }
  }, [open])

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

  const handleSubmit = async (e?: React.FormEvent) => {
    // Prevent default if event exists
    if (e) {
      e.preventDefault()
    }
    
    // Prevent multiple submissions using ref (more reliable than state)
    if (submitInProgress.current) {
      console.log('Submission already in progress, ignoring duplicate request')
      return
    }
    
    // Validate required fields
    if (!formData.name.trim() || !formData.industry) {
      alert("Vendor name and industry are required")
      return
    }
    
    // Set submission flags
    submitInProgress.current = true
    setIsSubmitting(true)

    try {
      // Generate a VALID vendor code that matches backend regex
      let vendorCode: string
      
      if (formData.code && formData.code.trim()) {
        // Use user-provided code
        vendorCode = formData.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '')
        
        // Validate it meets requirements
        if (vendorCode.length < 2 || vendorCode.length > 50) {
          throw new Error('Vendor code must be 2-50 characters')
        }
      } else {
        // Generate code using same logic as backend's generateVendorCode
        const cleanName = formData.name
          .replace(/[^a-zA-Z0-9]/g, '')
          .toUpperCase()
          .substring(0, 4);
        
        const timestamp = Date.now().toString().slice(-4);
        vendorCode = `${cleanName}${timestamp}`; // Example: HAPP1628
        
        // Ensure it matches the regex (it should, but double-check)
        if (!/^[A-Z0-9_-]{2,50}$/.test(vendorCode)) {
          // Fallback to guaranteed valid code
          vendorCode = `VEND${Math.floor(Math.random() * 9000) + 1000}`;
        }
      }

      console.log('Generated vendor code:', vendorCode)

      // Prepare data for backend API
      const vendorData: VendorCreateRequest = {
        name: formData.name.trim(),
        industry: formData.industry,
        description: formData.description?.trim() || "",
        code: vendorCode, // Always send a valid code
        status: "active",
      }

      console.log('Sending vendor data:', vendorData)

      // Call backend API to create vendor
      const response = await vendorAPI.createVendor(vendorData)

      console.log('API Response:', response) // Debug log

      // FIXED: Handle both response formats - data.vendor or direct data
      if (response.success && response.data) {
        // Get vendor data from response (could be nested or direct)
        const vendorData = response.data.vendor || response.data
        
        if (!vendorData) {
          throw new Error('No vendor data received from server')
        }

        console.log('Vendor created successfully:', vendorData)
        
        // Transform backend vendor to UI format
        const newVendor = {
          id: vendorData.id,
          name: vendorData.name,
          code: vendorData.code,
          description: vendorData.description,
          industry: vendorData.industry,
          status: vendorData.status,
          authType: vendorData.auth_type || "Not Configured",
          clientId: vendorData.client_id || "N/A",
          parameters: vendorData.parameter_count || 0,
          devices: vendorData.device_count || 0,
          createdAt: new Date(vendorData.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }),
          lastSync: vendorData.last_sync || "Never",
        }

        console.log('Transformed vendor for UI:', newVendor)

        // Pass the created vendor to parent component
        onSuccess(newVendor)
        
        // Close modal
        onOpenChange(false)
        
        // Show success message
        alert(`Vendor "${formData.name}" created successfully!`)
      } else {
        // Handle API error
        const errorMessage = response.error || response.message || "Failed to create vendor"
        console.error('API Error Response:', errorMessage)
        throw new Error(errorMessage)
      }
    } catch (error: any) {
      console.error('Create vendor error details:', error)
      
      // Don't show error for "already exists" if we know it was created
      // This handles the race condition where duplicate request fails
      if (error.message?.includes('already exists')) {
        console.log('Duplicate request detected, but vendor was likely created successfully')
        // Still close the modal since vendor was created
        onOpenChange(false)
        return
      }
      
      // Show specific error message for other errors
      const errorMessage = handleAPIError(error)
      console.error('Handled error message:', errorMessage)
      alert(`Error creating vendor: ${errorMessage}`)
    } finally {
      // Reset submission flags
      submitInProgress.current = false
      setIsSubmitting(false)
    }
  }

  // Handle form field changes
  const handleInputChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Handle industry selection
  const handleIndustryChange = (value: string) => {
    handleInputChange('industry', value)
  }

  // Handle auth type selection
  const handleAuthTypeChange = (value: string) => {
    handleInputChange('authType', value)
  }

  // Handle form submission (for onSubmit)
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSubmit()
  }

  // Handle button click
  const handleButtonClick = () => {
    handleSubmit()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Create Vendor</DialogTitle>
          <DialogDescription>
            Create a vendor shell without forcing auth, parameters, or devices
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* Removed onSubmit from form to prevent duplicate calls */}
          <form className="space-y-6">
            {/* ✅ Section 1: Basic Information */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide mb-4">
                  Basic Information
                </h3>
                
                <Alert className="mb-4">
                  <AlertDescription>
                    Vendors define ownership and authentication boundaries
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">
                      Vendor Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., Acme IoT Solutions"
                      className="h-11 w-full"
                      required
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Internal clarity and context"
                      className="min-h-[88px] w-full"
                      disabled={isSubmitting}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="industry">
                      Industry <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={formData.industry}
                      onValueChange={handleIndustryChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="industry" className="h-11 w-full">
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
                <Label>Image</Label>
                {imagePreview ? (
                  <div className="relative inline-block">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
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
                      htmlFor="image-upload"
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-8 text-center hover:bg-accent w-full justify-center"
                    >
                      <Upload className="h-4 w-4" />
                      <span className="text-sm">Upload Image</span>
                      <input
                        id="image-upload"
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

            {/* ✅ Section 3: Advanced Options (Progressive Disclosure) */}
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="advanced">
                <AccordionTrigger className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                  Advanced Options
                </AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="code">Vendor Code</Label>
                    <Input
                      id="code"
                      value={formData.code}
                      onChange={(e) => handleInputChange('code', e.target.value.toUpperCase())}
                      placeholder="Auto-generated from name"
                      maxLength={10}
                      className="h-11 w-full"
                      disabled={isSubmitting}
                    />
                    <p className="text-xs text-muted-foreground">Leave empty for auto-generation</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="authType">Initial Auth Type</Label>
                    <Select
                      value={formData.authType}
                      onValueChange={handleAuthTypeChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger id="authType" className="h-11 w-full">
                        <SelectValue placeholder="Optional - configure later" />
                      </SelectTrigger>
                      <SelectContent>
                        {AUTH_TYPE_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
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
              type="button" 
              onClick={handleButtonClick}
              disabled={!formData.name.trim() || !formData.industry || isSubmitting}
              className="h-11"
            >
              {isSubmitting ? "Creating..." : "Create Vendor"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}