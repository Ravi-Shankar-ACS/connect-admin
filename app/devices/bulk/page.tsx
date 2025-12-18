"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle2, XCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"

// Mock validation results
const mockValidationResults = [
  {
    row: 1,
    deviceName: "Sensor-Plant-A-001",
    serialNumber: "SN-TS100-2025-001",
    itemType: "Industrial Temperature Sensor",
    status: "valid",
    errors: [],
  },
  {
    row: 2,
    deviceName: "Sensor-Plant-A-002",
    serialNumber: "SN-TS100-2025-002",
    itemType: "Industrial Temperature Sensor",
    status: "valid",
    errors: [],
  },
  {
    row: 3,
    deviceName: "Meter-Office-B-045",
    serialNumber: "",
    itemType: "Smart Energy Meter",
    status: "error",
    errors: ["Serial number is required"],
  },
  {
    row: 4,
    deviceName: "",
    serialNumber: "SN-TS100-2025-004",
    itemType: "Unknown Device",
    status: "error",
    errors: ["Device name is required", "Invalid item type"],
  },
]

export default function BulkOnboardingPage() {
  const { toast } = useToast()
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [validationResults, setValidationResults] = useState<any[]>([])
  const [progress, setProgress] = useState(0)

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.name.endsWith(".csv")) {
        toast({
          title: "Invalid File",
          description: "Please upload a CSV file.",
          variant: "destructive",
        })
        return
      }

      setUploadedFile(file)
      setValidationResults([])
      toast({
        title: "File Uploaded",
        description: `${file.name} ready for validation`,
      })
    }
  }

  const handleValidate = () => {
    if (!uploadedFile) return

    setIsValidating(true)
    toast({
      title: "Validating...",
      description: "Checking device data for errors",
    })

    // Simulate validation
    setTimeout(() => {
      setValidationResults(mockValidationResults)
      setIsValidating(false)
      const errorCount = mockValidationResults.filter((r) => r.status === "error").length
      const validCount = mockValidationResults.filter((r) => r.status === "valid").length

      toast({
        title: "Validation Complete",
        description: `${validCount} valid, ${errorCount} errors found`,
      })
    }, 2000)
  }

  const handleCreateDevices = () => {
    const validDevices = validationResults.filter((r) => r.status === "valid")

    if (validDevices.length === 0) {
      toast({
        title: "No Valid Devices",
        description: "Fix errors before creating devices.",
        variant: "destructive",
      })
      return
    }

    setIsCreating(true)
    setProgress(0)

    // Simulate progressive creation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsCreating(false)
          toast({
            title: "Devices Created",
            description: `${validDevices.length} devices created successfully.`,
          })
          return 100
        }
        return prev + 10
      })
    }, 300)
  }

  const handleDownloadTemplate = () => {
    const csvContent = `device_name,serial_number,item_type,connection_type,project,house_no,street,city,state,country,zip_code
Sensor-Example-001,SN-TS100-2025-XXX,Industrial Temperature Sensor,MQTT,Manufacturing Plant A,Building 1,Industrial Parkway,San Jose,CA,USA,95110
`
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "bulk_onboarding_template.csv"
    a.click()
    window.URL.revokeObjectURL(url)

    toast({
      title: "Template Downloaded",
      description: "Use this template to prepare your device data.",
    })
  }

  const validCount = validationResults.filter((r) => r.status === "valid").length
  const errorCount = validationResults.filter((r) => r.status === "error").length

  return (
    <div className="flex min-h-screen flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Link href="/devices" className="hover:text-foreground">
              Devices
            </Link>
            <span>/</span>
            <span>Bulk Onboarding</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Bulk Device Onboarding</h1>
          <p className="text-muted-foreground">Upload CSV file to register multiple devices at once</p>
        </div>
        <Button variant="outline" onClick={handleDownloadTemplate}>
          <Download className="mr-2 h-4 w-4" />
          Download Template
        </Button>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Bulk onboarding validates data before creation. Each device is created independently. Partial success is
          allowed.
        </AlertDescription>
      </Alert>

      {/* Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle>Upload CSV File</CardTitle>
          <CardDescription>Select a CSV file containing device data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <label
              htmlFor="csv-upload"
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-6 py-12 text-center hover:bg-accent w-full justify-center"
            >
              <Upload className="h-5 w-5" />
              <div>
                <span className="text-sm font-medium">Click to upload CSV file</span>
                <p className="text-xs text-muted-foreground mt-1">or drag and drop</p>
              </div>
              <input
                id="csv-upload"
                type="file"
                accept=".csv"
                className="hidden"
                onChange={handleFileUpload}
                disabled={isCreating}
              />
            </label>
          </div>

          {uploadedFile && (
            <div className="flex items-center justify-between rounded-lg border p-4 bg-muted/50">
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">{uploadedFile.name}</p>
                  <p className="text-xs text-muted-foreground">{(uploadedFile.size / 1024).toFixed(2)} KB</p>
                </div>
              </div>
              <Button onClick={handleValidate} disabled={isValidating || isCreating} loading={isValidating}>
                Validate Data
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Validation Results */}
      {validationResults.length > 0 && (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Validation Results</CardTitle>
                  <CardDescription>Review errors and warnings before creating devices</CardDescription>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">{validCount} Valid</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-destructive" />
                    <span className="text-sm font-medium">{errorCount} Errors</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[60px]">Row</TableHead>
                      <TableHead>Device Name</TableHead>
                      <TableHead>Serial Number</TableHead>
                      <TableHead>Item Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Errors</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {validationResults.map((result) => (
                      <TableRow key={result.row}>
                        <TableCell className="font-mono text-xs">{result.row}</TableCell>
                        <TableCell className="font-medium">{result.deviceName || "-"}</TableCell>
                        <TableCell>
                          {result.serialNumber ? (
                            <code className="rounded bg-muted px-2 py-1 text-xs">{result.serialNumber}</code>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell className="text-sm">{result.itemType}</TableCell>
                        <TableCell>
                          {result.status === "valid" ? (
                            <Badge variant="outline" className="gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              Valid
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              Error
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          {result.errors.length > 0 ? (
                            <ul className="text-xs text-destructive space-y-1">
                              {result.errors.map((error: string, i: number) => (
                                <li key={i}>• {error}</li>
                              ))}
                            </ul>
                          ) : (
                            <span className="text-xs text-muted-foreground">No errors</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Creation Section */}
          <Card>
            <CardHeader>
              <CardTitle>Create Devices</CardTitle>
              <CardDescription>Create valid devices in bulk</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isCreating && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Creating devices...</span>
                    <span className="font-medium">{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
              )}

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">
                    {validCount} device{validCount !== 1 ? "s" : ""} ready to create
                  </p>
                  {errorCount > 0 && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {errorCount} row{errorCount !== 1 ? "s" : ""} with errors will be skipped
                    </p>
                  )}
                </div>
                <Button onClick={handleCreateDevices} disabled={isCreating || validCount === 0} loading={isCreating}>
                  {isCreating ? "Creating..." : `Create ${validCount} Device${validCount !== 1 ? "s" : ""}`}
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
