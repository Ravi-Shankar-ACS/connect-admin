'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { roomAPI } from '@/lib/room-api';
import { Room } from '@/lib/types';
import { AlertCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DeleteRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
  onSuccess?: () => void;
}

export function DeleteRoomModal({ open, onOpenChange, room, onSuccess }: DeleteRoomModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    if (!room) return;

    setError('');
    setLoading(true);

    try {
      await roomAPI.delete(room.id);
      toast({
        title: 'Success',
        description: 'Room deleted successfully',
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Failed to delete room');
    } finally {
      setLoading(false);
    }
  };

  if (!room) return null;

  const hasDevices = (room.device_count || 0) > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Delete Room
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this room? This action cannot be undone.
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
            <div className="font-semibold">{room.name}</div>
            {room.space_name && (
              <div className="text-sm text-muted-foreground">Space: {room.space_name}</div>
            )}
            {room.project_name && (
              <div className="text-sm text-muted-foreground">Project: {room.project_name}</div>
            )}
            {room.room_type && (
              <div className="text-sm text-muted-foreground">Type: {room.room_type}</div>
            )}
            <div className="flex gap-4 text-sm mt-2">
              <span>{room.device_count || 0} Devices</span>
              {room.capacity && <span>Capacity: {room.capacity}</span>}
            </div>
          </div>

          {hasDevices && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Warning:</strong> This room contains {room.device_count} device(s). 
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
            {loading ? 'Deleting...' : 'Delete Room'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}