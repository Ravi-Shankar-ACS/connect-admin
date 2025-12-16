"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Settings, Eye, Copy, Trash2 } from "lucide-react"

interface ViewParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: any
  onEdit: () => void
  onViewVendors: () => void
  onClone: () => void
  onDeactivate: () => void
}

export default function ViewParameterModal({
  open,
  onOpenChange,
  parameter,
  onEdit,
  onViewVendors,
  onClone,
  onDeactivate,
}: ViewParameterModalProps) {
  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Parameter Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Identity Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Identity</h3>
            <div className="space-y-2">
              <div>
                <p className="text-2xl font-bold">{parameter.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <code className="text-sm font-mono bg-muted px-3 py-1.5 rounded">{parameter.key}</code>
                <Badge variant="outline">{parameter.dataType}</Badge>
                {parameter.isConstant && <Badge variant="secondary">Constant</Badge>}
                <Badge className="bg-gradient-to-r from-green-500 to-emerald-600">Active</Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* Definition Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Definition</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Data Type</p>
                <p className="font-medium">{parameter.dataType}</p>
              </div>
              {parameter.unit && (
                <div>
                  <p className="text-sm text-muted-foreground">Unit</p>
                  <p className="font-medium">{parameter.unit}</p>
                </div>
              )}
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">Validation Rules</p>
                <p className="font-medium">{parameter.validationRules}</p>
              </div>
              {parameter.defaultValue && (
                <div>
                  <p className="text-sm text-muted-foreground">Default Value</p>
                  <code className="text-sm font-mono bg-muted px-2 py-1 rounded">{parameter.defaultValue}</code>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Usage Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Usage</h3>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">Linked Vendors</p>
                <p className="font-medium">{parameter.vendorCount} vendor(s)</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">Acme IoT Systems</Badge>
                <Badge variant="outline">TechCorp Sensors</Badge>
                <Badge variant="outline">SmartDevice Inc.</Badge>
                {parameter.vendorCount > 3 && <Badge variant="secondary">+{parameter.vendorCount - 3} more</Badge>}
              </div>
            </div>
          </div>

          <Separator />

          {/* Metadata Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Metadata</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Created At</p>
                <p className="font-medium">{parameter.createdAt}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Modified</p>
                <p className="font-medium">{parameter.createdAt}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onEdit}>
              Edit Parameter
            </Button>
            <Button variant="outline" onClick={onViewVendors} className="gap-2 bg-transparent">
              <Eye className="h-4 w-4" />
              View Vendors
            </Button>
            <Button variant="outline" onClick={onClone} className="gap-2 bg-transparent">
              <Copy className="h-4 w-4" />
              Clone
            </Button>
            <Button variant="destructive" onClick={onDeactivate} className="gap-2">
              <Trash2 className="h-4 w-4" />
              Deactivate
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
