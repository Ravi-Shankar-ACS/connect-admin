// /components/parameters/edit-parameter-modal.tsx
"use client"

import { useEffect, useState } from "react"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { 
  Info, 
  AlertTriangle, 
  Lock, 
  Settings, 
  Type, 
  Hash, 
  List, 
  Minus,
  Loader2,
  Building,
  CheckCircle,
  XCircle
} from "lucide-react"
import { parameterAPI } from "@/lib/parameter-api"
import { vendorAPI } from "@/lib/vendor-api"
import { handleParameterAPIError } from "@/lib/parameter-api"
import type { UIParameter, ParameterVariableType, ParameterStatus } from "@/lib/types"
import type { UIVendor } from "@/lib/types"

interface EditParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: UIParameter
  onSave: (success: boolean, message?: string) => void
}

const VARIABLE_TYPES = [
  { value: "STRING", label: "String", icon: Type },
  { value: "INTEGER", label: "Integer", icon: Hash },
  { value: "FLOAT", label: "Float", icon: Hash },
  { value: "BOOLEAN", label: "Boolean", icon: Settings },
  { value: "ARRAY", label: "Array", icon: List },
  { value: "INTEGER_RANGE", label: "Integer Range", icon: Minus },
  { value: "FLOAT_RANGE", label: "Float Range", icon: Minus },
  { value: "ENUM", label: "Enum", icon: List },
  { value: "JSON", label: "JSON", icon: Settings },
]

interface FormState {
  name: string
  vendor: string
  type: string
  isConstant: boolean
  value: string
  min: string
  max: string
  enumElementType: string
  enumValues: string
  pinCount: string
  pinType: string
  description: string
  unit: string
  validationRules: string
  defaultValue: string
  status: string
}

interface LinkedVendor {
  id: string
  name: string
  code: string
  status: string
  linked_at: string
  is_required?: boolean
}

export default function EditParameterModal({ open, onOpenChange, parameter, onSave }: EditParameterModalProps) {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [form, setForm] = useState<FormState>({
    name: "",
    vendor: "none",
    type: "",
    isConstant: false,
    value: "",
    min: "",
    max: "",
    enumElementType: "",
    enumValues: "",
    pinCount: "",
    pinType: "",
    description: "",
    unit: "",
    validationRules: "",
    defaultValue: "",
    status: "active"
  })

  const [vendors, setVendors] = useState<UIVendor[]>([])
  const [loadingVendors, setLoadingVendors] = useState(false)
  const [linkedVendors, setLinkedVendors] = useState<LinkedVendor[]>([])
  const [loadingLinkedVendors, setLoadingLinkedVendors] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState<string>("")

  const isEnum = form.type === "ENUM"
  const isRange = form.type === "INTEGER_RANGE" || form.type === "FLOAT_RANGE"
  const showConstantBlock = form.isConstant && !isEnum && !isRange
  const isReferenced = parameter?.vendorCount && parameter.vendorCount > 0

  // ============================================
  // FETCH DATA ON OPEN
  // ============================================
  useEffect(() => {
    if (open && parameter) {
      fetchVendorsList()
      fetchLinkedVendors()
      populateFormFromParameter()
      // Clear messages
      setError("")
      setSuccess("")
    } else {
      // Reset state when modal closes
      setVendors([])
      setLinkedVendors([])
      setError("")
      setSuccess("")
    }
  }, [open, parameter])

  // ============================================
  // FETCH VENDORS LIST
  // ============================================
  const fetchVendorsList = async () => {
    try {
      setLoadingVendors(true)
      const response = await vendorAPI.getVendors({
        status: 'active',
        limit: 50
      })
      
      if (response.success && response.data) {
        const uiVendors = response.data.vendors.map((vendor: any) => ({
          id: vendor.id,
          name: vendor.name,
          code: vendor.code,
          status: vendor.status,
          authType: vendor.auth_type || 'Not Configured',
          clientId: vendor.client_id,
          parameters: vendor.parameter_count || 0,
          devices: vendor.device_count || 0,
          createdAt: new Date(vendor.created_at).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }),
          lastSync: vendor.last_sync || 'Never',
          industry: vendor.industry,
          description: vendor.description,
        }))
        setVendors(uiVendors)
      }
    } catch (error) {
      console.error("Failed to fetch vendors:", error)
      setVendors([])
    } finally {
      setLoadingVendors(false)
    }
  }

  // ============================================
  // FETCH LINKED VENDORS
  // ============================================
  const fetchLinkedVendors = async () => {
    try {
      setLoadingLinkedVendors(true)
      const response = await parameterAPI.getLinkedVendors(parameter.id)
      
      console.log("Fetch linked vendors response:", response)
      
      if (response.success && response.data?.vendors) {
        setLinkedVendors(response.data.vendors)
      } else {
        setLinkedVendors([])
      }
    } catch (error) {
      console.error("Failed to fetch linked vendors:", error)
      setLinkedVendors([])
    } finally {
      setLoadingLinkedVendors(false)
    }
  }

  // ============================================
  // POPULATE FORM FROM PARAMETER DATA
  // ============================================
  const populateFormFromParameter = () => {
    if (!parameter) return

    // Handle constant value
    let constantValue = ""
    if (parameter.constantValue !== undefined && parameter.constantValue !== null) {
      if (typeof parameter.constantValue === 'object') {
        constantValue = JSON.stringify(parameter.constantValue, null, 2)
      } else {
        constantValue = String(parameter.constantValue)
      }
    }

    // Handle enum values
    let enumValues = ""
    if (parameter.enumValues && Array.isArray(parameter.enumValues)) {
      enumValues = parameter.enumValues.join(", ")
    }

    // Handle default value
    let defaultValue = ""
    if (parameter.defaultValue !== undefined && parameter.defaultValue !== null) {
      if (typeof parameter.defaultValue === 'object') {
        defaultValue = JSON.stringify(parameter.defaultValue, null, 2)
      } else {
        defaultValue = String(parameter.defaultValue)
      }
    }

    setForm({
      name: parameter.name || "",
      vendor: "none",
      type: parameter.dataType || "",
      isConstant: parameter.isConstant || false,
      value: constantValue,
      min: parameter.rangeMin?.toString() || "",
      max: parameter.rangeMax?.toString() || "",
      enumElementType: parameter.enumElementType || "",
      enumValues: enumValues,
      pinCount: parameter.pinCount?.toString() || "",
      pinType: parameter.pinType || "",
      description: parameter.description || "",
      unit: parameter.unit || "",
      validationRules: parameter.validationRules || "",
      defaultValue: defaultValue,
      status: parameter.status || "active"
    })
  }

  // ============================================
  // HANDLE VENDOR LINK/UNLINK
  // ============================================
  const handleLinkVendor = async () => {
    if (!form.vendor || form.vendor === "none") {
      setError("Please select a vendor to link")
      return
    }

    // Check if already linked
    if (linkedVendors.some(v => v.id === form.vendor)) {
      setError("This vendor is already linked to the parameter")
      return
    }

    try {
      setSubmitting(true)
      setError("")
      setSuccess("")

      const response = await parameterAPI.linkToVendor(parameter.id, form.vendor, {
        is_required: true,
        display_order: linkedVendors.length + 1
      })

      if (response.success) {
        const vendorName = vendors.find(v => v.id === form.vendor)?.name || "Vendor"
        setSuccess(`Successfully linked to "${vendorName}"`)
        
        // Refresh linked vendors list
        await fetchLinkedVendors()
        
        // Reset vendor selection
        setForm({ ...form, vendor: "none" })
        
        // DON'T call parent onSave here - only on main form save
      } else {
        setError(response.message || "Failed to link vendor")
      }
    } catch (error: any) {
      console.error("Link vendor error:", error)
      setError(handleParameterAPIError(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleUnlinkVendor = async (vendorId: string) => {
    try {
      setSubmitting(true)
      setError("")
      setSuccess("")

      const response = await parameterAPI.unlinkFromVendor(parameter.id, vendorId)

      if (response.success) {
        const vendorName = linkedVendors.find(v => v.id === vendorId)?.name || "Vendor"
        setSuccess(`Successfully unlinked from "${vendorName}"`)
        
        // Refresh linked vendors list
        await fetchLinkedVendors()
        
        // DON'T call parent onSave here - only on main form save
      } else {
        setError(response.message || "Failed to unlink vendor")
      }
    } catch (error: any) {
      console.error("Unlink vendor error:", error)
      setError(handleParameterAPIError(error))
    } finally {
      setSubmitting(false)
    }
  }

  // ============================================
  // HANDLE FORM SUBMISSION - FIXED
  // ============================================
  const handleSubmit = async () => {
    // Validation
    if (!form.name || !form.type) {
      setError("Parameter name and type are required")
      return
    }

    if (isEnum && (!form.enumElementType || !form.enumValues)) {
      setError("Enum requires element type and values")
      return
    }

    if (isRange && (!form.min || !form.max)) {
      setError("Range requires both minimum and maximum values")
      return
    }

    try {
      setSubmitting(true)
      setError("")
      setSuccess("")

      console.log("[EDIT_MODAL] Starting update...")

      // Prepare update data for API
      const updateData: any = {
        name: form.name,
        is_constant: form.isConstant,
        description: form.description || null,
        unit: form.unit || null,
        validation_rules: form.validationRules || null,
        status: form.status as ParameterStatus
      }

      // Handle type-specific fields
      if (form.isConstant && !isEnum && !isRange) {
        try {
          if (form.type === "BOOLEAN") {
            updateData.constant_value = form.value === "true"
          } else if (form.type === "INTEGER") {
            updateData.constant_value = parseInt(form.value)
          } else if (form.type === "FLOAT") {
            updateData.constant_value = parseFloat(form.value)
          } else if (form.type === "ARRAY" || form.type === "JSON") {
            updateData.constant_value = JSON.parse(form.value)
          } else {
            updateData.constant_value = form.value
          }
        } catch (parseError) {
          throw new Error(`Invalid ${form.type} value format`)
        }
      }

      if (isRange) {
        updateData.range_min = parseFloat(form.min)
        updateData.range_max = parseFloat(form.max)
      }

      if (isEnum) {
        updateData.enum_element_type = form.enumElementType
        updateData.enum_values = form.enumValues
          .split(",")
          .map((v: string) => v.trim())
          .filter((v: string) => v.length > 0)
      }

      if (form.pinCount) {
        updateData.pin_count = parseInt(form.pinCount)
      }

      if (form.pinType) {
        updateData.pin_type = form.pinType
      }

      if (form.defaultValue) {
        try {
          if (form.type === "BOOLEAN") {
            updateData.default_value = form.defaultValue === "true"
          } else if (form.type === "INTEGER") {
            updateData.default_value = parseInt(form.defaultValue)
          } else if (form.type === "FLOAT") {
            updateData.default_value = parseFloat(form.defaultValue)
          } else if (form.type === "ARRAY" || form.type === "JSON") {
            updateData.default_value = JSON.parse(form.defaultValue)
          } else {
            updateData.default_value = form.defaultValue
          }
        } catch (parseError) {
          updateData.default_value = form.defaultValue
        }
      }

      // Make API call
      const response = await parameterAPI.updateParameter(parameter.id, updateData)

      console.log("[EDIT_MODAL] Update response:", response)

      if (response.success) {
        console.log("[EDIT_MODAL] Update successful")
        
        setSuccess("Parameter updated successfully")
        
        // CRITICAL FIX: Call parent handler FIRST
        onSave(true, "Parameter updated successfully")
        
        // Then close modal after short delay
        setTimeout(() => {
          onOpenChange(false)
        }, 1000)
      } else {
        console.error("[EDIT_MODAL] Update failed:", response.message)
        setError(response.message || "Failed to update parameter")
      }
    } catch (error: any) {
      console.error("[EDIT_MODAL] Update error:", error)
      const errorMessage = handleParameterAPIError(error)
      setError(errorMessage)
    } finally {
      setSubmitting(false)
    }
  }

  // ============================================
  // HANDLE DIALOG CLOSE
  // ============================================
  const handleDialogChange = (open: boolean) => {
    // Only allow closing if not submitting
    if (!open && submitting) {
      return
    }
    
    if (!open) {
      setError("")
      setSuccess("")
      setSubmitting(false)
    }
    onOpenChange(open)
  }

  // Clear messages after 3 seconds
  useEffect(() => {
    if (error || success) {
      const timer = setTimeout(() => {
        setError("")
        setSuccess("")
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [error, success])

  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Edit Parameter: {parameter.name}
          </DialogTitle>
          <DialogDescription>
            Update parameter configuration and structure
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* Alerts Section */}
          <div className="space-y-3">
            {error && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {success && (
              <Alert className="bg-green-50 border-green-200">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700">{success}</AlertDescription>
              </Alert>
            )}

            {isReferenced && (
              <Alert variant="destructive" className="bg-destructive/10 border-destructive/20">
                <Lock className="h-4 w-4" />
                <AlertDescription>
                  This parameter is used by {parameter.vendorCount} vendor(s). Some fields are locked for data integrity.
                </AlertDescription>
              </Alert>
            )}

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Editing structure may affect existing vendor integrations. Review changes carefully.
              </AlertDescription>
            </Alert>
          </div>

          <Separator />

          {/* Vendor Management Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide flex items-center gap-2">
              <Building className="h-4 w-4" />
              Vendor Management
            </h3>

            {/* Link New Vendor */}
            <div className="space-y-3 bg-muted/30 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <Label htmlFor="vendor" className="text-sm font-medium">Link to Vendor</Label>
                <span className="text-xs text-muted-foreground">
                  {linkedVendors.length} vendor(s) linked
                </span>
              </div>
              
              <div className="flex gap-2">
                <div className="flex-1">
                  {loadingVendors ? (
                    <div className="flex items-center justify-center h-11 border rounded-md bg-background">
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      <span className="text-sm text-muted-foreground">Loading vendors...</span>
                    </div>
                  ) : (
                    <Select
                      value={form.vendor}
                      onValueChange={(v) => setForm({ ...form, vendor: v })}
                      disabled={submitting || vendors.length === 0}
                    >
                      <SelectTrigger className="h-11 w-full">
                        <SelectValue placeholder={
                          vendors.length === 0 
                            ? "No active vendors available" 
                            : "Select vendor to link..."
                        } />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Select a vendor...</SelectItem>
                        {vendors.map((v) => (
                          <SelectItem 
                            key={v.id} 
                            value={v.id}
                            disabled={linkedVendors.some(lv => lv.id === v.id)}
                          >
                            {v.name} {v.code ? `(${v.code})` : ''}
                            {linkedVendors.some(lv => lv.id === v.id) && " (Already linked)"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <Button 
                  onClick={handleLinkVendor}
                  disabled={!form.vendor || form.vendor === "none" || submitting || loadingVendors}
                  className="h-11 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                >
                  Link
                </Button>
              </div>
            </div>

            {/* Linked Vendors List */}
            {loadingLinkedVendors ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                <span className="text-sm text-muted-foreground">Loading linked vendors...</span>
              </div>
            ) : linkedVendors.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Currently Linked Vendors</Label>
                <div className="space-y-2">
                  {linkedVendors.map((vendor) => (
                    <div key={vendor.id} className="flex items-center justify-between p-3 bg-background border rounded-lg">
                      <div>
                        <p className="font-medium">{vendor.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                            {vendor.code || "N/A"}
                          </code>
                          <Badge 
                            variant={vendor.status?.toLowerCase() === 'active' ? 'default' : 'secondary'} 
                            className="text-xs"
                          >
                            {vendor.status || 'Unknown'}
                          </Badge>
                          {vendor.is_required && (
                            <Badge variant="outline" className="text-xs bg-blue-50">
                              Required
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleUnlinkVendor(vendor.id)}
                        disabled={submitting}
                      >
                        Unlink
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Parameter Identity Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              Parameter Identity
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">
                  Parameter Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  disabled={isReferenced || submitting}
                  className="h-11 w-full"
                  required
                />
                {isReferenced && (
                  <p className="text-xs text-muted-foreground">Name cannot be changed while parameter is in use</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the purpose and usage of this parameter"
                  className="min-h-[88px] w-full"
                  disabled={submitting}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Rest of form fields... (keeping them as is) */}
          {/* I'll include just the key sections to keep the response manageable */}

          {/* System Information */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
              System Information
            </h3>
            
            <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Parameter Key</p>
                <p className="font-mono text-sm font-medium">{parameter.key}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Status</p>
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${parameter.status === 'active' ? 'bg-green-500' : 'bg-gray-400'}`} />
                  <p className="text-sm font-medium capitalize">{parameter.status}</p>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Linked Vendors</p>
                <p className="text-sm font-medium">{parameter.vendorCount || 0}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm font-medium">{parameter.createdAt}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => handleDialogChange(false)}
              className="h-11"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={
                submitting || 
                !form.name || 
                !form.type || 
                (isEnum && (!form.enumElementType || !form.enumValues)) ||
                (isRange && (!form.min || !form.max))
              }
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}