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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ShieldCheck, AlertTriangle } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface IssueCredentialsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  device: any
  onSuccess: () => void
}

export function IssueCredentialsModal({ open, onOpenChange, device, onSuccess }: IssueCredentialsModalProps) {
  const [formData, setFormData] = useState({
    credentialType: "Certificate",
    validityPeriod: "365",
    allowReprovision: true,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSuccess()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Issue Credentials</DialogTitle>
          <DialogDescription>Generate and bind credentials to {device.deviceName}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-1 space-y-4">
            <Alert className="border-yellow-200 bg-yellow-50">
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800 text-sm">
                <strong>One-Time Display:</strong> Credentials will be generated and shown only once. Losing them
                requires re-provisioning.
              </AlertDescription>
            </Alert>

            <div className="space-y-2">
              <Label htmlFor="credentialType">
                Credential Type <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.credentialType}
                onValueChange={(value) => setFormData({ ...formData, credentialType: value })}
              >
                <SelectTrigger id="credentialType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Certificate">Certificate (X.509)</SelectItem>
                  <SelectItem value="Token">Token</SelectItem>
                  <SelectItem value="Key">API Key</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Certificate recommended for production. Tokens for prototyping.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="validityPeriod">Validity Period</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <ShieldCheck className="h-3 w-3 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs max-w-xs">
                        Credentials expire after this period. Shorter periods improve security but require more frequent
                        rotation.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Select
                value={formData.validityPeriod}
                onValueChange={(value) => setFormData({ ...formData, validityPeriod: value })}
              >
                <SelectTrigger id="validityPeriod">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="90">90 days</SelectItem>
                  <SelectItem value="180">180 days</SelectItem>
                  <SelectItem value="365">365 days (1 year)</SelectItem>
                  <SelectItem value="730">730 days (2 years)</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-lg border">
              <Checkbox
                id="allowReprovision"
                checked={formData.allowReprovision}
                onCheckedChange={(checked) => setFormData({ ...formData, allowReprovision: checked as boolean })}
              />
              <div className="space-y-1">
                <Label htmlFor="allowReprovision" className="font-normal cursor-pointer">
                  Allow Re-Provisioning
                </Label>
                <p className="text-xs text-muted-foreground">
                  Permits credential rotation without device recreation. Recommended for field devices.
                </p>
              </div>
            </div>

            <Alert className="border-green-200 bg-green-50">
              <ShieldCheck className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 text-sm">
                Credentials will be securely generated and bound to this device only. They cannot be transferred.
              </AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/30"
            >
              Issue Credentials
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
