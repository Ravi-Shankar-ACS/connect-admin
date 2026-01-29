'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { roomAPI } from '@/lib/room-api';
import { spaceAPI } from '@/lib/space-api';
import { projectAPI } from '@/lib/project-api';
import { Room } from '@/lib/types';
import { DoorOpen, Tag, AlertCircle, Users } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface EditRoomModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  room: Room | null;
  onSuccess?: () => void;
}

export function EditRoomModal({ open, onOpenChange, room, onSuccess }: EditRoomModalProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [projects, setProjects] = useState<any[]>([]);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [filteredSpaces, setFilteredSpaces] = useState<any[]>([]);
  
  const [formData, setFormData] = useState<{
    name: string;
    space_id: string;
    project_id: string;
    room_type: string;
    description: string;
    capacity: string;
    status: 'active' | 'inactive' | 'maintenance' | 'reserved';
    tags: string[];
  }>({
    name: '',
    space_id: '',
    project_id: '',
    room_type: '',
    description: '',
    capacity: '',
    status: 'active',
    tags: [],
  });

  useEffect(() => {
    if (open && room) {
      setFormData({
        name: room.name,
        space_id: room.space_id,
        project_id: room.project_id || '',
        room_type: room.room_type || '',
        description: room.description || '',
        capacity: room.capacity?.toString() || '',
        status: room.status,
        tags: room.tags || [],
      });
      loadProjects();
      loadSpaces();
    }
  }, [room, open]);

  useEffect(() => {
    if (formData.project_id) {
      const filtered = spaces.filter(s => s.project_id === formData.project_id);
      setFilteredSpaces(filtered);
    } else {
      setFilteredSpaces([]);
    }
  }, [formData.project_id, spaces]);

  const loadProjects = async () => {
    try {
      const response = await projectAPI.getAll();
      setProjects(response.data?.projects || []);
    } catch (err) {
      console.error('Failed to load projects:', err);
    }
  };

  const loadSpaces = async () => {
    try {
      const response = await spaceAPI.getAll();
      setSpaces(response.data?.spaces || []);
    } catch (err) {
      console.error('Failed to load spaces:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!room) return;

    setError('');
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        space_id: formData.space_id,
        room_type: formData.room_type,
        description: formData.description,
        capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
        status: formData.status,
        tags: formData.tags,
      };
      await roomAPI.update(room.id, payload);
      toast({
        title: 'Success',
        description: 'Room updated successfully',
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || 'Failed to update room');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag)
    }));
  };

  if (!room) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DoorOpen className="h-5 w-5" />
            Edit Room
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 py-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Basic Information */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <DoorOpen className="h-4 w-4" />
                Basic Information
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="project_id">Project *</Label>
                <Select
                  value={formData.project_id}
                  onValueChange={(value) => {
                    setFormData(prev => ({ ...prev, project_id: value, space_id: '' }));
                  }}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select project first" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map(project => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="space_id">Space *</Label>
                <Select
                  value={formData.space_id}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, space_id: value }))}
                  disabled={!formData.project_id}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder={formData.project_id ? "Select space" : "Select project first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredSpaces.map(space => (
                      <SelectItem key={space.id} value={space.id}>
                        {space.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Room Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter room name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="room_type">Room Type</Label>
                <Select
                  value={formData.room_type}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, room_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select room type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="office">Office</SelectItem>
                    <SelectItem value="meeting">Meeting Room</SelectItem>
                    <SelectItem value="lab">Laboratory</SelectItem>
                    <SelectItem value="storage">Storage</SelectItem>
                    <SelectItem value="server">Server Room</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter room description"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: any) => setFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="reserved">Reserved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Separator />

            {/* Capacity */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Users className="h-4 w-4" />
                Capacity
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="capacity">Maximum Capacity</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                  placeholder="Enter maximum capacity"
                  min="0"
                />
              </div>
            </div>

            <Separator />

            {/* Tags */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Tag className="h-4 w-4" />
                Tags
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="tags">Add Tags</Label>
                <div className="flex gap-2">
                  <Input
                    id="tags"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder="Type tag and press Enter"
                  />
                  <Button type="button" onClick={handleAddTag} variant="outline">
                    Add
                  </Button>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="gap-1">
                        {tag}
                        <button
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 hover:text-destructive"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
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
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Room'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}