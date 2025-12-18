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
import { Settings, Shield, MessageSquare, Calendar, Users } from "lucide-react"

interface ViewItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemType: any
  onEdit: () => void
}

export function ViewItemTypeModal({ open, onOpenChange, itemType, onEdit }: ViewItemTypeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Item Type Details</DialogTitle>
          <DialogDescription>
            View device model configuration and usage
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* ✅ Summary Strip */}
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
              <Badge 
                variant={itemType.status === "Active" ? "default" : "secondary"}
                className={
                  itemType.status === "Active"
                    ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                    : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                }
              >
                {itemType.status}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Devices</p>
              <p className="font-medium text-lg">{itemType.devicesCount}</p>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 1: Description */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Description
              </h3>
            </div>
            
            <div className="space-y-3">
              <p className="text-sm">{itemType.description || "No description provided"}</p>
              
              {itemType.synonyms?.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Synonyms</p>
                  <div className="flex flex-wrap gap-2">
                    {itemType.synonyms.map((synonym: string) => (
                      <Badge key={synonym} variant="outline" className="text-xs">
                        {synonym}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* ✅ Section 2: Parameters */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Parameters
              </h3>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div>
                  <p className="font-medium">Linked Parameters</p>
                  <p className="text-xs text-muted-foreground">Total parameters configured</p>
                </div>
                <p className="text-2xl font-bold">{itemType.parametersCount}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 3: Policies */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Default Policies
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-500" />
                  <p className="text-sm font-medium">Communication Policy</p>
                </div>
                <Badge 
                  variant="outline" 
                  className={
                    itemType.defaultCommPolicy === "Not Configured" 
                      ? "text-amber-600 border-amber-200 bg-amber-50" 
                      : "text-blue-600 border-blue-200 bg-blue-50"
                  }
                >
                  {itemType.defaultCommPolicy}
                </Badge>
              </div>
              
              <div className="space-y-2 p-3 bg-muted/20 rounded-lg">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-purple-500" />
                  <p className="text-sm font-medium">Messaging Policy</p>
                </div>
                <Badge 
                  variant="outline" 
                  className={
                    itemType.defaultMsgPolicy === "Not Configured" 
                      ? "text-amber-600 border-amber-200 bg-amber-50" 
                      : "text-purple-600 border-purple-200 bg-purple-50"
                  }
                >
                  {itemType.defaultMsgPolicy}
                </Badge>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 4: Usage & Metadata */}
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
                <p className="text-sm font-medium">{itemType.createdAt}</p>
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
              Edit Item Type
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}