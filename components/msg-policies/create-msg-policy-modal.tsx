"use client"

import type React from "react"
import { useState, useMemo, useRef } from "react"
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
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem } from "@/components/ui/command"
import { Plus, X, AlertCircle, ChevronRight, ChevronLeft, FileCode, Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface CreateMsgPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (policy: any) => void
}

export function CreateMsgPolicyModal({ open, onOpenChange, onSuccess }: CreateMsgPolicyModalProps) {
  const [step, setStep] = useState<"item-selection" | "topic-config" | "message-config" | "payload-config">("item-selection")
  
  const [formData, setFormData] = useState({
    // Step 1: Item Selection
    itemType: "",
    commPolicy: "",
    
    // Step 2: Topic Configuration
    topic: "",
    isTopicUnique: false,
    
    // Step 3: Message Configuration
    messageTypes: [] as string[],
    commandType: "",
    policyType: "",
    loggedMessage: true,
    retainMessage: false,
    
    // Step 4: Payload Configuration
    isPayloadCentric: false,
    payloadFormat: "",
    confirmationPayloadFormat: "",
  })

  // Mock data for dependencies
  const itemTypes = [
    { id: "1", name: "Industrial Temperature Sensor", commPolicies: ["MQTT over TLS", "HTTP Push"] },
    { id: "2", name: "Smart Energy Meter", commPolicies: ["HTTP Push", "WebSocket"] },
    { id: "3", name: "Elevate 4 SC", commPolicies: ["MQTT over TLS"] },
    { id: "4", name: "FETurtles Switch", commPolicies: ["MQTT over TLS", "HTTP Push"], supportsPayloadCentric: true },
  ]

  const messageTypeOptions = {
    "Industrial Temperature Sensor": ["TELEMETRY", "ALERT", "CONFIGURATION", "COMMAND"],
    "Smart Energy Meter": ["TELEMETRY", "EVENT", "COMMAND", "STATUS"],
    "Elevate 4 SC": ["CONNECTION", "LOCK_UNLOCK", "ARM_DISARM", "EMERGENCY", "STATUS"],
    "FETurtles Switch": ["ON_OFF", "SET_ADJUST", "GETDATA", "TOGGLE", "CONTROL", "STATUS"],
  }

  const commandTypeOptions = ["SUBSCRIBE", "PUBLISH", "POST", "GET", "PUT", "DELETE"]
  const policyTypeOptions = ["INGRESS", "EGRESS", "BIDIRECTIONAL"]

  // Get available comm policies based on selected item type
  const availableCommPolicies = useMemo(() => {
    const item = itemTypes.find(it => it.name === formData.itemType)
    return item ? item.commPolicies : []
  }, [formData.itemType])

  // Check if current item type supports payload centric
  const supportsPayloadCentric = useMemo(() => {
    const item = itemTypes.find(it => it.name === formData.itemType)
    return item && 'supportsPayloadCentric' in item ? item.supportsPayloadCentric : false
  }, [formData.itemType])

  // Get available message types for selected item type
  const availableMessageTypes = useMemo(() => {
    return messageTypeOptions[formData.itemType as keyof typeof messageTypeOptions] || []
  }, [formData.itemType])

  // Generate topic suggestion based on item type and comm policy
  const topicSuggestion = useMemo(() => {
    if (!formData.itemType || !formData.commPolicy) return ""
    
    const protocol = formData.commPolicy.includes("MQTT") ? "mqtt" : 
                    formData.commPolicy.includes("HTTP") ? "http" : "ws"
    
    return `${protocol}/device/@(deviceId)/${formData.itemType.toLowerCase().replace(/\s+/g, '_')}`
  }, [formData.itemType, formData.commPolicy])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newPolicy = {
      id: Date.now().toString(),
      name: `${formData.itemType} - ${formData.commPolicy}`,
      itemTypes: [formData.itemType],
      commPolicy: formData.commPolicy,
      topic: formData.topic,
      messageTypes: formData.messageTypes,
      commandType: formData.commandType,
      policyType: formData.policyType,
      status: "Draft",
      version: "v1.0",
      linkedDevices: 0,
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
      isPayloadCentric: formData.isPayloadCentric,
      payloadFormat: formData.payloadFormat,
    }

    onSuccess(newPolicy)
    onOpenChange(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({
      itemType: "",
      commPolicy: "",
      topic: "",
      isTopicUnique: false,
      messageTypes: [],
      commandType: "",
      policyType: "",
      loggedMessage: true,
      retainMessage: false,
      isPayloadCentric: false,
      payloadFormat: "",
      confirmationPayloadFormat: "",
    })
    setStep("item-selection")
  }

  const canProceedToTopic = () => formData.itemType && formData.commPolicy
  const canProceedToMessage = () => formData.topic.trim() !== ""
  const canProceedToPayload = () => formData.messageTypes.length > 0 && formData.commandType && formData.policyType
  const canSubmit = () => {
    if (formData.isPayloadCentric) {
      return formData.payloadFormat.trim() !== ""
    }
    return true
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl">Create Messaging Policy</DialogTitle>
              <DialogDescription>
                Define message interpretation and payload semantics
              </DialogDescription>
            </div>
          </div>
          
          {/* ✅ BEAUTIFUL STEP INDICATOR - FIXED TO FIT SCREEN */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              {/* Step 1 - Item Selection */}
              <div className="flex flex-col items-center flex-1">
                <div className={`flex items-center justify-center h-10 w-10 rounded-full text-sm font-semibold mb-2 transition-all duration-200 ${
                  step === "item-selection" 
                    ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg" 
                    : ["topic-config", "message-config", "payload-config"].includes(step)
                    ? "bg-gradient-to-r from-green-500/20 to-emerald-600/20 text-green-600"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {["topic-config", "message-config", "payload-config"].includes(step) ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    "1"
                  )}
                </div>
                <span className={`text-xs font-medium ${
                  step === "item-selection" ? "text-foreground" : "text-muted-foreground"
                }`}>
                  Device
                </span>
              </div>
              
              {/* Connector Line 1 */}
              <div className={`h-0.5 flex-1 mx-1 transition-all duration-200 ${
                ["topic-config", "message-config", "payload-config"].includes(step) 
                  ? "bg-gradient-to-r from-green-500 to-emerald-600" 
                  : "bg-border"
              }`}></div>
              
              {/* Step 2 - Topic Config */}
              <div className="flex flex-col items-center flex-1">
                <div className={`flex items-center justify-center h-10 w-10 rounded-full text-sm font-semibold mb-2 transition-all duration-200 ${
                  step === "topic-config" 
                    ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg" 
                    : ["message-config", "payload-config"].includes(step)
                    ? "bg-gradient-to-r from-green-500/20 to-emerald-600/20 text-green-600"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {["message-config", "payload-config"].includes(step) ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    "2"
                  )}
                </div>
                <span className={`text-xs font-medium ${
                  step === "topic-config" ? "text-foreground" : "text-muted-foreground"
                }`}>
                  Topic
                </span>
              </div>
              
              {/* Connector Line 2 */}
              <div className={`h-0.5 flex-1 mx-1 transition-all duration-200 ${
                ["message-config", "payload-config"].includes(step) 
                  ? "bg-gradient-to-r from-green-500 to-emerald-600" 
                  : "bg-border"
              }`}></div>
              
              {/* Step 3 - Message Config */}
              <div className="flex flex-col items-center flex-1">
                <div className={`flex items-center justify-center h-10 w-10 rounded-full text-sm font-semibold mb-2 transition-all duration-200 ${
                  step === "message-config" 
                    ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg" 
                    : step === "payload-config"
                    ? "bg-gradient-to-r from-green-500/20 to-emerald-600/20 text-green-600"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {step === "payload-config" ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    "3"
                  )}
                </div>
                <span className={`text-xs font-medium ${
                  step === "message-config" ? "text-foreground" : "text-muted-foreground"
                }`}>
                  Message
                </span>
              </div>
              
              {/* Connector Line 3 */}
              <div className={`h-0.5 flex-1 mx-1 transition-all duration-200 ${
                step === "payload-config" 
                  ? "bg-gradient-to-r from-green-500 to-emerald-600" 
                  : "bg-border"
              }`}></div>
              
              {/* Step 4 - Payload Config */}
              <div className="flex flex-col items-center flex-1">
                <div className={`flex items-center justify-center h-10 w-10 rounded-full text-sm font-semibold mb-2 transition-all duration-200 ${
                  step === "payload-config" 
                    ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg" 
                    : "bg-muted text-muted-foreground"
                }`}>
                  "4"
                </div>
                <span className={`text-xs font-medium ${
                  step === "payload-config" ? "text-foreground" : "text-muted-foreground"
                }`}>
                  Payload
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* STEP 1: ITEM SELECTION */}
            {step === "item-selection" && (
              <div className="space-y-6">
                <Alert>
                  <AlertDescription className="text-sm">
                    Select item type first to enable communication policy options
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Device Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="itemType">
                        Item Type <span className="text-destructive">*</span>
                      </Label>
                      <Select 
                        value={formData.itemType} 
                        onValueChange={(value) => {
                          setFormData({
                            ...formData,
                            itemType: value,
                            commPolicy: "", // Reset comm policy when item type changes
                          })
                        }}
                      >
                        <SelectTrigger id="itemType" className="h-11 w-full">
                          <SelectValue placeholder="Select item type" />
                        </SelectTrigger>
                        <SelectContent>
                          {itemTypes.map((item) => (
                            <SelectItem key={item.id} value={item.name}>
                              {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="commPolicy">
                        Communication Policy <span className="text-destructive">*</span>
                      </Label>
                      <Select 
                        value={formData.commPolicy} 
                        onValueChange={(value) => setFormData({ ...formData, commPolicy: value })}
                        disabled={!formData.itemType}
                      >
                        <SelectTrigger id="commPolicy" className="h-11 w-full">
                          <SelectValue placeholder="Select communication policy" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableCommPolicies.map((policy, index) => (
                            <SelectItem key={index} value={policy}>
                              {policy}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {!formData.itemType && (
                        <p className="text-xs text-muted-foreground">Select item type first</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: TOPIC CONFIGURATION */}
            {step === "topic-config" && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Topic Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="topic">
                        Topic <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <Input
                          id="topic"
                          value={formData.topic}
                          onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                          placeholder={topicSuggestion || "Enter topic or endpoint"}
                          className="h-11 w-full"
                          required
                        />
                        {topicSuggestion && !formData.topic && (
                          <p className="text-xs text-muted-foreground">
                            Suggestion: {topicSuggestion}
                          </p>
                        )}
                        {formData.topic && formData.topic.includes("@(deviceId)") && (
                          <p className="text-xs text-green-600 flex items-center gap-1">
                            ✓ Dynamic device ID placeholder detected
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                      <div className="space-y-0.5">
                        <Label className="text-base">Unique Topic per Device</Label>
                        <p className="text-sm text-muted-foreground">
                          Each device must have a unique topic
                        </p>
                      </div>
                      <Switch
                        checked={formData.isTopicUnique}
                        onCheckedChange={(checked) => setFormData({ ...formData, isTopicUnique: checked })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: MESSAGE CONFIGURATION */}
            {step === "message-config" && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Message Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    {/* ✅ FIXED: Message Types as Multi-Select using Popover + Command */}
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
                            disabled={!formData.itemType}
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
                              {availableMessageTypes.map((type) => (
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
                      
                      {/* Selected badges */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {formData.messageTypes.map((type) => (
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
                      
                      {!formData.itemType && (
                        <p className="text-xs text-muted-foreground">Select item type first to see message type options</p>
                      )}
                      {formData.itemType && availableMessageTypes.length === 0 && (
                        <p className="text-xs text-muted-foreground">No message types available for this item type</p>
                      )}
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label htmlFor="commandType">
                        Command Type <span className="text-destructive">*</span>
                      </Label>
                      <Select 
                        value={formData.commandType} 
                        onValueChange={(value) => setFormData({ ...formData, commandType: value })}
                      >
                        <SelectTrigger id="commandType" className="h-11 w-full">
                          <SelectValue placeholder="Select command type" />
                        </SelectTrigger>
                        <SelectContent>
                          {commandTypeOptions.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="policyType">
                        Policy Type <span className="text-destructive">*</span>
                      </Label>
                      <Select 
                        value={formData.policyType} 
                        onValueChange={(value) => setFormData({ ...formData, policyType: value })}
                      >
                        <SelectTrigger id="policyType" className="h-11 w-full">
                          <SelectValue placeholder="Select policy type" />
                        </SelectTrigger>
                        <SelectContent>
                          {policyTypeOptions.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Separator />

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
                          onCheckedChange={(checked) => setFormData({ ...formData, loggedMessage: checked })}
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
                          onCheckedChange={(checked) => setFormData({ ...formData, retainMessage: checked })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: PAYLOAD CONFIGURATION */}
            {step === "payload-config" && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Payload Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Show Payload Centric toggle only for supported devices */}
                    {supportsPayloadCentric && (
                      <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                        <div className="space-y-0.5">
                          <Label className="text-base">Payload Centric</Label>
                          <p className="text-sm text-muted-foreground">
                            Enable for payload-centric message structure
                          </p>
                        </div>
                        <Switch
                          checked={formData.isPayloadCentric}
                          onCheckedChange={(checked) => setFormData({ ...formData, isPayloadCentric: checked })}
                        />
                      </div>
                    )}

                    {formData.isPayloadCentric ? (
                      <div className="space-y-4">
                        <Alert>
                          <AlertDescription className="text-sm">
                            Payload-centric mode enabled. Define payload structure below.
                          </AlertDescription>
                        </Alert>

                        <div className="space-y-2">
                          <Label htmlFor="payloadFormat">
                            Payload Format <span className="text-destructive">*</span>
                          </Label>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">JSON Structure</span>
                              <Badge variant="outline" className="text-xs">
                                <FileCode className="h-3 w-3 mr-1" />
                                Required
                              </Badge>
                            </div>
                            <Textarea
                              id="payloadFormat"
                              value={formData.payloadFormat}
                              onChange={(e) => setFormData({ ...formData, payloadFormat: e.target.value })}
                              placeholder={`{
  "schema": "v1",
  "type": "payload_centric",
  "fields": []
}`}
                              className="min-h-[200px] w-full font-mono text-sm"
                              required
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
                            onChange={(e) => setFormData({ ...formData, confirmationPayloadFormat: e.target.value })}
                            placeholder={`{
  "schema": "v1",
  "type": "confirmation",
  "ack": true
}`}
                            className="min-h-[150px] w-full font-mono text-sm"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Label htmlFor="payloadFormat">
                          Payload Format (Optional)
                        </Label>
                        <Textarea
                          id="payloadFormat"
                          value={formData.payloadFormat}
                          onChange={(e) => setFormData({ ...formData, payloadFormat: e.target.value })}
                          placeholder='Define expected payload structure in JSON format'
                          className="min-h-[150px] w-full font-mono text-sm"
                        />
                        <p className="text-xs text-muted-foreground">
                          Define topic-centric payload structure (optional for now)
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <Separator />

                <Alert>
                  <AlertDescription className="text-sm">
                    Policy will be created in Draft status. Parameter binding will be available in Edit mode.
                  </AlertDescription>
                </Alert>
              </div>
            )}
          </form>
        </div>

        {/* ✅ Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            {step === "item-selection" ? (
              <>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => onOpenChange(false)}
                  className="h-11"
                >
                  Cancel
                </Button>
                <Button 
                  type="button"
                  onClick={() => setStep("topic-config")}
                  disabled={!canProceedToTopic()}
                  className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                >
                  Next: Topic Configuration
                </Button>
              </>
            ) : step === "topic-config" ? (
              <>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep("item-selection")}
                  className="h-11"
                >
                  Back
                </Button>
                <div className="flex gap-2">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setStep("item-selection")}
                    className="h-11"
                  >
                    Back to Device
                  </Button>
                  <Button 
                    type="button"
                    onClick={() => setStep("message-config")}
                    disabled={!canProceedToMessage()}
                    className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  >
                    Next: Message Configuration
                  </Button>
                </div>
              </>
            ) : step === "message-config" ? (
              <>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep("topic-config")}
                  className="h-11"
                >
                  Back
                </Button>
                <div className="flex gap-2">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setStep("topic-config")}
                    className="h-11"
                  >
                    Back to Topic
                  </Button>
                  <Button 
                    type="button"
                    onClick={() => setStep("payload-config")}
                    disabled={!canProceedToPayload()}
                    className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  >
                    Next: Payload Configuration
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setStep("message-config")}
                  className="h-11"
                >
                  Back
                </Button>
                <div className="flex gap-2">
                  <Button 
                    type="button"
                    variant="outline"
                    onClick={() => setStep("message-config")}
                    className="h-11"
                  >
                    Back to Message
                  </Button>
                  <Button 
                    type="submit"
                    onClick={handleSubmit}
                    disabled={!canSubmit()}
                    className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Create Policy
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}