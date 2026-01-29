'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { spaceAPI } from '@/lib/space-api';
import { Space } from '@/lib/types';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DeleteSpaceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  space: Space | null;
  onSuccess?: () => void;
}

export function DeleteSpaceModal({ open, onOpenChange, space, onSuccess }: DeleteSpaceModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!space) return;

    setError('');
    setLoading(true);

    try {
      await spaceAPI.delete(space.id);
      toast({
        title: 'Success',
        description: 'Space deleted successfully',
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Failed to delete space');
    } finally {
      setLoading(false);
    }
  };

  if (!space) return null;

  const hasRooms = (space.room_count || 0) > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Delete Space
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this space? This action cannot be undone.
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
            <div className="font-semibold">{space.name}</div>
            {space.project_name && (
              <div className="text-sm text-muted-foreground">Project: {space.project_name}</div>
            )}
            {space.floor_level && (
              <div className="text-sm text-muted-foreground">Floor: {space.floor_level}</div>
            )}
            <div className="flex gap-4 text-sm mt-2">
              <span>{space.room_count || 0} Rooms</span>
            </div>
          </div>

          {hasRooms && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Warning:</strong> This space contains {space.room_count} room(s). 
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
            {loading ? 'Deleting...' : 'Delete Space'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}