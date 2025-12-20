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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { 
  AlertCircle, 
  X, 
  Plus, 
  FileCode, 
  Database,
  FileText,
  Loader2
} from "lucide-react"
import type { CommPolicy } from "@/lib/comm-policy-api"

interface EditCommPolicyModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  policy: CommPolicy
  onSuccess: (policy: Partial<CommPolicy>) => void
}

export function EditCommPolicyModal({ 
  open, 
  onOpenChange, 
  policy, 
  onSuccess 
}: EditCommPolicyModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    groupName: "",
    centricType: "TOPIC" as "TOPIC" | "PAYLOAD",
    messageStructure: "",
    needConfirmation: false,
    confirmationStructure: "",
    payloadTopics: [""],
    payloadMessageStructure: "",
    payloadConfirmationStructure: "",
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const hasLinkedItems = policy.linkedItems > 0

  // Default message structures
  const defaultMessageStructure = `{
  "schema": "v1",
  "type": "telemetry",
  "fields": [
    {
      "name": "temperature",
      "type": "float",
      "unit": "°C"
    },
    {
      "name": "humidity",
      "type": "float",
      "unit": "%"
    }
  ]
}`

  const defaultConfirmationStructure = `{
  "schema": "v1",
  "type": "confirmation",
  "ack": true,
  "timestamp": "ISO8601",
  "messageId": "uuid"
}`

  const defaultPayloadMessageStructure = `{
  "schema": "payload_v1",
  "format": "array",
  "elements": [
    {
      "id": "sensor_1",
      "type": "reading",
      "dataType": "numeric"
    }
  ]
}`

  const defaultPayloadConfirmationStructure = `{
  "schema": "payload_v1",
  "type": "acknowledgment",
  "required": true,
  "fields": [
    {
      "name": "status",
      "type": "string"
    },
    {
      "name": "receivedAt",
      "type": "timestamp"
    }
  ]
}`

  // Initialize form when policy changes
  useEffect(() => {
    if (policy) {
      setFormData({
        name: policy.name || "",
        icon: policy.icon || "",
        groupName: policy.groupName || "",
        centricType: policy.centricType || "TOPIC",
        messageStructure: policy.messageStructure || defaultMessageStructure,
        needConfirmation: !!policy.confirmationStructure,
        confirmationStructure: policy.confirmationStructure || defaultConfirmationStructure,
        payloadTopics: Array.isArray(policy.payloadTopics) && policy.payloadTopics.length > 0 
          ? policy.payloadTopics 
          : [""],
        payloadMessageStructure: policy.payloadMessageStructure || defaultPayloadMessageStructure,
        payloadConfirmationStructure: policy.payloadConfirmationStructure || defaultPayloadConfirmationStructure,
      })
    }
  }, [policy])

  // Handle payload topics array
  const handleAddTopic = () => {
    setFormData({
      ...formData,
      payloadTopics: [...formData.payloadTopics, ""]
    })
  }

  const handleRemoveTopic = (index: number) => {
    const newTopics = formData.payloadTopics.filter((_, i) => i !== index)
    setFormData({
      ...formData,
      payloadTopics: newTopics.length > 0 ? newTopics : [""]
    })
  }

  const handleTopicChange = (index: number, value: string) => {
    const newTopics = [...formData.payloadTopics]
    newTopics[index] = value
    setFormData({
      ...formData,
      payloadTopics: newTopics
    })
  }

  // Validation helper
  const isStringNotEmpty = (str: string | undefined): boolean => {
    return typeof str === 'string' && str.trim().length > 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Build updated policy data
      const updatedPolicy: Partial<CommPolicy> = {
        name: formData.name,
        icon: formData.icon,
        description: `Communication policy for ${policy.protocol} with ${policy.centricType} centric type`,
      }

      // Add TOPIC-centric fields
      if (policy.centricType === "TOPIC") {
        updatedPolicy.messageStructure = formData.messageStructure
        if (formData.needConfirmation) {
          updatedPolicy.confirmationStructure = formData.confirmationStructure
        } else {
          updatedPolicy.confirmationStructure = undefined
        }
      }

      // Add PAYLOAD-centric fields
      if (policy.centricType === "PAYLOAD") {
        updatedPolicy.payloadTopics = formData.payloadTopics.filter(t => t && t.trim())
        updatedPolicy.payloadMessageStructure = formData.payloadMessageStructure
        updatedPolicy.payloadConfirmationStructure = formData.payloadConfirmationStructure
      }

      await onSuccess(updatedPolicy)
    } catch (error) {
      console.error('Error submitting form:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Edit Communication Policy</DialogTitle>
          <DialogDescription>
            Update transport-level device connectivity behavior
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Warning for linked items */}
            {hasLinkedItems && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-700">
                  This policy has {policy.linkedItems} linked item(s). Some fields may be restricted.
                </AlertDescription>
              </Alert>
            )}

            {/* Section 1: Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Basic Information
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter Communication Policy Name"
                    className="h-11 w-full"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="icon">Icon</Label>
                  <Input
                    id="icon"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    placeholder="e.g., radio, wifi, cpu"
                    className="h-11 w-full"
                  />
                  <p className="text-xs text-muted-foreground">
                    Icon identifier for display purposes
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Group Name (Immutable)</Label>
                  <Input
                    value={formData.groupName}
                    disabled
                    className="h-11 w-full bg-muted cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground">
                    Group name cannot be changed after creation
                  </p>
                </div>
              </div>
            </div>

            <Separator />

            {/* Section 2: Immutable Technical Configuration */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Technical Configuration (Read-Only)
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Item Type</p>
                  <Badge variant="outline" className="text-xs">
                    {policy.itemType || "—"}
                  </Badge>
                </div>
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Protocol</p>
                  <Badge variant="outline" className="text-xs">
                    {policy.protocol || "—"}
                  </Badge>
                </div>
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Message Format</p>
                  <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 text-xs">
                    {policy.messageFormat || "—"}
                  </Badge>
                </div>
                <div className="space-y-1 p-3 bg-muted/20 rounded-lg">
                  <p className="text-xs text-muted-foreground">Centric Type</p>
                  <Badge variant="secondary" className="text-xs">
                    {policy.centricType || "—"}
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Technical configuration cannot be changed after creation
              </p>
            </div>

            <Separator />

            {/* Section 3: Centric Configuration Display */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Centric Configuration
              </h3>
              
              <div className="space-y-2">
                <Label>
                  Centric Type: <span className="font-medium">{formData.centricType}</span>
                </Label>
                <div className="p-3 bg-muted/20 rounded-lg">
                  <p className="text-sm">
                    Current centric type: <Badge variant="secondary">{formData.centricType}</Badge>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Centric type cannot be changed after creation
                  </p>
                </div>
              </div>
            </div>

            {/* BRANCH A: TOPIC Configuration */}
            {formData.centricType === "TOPIC" && (
              <>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Topic Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="messageStructure">
                        Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">JSON/Structure Definition</span>
                          <Badge variant="outline" className="text-xs">
                            <FileCode className="h-3 w-3 mr-1" />
                            Structure
                          </Badge>
                        </div>
                        <Textarea
                          id="messageStructure"
                          value={formData.messageStructure}
                          onChange={(e) => setFormData({ ...formData, messageStructure: e.target.value })}
                          placeholder={`{
  "schema": "v1",
  "fields": [...]
}`}
                          className="min-h-[180px] w-full font-mono text-sm"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Define the message structure schema</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 p-3 bg-muted/20 rounded-lg">
                      <Switch
                        id="needConfirmation"
                        checked={formData.needConfirmation}
                        onCheckedChange={(checked) => setFormData({ ...formData, needConfirmation: checked })}
                      />
                      <Label htmlFor="needConfirmation" className="cursor-pointer">
                        Confirmation message structure will be optional
                      </Label>
                    </div>

                    {formData.needConfirmation && (
                      <div className="space-y-2">
                        <Label htmlFor="confirmationStructure">
                          Confirmation Structure <span className="text-destructive">*</span>
                        </Label>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Confirmation Schema</span>
                            <Badge variant="outline" className="text-xs">
                              <FileText className="h-3 w-3 mr-1" />
                              Confirmation
                            </Badge>
                          </div>
                          <Textarea
                            id="confirmationStructure"
                            value={formData.confirmationStructure}
                            onChange={(e) => setFormData({ ...formData, confirmationStructure: e.target.value })}
                            placeholder={`{
  "schema": "v1",
  "type": "confirmation",
  "fields": [...]
}`}
                            className="min-h-[180px] w-full font-mono text-sm"
                            required={formData.needConfirmation}
                          />
                          <p className="text-xs text-muted-foreground">Define the confirmation message structure schema</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* BRANCH B: PAYLOAD Configuration */}
            {formData.centricType === "PAYLOAD" && (
              <>
                <div className="space-y-4">
                  <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                    Payload Configuration
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="payloadTopics">
                        Payload Centric Topics <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        {formData.payloadTopics.map((topic: string, index: number) => (
                          <div key={index} className="flex gap-2">
                            <Input
                              value={topic}
                              onChange={(e) => handleTopicChange(index, e.target.value)}
                              placeholder="Enter Topic"
                              className="h-11 w-full"
                              required={index === 0}
                            />
                            {index > 0 && (
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="h-11 w-11"
                                onClick={() => handleRemoveTopic(index)}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleAddTopic}
                        className="mt-2"
                      >
                        + Add Topic
                      </Button>
                      <p className="text-xs text-muted-foreground">Add multiple topics as needed</p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="payloadMessageStructure">
                        Payload Centric Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Payload Structure Schema</span>
                          <Badge variant="outline" className="text-xs">
                            <Database className="h-3 w-3 mr-1" />
                            Payload Schema
                          </Badge>
                        </div>
                        <Textarea
                          id="payloadMessageStructure"
                          value={formData.payloadMessageStructure}
                          onChange={(e) => setFormData({ ...formData, payloadMessageStructure: e.target.value })}
                          placeholder={`{
  "schema": "payload_v1",
  "format": "array",
  "elements": [...]
}`}
                          className="min-h-[180px] w-full font-mono text-sm"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Define the payload message structure schema</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="payloadConfirmationStructure">
                        Payload Confirmation Message Structure <span className="text-destructive">*</span>
                      </Label>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">Confirmation Schema</span>
                          <Badge variant="outline" className="text-xs">
                            <FileText className="h-3 w-3 mr-1" />
                            Confirmation
                          </Badge>
                        </div>
                        <Textarea
                          id="payloadConfirmationStructure"
                          value={formData.payloadConfirmationStructure}
                          onChange={(e) => setFormData({ ...formData, payloadConfirmationStructure: e.target.value })}
                          placeholder={`{
  "schema": "payload_v1",
  "type": "acknowledgment",
  "fields": [...]
}`}
                          className="min-h-[180px] w-full font-mono text-sm"
                          required
                        />
                        <p className="text-xs text-muted-foreground">Define the payload confirmation structure schema</p>
                      </div>
                    </div>
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* Section 4: Information Alert */}
            <Alert>
              <AlertDescription className="text-xs">
                Some fields are restricted when items are linked. Technical configuration cannot be changed after creation.
              </AlertDescription>
            </Alert>
          </form>
        </div>

        {/* Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="h-11"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={
                isSubmitting ||
                !isStringNotEmpty(formData.name) || 
                !isStringNotEmpty(formData.icon) || 
                !isStringNotEmpty(formData.groupName) ||
                (formData.centricType === "TOPIC" && !isStringNotEmpty(formData.messageStructure)) ||
                (formData.centricType === "TOPIC" && formData.needConfirmation && !isStringNotEmpty(formData.confirmationStructure)) ||
                (formData.centricType === "PAYLOAD" && (
                  formData.payloadTopics.length === 0 ||
                  !isStringNotEmpty(formData.payloadTopics[0]) ||
                  !isStringNotEmpty(formData.payloadMessageStructure) ||
                  !isStringNotEmpty(formData.payloadConfirmationStructure)
                ))
              }
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}