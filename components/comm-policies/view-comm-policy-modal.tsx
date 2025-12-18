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
  Radio, Wifi, Package, FileJson, Layers, Code,
  BatteryCharging, Zap, Car, Music, Lightbulb, Fan,
  Video, Music as AudioIcon, Bike, Truck, WifiOff,
  Cpu, Globe, Code2, Braces, Database, FileText,
  FileCode, CheckCircle, XCircle, AlertCircle,
  ChevronRight, ChevronLeft
} from "lucide-react"

interface ViewCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: any
  onEdit: () => void
}

export function ViewCommPolicyModal({ open, onOpenChange, policy, onEdit }: ViewCommPolicyModalProps) {
  // Get the icon component based on icon value
  const getIconComponent = (iconName: string) => {
    const iconMap: Record<string, any> = {
      charger: BatteryCharging,
      sensor: Wifi,
      light: Lightbulb,
      fan: Fan,
      music: Music,
      switch: Zap,
      drone: Package,
      car: Car,
      energy: Zap,
      video: Video,
      audio: AudioIcon,
      bike: Bike,
      truck: Truck,
      device: Package,
      thing: WifiOff,
      cpu: Cpu,
      globe: Globe,
      radio: Radio,
      code: Code2,
      json: Braces,
      database: Database,
      layers: Layers,
    }
    return iconMap[iconName] || Radio
  }

  const IconComponent = getIconComponent(policy.icon || "radio")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Communication Policy Details</DialogTitle>
          <DialogDescription>
            View transport-level device connectivity configuration
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {/* ✅ Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Policy</p>
              <div className="flex items-center gap-2">
                <IconComponent className="h-4 w-4" />
                <p className="font-medium">{policy.name}</p>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
              <Badge 
                variant={policy.status === "Active" ? "default" : policy.status === "Draft" ? "secondary" : "destructive"}
                className={
                  policy.status === "Active"
                    ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0"
                    : policy.status === "Draft"
                    ? "bg-gradient-to-r from-yellow-400 to-amber-500 text-white border-0"
                    : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                }
              >
                {policy.status}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Protocol</p>
              <Badge variant="outline" className="text-xs">
                {policy.protocol}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Format</p>
              <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0">
                {policy.messageFormat}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Centric Type</p>
              <Badge variant="secondary" className="text-xs">
                {policy.centricType}
              </Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wide">Linked Items</p>
              <p className="font-medium text-lg">{policy.linkedItems}</p>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 1: Basic Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Basic Information
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Group Name</p>
                <p className="font-medium font-mono text-sm">{policy.groupName}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Item Type</p>
                <Badge variant="outline" className="text-xs">
                  {policy.itemType}
                </Badge>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Firmware Controlled</p>
                {policy.firmwareControlled ? (
                  <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 gap-1">
                    <Cpu className="h-3 w-3" />
                    Yes
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs">
                    No
                  </Badge>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Version</p>
                <code className="font-mono text-sm bg-muted px-2 py-1 rounded">{policy.version}</code>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 2: Centric Configuration */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              {policy.centricType === "TOPIC" ? (
                <Radio className="h-4 w-4 text-muted-foreground" />
              ) : policy.centricType === "PAYLOAD" ? (
                <Package className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Wifi className="h-4 w-4 text-muted-foreground" />
              )}
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                {policy.centricType} Configuration
              </h3>
            </div>
            
            {policy.centricType === "TOPIC" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Message Structure</p>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                      {policy.messageStructure}
                    </pre>
                  </div>
                </div>
                
                {policy.confirmationStructure && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-green-500" />
                      <p className="text-sm font-medium">Confirmation Message Structure</p>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-4">
                      <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                        {policy.confirmationStructure}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}

            {policy.centricType === "PAYLOAD" && (
              <div className="space-y-4">
                {policy.payloadTopics && policy.payloadTopics.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Payload Topics</p>
                    <div className="flex flex-wrap gap-2">
                      {policy.payloadTopics.map((topic: string, index: number) => (
                        <Badge key={index} variant="outline" className="gap-1">
                          <ChevronRight className="h-3 w-3" />
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <p className="text-sm font-medium">Payload Message Structure</p>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                      {policy.payloadMessageStructure}
                    </pre>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-red-500" />
                    <p className="text-sm font-medium">Payload Confirmation Message Structure (Required)</p>
                  </div>
                  <div className="bg-muted/30 rounded-lg p-4">
                    <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto">
                      {policy.payloadConfirmationStructure}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {policy.centricType === "HYBRID" && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Topic Structure</p>
                    {policy.messageStructure ? (
                      <div className="bg-muted/30 rounded-lg p-3">
                        <pre className="text-xs font-mono whitespace-pre-wrap max-h-[100px] overflow-y-auto">
                          {policy.messageStructure}
                        </pre>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Not configured</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Payload Structure</p>
                    {policy.payloadMessageStructure ? (
                      <div className="bg-muted/30 rounded-lg p-3">
                        <pre className="text-xs font-mono whitespace-pre-wrap max-h-[100px] overflow-y-auto">
                          {policy.payloadMessageStructure}
                        </pre>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Not configured</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* ✅ Section 3: Protocol & Format */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Protocol & Format
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                <p className="text-xs text-muted-foreground">Protocol</p>
                <div className="flex items-center gap-2 mt-1">
                  <Wifi className="h-4 w-4 text-blue-500" />
                  <p className="font-medium">{policy.protocol}</p>
                </div>
              </div>
              
              <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                <p className="text-xs text-muted-foreground">Message Format</p>
                <div className="flex items-center gap-2 mt-1">
                  {policy.messageFormat === "JSON" ? (
                    <FileJson className="h-4 w-4 text-indigo-500" />
                  ) : policy.messageFormat === "ARRAY" ? (
                    <Layers className="h-4 w-4 text-purple-500" />
                  ) : (
                    <Code className="h-4 w-4 text-gray-500" />
                  )}
                  <p className="font-medium">{policy.messageFormat}</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* ✅ Section 4: Metadata */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Metadata
              </h3>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Created</p>
                <p className="text-sm font-medium">{policy.createdAt}</p>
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
              Edit Policy
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}