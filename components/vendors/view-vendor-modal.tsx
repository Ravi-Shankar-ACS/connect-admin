"use client"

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
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Building2, Shield, Database, Activity, Calendar, Loader2 } from "lucide-react"
import { vendorAPI, handleAPIError } from "@/lib/vendor-api"

interface ViewVendorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vendor: any
  onEdit: () => void
}

export function ViewVendorModal({
  open,
  onOpenChange,
  vendor,
  onEdit,
}: ViewVendorModalProps) {
  const [vendorDetails, setVendorDetails] = useState<any>(null)
  const [authConfig, setAuthConfig] = useState<any>(null)
  const [dependencies, setDependencies] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Fetch detailed vendor data when modal opens
  useEffect(() => {
    const fetchVendorDetails = async () => {
      if (!open || !vendor?.id) return
      
      setIsLoading(true)
      setError(null)
      setVendorDetails(null)
      setAuthConfig(null)
      setDependencies(null)
      
      try {
        // 1. Fetch vendor details from API
        const vendorResponse = await vendorAPI.getVendorById(vendor.id)
        
        if (vendorResponse.success && vendorResponse.data) {
          const vendorData = vendorResponse.data.vendor || vendorResponse.data
          setVendorDetails(vendorData)
          
          // 2. Fetch auth config (404 is OK - means no auth configured)
          try {
            const authResponse = await vendorAPI.getVendorAuthConfig(vendor.id)
            if (authResponse.success && authResponse.data) {
              setAuthConfig(authResponse.data.authConfig || authResponse.data)
            }
            // If 404 error, authConfig remains null (this is fine)
          } catch (authError: any) {
            // 404 is expected if no auth config exists
            if (authError?.response?.status !== 404) {
              console.warn('Non-404 error fetching auth config:', authError)
            }
            // Don't set error state for expected 404
          }
          
          // 3. Fetch dependencies
          try {
            const depsResponse = await vendorAPI.getVendorDependencies(vendor.id)
            if (depsResponse.success && depsResponse.data) {
              setDependencies(depsResponse.data.dependencies || depsResponse.data)
            }
          } catch (depsError) {
            console.warn('Error fetching dependencies:', depsError)
            // Continue without dependencies
          }
        } else {
          throw new Error(vendorResponse.error || "Failed to fetch vendor details")
        }
      } catch (error: any) {
        console.error('Error fetching vendor details:', error)
        
        // Only show error if it's not a 404 for auth config
        if (error?.response?.status !== 404) {
          setError(handleAPIError(error))
        }
        
        // Fallback to the passed vendor data
        setVendorDetails(vendor)
      } finally {
        setIsLoading(false)
      }
    }

    fetchVendorDetails()
  }, [open, vendor])

  // Use detailed data if available, otherwise use passed vendor data
  const displayVendor = vendorDetails || vendor

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return "—"
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      return dateString
    }
  }

  // Get auth type display name
  const getAuthTypeDisplay = (authType?: string) => {
    if (!authType || authType === 'none') return "Not Configured"
    
    const authTypes: Record<string, string> = {
      'oauth2': 'OAuth 2.0',
      'api_key': 'API Key',
      'basic': 'Basic Auth',
      'jwt': 'JWT Token'
    }
    
    return authTypes[authType] || authType
  }

  // Get industry display name
  const getIndustryDisplay = (industry?: string) => {
    if (!industry) return "—"
    
    const industries: Record<string, string> = {
      'manufacturing': 'Manufacturing',
      'energy': 'Energy',
      'healthcare': 'Healthcare',
      'transportation': 'Transportation',
      'agriculture': 'Agriculture',
      'smart_city': 'Smart City',
      'retail': 'Retail',
      'environmental': 'Environmental',
      'logistics': 'Logistics',
      'security': 'Security',
      'water_management': 'Water Management',
      'other': 'Other'
    }
    
    return industries[industry] || industry.replace('_', ' ').toUpperCase()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Vendor Details</DialogTitle>
          <DialogDescription>
            View vendor configuration, usage, and health
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Loading vendor details...</span>
            </div>
          ) : error ? (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <p className="text-destructive text-sm">{error}</p>
              <Button 
                variant="outline" 
                size="sm" 
                className="mt-2"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </div>
          ) : (
            <>
              {/* ✅ Summary Strip */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Vendor</p>
                  <p className="font-medium text-lg">{displayVendor.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Code</p>
                  <p className="font-mono text-sm font-medium">{displayVendor.code}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
                  <Badge 
                    variant={displayVendor.status === "active" ? "default" : "secondary"}
                    className={
                      displayVendor.status === "active"
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                        : displayVendor.status === "inactive"
                        ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                        : "bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0"
                    }
                  >
                    {displayVendor.status}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Industry</p>
                  <p className="font-medium">{getIndustryDisplay(displayVendor.industry)}</p>
                </div>
              </div>

              <Separator />

              {/* ✅ Section 1: Basic Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Basic Information
                  </h3>
                </div>
                
                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Description</p>
                    <p className="text-sm">{displayVendor.description || "No description provided"}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Created</p>
                      <p className="text-sm font-medium">{formatDate(displayVendor.created_at || displayVendor.createdAt)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Last Updated</p>
                      <p className="text-sm font-medium">{formatDate(displayVendor.updated_at || displayVendor.updatedAt)}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* ✅ Section 2: Authentication */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Authentication
                  </h3>
                </div>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Auth Type</p>
                      <Badge variant="outline" className="text-xs">
                        {getAuthTypeDisplay(authConfig?.auth_type || displayVendor.auth_type || displayVendor.authType)}
                      </Badge>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">
                        {authConfig?.auth_type === 'oauth2' ? 'Client ID' : 
                         authConfig?.auth_type === 'api_key' ? 'API Key Name' : 
                         authConfig?.auth_type === 'basic' ? 'Username' :
                         '—'}
                      </p>
                      <p className="font-mono text-xs bg-muted p-2 rounded truncate">
                        {authConfig?.oauth2_client_id || 
                         authConfig?.api_key_name || 
                         authConfig?.basic_auth_username || 
                         displayVendor.client_id || 
                         displayVendor.clientId || 
                         "Not Configured"}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Auth Status</p>
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full ${
                        authConfig?.is_enabled 
                          ? "bg-green-500" 
                          : authConfig?.auth_type
                            ? "bg-amber-500"
                            : "bg-gray-300"
                      }`} />
                      <p className="text-sm">
                        {authConfig?.is_enabled 
                          ? "Enabled" 
                          : authConfig?.auth_type 
                            ? "Disabled" 
                            : "Not Configured"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* ✅ Section 3: Dependencies & Usage */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Dependencies & Usage
                  </h3>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2 text-center p-4 bg-muted/20 rounded-lg">
                    <Database className="h-6 w-6 mx-auto text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Parameters</p>
                    <p className="text-3xl font-bold">
                      {dependencies?.details?.parameters || 
                       displayVendor.parameter_count || 
                       displayVendor.parameters || 
                       0}
                    </p>
                  </div>
                  
                  <div className="space-y-2 text-center p-4 bg-muted/20 rounded-lg">
                    <Building2 className="h-6 w-6 mx-auto text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Devices</p>
                    <p className="text-3xl font-bold">
                      {dependencies?.details?.devices || 
                       displayVendor.device_count || 
                       displayVendor.devices || 
                       0}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* ✅ Section 4: Sync Information */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Sync Information
                  </h3>
                </div>
                
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Last Sync</p>
                      <p className="text-sm font-medium">
                        {displayVendor.last_sync_date || 
                         displayVendor.last_sync || 
                         displayVendor.lastSync || 
                         "Never"}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Sync Count</p>
                      <p className="text-sm font-medium">
                        {dependencies?.details?.syncs || 0}
                      </p>
                    </div>
                  </div>
                  
                  {dependencies?.hasDependencies && (
                    <div className="space-y-1 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <p className="text-xs text-amber-800 font-medium">Active Dependencies</p>
                      <p className="text-sm text-amber-700">
                        This vendor has {dependencies.details.parameters || 0} parameters, 
                        {dependencies.details.devices || 0} devices, and 
                        {dependencies.details.syncs || 0} sync records.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* ✅ Fixed Footer with only Close and Edit buttons */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="h-11"
              disabled={isLoading}
            >
              Close
            </Button>
            <Button 
              onClick={onEdit}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              disabled={isLoading}
            >
              Edit Vendor
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}