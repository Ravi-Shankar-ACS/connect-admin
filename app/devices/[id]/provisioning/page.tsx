"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { Copy, Eye, EyeOff, RefreshCw, CheckCircle2, Circle, AlertCircle, Download, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import { useParams } from "next/navigation"
import { IssueCredentialsModal } from "@/components/provisioning/issue-credentials-modal"
import { ReprovisionModal } from "@/components/provisioning/reprovision-modal"
import { DecommissionModal } from "@/components/provisioning/decommission-modal"

// Mock data
const mockProvisioningData = {
  deviceId: "1",
  deviceName: "Sensor-Plant-A-001",
  serialNumber: "SN-TS100-2025-001",
  itemType: "Temperature Sensor TS-100",
  connectionType: "MQTT",
  project: "Factory Floor Monitoring",
  currentState: "Credentials Issued",
  credentials: {
    type: "Certificate",
    clientId: "device-ts100-2025-001",
    clientSecret: "sk_live_abc123xyz789def456ghi789",
    certificate: "-----BEGIN CERTIFICATE-----\nMIIC...full cert...\n-----END CERTIFICATE-----",
    privateKey: "-----BEGIN PRIVATE KEY-----\nMIIE...full key...\n-----END PRIVATE KEY-----",
    issuedAt: "2025-01-10 10:30:00",
    expiresAt: "2026-01-10 10:30:00",
    validityPeriod: "365 days",
    allowReprovision: true,
  },
  stateHistory: [
    {
      state: "Credentials Issued",
      timestamp: "2025-01-10 10:30:00",
      actor: "admin@example.com",
      notes: "Provisioning initiated with certificate-based auth",
      result: "Success",
    },
    {
      state: "Created",
      timestamp: "2025-01-10 09:00:00",
      actor: "admin@example.com",
      notes: "Device registered in system",
      result: "Success",
    },
  ],
  connectionHealth: {
    lastSeen: "Never",
    expectedConnection: "MQTT over TLS",
    awaitingFirstConnection: true,
  },
}

export default function ProvisioningStatusPage() {
  const params = useParams()
  const { toast } = useToast()
  const [data, setData] = useState(mockProvisioningData)
  const [showSecrets, setShowSecrets] = useState(false)
  const [issueModalOpen, setIssueModalOpen] = useState(false)
  const [reprovisionModalOpen, setReprovisionModalOpen] = useState(false)
  const [decommissionModalOpen, setDecommissionModalOpen] = useState(false)

  const handleCopyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied",
      description: `${label} copied to clipboard`,
    })
  }

  const handleDownloadCredentials = () => {
    const credData = JSON.stringify(data.credentials, null, 2)
    const blob = new Blob([credData], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${data.serialNumber}-credentials.json`
    a.click()
    toast({
      title: "Downloaded",
      description: "Credentials downloaded as JSON",
    })
  }

  const getStateBadge = (state: string) => {
    const stateStyles: Record<string, string> = {
      Created: "bg-gray-500 text-white border-0",
      "Credentials Issued": "bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0",
      "Pending Activation": "bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0",
      Active: "bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0",
      Suspended: "bg-gradient-to-r from-orange-500 to-red-500 text-white border-0",
      Decommissioned: "bg-gradient-to-r from-red-500 to-rose-600 text-white border-0",
    }
    return <Badge className={stateStyles[state] || "bg-gray-500"}>{state}</Badge>
  }

  const getStateIcon = (state: string) => {
    const currentIndex = ["Created", "Credentials Issued", "Pending Activation", "Active"].indexOf(data.currentState)
    const stateIndex = ["Created", "Credentials Issued", "Pending Activation", "Active"].indexOf(state)

    if (stateIndex <= currentIndex) {
      return <CheckCircle2 className="h-6 w-6 text-green-600" />
    } else {
      return <Circle className="h-6 w-6 text-gray-300" />
    }
  }

  return (
    <div className="flex min-h-screen flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/devices" className="hover:text-foreground transition-colors">
              Devices
            </Link>
            <span>/</span>
            <Link href={`/devices/${params.id}`} className="hover:text-foreground transition-colors">
              {data.deviceName}
            </Link>
            <span>/</span>
            <span>Provisioning</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Provisioning Overview</h1>
          <p className="text-muted-foreground">Manage device trust, credentials, and lifecycle state</p>
        </div>
        <div className="flex gap-2">
          {data.currentState === "Created" && (
            <Button
              onClick={() => setIssueModalOpen(true)}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/30"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Issue Credentials
            </Button>
          )}
          {(data.currentState === "Active" ||
            data.currentState === "Credentials Issued" ||
            data.currentState === "Pending Activation") && (
            <>
              <Button variant="outline" onClick={() => setReprovisionModalOpen(true)}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Re-Provision
              </Button>
              <Button variant="outline" onClick={() => setDecommissionModalOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Decommission
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Alert */}
      {data.currentState === "Credentials Issued" || data.currentState === "Pending Activation" ? (
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="text-yellow-800">
            <strong>Awaiting First Connection:</strong> Device credentials have been issued but the device has not
            connected yet. Ensure the device is configured with the credentials and can reach the platform.
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Device Summary Card */}
        <Card>
          <CardHeader>
            <CardTitle>Device Summary</CardTitle>
            <CardDescription>Identity and configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Device Name</p>
                <p className="font-medium">{data.deviceName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Current Status</p>
                {getStateBadge(data.currentState)}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Serial Number</p>
                <code className="text-xs bg-muted px-2 py-1 rounded">{data.serialNumber}</code>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Item Type</p>
                <p className="text-sm">{data.itemType}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Connection Type</p>
                <p className="text-sm">{data.connectionType}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Project</p>
                <p className="text-sm">{data.project}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Connection Health */}
        <Card>
          <CardHeader>
            <CardTitle>Connection Health</CardTitle>
            <CardDescription>Real-time connectivity status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Last Seen</p>
                <p className="font-medium">{data.connectionHealth.lastSeen}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Expected Connection</p>
                <p className="text-sm">{data.connectionHealth.expectedConnection}</p>
              </div>
            </div>
            {data.connectionHealth.awaitingFirstConnection && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  Waiting for device's first authenticated connection to complete activation
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Credential Panel */}
      {data.currentState !== "Created" && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Credentials</CardTitle>
                <CardDescription>
                  Identity material for device authentication (shown only once at issuance)
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowSecrets(!showSecrets)}>
                  {showSecrets ? (
                    <>
                      <EyeOff className="mr-2 h-4 w-4" />
                      Hide
                    </>
                  ) : (
                    <>
                      <Eye className="mr-2 h-4 w-4" />
                      Show
                    </>
                  )}
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownloadCredentials}>
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 text-sm">
                <strong>Security Warning:</strong> Credentials are shown only once. After page refresh, they will be
                permanently masked. Store them securely.
              </AlertDescription>
            </Alert>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-muted-foreground">Credential Type</p>
                </div>
                <p className="text-sm">{data.credentials.type}</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-muted-foreground">Validity Period</p>
                </div>
                <p className="text-sm">{data.credentials.validityPeriod}</p>
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-muted-foreground">Client ID</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleCopyToClipboard(data.credentials.clientId, "Client ID")}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <code className="block rounded bg-muted px-3 py-2 text-xs break-all font-mono">
                  {showSecrets ? data.credentials.clientId : "••••••••••••••••••••"}
                </code>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-muted-foreground">Client Secret</p>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => handleCopyToClipboard(data.credentials.clientSecret, "Client Secret")}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
                <code className="block rounded bg-muted px-3 py-2 text-xs break-all font-mono">
                  {showSecrets ? data.credentials.clientSecret : "••••••••••••••••••••"}
                </code>
              </div>
            </div>

            <Separator />

            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Issued At</p>
                <p className="font-mono text-xs">{data.credentials.issuedAt}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Expires At</p>
                <p className="font-mono text-xs">{data.credentials.expiresAt}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Provisioning Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Provisioning Timeline</CardTitle>
          <CardDescription>Lifecycle state progression and history</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Visual Timeline */}
          <div className="flex items-center justify-between px-4">
            {["Created", "Credentials Issued", "Pending Activation", "Active"].map((state, index) => (
              <div key={state} className="flex items-center">
                <div className="flex flex-col items-center gap-2">
                  {getStateIcon(state)}
                  <p className="text-xs font-medium text-center max-w-24 leading-tight">{state}</p>
                </div>
                {index < 3 && (
                  <div
                    className={`h-0.5 w-12 mx-2 ${
                      ["Created", "Credentials Issued", "Pending Activation", "Active"].indexOf(data.currentState) >
                      index
                        ? "bg-green-500"
                        : "bg-gray-200"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <Separator />

          {/* State History */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm">Audit Trail</h4>
            <div className="space-y-2">
              {data.stateHistory.map((history, index) => (
                <div key={index} className="rounded-lg border bg-card p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {getStateBadge(history.state)}
                      <span className="text-xs text-muted-foreground font-mono">{history.timestamp}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {history.result}
                    </Badge>
                  </div>
                  <p className="text-sm mb-1">{history.notes}</p>
                  <p className="text-xs text-muted-foreground">Actor: {history.actor}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <IssueCredentialsModal
        open={issueModalOpen}
        onOpenChange={setIssueModalOpen}
        device={data}
        onSuccess={() => {
          toast({
            title: "Credentials Issued",
            description: "Device credentials have been generated successfully",
          })
          setData({
            ...data,
            currentState: "Credentials Issued",
          })
        }}
      />

      <ReprovisionModal
        open={reprovisionModalOpen}
        onOpenChange={setReprovisionModalOpen}
        device={data}
        onSuccess={() => {
          toast({
            title: "Re-Provisioned",
            description: "New credentials have been issued. Old credentials revoked.",
          })
        }}
      />

      <DecommissionModal
        open={decommissionModalOpen}
        onOpenChange={setDecommissionModalOpen}
        device={data}
        onSuccess={() => {
          toast({
            title: "Decommissioned",
            description: "Device has been permanently retired",
          })
          setData({
            ...data,
            currentState: "Decommissioned",
          })
        }}
      />
    </div>
  )
}
