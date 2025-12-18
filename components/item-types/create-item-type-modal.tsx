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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Upload, X, Plus, Settings } from "lucide-react"

interface CreateItemTypeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: (itemType: any) => void
}

export function CreateItemTypeModal({ open, onOpenChange, onSuccess }: CreateItemTypeModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    vendor: "",
    image: null as File | null,
    synonyms: [] as string[],
  })
  const [synonymInput, setSynonymInput] = useState("")
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB")
        return
      }

      setFormData({ ...formData, image: file })

      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setFormData({ ...formData, image: null })
    setImagePreview(null)
  }

  const handleAddSynonym = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && synonymInput.trim()) {
      e.preventDefault()
      if (!formData.synonyms.includes(synonymInput.trim())) {
        setFormData({
          ...formData,
          synonyms: [...formData.synonyms, synonymInput.trim()],
        })
      }
      setSynonymInput("")
    }
  }

  const handleRemoveSynonym = (synonym: string) => {
    setFormData({
      ...formData,
      synonyms: formData.synonyms.filter((s) => s !== synonym),
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newItemType = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      vendor: formData.vendor,
      vendorId: formData.vendor === "Acme IoT Solutions" ? "1" : "2",
      synonyms: formData.synonyms,
      parametersCount: 0,
      defaultCommPolicy: "Not Configured",
      defaultMsgPolicy: "Not Configured",
      status: "Active",
      devicesCount: 0,
      createdAt: new Date().toISOString().slice(0, 16).replace("T", " "),
    }

    onSuccess(newItemType)
    onOpenChange(false)

    // Reset form
    setFormData({
      name: "",
      description: "",
      vendor: "",
      image: null,
      synonyms: [],
    })
    setSynonymInput("")
    setImagePreview(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl h-[90vh] flex flex-col p-0">
        {/* ✅ Fixed Header */}
        <DialogHeader className="border-b px-6 py-4">
          <DialogTitle className="text-xl">Create Item Type</DialogTitle>
          <DialogDescription>
            Define a device model blueprint without forcing parameters or policies
          </DialogDescription>
        </DialogHeader>

        {/* ✅ Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ✅ Section 1: Alert */}
            <Alert>
              <AlertDescription>
                Item Types define device models and inherit default policies
              </AlertDescription>
            </Alert>

            {/* ✅ Section 2: Basic Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Basic Information
              </h3>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Item Type Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Industrial Temperature Sensor"
                    className="h-11 w-full"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vendor">
                    Vendor <span className="text-destructive">*</span>
                  </Label>
                  <Select 
                    value={formData.vendor} 
                    onValueChange={(value) => setFormData({ ...formData, vendor: value })}
                  >
                    <SelectTrigger id="vendor" className="h-11 w-full">
                      <SelectValue placeholder="Select vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Acme IoT Solutions">Acme IoT Solutions</SelectItem>
                      <SelectItem value="SmartTech Systems">SmartTech Systems</SelectItem>
                      <SelectItem value="GeoSystems">GeoSystems</SelectItem>
                      <SelectItem value="HydroTech">HydroTech</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe the device model"
                    className="min-h-[88px] w-full"
                  />
                </div>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 3: Synonyms */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Synonyms
              </h3>
              
              <div className="space-y-2">
                <Label htmlFor="synonyms">Alternative Names</Label>
                <Input
                  id="synonyms"
                  value={synonymInput}
                  onChange={(e) => setSynonymInput(e.target.value)}
                  onKeyDown={handleAddSynonym}
                  placeholder="Enter alternate names and press Enter"
                  className="h-11 w-full"
                />
                {formData.synonyms.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.synonyms.map((synonym) => (
                      <Badge key={synonym} variant="secondary" className="gap-1">
                        {synonym}
                        <button
                          type="button"
                          onClick={() => handleRemoveSynonym(synonym)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <Separator />

            {/* ✅ Section 4: Image */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-muted-foreground tracking-wide">
                Visual Representation
              </h3>
              
              <div className="space-y-2">
                <Label>Device Image</Label>
                {imagePreview ? (
                  <div className="relative inline-block">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Preview"
                      className="h-32 w-32 rounded-lg border object-cover"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -right-2 -top-2 h-6 w-6"
                      onClick={handleRemoveImage}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-4">
                    <label
                      htmlFor="image-upload"
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-input px-4 py-8 text-center hover:bg-accent w-full justify-center"
                    >
                      <Upload className="h-4 w-4" />
                      <span className="text-sm">Upload Image</span>
                      <input
                        id="image-upload"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                    </label>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">PNG, JPG, WEBP ≤ 5MB</p>
              </div>
            </div>

            <Separator />

            {/* ✅ Section 5: Information Alert */}
            <Alert>
              <AlertDescription className="text-xs">
                Parameters and policies can be linked after creation via Edit screen
              </AlertDescription>
            </Alert>
          </form>
        </div>

        {/* ✅ Fixed Footer */}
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
              type="submit" 
              onClick={handleSubmit}
              disabled={!formData.name || !formData.vendor}
              className="h-11 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Item Type
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}