'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { DoorOpen, Building2, Layers, Tag, Calendar, Users, Monitor } from 'lucide-react';
import { Room } from '@/lib/types';

interface ViewRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
}

const statusColors: Record<string, string> = {
  active: 'bg-green-500',
  inactive: 'bg-red-500',
  maintenance: 'bg-yellow-500',
  reserved: 'bg-blue-500',
};

export function ViewRoomModal({ open, onOpenChange, room }: ViewRoomModalProps) {
  if (!room) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DoorOpen className="h-5 w-5" />
            Room Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <DoorOpen className="h-4 w-4" />
              Basic Information
            </div>
            
            <div className="grid gap-3">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Room Name</div>
                <div className="font-medium">{room.name}</div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Status</div>
                <Badge className={statusColors[room.status]}>
                  {room.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>

              {room.room_type && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Room Type</div>
                  <Badge variant="outline">{room.room_type}</Badge>
                </div>
              )}

              {room.description && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Description</div>
                  <div className="text-sm">{room.description}</div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Hierarchy */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Layers className="h-4 w-4" />
              Hierarchy
            </div>
            
            <div className="grid gap-3">
              {room.project_name && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Project</div>
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <span>{room.project_name}</span>
                  </div>
                </div>
              )}
              
              {room.space_name && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Space</div>
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-muted-foreground" />
                    <span>{room.space_name}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Capacity & Devices */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Users className="h-4 w-4" />
              Capacity & Devices
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {room.capacity && (
                <div className="p-4 border rounded-lg">
                  <div className="text-2xl font-bold">{room.capacity}</div>
                  <div className="text-sm text-muted-foreground">Max Capacity</div>
                </div>
              )}
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{room.device_count || 0}</div>
                <div className="text-sm text-muted-foreground">Total Devices</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Tags */}
          {room.tags && room.tags.length > 0 && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Tag className="h-4 w-4" />
                  Tags
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {room.tags.map(tag => (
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
                <span>{room.created_at ? new Date(room.created_at).toLocaleString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated:</span>
                <span>{room.updated_at ? new Date(room.updated_at).toLocaleString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}