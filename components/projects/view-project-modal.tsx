'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Building2, MapPin, Tag, Calendar, Image as ImageIcon, Layers } from 'lucide-react';
import { Project } from '@/lib/types';

interface ViewProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
}

const statusColors = {
  planning: 'bg-blue-500',
  active: 'bg-green-500',
  on_hold: 'bg-yellow-500',
  completed: 'bg-gray-500',
  inactive: 'bg-red-500',
};

export function ViewProjectModal({ open, onOpenChange, project }: ViewProjectModalProps) {
  if (!project) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Project Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Header with Image */}
          {project.image_url && (
            <div className="w-full h-48 rounded-lg overflow-hidden bg-muted">
              <img
                src={project.image_url}
                alt={project.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Basic Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Building2 className="h-4 w-4" />
              Basic Information
            </div>
            
            <div className="grid gap-3">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Project Name</div>
                <div className="font-medium">{project.name}</div>
              </div>

              <div>
                <div className="text-sm text-muted-foreground mb-1">Status</div>
                <Badge className={statusColors[project.status]}>
                  {project.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>

              {project.description && (
                <div>
                  <div className="text-sm text-muted-foreground mb-1">Description</div>
                  <div className="text-sm">{project.description}</div>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Location */}
          {project.location && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <MapPin className="h-4 w-4" />
                  Location
                </div>
                
                <div className="text-sm">{project.location}</div>
              </div>
              <Separator />
            </>
          )}

          {/* Statistics */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Layers className="h-4 w-4" />
              Statistics
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{project.space_count || 0}</div>
                <div className="text-sm text-muted-foreground">Total Spaces</div>
              </div>
              <div className="p-4 border rounded-lg">
                <div className="text-2xl font-bold">{project.room_count || 0}</div>
                <div className="text-sm text-muted-foreground">Total Rooms</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Tags */}
          {project.tags && project.tags.length > 0 && (
            <>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Tag className="h-4 w-4" />
                  Tags
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {project.tags.map(tag => (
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
                <span>{project.created_at ? new Date(project.created_at).toLocaleString() : 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated:</span>
                <span>{project.updated_at ? new Date(project.updated_at).toLocaleString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}