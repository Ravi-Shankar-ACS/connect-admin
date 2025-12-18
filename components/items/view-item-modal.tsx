"use client"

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
import { 
  Package, BatteryCharging, Wifi, Lock, Tag, 
  Settings, Database, RefreshCw, Calendar, 
  Shield, Cpu, Image as ImageIcon, Network
} from "lucide-react"

interface ViewItemModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  item: any
  onEdit: () => void
}

export function ViewItemModal({ open, onOpenChange, item, onEdit }: ViewItemModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Item Details</DialogTitle>
          <DialogDescription>
            View comprehensive device configuration and status
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* ✅ Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Item</p>
              <p className="font-medium">{item.name}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Code</p>
              <code className="font-mono text-sm font-medium">{item.itemCode}</code>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
              <Badge 
                variant={item.status === "Active" ? "default" : "secondary"}
                className={
                  item.status === "Active"
                    ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                    : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                }
              >
                {item.status}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Vendor</p>
              <p className="font-medium text-sm">{item.vendor}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Type</p>
              <p className="font-medium text-sm">{item.itemType}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Secure</p>
              <Badge 
                variant={item.secureCommunication ? "default" : "outline"}
                className={
                  item.secureCommunication 
                    ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0"
                    : ""
                }
              >
                {item.secureCommunication ? "Yes" : "No"}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 1: Description & Image */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Overview
              </h3>
            </div>
            
            <div className="space-y-3">
              {item.description && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Description</p>
                  <p className="text-sm">{item.description}</p>
                </div>
              )}
              
              {item.tags?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Tags</p>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag: string) => (
                      <Badge key={tag} variant="outline" className="text-xs gap-1">
                        <Tag className="h-3 w-3" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* ✅ Section 2: Configuration Counters */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Configuration
              </h3>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-blue-500" />
                  <p className="text-sm font-medium">Metadata</p>
                </div>
                <p className="text-2xl font-bold">{item.metadataCount || 0}</p>
              </div>
              
              <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-purple-500" />
                  <p className="text-sm font-medium">Polling Config</p>
                </div>
                <p className="text-2xl font-bold">{item.pollingConfigCount || 0}</p>
              </div>
              
              <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-green-500" />
                  <p className="text-sm font-medium">Components</p>
                </div>
                <p className="text-2xl font-bold">{item.componentCount || 0}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 3: Communication */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Communication
              </h3>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-2 p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Wifi className="h-4 w-4 text-blue-500" />
                  <p className="text-sm font-medium">Policy</p>
                </div>
                <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">
                  {item.communicationPolicy}
                </Badge>
              </div>
              
              <div className="space-y-2 p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-green-500" />
                  <p className="text-sm font-medium">Security</p>
                </div>
                <Badge 
                  variant={item.secureCommunication ? "default" : "outline"}
                  className={
                    item.secureCommunication 
                      ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                      : "text-amber-600 border-amber-200 bg-amber-50"
                  }
                >
                  {item.secureCommunication ? "Secure Communication" : "Standard Communication"}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 4: Gateway (if exists) */}
          {item.gateway && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Network className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Gateway
                  </h3>
                </div>
                
                <div className="space-y-2 p-3 bg-muted/20 rounded-lg">
                  <p className="text-sm font-medium">Connected Gateway</p>
                  <Badge variant="secondary">
                    {item.gateway}
                  </Badge>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* ✅ Section 5: Metadata */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Metadata
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm font-medium">{item.createdAt}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Last Updated</p>
                <p className="text-sm font-medium">Today</p>
              </div>
            </div>
          </div>
        </div>

        {/* ✅ Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="h-11"
            >
              Close
            </Button>
            <Button 
              onClick={onEdit}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              Edit Item
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}