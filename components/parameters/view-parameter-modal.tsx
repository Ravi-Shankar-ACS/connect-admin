// /components/parameters/view-parameter-modal.tsx
"use client"

import { useState, useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Info, ExternalLink, Settings } from "lucide-react"
import { parameterAPI } from "@/lib/parameter-api"
import { formatDateForUI } from "@/lib/types"
import type { UIParameter } from "@/lib/types"

interface ViewParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameterId: string
  onEdit: () => void
}

export default function ViewParameterModal({
  open,
  onOpenChange,
  parameterId,
  onEdit,
}: ViewParameterModalProps) {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  const [parameter, setParameter] = useState<UIParameter | null>(null)
  const [linkedVendors, setLinkedVendors] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>("")

  // ============================================
  // FETCH PARAMETER DETAILS
  // ============================================
  useEffect(() => {
    if (open && parameterId) {
      fetchParameterDetails()
      fetchLinkedVendors()
    } else {
      // Reset state when modal closes
      setParameter(null)
      setLinkedVendors([])
      setError("")
    }
  }, [open, parameterId])

  const fetchParameterDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await parameterAPI.getParameterById(parameterId);
      
      if (response.success && response.data?.parameter) {
        const apiParam = response.data.parameter
        
        // Transform to UI parameter
        const uiParameter: UIParameter = {
          id: apiParam.id,
          name: apiParam.name,
          key: apiParam.key,
          dataType: apiParam.variable_type,
          isConstant: apiParam.is_constant,
          constantValue: apiParam.constant_value,
          rangeMin: apiParam.range_min,
          rangeMax: apiParam.range_max,
          enumElementType: apiParam.enum_element_type,
          enumValues: apiParam.enum_values,
          pinCount: apiParam.pin_count,
          pinType: apiParam.pin_type,
          unit: apiParam.unit,
          validationRules: apiParam.validation_rules,
          defaultValue: apiParam.default_value,
          description: apiParam.description,
          status: apiParam.status,
          createdAt: formatDateForUI(apiParam.created_at),
          updatedAt: apiParam.updated_at ? formatDateForUI(apiParam.updated_at) : undefined,
          vendorCount: apiParam.vendor_count || 0
        }
        
        setParameter(uiParameter)
      } else {
        setError(response.message || "Failed to load parameter details")
      }
    } catch (error: any) {
      console.error("Fetch parameter details error:", error)
      setError("An error occurred while loading parameter details")
    } finally {
      setLoading(false)
    }
  }

  const fetchLinkedVendors = async () => {
    try {
      const response = await parameterAPI.getLinkedVendors(parameterId)
      if (response.success && response.data?.vendors) {
        setLinkedVendors(response.data.vendors)
      }
    } catch (error) {
      console.error("Failed to fetch linked vendors:", error)
      // Don't show error for vendors - main parameter details are more important
    }
  }

  // ============================================
  // HELPER FUNCTIONS
  // ============================================
  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return "—"
    if (typeof value === 'object') {
      try {
        return JSON.stringify(value, null, 2)
      } catch {
        return String(value)
      }
    }
    return String(value)
  }

  const formatEnumValues = (values?: string[]): string => {
    if (!values || !Array.isArray(values)) return "—"
    return values.join(", ")
  }

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return <Badge className="bg-green-600 text-white">Active</Badge>
    } else {
      return <Badge variant="secondary" className="bg-gray-400 text-white">Inactive</Badge>
    }
  }

  // ============================================
  // RENDER
  // ============================================
  if (!parameter && !loading && !error) {
    return null
  }

  const isEnum = parameter?.dataType === "ENUM"
  const isRange = parameter?.dataType === "INTEGER_RANGE" || parameter?.dataType === "FLOAT_RANGE"
  const showConstantValue = parameter?.isConstant && !isEnum && !isRange
  const showAdvanced = Boolean(parameter?.pinCount || parameter?.pinType)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] p-0 flex flex-col">
        {/* HEADER */}
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-lg font-semibold flex items-center gap-2">
            <Settings className="h-5 w-5" />
            View Parameter Details
          </DialogTitle>
        </DialogHeader>

        {/* CONTENT */}
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
              <p className="text-muted-foreground">Loading parameter details...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex-1 flex items-center justify-center px-6">
            <Alert variant="destructive">
              <Info className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        ) : parameter ? (
          <>
            {/* SUMMARY STRIP */}
            <div className="px-6 py-4 border-b bg-muted/30">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                <SummaryItem label="Name" value={parameter.name} />
                <SummaryItem
                  label="Key"
                  value={
                    <code className="bg-muted px-2 py-0.5 rounded font-mono text-xs">
                      {parameter.key}
                    </code>
                  }
                />
                <SummaryItem
                  label="Status"
                  value={getStatusBadge(parameter.status)}
                />
                <SummaryItem 
                  label="Data Type" 
                  value={
                    <Badge variant="outline" className="text-xs">
                      {parameter.dataType}
                    </Badge>
                  } 
                />
                <SummaryItem
                  label="Constant"
                  value={parameter.isConstant ? "Yes" : "No"}
                />
                <SummaryItem
                  label="Vendors"
                  value={parameter.vendorCount}
                />
              </div>
            </div>

            {/* BODY (SCROLLABLE) */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
              {/* BASIC INFORMATION */}
              <Section title="Basic Information">
                <ReadItem
                  label="Description"
                  value={parameter.description || "—"}
                />
                {/* Removed: Unit field */}
                <ReadItem
                  label="Created"
                  value={parameter.createdAt}
                />
                {parameter.updatedAt && (
                  <ReadItem
                    label="Last Updated"
                    value={parameter.updatedAt}
                  />
                )}
              </Section>

              {/* DEFAULT VALUE */}
              <Section title="Default Value">
                <ReadItem
                  label="Default Value"
                  value={
                    <div className="font-mono text-sm bg-muted/30 p-2 rounded">
                      {formatValue(parameter.defaultValue)}
                    </div>
                  }
                />
              </Section>

              {/* ENUM CONFIGURATION */}
              {isEnum && (
                <Section title="Enum Definition">
                  <ReadItem
                    label="Element Type"
                    value={parameter.enumElementType || "—"}
                  />
                  <ReadItem
                    label="Allowed Values"
                    value={formatEnumValues(parameter.enumValues)}
                  />
                </Section>
              )}

              {/* CONSTANT VALUE */}
              {showConstantValue && parameter.constantValue !== undefined && (
                <Section title="Constant Value">
                  <ReadValueBlock value={formatValue(parameter.constantValue)} />
                </Section>
              )}

              {/* RANGE CONFIGURATION */}
              {isRange && (
                <Section title="Range Configuration">
                  <div className="grid grid-cols-2 gap-4">
                    <ReadItem 
                      label="Minimum Value" 
                      value={parameter.rangeMin !== undefined ? parameter.rangeMin : "—"} 
                    />
                    <ReadItem 
                      label="Maximum Value" 
                      value={parameter.rangeMax !== undefined ? parameter.rangeMax : "—"} 
                    />
                  </div>
                </Section>
              )}

              {/* ADVANCED OPTIONS */}
              {showAdvanced && (
                <Section title="Advanced Options">
                  {parameter.pinCount !== undefined && (
                    <ReadItem
                      label="Pin Count"
                      value={parameter.pinCount}
                    />
                  )}
                  {parameter.pinType && (
                    <ReadItem
                      label="Pin Type"
                      value={parameter.pinType}
                    />
                  )}
                </Section>
              )}

              {/* LINKED VENDORS */}
              {linkedVendors.length > 0 && (
                <Section title="Linked Vendors">
                  <div className="space-y-3">
                    {linkedVendors.slice(0, 5).map((vendor: any) => (
                      <div key={vendor.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                        <div>
                          <p className="font-medium">{vendor.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <code className="text-xs font-mono bg-background px-2 py-1 rounded">
                              {vendor.code}
                            </code>
                            <Badge variant={vendor.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                              {vendor.status}
                            </Badge>
                          </div>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    {linkedVendors.length > 5 && (
                      <div className="text-center text-sm text-muted-foreground">
                        + {linkedVendors.length - 5} more vendor(s)
                      </div>
                    )}
                  </div>
                </Section>
              )}

              {/* SYSTEM INFORMATION */}
              <Section title="System Information">
                <div className="grid grid-cols-2 gap-4">
                  <ReadItem
                    label="Parameter ID"
                    value={
                      <code className="text-xs font-mono bg-background px-2 py-1 rounded">
                        {parameter.id}
                      </code>
                    }
                  />
                  <ReadItem
                    label="Created By"
                    value="System" // You would get this from API if available
                  />
                  {parameter.updatedAt && (
                    <ReadItem
                      label="Version"
                      value="1" // You would get this from API if available
                    />
                  )}
                </div>
              </Section>
            </div>
          </>
        ) : null}

        {/* FOOTER */}
        <DialogFooter className="px-6 py-4 border-t flex justify-between">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Close
          </Button>
          <Button 
            onClick={onEdit}
            disabled={loading || !parameter}
            className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
          >
            Edit Parameter
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ================= HELPERS ================= */

function SummaryItem({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="font-medium">{value}</div>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold uppercase text-muted-foreground">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
      <Separator />
    </div>
  )
}

function ReadItem({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="font-medium">{value}</div>
    </div>
  )
}

function ReadValueBlock({ value }: { value: any }) {
  return (
    <pre className="rounded-md bg-muted px-4 py-3 text-sm font-mono overflow-x-auto whitespace-pre-wrap">
      {value}
    </pre>
  )
}