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
import { Settings, Shield, MessageSquare, Calendar, Users, Lock, Loader2 } from "lucide-react"

// API Integration
import { itemTypeAPI, type UIItemType } from "@/lib/item-type-api"

interface ViewItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemType: UIItemType
  onEdit: () => void
}

export function ViewItemTypeModal({ open, onOpenChange, itemType, onEdit }: ViewItemTypeModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [fullDetails, setFullDetails] = useState<any>(null)
  const [parameters, setParameters] = useState<any[]>([])

  // Fetch full details when modal opens
  useEffect(() => {
    if (open && itemType?.id) {
      fetchFullDetails()
    }
  }, [open, itemType?.id])

  const fetchFullDetails = async () => {
    setIsLoading(true)
    try {
      // Fetch full details including parameters
      const response = await itemTypeAPI.getItemTypeById(itemType.id)
      
      if (response.success && response.data) {
        setFullDetails(response.data)
        setParameters(response.data.parameters || [])
      }
    } catch (error) {
      console.error('Failed to fetch item type details:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    return (
      <Badge 
        variant={status === "Active" ? "default" : status === "Locked" ? "outline" : "secondary"}
        className="gap-1"
      >
        {status === "Locked" && <Lock className="h-3 w-3" />}
        {status}
      </Badge>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Item Type Details</DialogTitle>
          <DialogDescription>
            View device model configuration and usage
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Item Type</p>
                  <p className="font-medium text-lg">{itemType.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Vendor</p>
                  <p className="font-medium">{itemType.vendor}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
                  {getStatusBadge(itemType.status)}
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">Vendor Code</p>
                  <code className="font-mono text-sm font-medium">
                    {itemType.vendorCode || '—'}
                  </code>
                </div>
              </div>

              {/* Description */}
              {itemType.description && (
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Description
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {itemType.description}
                  </p>
                </div>
              )}

              <Separator />

              {/* Policy Configuration */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Default Policies
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 p-3 bg-muted/20 rounded-md">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Communication Policy
                    </p>
                    <p className="text-sm font-medium">
                      {itemType.defaultCommPolicy || "Not configured"}
                    </p>
                  </div>
                  <div className="space-y-1.5 p-3 bg-muted/20 rounded-md">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Messaging Policy
                    </p>
                    <p className="text-sm font-medium">
                      {itemType.defaultMsgPolicy || "Not configured"}
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Parameters */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  Linked Parameters ({itemType.parametersCount})
                </h3>
                {parameters.length > 0 ? (
                  <div className="space-y-2">
                    {parameters.map((param) => (
                      <div key={param.id} className="flex items-center justify-between p-3 bg-muted/20 rounded-md">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{param.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Type: {param.variable_type} • Key: {param.key}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {param.is_required && (
                            <Badge variant="outline" className="text-xs">Required</Badge>
                          )}
                          {param.default_value && (
                            <span className="text-xs text-muted-foreground">
                              Default: {JSON.stringify(param.default_value)}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No parameters linked</p>
                )}
              </div>

              <Separator />

              {/* Synonyms/Tags */}
              {itemType.synonyms && itemType.synonyms.length > 0 && (
                <>
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold">Synonyms / Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {itemType.synonyms.map((tag, index) => (
                        <Badge key={index} variant="outline">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Separator />
                </>
              )}

              {/* Usage Statistics */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Usage Statistics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5 p-3 bg-muted/20 rounded-md">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Active Devices
                    </p>
                    <p className="text-2xl font-bold">{itemType.devicesCount}</p>
                  </div>
                  <div className="space-y-1.5 p-3 bg-muted/20 rounded-md">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">
                      Linked Parameters
                    </p>
                    <p className="text-2xl font-bold">{itemType.parametersCount}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Metadata */}
              <div className="space-y-2">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  System Information
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground">Created</p>
                    <p className="font-medium">{itemType.createdAt}</p>
                  </div>
                  {itemType.updatedAt && (
                    <div className="space-y-1">
                      <p className="text-muted-foreground">Last Updated</p>
                      <p className="font-medium">{itemType.updatedAt}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Locked Status Warning */}
              {itemType.status === "Locked" && (
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-md">
                  <div className="flex items-start gap-3">
                    <Lock className="h-5 w-5 text-amber-600 dark:text-amber-500 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
                        Item Type is Locked
                      </p>
                      <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                        This item type is locked because it has {itemType.devicesCount} active device(s). 
                        Some fields cannot be edited to prevent breaking changes.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={onEdit}>
            Edit Item Type
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}