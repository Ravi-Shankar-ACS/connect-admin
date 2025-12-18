"use client"

import type React from "react"
import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import { AlertCircle, Lock, Check, ChevronsUpDown, X, FileCode } from "lucide-react"
import { cn } from "@/lib/utils"

interface EditMsgPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: any
  onSuccess: (policy: any) => void
}

export function EditMsgPolicyModal({ open, onOpenChange, policy, onSuccess }: EditMsgPolicyModalProps) {
  // Message type options based on item type
  const messageTypeOptions: Record<string, string[]> = {
    "Industrial Temperature Sensor": ["TELEMETRY", "ALERT", "CONFIGURATION", "COMMAND"],
    "Smart Energy Meter": ["TELEMETRY", "EVENT", "COMMAND", "STATUS"],
    "Elevate 4 SC": ["CONNECTION", "LOCK_UNLOCK", "ARM_DISARM", "EMERGENCY", "STATUS"],
    "FETurtles Switch": ["ON_OFF", "SET_ADJUST", "GETDATA", "TOGGLE", "CONTROL", "STATUS"],
  }

  const commandTypeOptions = ["SUBSCRIBE", "PUBLISH", "POST", "GET", "PUT", "DELETE"]
  const policyTypeOptions = ["INGRESS", "EGRESS", "BIDIRECTIONAL"]

  // Get message types for current item type
  const availableMessageTypes = messageTypeOptions[policy.itemTypes?.[0] as keyof typeof messageTypeOptions] || []

  const [formData, setFormData] = useState({
    // Editable fields
    loggedMessage: policy.loggedMessage ?? true,
    retainMessage: policy.retainMessage ?? false,
    isTopicUnique: policy.isTopicUnique ?? false,
    messageTypes: Array.isArray(policy.messageTypes) ? policy.messageTypes : [] as string[],
    commandType: policy.commandType || "",
    policyType: policy.policyType || "",
    payloadFormat: policy.payloadFormat || "",
    confirmationPayloadFormat: policy.confirmationPayloadFormat || "",
    isPayloadCentric: policy.isPayloadCentric || false,
    status: policy.status || "Draft",
  })

  const hasLinkedDevices = policy.linkedDevices > 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const updatedPolicy = {
      ...policy,
      ...formData,
    }

    onSuccess(updatedPolicy)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header - FOLLOWING RULE 2.1 */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Edit Messaging Policy</DialogTitle>
          <DialogDescription>
            Update schema, mappings, and response templates
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body - FOLLOWING RULE 2.1 */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Section 1: Alert for linked devices */}
            {hasLinkedDevices && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  This policy has {policy.linkedDevices} linked device(s). Some fields may be restricted.
                </AlertDescription>
              </Alert>
            )}

            {/* ✅ Section 2: Summary Strip - FOLLOWING RULE 4 */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-muted/30 rounded-lg">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Policy</p>
                <p className="font-medium">{policy.name}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Status</p>
                <Badge 
                  variant={policy.status === "Active" ? "default" : "secondary"}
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
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Version</p>
                <code className="text-sm font-mono">{policy.version}</code>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase tracking-wide">Linked Devices</p>
                <p className="font-medium text-lg">{policy.linkedDevices}</p>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 3: Read-only Technical Info - FOLLOWING RULE 3.2 */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Technical Information (Read-only)
              </h3>
              
              <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Item Type</p>
                  <p className="text-sm font-medium">{policy.itemTypes?.[0] || policy.itemType}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Communication Policy</p>
                  <p className="text-sm font-medium">{policy.commPolicy}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Topic</p>
                  <code className="text-xs font-mono bg-muted px-2 py-1 rounded block truncate">
                    {policy.topic || "—"}
                  </code>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="text-sm font-medium">{policy.createdAt}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                <Lock className="h-3 w-3 inline mr-1" />
                Technical configuration cannot be changed after creation
              </p>
            </div>

            <Separator />

            {/* ✅ Section 4: Editable Message Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Message Configuration
              </h3>
              
              <div className="space-y-4">
                {/* Message Types Multi-Select */}
                <div className="space-y-2">
                  <Label htmlFor="messageTypes">
                    Message Types <span className="text-destructive">*</span>
                  </Label>
                  
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "h-11 w-full justify-between",
                          !formData.messageTypes.length && "text-muted-foreground"
                        )}
                      >
                        {formData.messageTypes.length > 0
                          ? `${formData.messageTypes.length} type(s) selected`
                          : "Select message types"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="Search message types..." />
                        <CommandEmpty>No message types found.</CommandEmpty>
                        <CommandGroup className="max-h-64 overflow-y-auto">
                          {availableMessageTypes.map((type: string) => (
                            <CommandItem
                              key={type}
                              onSelect={() => {
                                setFormData(prev => ({
                                  ...prev,
                                  messageTypes: prev.messageTypes.includes(type)
                                    ? prev.messageTypes.filter(t => t !== type)
                                    : [...prev.messageTypes, type]
                                }))
                              }}
                            >
                              <div className={cn(
                                "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                                formData.messageTypes.includes(type)
                                  ? "bg-primary text-primary-foreground"
                                  : "opacity-50"
                              )}>
                                {formData.messageTypes.includes(type) && (
                                  <Check className="h-3 w-3" />
                                )}
                              </div>
                              <span>{type}</span>
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  
                  {/* ✅ FIXED: Added type annotation to 'type' parameter */}
                  <div className="flex flex-wrap gap-1 mt-2">
                    {formData.messageTypes.map((type: string) => (
                      <Badge key={type} variant="secondary" className="gap-1">
                        {type}
                        <button
                          type="button"
                          onClick={() => {
                            setFormData({
                              ...formData,
                              messageTypes: formData.messageTypes.filter(t => t !== type)
                            })
                          }}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Command Type */}
                <div className="space-y-2">
                  <Label htmlFor="commandType">
                    Command Type
                  </Label>
                  <Select 
                    value={formData.commandType} 
                    onValueChange={(value: string) => setFormData({ ...formData, commandType: value })}
                  >
                    <SelectTrigger id="commandType" className="h-11 w-full">
                      <SelectValue placeholder="Select command type" />
                    </SelectTrigger>
                    <SelectContent>
                      {commandTypeOptions.map((type: string) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Policy Type */}
                <div className="space-y-2">
                  <Label htmlFor="policyType">
                    Policy Type
                  </Label>
                  <Select 
                    value={formData.policyType} 
                    onValueChange={(value: string) => setFormData({ ...formData, policyType: value })}
                  >
                    <SelectTrigger id="policyType" className="h-11 w-full">
                      <SelectValue placeholder="Select policy type" />
                    </SelectTrigger>
                    <SelectContent>
                      {policyTypeOptions.map((type: string) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 5: Topic Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Topic Configuration
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Unique Topic per Device</Label>
                    <p className="text-sm text-muted-foreground">
                      Each device must have a unique topic
                    </p>
                  </div>
                  <Switch
                    checked={formData.isTopicUnique}
                    onCheckedChange={(checked: boolean) => setFormData({ ...formData, isTopicUnique: checked })}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 6: Payload Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Payload Configuration
              </h3>
              
              <div className="space-y-4">
                {/* Show Payload Centric toggle only if it was set during creation */}
                {(policy.isPayloadCentric !== undefined) && (
                  <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                    <div className="space-y-0.5">
                      <Label className="text-base">Payload Centric</Label>
                      <p className="text-sm text-muted-foreground">
                        Payload-centric message structure
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {formData.isPayloadCentric ? "Enabled" : "Disabled"}
                      </span>
                      <Switch
                        checked={formData.isPayloadCentric}
                        onCheckedChange={(checked: boolean) => setFormData({ ...formData, isPayloadCentric: checked })}
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="payloadFormat">
                    Payload Format
                  </Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">JSON Structure</span>
                      {formData.isPayloadCentric && (
                        <Badge variant="outline" className="text-xs">
                          <FileCode className="h-3 w-3 mr-1" />
                          Required
                        </Badge>
                      )}
                    </div>
                    <Textarea
                      id="payloadFormat"
                      value={formData.payloadFormat}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, payloadFormat: e.target.value })}
                      placeholder={`{
  "schema": "v1",
  "fields": []
}`}
                      className="min-h-[200px] w-full font-mono text-sm"
                      required={formData.isPayloadCentric}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmationPayloadFormat">
                    Confirmation Payload Format
                  </Label>
                  <Textarea
                    id="confirmationPayloadFormat"
                    value={formData.confirmationPayloadFormat}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, confirmationPayloadFormat: e.target.value })}
                    placeholder={`{
  "schema": "v1",
  "type": "confirmation"
}`}
                    className="min-h-[150px] w-full font-mono text-sm"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 7: Message Settings */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Message Settings
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Logged Message</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable to log all messages for this policy
                    </p>
                  </div>
                  <Switch
                    checked={formData.loggedMessage}
                    onCheckedChange={(checked: boolean) => setFormData({ ...formData, loggedMessage: checked })}
                  />
                </div>

                <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                  <div className="space-y-0.5">
                    <Label className="text-base">Retain Message</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable to retain the message for this policy
                    </p>
                  </div>
                  <Switch
                    checked={formData.retainMessage}
                    onCheckedChange={(checked: boolean) => setFormData({ ...formData, retainMessage: checked })}
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 8: Status Management */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Status Management
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="status">
                  Status
                </Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value: string) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger id="status" className="h-11 w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Deprecated">Deprecated</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {hasLinkedDevices && formData.status !== policy.status && (
                <Alert className="bg-amber-50 border-amber-200">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-700 text-sm">
                    Changing status for a policy with linked devices will affect all connected devices.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <Separator />

            {/* ✅ Section 9: Version Warning for Active Policies */}
            {policy.status === "Active" && (
              <div className="space-y-4">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    This policy is Active. Saving changes will create a new version. Existing devices will continue using the current version until migrated.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </form>
        </div>

        {/* ✅ Fixed Footer - FOLLOWING RULE 2.1 & 8.1 */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="h-11"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              {policy.status === "Active" ? "Create New Version" : "Save Changes"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}