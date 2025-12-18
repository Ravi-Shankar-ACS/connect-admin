"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ExternalLink } from "lucide-react"

interface ViewVendorsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: any
}

const LINKED_VENDORS = [
  { id: "1", name: "Acme IoT Systems", status: "Active", linkedAt: "2024-01-15" },
  { id: "2", name: "TechCorp Sensors", status: "Active", linkedAt: "2024-02-20" },
  { id: "3", name: "SmartDevice Inc.", status: "Active", linkedAt: "2024-03-10" },
  { id: "4", name: "IoT Solutions Ltd", status: "Inactive", linkedAt: "2024-01-25" },
  { id: "5", name: "Smart Grid Tech", status: "Active", linkedAt: "2024-03-15" },
  { id: "6", name: "Energy Sensors Co", status: "Active", linkedAt: "2024-03-18" },
  { id: "7", name: "IoT Analytics Inc", status: "Inactive", linkedAt: "2024-02-10" },
  { id: "8", name: "Sensor Networks", status: "Active", linkedAt: "2024-04-01" },
  { id: "9", name: "DataFlow Systems", status: "Active", linkedAt: "2024-04-05" },
  { id: "10", name: "Cloud IoT Ltd", status: "Active", linkedAt: "2024-04-10" },
  { id: "11", name: "Edge Computing", status: "Active", linkedAt: "2024-04-12" },
  { id: "12", name: "Network Sensors", status: "Inactive", linkedAt: "2024-03-25" },
]

export default function ViewVendorsModal({ open, onOpenChange, parameter }: ViewVendorsModalProps) {
  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Vendors Using: {parameter.name}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            This parameter is referenced by {LINKED_VENDORS.length} vendor(s)
          </p>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 min-h-0 overflow-hidden px-6 py-4">
          <div className="h-full border border-border rounded-lg overflow-hidden">
            <div className="overflow-y-auto h-full">
              <Table>
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead className="min-w-[200px]">Vendor Name</TableHead>
                    <TableHead className="min-w-[100px]">Status</TableHead>
                    <TableHead className="min-w-[120px]">Linked At</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {LINKED_VENDORS.map((vendor) => (
                    <TableRow key={vendor.id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">{vendor.name}</TableCell>
                      <TableCell>
                        <Badge
                          variant={vendor.status === "Active" ? "default" : "secondary"}
                          className={
                            vendor.status === "Active"
                              ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-0"
                              : "bg-gradient-to-r from-pink-500 to-rose-500 text-white border-0"
                          }
                        >
                          {vendor.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{vendor.linkedAt}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
          
          {/* Summary info at bottom */}
          <div className="text-sm text-muted-foreground pt-4 mt-4 border-t">
            Showing {LINKED_VENDORS.length} vendor{LINKED_VENDORS.length !== 1 ? 's' : ''}
            <span className="ml-2">
              ({LINKED_VENDORS.filter(v => v.status === "Active").length} active, 
              {LINKED_VENDORS.filter(v => v.status === "Inactive").length} inactive)
            </span>
          </div>
        </div>

        {/* ✅ Fixed Footer */}
        <DialogFooter className="border-t px-6 py-4">
          <div className="flex w-full justify-between">
            <Button 
              onClick={() => onOpenChange(false)}
              className="h-11"
            >
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}