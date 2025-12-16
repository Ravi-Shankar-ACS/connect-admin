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
]

export default function ViewVendorsModal({ open, onOpenChange, parameter }: ViewVendorsModalProps) {
  if (!parameter) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Vendors Using: {parameter.name}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            This parameter is referenced by {LINKED_VENDORS.length} vendor(s)
          </p>
        </DialogHeader>

        <div className="border border-border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vendor Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Linked At</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {LINKED_VENDORS.map((vendor) => (
                <TableRow key={vendor.id}>
                  <TableCell className="font-medium">{vendor.name}</TableCell>
                  <TableCell>
                    <Badge
                      variant={vendor.status === "Active" ? "default" : "secondary"}
                      className={vendor.status === "Active" ? "bg-gradient-to-r from-green-500 to-emerald-600" : ""}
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

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
