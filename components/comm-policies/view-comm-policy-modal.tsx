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
  Wifi, 
  Radio,
  FileJson, 
  Braces,
  ChevronRight,
  Edit2,
  Package,
  Database,
  FileText
} from "lucide-react"
import type { CommPolicy } from "@/lib/comm-policy-api"

interface ViewCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: CommPolicy
  onEdit: () => void
}

export function ViewCommPolicyModal({ 
  open, 
  onOpenChange, 
  policy, 
  onEdit 
}: ViewCommPolicyModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl h-[90vh] flex flex-col p-0">
        {/* Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Radio className="h-6 w-6 text-blue-500" />
              <div>
                <DialogTitle className="text-xl">{policy.name}</DialogTitle>
                <DialogDescription>
                  Communication Policy Details
                </DialogDescription>
              </div>
            </div>
            <Badge
              variant={policy.status === "Active" ? "default" : "secondary"}
              className={
                policy.status === "Active"
                  ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0"
                  : policy.status === "Draft"
                    ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                    : "bg-gradient-to-r from-gray-500 to-slate-500 text-white border-0"
              }
            >
              {policy.status}
            </Badge>
          </div>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="space-y-6">
            {/* Section 1: Basic Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                  Basic Information
                </h3>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Name</p>
                  <p className="font-medium text-sm">{policy.name}</p>
                </div>
                
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Group Name</p>
                  <p className="font-medium text-sm">{policy.groupName}</p>
                </div>
                
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Icon</p>
                  <p className="font-medium text-sm">{policy.icon || "—"}</p>
                </div>
                
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Firmware Controlled</p>
                  <Badge variant={policy.firmwareControlled ? "default" : "secondary"} className="text-xs">
                    {policy.firmwareControlled ? "Yes" : "No"}
                  </Badge>
                </div>
              </div>

              {policy.description && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Description</p>
                  <p className="text-sm text-muted-foreground bg-muted/30 rounded-lg p-3">
                    {policy.description}
                  </p>
                </div>
              )}
            </div>

            <Separator />

            {/* Section 2: Protocol & Format */}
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
                      <Braces className="h-4 w-4 text-purple-500" />
                    ) : (
                      <FileText className="h-4 w-4 text-gray-500" />
                    )}
                    <p className="font-medium">{policy.messageFormat}</p>
                  </div>
                </div>
                
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Centric Type</p>
                  <Badge variant="secondary" className="text-xs">
                    {policy.centricType}
                  </Badge>
                </div>
                
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Item Type</p>
                  <p className="font-medium text-sm">{policy.itemType || "—"}</p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Section 3: Configuration Details - TOPIC */}
            {policy.centricType === "TOPIC" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Topic Configuration
                  </h3>
                </div>
                
                {policy.topic && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Topic</p>
                    <div className="bg-muted/30 rounded-lg p-3">
                      <p className="text-sm font-mono text-blue-600">{policy.topic}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileJson className="h-4 w-4 text-indigo-500" />
                    <p className="text-sm font-medium">Message Structure</p>
                  </div>
                  {policy.messageStructure ? (
                    <div className="bg-muted/30 rounded-lg p-4 border border-muted">
                      <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto max-h-[300px] overflow-y-auto">
                        {policy.messageStructure}
                      </pre>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Not configured</p>
                  )}
                </div>

                {policy.confirmationStructure && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-green-500" />
                      <p className="text-sm font-medium">Confirmation Structure</p>
                      <Badge variant="outline" className="text-xs">Required</Badge>
                    </div>
                    <div className="bg-muted/30 rounded-lg p-4 border border-muted">
                      <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto max-h-[300px] overflow-y-auto">
                        {policy.confirmationStructure}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Section 3: Configuration Details - PAYLOAD */}
            {policy.centricType === "PAYLOAD" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-muted-foreground" />
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Payload Configuration
                  </h3>
                </div>
                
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
                  <div className="flex items-center gap-2">
                    <Database className="h-4 w-4 text-purple-500" />
                    <p className="text-sm font-medium">Payload Message Structure</p>
                  </div>
                  {policy.payloadMessageStructure ? (
                    <div className="bg-muted/30 rounded-lg p-4 border border-muted">
                      <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto max-h-[300px] overflow-y-auto">
                        {policy.payloadMessageStructure}
                      </pre>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Not configured</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-red-500" />
                    <p className="text-sm font-medium">Payload Confirmation Message Structure</p>
                    <Badge variant="outline" className="text-xs">Required</Badge>
                  </div>
                  {policy.payloadConfirmationStructure ? (
                    <div className="bg-muted/30 rounded-lg p-4 border border-muted">
                      <pre className="text-xs font-mono whitespace-pre-wrap overflow-x-auto max-h-[300px] overflow-y-auto">
                        {policy.payloadConfirmationStructure}
                      </pre>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Not configured</p>
                  )}
                </div>
              </div>
            )}

            <Separator />

            {/* Section 4: Metadata & Status */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                  Metadata
                </h3>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Version</p>
                  <Badge variant="outline" className="text-xs">{policy.version}</Badge>
                </div>
                
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Linked Items</p>
                  <Badge variant="secondary" className="text-xs">{policy.linkedItems}</Badge>
                </div>
                
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Status</p>
                  <Badge 
                    variant={policy.status === "Active" ? "default" : "secondary"}
                    className={
                      policy.status === "Active"
                        ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 text-xs"
                        : policy.status === "Draft"
                          ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0 text-xs"
                          : "bg-gradient-to-r from-gray-500 to-slate-500 text-white border-0 text-xs"
                    }
                  >
                    {policy.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Created At</p>
                  <p className="text-sm font-medium">{policy.createdAt}</p>
                </div>
                
                {policy.updatedAt && (
                  <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                    <p className="text-xs text-muted-foreground">Updated At</p>
                    <p className="text-sm font-medium">{policy.updatedAt}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Section 5: Linked Items Notice */}
            {policy.linkedItems > 0 && (
              <>
                <Separator />
                <div className="space-y-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-blue-600" />
                    <p className="text-sm font-medium text-blue-900">
                      Linked Item Types
                    </p>
                  </div>
                  <p className="text-sm text-blue-700">
                    This policy is currently linked to <strong>{policy.linkedItems}</strong> item type(s). 
                    Some fields may be restricted during editing.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="h-11"
            >
              Close
            </Button>
            <Button 
              onClick={onEdit}
              className="h-11 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 gap-2"
            >
              <Edit2 className="h-4 w-4" />
              Edit Policy
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}