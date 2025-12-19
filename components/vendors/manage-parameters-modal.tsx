"use client"

import { useState, useEffect, useCallback } from "react"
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
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { 
  Search, 
  Loader2, 
  Info, 
  Link as LinkIcon, 
  Unlink, 
  RefreshCw,
  Settings,
  AlertTriangle,
  CheckCircle2
} from "lucide-react"
import { parameterAPI, handleParameterAPIError } from "@/lib/parameter-api"
import { vendorAPI } from "@/lib/vendor-api"
import type { UIVendor, UIParameter } from "@/lib/types"

interface ManageParametersModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  vendor: UIVendor | null
  onUpdate: (success: boolean, message?: string) => void
}

interface ParameterWithLinkStatus extends UIParameter {
  isLinked: boolean
  linkedAt?: string
  isRequired?: boolean
  displayOrder?: number
}

export function ManageParametersModal({ 
  open, 
  onOpenChange, 
  vendor,
  onUpdate 
}: ManageParametersModalProps) {
  const [parameters, setParameters] = useState<ParameterWithLinkStatus[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState<string | null>(null)
  const [error, setError] = useState<string>("")
  const [success, setSuccess] = useState<string>("")

  const fetchParameters = useCallback(async () => {
    if (!vendor?.id) return

    try {
      setLoading(true)
      setError("")

      const allParamsResponse = await parameterAPI.getParameters({
        page: 1,
        limit: 100,
        status: 'active'
      })

      if (!allParamsResponse.success || !allParamsResponse.data) {
        throw new Error("Failed to fetch parameters")
      }

      const linkedResponse = await vendorAPI.getVendorParameters(vendor.id)
      const linkedParameterIds = new Set(
        linkedResponse.success && linkedResponse.data?.parameters 
          ? linkedResponse.data.parameters.map((p: any) => p.id)
          : []
      )

      const linkedParametersMap = new Map(
        linkedResponse.success && linkedResponse.data?.parameters
          ? linkedResponse.data.parameters.map((p: any) => [p.id, p])
          : []
      )

      const parametersWithStatus: ParameterWithLinkStatus[] = 
        allParamsResponse.data.parameters.map((param: any) => ({
          ...param,
          isLinked: linkedParameterIds.has(param.id),
          linkedAt: linkedParametersMap.get(param.id)?.linked_at,
          isRequired: linkedParametersMap.get(param.id)?.is_required,
          displayOrder: linkedParametersMap.get(param.id)?.display_order
        }))

      setParameters(parametersWithStatus)
    } catch (error: any) {
      console.error("Failed to fetch parameters:", error)
      setError(handleParameterAPIError(error))
    } finally {
      setLoading(false)
    }
  }, [vendor?.id])

  useEffect(() => {
    if (open && vendor) {
      fetchParameters()
    } else {
      setParameters([])
      setSearchTerm("")
      setError("")
      setSuccess("")
    }
  }, [open, vendor, fetchParameters])

  const handleToggleLink = async (parameter: ParameterWithLinkStatus) => {
    if (!vendor?.id) return

    setProcessing(parameter.id)
    setError("")
    setSuccess("")

    try {
      if (parameter.isLinked) {
        const response = await parameterAPI.unlinkFromVendor(parameter.id, vendor.id)
        
        if (response.success) {
          setSuccess(`Unlinked "${parameter.name}" from ${vendor.name}`)
          await fetchParameters()
          onUpdate(true, `Parameter unlinked successfully`)
        } else {
          setError(response.message || "Failed to unlink parameter")
        }
      } else {
        const response = await parameterAPI.linkToVendor(parameter.id, vendor.id, {
          is_required: false,
          display_order: parameters.filter(p => p.isLinked).length + 1
        })
        
        if (response.success) {
          setSuccess(`Linked "${parameter.name}" to ${vendor.name}`)
          await fetchParameters()
          onUpdate(true, `Parameter linked successfully`)
        } else {
          setError(response.message || "Failed to link parameter")
        }
      }
    } catch (error: any) {
      console.error("Toggle link error:", error)
      setError(handleParameterAPIError(error))
    } finally {
      setProcessing(null)
    }
  }

  const filteredParameters = parameters.filter(param =>
    param.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    param.key.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const linkedCount = parameters.filter(p => p.isLinked).length
  const availableCount = parameters.length - linkedCount

  if (!vendor) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[85vh] flex flex-col p-0">
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Manage Parameters
          </DialogTitle>
          <DialogDescription>
            Link or unlink parameters for <strong>{vendor.name}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">{success}</AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Linked Parameters</p>
              <p className="text-2xl font-bold text-green-600">{linkedCount}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Available to Link</p>
              <p className="text-2xl font-bold text-blue-600">{availableCount}</p>
            </div>
          </div>

          <Separator />

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search parameters by name or key..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11"
              disabled={loading}
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Loading parameters...</span>
            </div>
          ) : filteredParameters.length === 0 ? (
            <div className="text-center py-12">
              <Settings className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">
                {searchTerm ? "No parameters match your search" : "No parameters available"}
              </p>
            </div>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">Status</TableHead>
                    <TableHead>Parameter Name</TableHead>
                    <TableHead>Key</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead className="w-[120px] text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredParameters.map((param) => (
                    <TableRow key={param.id}>
                      <TableCell>
                        {param.isLinked ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30" />
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <p className="font-medium">{param.name}</p>
                          {param.isLinked && param.linkedAt && (
                            <p className="text-xs text-muted-foreground">
                              Linked {new Date(param.linkedAt).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
                          {param.key}
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {param.dataType}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant={param.isLinked ? "destructive" : "default"}
                          onClick={() => handleToggleLink(param)}
                          disabled={processing === param.id}
                          className="min-w-[80px]"
                        >
                          {processing === param.id ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin mr-1" />
                              {param.isLinked ? "Unlinking" : "Linking"}
                            </>
                          ) : param.isLinked ? (
                            <>
                              <Unlink className="h-3 w-3 mr-1" />
                              Unlink
                            </>
                          ) : (
                            <>
                              <LinkIcon className="h-3 w-3 mr-1" />
                              Link
                            </>
                          )}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </div>

        <DialogFooter className="px-6 py-4 border-t flex justify-between">
          <Button
            variant="outline"
            onClick={() => fetchParameters()}
            disabled={loading || processing !== null}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={() => onOpenChange(false)}
            disabled={processing !== null}
          >
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}