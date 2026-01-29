'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { projectAPI } from '@/lib/project-api';
import { Project } from '@/lib/types';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DeleteProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
  onSuccess?: () => void;
}

export function DeleteProjectModal({ open, onOpenChange, project, onSuccess }: DeleteProjectModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!project) return;

    setError('');
    setLoading(true);

    try {
      await projectAPI.delete(project.id);
      toast({
        title: 'Success',
        description: 'Project deleted successfully',
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Failed to delete project');
    } finally {
      setLoading(false);
    }
  };

  if (!project) return null;

  const hasSpaces = (project.space_count || 0) > 0;
  const hasRooms = (project.room_count || 0) > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Delete Project
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this project? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="p-4 border rounded-lg space-y-2">
            <div className="font-semibold">{project.name}</div>
            {project.location && (
              <div className="text-sm text-muted-foreground">{project.location}</div>
            )}
            <div className="flex gap-4 text-sm mt-2">
              <span>{project.space_count || 0} Spaces</span>
              <span>{project.room_count || 0} Rooms</span>
            </div>
          </div>

          {(hasSpaces || hasRooms) && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Warning:</strong> This project contains {hasSpaces && `${project.space_count} space(s)`}
                {hasSpaces && hasRooms && ' and '}
                {hasRooms && `${project.room_count} room(s)`}. 
                All related data will be permanently deleted.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? 'Deleting...' : 'Delete Project'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}