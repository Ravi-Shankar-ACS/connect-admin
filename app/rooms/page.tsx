'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { roomAPI } from '@/lib/room-api';
import { spaceAPI } from '@/lib/space-api';
import { projectAPI } from '@/lib/project-api';
import { Room } from '@/lib/types';
import { CreateRoomModal } from '@/components/rooms/create-room-modal';
import { ViewRoomModal } from '@/components/rooms/view-room-modal';
import { EditRoomModal } from '@/components/rooms/edit-room-modal';
import { DeleteRoomModal } from '@/components/rooms/delete-room-modal';
import {
  DoorOpen,
  Plus,
  Search,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Building2,
  Layers,
  Users,
  Monitor,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const statusColors: Record<string, string> = {
  active: 'bg-green-500',
  inactive: 'bg-red-500',
  maintenance: 'bg-yellow-500',
  reserved: 'bg-blue-500',
};

export default function RoomsPage() {
  const { toast } = useToast();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [spaceFilter, setSpaceFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedRooms, setSelectedRooms] = useState<string[]>([]);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  useEffect(() => {
    loadProjects();
    loadSpaces();
  }, []);

  useEffect(() => {
    fetchRooms();
  }, [currentPage, itemsPerPage, searchTerm, statusFilter, projectFilter, spaceFilter]);

  const loadProjects = async () => {
    try {
      const response = await projectAPI.getAll({ limit: 1000 });
      // Backend returns: { success: true, data: [...projects...], pagination: {...} }
      const projectsData = Array.isArray(response.data) ? response.data : [];
      setProjects(projectsData);
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const loadSpaces = async () => {
    try {
      const response = await spaceAPI.getAll({ limit: 1000 });
      // Backend returns: { success: true, data: [...spaces...], pagination: {...} }
      const spacesData = Array.isArray(response.data) ? response.data : [];
      setSpaces(spacesData);
    } catch (error) {
      console.error('Failed to load spaces:', error);
    }
  };

  const fetchRooms = async () => {
    setLoading(true);
    try {
      const response = await roomAPI.getAll({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        space_id: spaceFilter !== 'all' ? spaceFilter : undefined,
      });

      console.log('[Rooms Page] Full API Response:', response);

      if (response.success) {
        // Backend returns: { success: true, data: [...rooms...], pagination: {...} }
        const roomsData = Array.isArray(response.data) ? response.data : (response.data?.rooms || []);
        const paginationData = response.pagination || response.data?.pagination || {};
        
        console.log('[Rooms Page] Rooms Array:', roomsData);
        
        setRooms(roomsData);
        setTotalItems(paginationData.total || 0);
      } else {
        toast({
          title: 'Error',
          description: response.error || 'Failed to fetch rooms',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      console.error('[Rooms Page] Fetch error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch rooms',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleView = (room: Room) => {
    setSelectedRoom(room);
    setShowViewModal(true);
  };

  const handleEdit = (room: Room) => {
    setSelectedRoom(room);
    setShowEditModal(true);
  };

  const handleDelete = (room: Room) => {
    setSelectedRoom(room);
    setShowDeleteModal(true);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRooms(rooms.map(r => r.id));
    } else {
      setSelectedRooms([]);
    }
  };

  const handleSelectRoom = (roomId: string, checked: boolean) => {
    if (checked) {
      setSelectedRooms(prev => [...prev, roomId]);
    } else {
      setSelectedRooms(prev => prev.filter(id => id !== roomId));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRooms.length === 0) return;

    try {
      await Promise.all(
        selectedRooms.map(id => roomAPI.delete(id))
      );
      
      toast({
        title: 'Success',
        description: `${selectedRooms.length} room(s) deleted successfully`,
      });
      
      setSelectedRooms([]);
      fetchRooms();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete rooms',
        variant: 'destructive',
      });
    }
  };

  const filteredSpaces = projectFilter !== 'all'
    ? spaces.filter(s => s.project_id === projectFilter)
    : spaces;

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <DoorOpen className="h-8 w-8" />
            Rooms
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage individual rooms within your spaces
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Room
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search rooms..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={projectFilter} onValueChange={(value) => {
          setProjectFilter(value);
          setSpaceFilter('all'); // Reset space filter when project changes
        }}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by project" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Projects</SelectItem>
            {projects.map(project => (
              <SelectItem key={project.id} value={project.id}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={spaceFilter} onValueChange={setSpaceFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by space" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Spaces</SelectItem>
            {filteredSpaces.map(space => (
              <SelectItem key={space.id} value={space.id}>
                {space.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="reserved">Reserved</SelectItem>
          </SelectContent>
        </Select>

        {selectedRooms.length > 0 && (
          <Button variant="destructive" onClick={handleBulkDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete ({selectedRooms.length})
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectedRooms.length === rooms.length && rooms.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Space</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Devices</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8">
                  Loading rooms...
                </TableCell>
              </TableRow>
            ) : rooms.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <DoorOpen className="h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground">No rooms found</p>
                    <Button variant="outline" onClick={() => setShowCreateModal(true)}>
                      Create your first room
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              rooms.map((room) => (
                <TableRow key={room.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedRooms.includes(room.id)}
                      onCheckedChange={(checked) => 
                        handleSelectRoom(room.id, checked as boolean)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{room.name}</div>
                    {room.description && (
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {room.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {room.space_name ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Layers className="h-3 w-3" />
                        {room.space_name}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {room.project_name ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Building2 className="h-3 w-3" />
                        {room.project_name}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {room.room_type ? (
                      <Badge variant="outline">{room.room_type}</Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {room.capacity ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Users className="h-3 w-3" />
                        {room.capacity}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[room.status]}>
                      {room.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Monitor className="h-4 w-4 text-muted-foreground" />
                      {room.device_count || 0}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(room.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleView(room)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(room)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(room)}
                          className="text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!loading && rooms.length > 0 && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page:</span>
            <Select
              value={itemsPerPage.toString()}
              onValueChange={(value) => {
                setItemsPerPage(Number(value));
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages} ({totalItems} total)
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <CreateRoomModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onSuccess={fetchRooms}
      />

      <ViewRoomModal
        open={showViewModal}
        onOpenChange={setShowViewModal}
        room={selectedRoom}
      />

      <EditRoomModal
        open={showEditModal}
        onOpenChange={setShowEditModal}
        room={selectedRoom}
        onSuccess={fetchRooms}
      />

      <DeleteRoomModal
        open={showDeleteModal}
        onOpenChange={setShowDeleteModal}
        room={selectedRoom}
        onSuccess={fetchRooms}
      />
    </div>
  );
}