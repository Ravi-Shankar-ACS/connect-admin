"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

interface ViewParameterModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parameter: any
  onEdit: () => void
}

export default function ViewParameterModal({
  open,
  onOpenChange,
  parameter,
  onEdit,
}: ViewParameterModalProps) {
  if (!parameter) return null

  const isEnum = parameter.type === "ENUM"
  const isRange =
    parameter.type === "INTEGER_RANGE" ||
    parameter.type === "FLOAT_RANGE"

  const showConstantValue =
    parameter.isConstant &&
    !isEnum &&
    !isRange

  const showAdvanced =
    Boolean(parameter.pinCount || parameter.pinType)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] p-0 flex flex-col">

        {/* HEADER */}
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="text-lg font-semibold">
            View Parameter Details
          </DialogTitle>
        </DialogHeader>

        {/* SUMMARY STRIP */}
        <div className="px-6 py-4 border-b bg-muted/30">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <SummaryItem label="Name" value={parameter.name} />
            <SummaryItem
              label="Key"
              value={
                <code className="bg-muted px-2 py-0.5 rounded font-mono">
                  {parameter.key}
                </code>
              }
            />
            <SummaryItem
              label="Status"
              value={
                <Badge className="bg-green-600 text-white">
                  Active
                </Badge>
              }
            />
            <SummaryItem label="Type" value={parameter.type} />
            <SummaryItem
              label="Constant"
              value={parameter.isConstant ? "Yes" : "No"}
            />
          </div>
        </div>

        {/* BODY (SCROLLABLE) */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">

          {/* BASIC */}
          <Section title="Basic Information">
            <ReadItem
              label="Vendors"
              value={
                parameter.vendors?.length
                  ? parameter.vendors.join(", ")
                  : "—"
              }
            />
          </Section>

          {/* ENUM */}
          {isEnum && (
            <Section title="Enum Definition">
              <ReadItem
                label="Element Type"
                value={parameter.enumElementType}
              />
              <ReadItem
                label="Allowed Values"
                value={parameter.enumValues}
              />
            </Section>
          )}

          {/* CONSTANT VALUE */}
          {showConstantValue && (
            <Section title="Constant Value">
              <ReadValueBlock value={parameter.value} />
            </Section>
          )}

          {/* RANGE */}
          {isRange && (
            <Section title="Range">
              <div className="grid grid-cols-2 gap-4">
                <ReadItem label="Minimum" value={parameter.min} />
                <ReadItem label="Maximum" value={parameter.max} />
              </div>
            </Section>
          )}

          {/* ADVANCED */}
          {showAdvanced && (
            <Section title="Advanced Options">
              {parameter.pinCount && (
                <ReadItem
                  label="Pin Count"
                  value={parameter.pinCount}
                />
              )}
              {parameter.pinType && (
                <ReadItem
                  label="Pin Type"
                  value={parameter.pinType}
                />
              )}
            </Section>
          )}
        </div>

        {/* FOOTER */}
        <DialogFooter className="px-6 py-4 border-t flex justify-between">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          <Button onClick={onEdit}>Edit Parameter</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ================= HELPERS ================= */

function SummaryItem({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="font-medium">{value}</div>
    </div>
  )
}

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold uppercase text-muted-foreground">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
      <Separator />
    </div>
  )
}

function ReadItem({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}

function ReadValueBlock({ value }: { value: any }) {
  return (
    <pre className="rounded-md bg-muted px-4 py-3 text-sm font-mono overflow-x-auto">
      {String(value)}
    </pre>
  )
}
