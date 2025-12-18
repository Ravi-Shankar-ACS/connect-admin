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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Eye, EyeOff, ShieldCheck, Key, Lock, Globe, Loader2 } from "lucide-react"
import { vendorAPI, handleAPIError } from "@/lib/vendor-api"

// Define the auth config type that matches what your backend actually returns
interface BackendAuthConfig {
  id?: string;
  vendor_id?: string;
  auth_type: 'oauth2' | 'api_key' | 'basic' | 'jwt' | 'none';
  is_enabled: boolean;
  
  // OAuth2
  oauth2_client_id?: string;
  oauth2_client_secret_encrypted?: string;
  oauth2_auth_url?: string;
  oauth2_token_url?: string;
  oauth2_redirect_url?: string;
  oauth2_scope?: string;
  
  // API Key
  api_key_name?: string;
  api_key_value_encrypted?: string;
  api_key_header_name?: string;
  
  // Basic Auth
  basic_auth_username?: string;
  basic_auth_password_encrypted?: string;
  
  // JWT
  jwt_secret_encrypted?: string;
  jwt_issuer?: string;
  jwt_audience?: string;
  
  // Optional metadata (may not always be in response)
  last_validated_at?: string;
  validation_status?: string;
  validation_error?: string;
  created_at?: string; // Optional - may not be in response
  updated_at?: string; // Optional - may not be in response
  created_by_user_id?: string;
  updated_by_user_id?: string;
}

interface AuthFormData {
  auth_type: 'oauth2' | 'api_key' | 'basic' | 'jwt' | 'none';
  is_enabled?: boolean;
  
  // OAuth2
  oauth2_client_id?: string;
  oauth2_client_secret?: string; // For new input only
  oauth2_auth_url?: string;
  oauth2_token_url?: string;
  oauth2_redirect_url?: string;
  oauth2_scope?: string;
  
  // API Key
  api_key_name?: string;
  api_key_value?: string; // For new input only
  api_key_header_name?: string;
  
  // Basic Auth
  basic_auth_username?: string;
  basic_auth_password?: string; // For new input only
  
  // JWT
  jwt_secret?: string; // For new input only
  jwt_issuer?: string;
  jwt_audience?: string;
}

interface ConfigureAuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  vendor: {
    id: string;
    name: string;
    authType?: string;
  };
  onSuccess: (authData: any) => void;
}

export function ConfigureAuthModal({ open, onOpenChange, vendor, onSuccess }: ConfigureAuthModalProps) {
  const [authType, setAuthType] = useState<'oauth2' | 'api_key' | 'basic' | 'jwt' | 'none'>('none')
  const [showSecrets, setShowSecrets] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<AuthFormData>({
    auth_type: 'none',
    is_enabled: true,
  })

  // Load existing auth config when modal opens
  useEffect(() => {
    const loadAuthConfig = async () => {
      if (!open || !vendor?.id) return
      
      setIsFetching(true)
      setError(null)
      
      try {
        const response = await vendorAPI.getVendorAuthConfig(vendor.id)
        
        if (response.success && response.data) {
          // Handle both response formats - use type assertion
          const authConfig = response.data.authConfig || response.data
          
          // Map backend data to frontend form
          const initialFormData: AuthFormData = {
            auth_type: authConfig.auth_type || 'none',
            is_enabled: authConfig.is_enabled !== false,
            
            // OAuth2
            oauth2_client_id: (authConfig as any).oauth2_client_id,
            oauth2_client_secret: '', // Never show real secret, leave empty
            oauth2_auth_url: (authConfig as any).oauth2_auth_url,
            oauth2_token_url: (authConfig as any).oauth2_token_url,
            oauth2_redirect_url: (authConfig as any).oauth2_redirect_url,
            oauth2_scope: (authConfig as any).oauth2_scope,
            
            // API Key
            api_key_name: (authConfig as any).api_key_name,
            api_key_value: '', // Never show real key, leave empty
            api_key_header_name: (authConfig as any).api_key_header_name || 'X-API-Key',
            
            // Basic Auth
            basic_auth_username: (authConfig as any).basic_auth_username,
            basic_auth_password: '', // Never show real password, leave empty
            
            // JWT
            jwt_secret: '', // Never show real secret, leave empty
            jwt_issuer: (authConfig as any).jwt_issuer,
            jwt_audience: (authConfig as any).jwt_audience,
          }
          
          setFormData(initialFormData)
          setAuthType(authConfig.auth_type || 'none')
        }
      } catch (error: any) {
        // 404 is expected if no auth config exists
        if (error?.response?.status !== 404) {
          console.warn('Error loading auth config:', error)
        }
        // Reset to default for new configuration
        setFormData({
          auth_type: 'none',
          is_enabled: true,
        })
        setAuthType('none')
      } finally {
        setIsFetching(false)
      }
    }

    loadAuthConfig()
  }, [open, vendor])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      // Validate required fields based on auth type
      if (authType === 'oauth2') {
        if (!formData.oauth2_client_id?.trim()) {
          throw new Error('Client ID is required for OAuth2')
        }
        if (!formData.oauth2_auth_url?.trim()) {
          throw new Error('Authorization URL is required for OAuth2')
        }
        if (!formData.oauth2_token_url?.trim()) {
          throw new Error('Token URL is required for OAuth2')
        }
      } else if (authType === 'api_key') {
        if (!formData.api_key_name?.trim()) {
          throw new Error('API Key name is required')
        }
      } else if (authType === 'basic') {
        if (!formData.basic_auth_username?.trim()) {
          throw new Error('Username is required for Basic Auth')
        }
      } else if (authType === 'jwt') {
        if (!formData.jwt_issuer?.trim()) {
          throw new Error('Issuer is required for JWT')
        }
      }

      // Prepare data for backend - use proper backend field names
      const backendData: any = {
        auth_type: authType,
        is_enabled: formData.is_enabled !== false,
      }

      // Add fields based on auth type
      if (authType === 'oauth2') {
        backendData.oauth2_client_id = formData.oauth2_client_id
        // Only send client secret if user entered a new one
        if (formData.oauth2_client_secret?.trim()) {
          backendData.oauth2_client_secret_encrypted = formData.oauth2_client_secret
        }
        backendData.oauth2_auth_url = formData.oauth2_auth_url
        backendData.oauth2_token_url = formData.oauth2_token_url
        backendData.oauth2_redirect_url = formData.oauth2_redirect_url
        backendData.oauth2_scope = formData.oauth2_scope
      } else if (authType === 'api_key') {
        backendData.api_key_name = formData.api_key_name
        // Only send API key if user entered a new one
        if (formData.api_key_value?.trim()) {
          backendData.api_key_value_encrypted = formData.api_key_value
        }
        backendData.api_key_header_name = formData.api_key_header_name || 'X-API-Key'
      } else if (authType === 'basic') {
        backendData.basic_auth_username = formData.basic_auth_username
        // Only send password if user entered a new one
        if (formData.basic_auth_password?.trim()) {
          backendData.basic_auth_password_encrypted = formData.basic_auth_password
        }
      } else if (authType === 'jwt') {
        // Only send JWT secret if user entered a new one
        if (formData.jwt_secret?.trim()) {
          backendData.jwt_secret_encrypted = formData.jwt_secret
        }
        backendData.jwt_issuer = formData.jwt_issuer
        backendData.jwt_audience = formData.jwt_audience
      }

      console.log('Saving auth config for vendor:', vendor.id, 'data:', backendData)

      // Call backend API to save auth config
      const response = await vendorAPI.saveVendorAuthConfig(vendor.id, backendData)

      if (response.success && response.data) {
        console.log('Auth config saved successfully:', response.data)
        
        // Call onSuccess with the saved auth config
        onSuccess({
          auth_type: authType,
          is_enabled: true,
        })
        
        // Close modal
        onOpenChange(false)
      } else {
        const errorMessage = response.error || response.message || "Failed to save authentication configuration"
        setError(errorMessage)
        throw new Error(errorMessage)
      }
    } catch (error: any) {
      console.error('Save auth config error:', error)
      setError(handleAPIError(error))
    } finally {
      setIsLoading(false)
    }
  }

  // Update specific form field
  const updateFormField = (field: keyof AuthFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setError(null) // Clear error when user makes changes
  }

  // Handle auth type change
  const handleAuthTypeChange = (value: 'oauth2' | 'api_key' | 'basic' | 'jwt' | 'none') => {
    setAuthType(value)
    // Update formData with new auth_type
    setFormData(prev => ({ 
      ...prev, 
      auth_type: value,
      // Clear all fields when switching auth types
      oauth2_client_id: '',
      oauth2_client_secret: '',
      oauth2_auth_url: '',
      oauth2_token_url: '',
      oauth2_redirect_url: '',
      oauth2_scope: '',
      api_key_name: '',
      api_key_value: '',
      api_key_header_name: 'X-API-Key',
      basic_auth_username: '',
      basic_auth_password: '',
      jwt_secret: '',
      jwt_issuer: '',
      jwt_audience: '',
    }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Configure Authentication</DialogTitle>
          <DialogDescription>
            Define vendor-wide device authentication for {vendor.name}
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Error Alert */}
            {error && (
              <Alert variant="destructive" className="mb-4">
                <ShieldCheck className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* ✅ Loading State */}
            {isFetching ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Loading authentication configuration...</span>
              </div>
            ) : (
              <>
                {/* ✅ Section 1: Warning Alert */}
                <Alert>
                  <ShieldCheck className="h-4 w-4" />
                  <AlertDescription>
                    Authentication credentials are encrypted and never re-displayed after saving.
                    Leave password/secret fields empty to keep existing values.
                  </AlertDescription>
                </Alert>

                {/* ✅ Section 2: Authentication Type */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Authentication Method
                  </h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="authType">
                      Authentication Type <span className="text-destructive">*</span>
                    </Label>
                    <Select 
                      value={authType} 
                      onValueChange={handleAuthTypeChange}
                      disabled={isLoading}
                    >
                      <SelectTrigger id="authType" className="h-11 w-full">
                        <SelectValue placeholder="Select authentication type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="oauth2" className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          OAuth2
                        </SelectItem>
                        <SelectItem value="api_key" className="flex items-center gap-2">
                          <Key className="h-4 w-4" />
                          API Key
                        </SelectItem>
                        <SelectItem value="basic" className="flex items-center gap-2">
                          <Lock className="h-4 w-4" />
                          Basic Auth
                        </SelectItem>
                        <SelectItem value="jwt" className="flex items-center gap-2">
                          <Key className="h-4 w-4" />
                          JWT Token
                        </SelectItem>
                        <SelectItem value="none" className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4" />
                          No Authentication
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Separator />

                {/* ✅ Conditional Fields Based on Auth Type */}
                <div className="space-y-6">
                  {authType === "oauth2" && (
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                        OAuth2 Configuration
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="clientId">
                            Client ID <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="clientId"
                            value={formData.oauth2_client_id || ''}
                            onChange={(e) => updateFormField('oauth2_client_id', e.target.value)}
                            placeholder="Issued by vendor's authorization server"
                            className="h-11 w-full"
                            required
                            disabled={isLoading}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="clientSecret">
                            Client Secret (leave empty to keep existing)
                          </Label>
                          <div className="relative">
                            <Input
                              id="clientSecret"
                              type={showSecrets ? "text" : "password"}
                              value={formData.oauth2_client_secret || ''}
                              onChange={(e) => updateFormField('oauth2_client_secret', e.target.value)}
                              placeholder="Enter new secret or leave empty"
                              className="h-11 w-full pr-10"
                              disabled={isLoading}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-11 px-3"
                              onClick={() => setShowSecrets(!showSecrets)}
                              disabled={isLoading}
                            >
                              {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="authUrl">
                            Authorization URL <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="authUrl"
                            value={formData.oauth2_auth_url || ''}
                            onChange={(e) => updateFormField('oauth2_auth_url', e.target.value)}
                            placeholder="https://vendor.example.com/oauth/authorize"
                            type="url"
                            className="h-11 w-full"
                            required
                            disabled={isLoading}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="tokenUrl">
                            Token URL <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="tokenUrl"
                            value={formData.oauth2_token_url || ''}
                            onChange={(e) => updateFormField('oauth2_token_url', e.target.value)}
                            placeholder="https://vendor.example.com/oauth/token"
                            type="url"
                            className="h-11 w-full"
                            required
                            disabled={isLoading}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="redirectUri">Redirect URI</Label>
                          <Input
                            id="redirectUri"
                            value={formData.oauth2_redirect_url || ''}
                            onChange={(e) => updateFormField('oauth2_redirect_url', e.target.value)}
                            placeholder="Must match vendor configuration"
                            type="url"
                            className="h-11 w-full"
                            disabled={isLoading}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="scope">Scope (optional)</Label>
                          <Input
                            id="scope"
                            value={formData.oauth2_scope || ''}
                            onChange={(e) => updateFormField('oauth2_scope', e.target.value)}
                            placeholder="read write"
                            className="h-11 w-full"
                            disabled={isLoading}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {authType === "api_key" && (
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                        API Key Configuration
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="keyName">
                            Key Name <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="keyName"
                            value={formData.api_key_name || ''}
                            onChange={(e) => updateFormField('api_key_name', e.target.value)}
                            placeholder="X-API-Key"
                            className="h-11 w-full"
                            required
                            disabled={isLoading}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="keyValue">
                            Key Value (leave empty to keep existing)
                          </Label>
                          <div className="relative">
                            <Input
                              id="keyValue"
                              type={showSecrets ? "text" : "password"}
                              value={formData.api_key_value || ''}
                              onChange={(e) => updateFormField('api_key_value', e.target.value)}
                              placeholder="Enter new API key or leave empty"
                              className="h-11 w-full pr-10"
                              disabled={isLoading}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-11 px-3"
                              onClick={() => setShowSecrets(!showSecrets)}
                              disabled={isLoading}
                            >
                              {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="headerName">Header Name</Label>
                          <Input
                            id="headerName"
                            value={formData.api_key_header_name || 'X-API-Key'}
                            onChange={(e) => updateFormField('api_key_header_name', e.target.value)}
                            placeholder="X-API-Key"
                            className="h-11 w-full"
                            disabled={isLoading}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {authType === "basic" && (
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                        Basic Authentication
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="username">
                            Username <span className="text-destructive">*</span>
                          </Label>
                          <Input
                            id="username"
                            value={formData.basic_auth_username || ''}
                            onChange={(e) => updateFormField('basic_auth_username', e.target.value)}
                            className="h-11 w-full"
                            required
                            disabled={isLoading}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="password">
                            Password (leave empty to keep existing)
                          </Label>
                          <div className="relative">
                            <Input
                              id="password"
                              type={showSecrets ? "text" : "password"}
                              value={formData.basic_auth_password || ''}
                              onChange={(e) => updateFormField('basic_auth_password', e.target.value)}
                              placeholder="Enter new password or leave empty"
                              className="h-11 w-full pr-10"
                              disabled={isLoading}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-11 px-3"
                              onClick={() => setShowSecrets(!showSecrets)}
                              disabled={isLoading}
                            >
                              {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {authType === "jwt" && (
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                        JWT Token Configuration
                      </h3>
                      
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="jwtSecret">
                            JWT Secret (leave empty to keep existing)
                          </Label>
                          <div className="relative">
                            <Input
                              id="jwtSecret"
                              type={showSecrets ? "text" : "password"}
                              value={formData.jwt_secret || ''}
                              onChange={(e) => updateFormField('jwt_secret', e.target.value)}
                              placeholder="Enter new JWT secret or leave empty"
                              className="h-11 w-full pr-10"
                              disabled={isLoading}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="absolute right-0 top-0 h-11 px-3"
                              onClick={() => setShowSecrets(!showSecrets)}
                              disabled={isLoading}
                            >
                              {showSecrets ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="jwtIssuer">Issuer</Label>
                          <Input
                            id="jwtIssuer"
                            value={formData.jwt_issuer || ''}
                            onChange={(e) => updateFormField('jwt_issuer', e.target.value)}
                            placeholder="Your application name"
                            className="h-11 w-full"
                            disabled={isLoading}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="jwtAudience">Audience</Label>
                          <Input
                            id="jwtAudience"
                            value={formData.jwt_audience || ''}
                            onChange={(e) => updateFormField('jwt_audience', e.target.value)}
                            placeholder="Vendor API"
                            className="h-11 w-full"
                            disabled={isLoading}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {authType === "none" && (
                    <div className="space-y-4">
                      <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                        No Authentication
                      </h3>
                      
                      <div className="space-y-4">
                        <Alert>
                          <ShieldCheck className="h-4 w-4" />
                          <AlertDescription>
                            This vendor will not use authentication. Devices will connect without credentials.
                            <br />
                            <strong className="mt-2 block">Warning:</strong> This is less secure and recommended only for internal or trusted networks.
                          </AlertDescription>
                        </Alert>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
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
              disabled={isLoading || isFetching}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              onClick={handleSubmit}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              disabled={isLoading || isFetching}
            >
              {isLoading ? "Saving..." : "Save Authentication"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}