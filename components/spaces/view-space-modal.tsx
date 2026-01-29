'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Layers, Building2, Tag, Calendar, Ruler, DoorOpen } from 'lucide-react';
import { Space } from '@/lib/types';

interface ViewSpaceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  space: Space | null;
}

const statusColors = {
  active: 'bg-green-500',
  inactive: 'bg-red-500',
  maintenance: 'bg-yellow-500',
  under_construction: 'bg-blue-500',
};

export function ViewSpaceModal({ open, onOpenChange, space }: ViewSpaceModalProps) {
  if (!space) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            Space Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Layers className="h-4 w-4" />
              Basic Information
            </div>
            
            <div className="grid gap-3">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Space Name</div>
                <div className="font-medium">{space.name}</div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Status</div>
                <Badge className={statusColors[space.status]}>
                  {space.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>

              {space.project_name && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Project</div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>{space.project_name}</span>
                  </div>
                </div>
              )}

              {space.description && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Description</div>
                  <div className="text-sm">{space.description}</div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Physical Details */}
          {(space.floor_level || space.area_sqm) && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Ruler className="h-4 w-4" />
                  Physical Details
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {space.floor_level && (
                    <div className="p-4 border rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Floor Level</div>
                      <div className="font-medium">{space.floor_level}</div>
                    </div>
                  )}
                  {space.area_sqm && (
                    <div className="p-4 border rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Area</div>
                      <div className="font-medium">{space.area_sqm} m²</div>
                    </div>
                  )}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Statistics */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <DoorOpen className="h-4 w-4" />
              Statistics
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{space.room_count || 0}</div>
                <div className="text-sm text-muted-foreground">Total Rooms</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Tags */}
          {space.tags && space.tags.length > 0 && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Tag className="h-4 w-4" />
                  Tags
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {space.tags.map(tag => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Timestamps */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Calendar className="h-4 w-4" />
              Timeline
            </div>
            
            <div className="grid gap-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created:</span>
                <span>{space.created_at ? new Date(space.created_at).toLocaleString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated:</span>
                <span>{space.updated_at ? new Date(space.updated_at).toLocaleString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}