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
import { spaceAPI } from '@/lib/space-api';
import { projectAPI } from '@/lib/project-api';
import { Space } from '@/lib/types';
import { CreateSpaceModal } from '@/components/spaces/create-space-modal';
import { ViewSpaceModal } from '@/components/spaces/view-space-modal';
import { EditSpaceModal } from '@/components/spaces/edit-space-modal';
import { DeleteSpaceModal } from '@/components/spaces/delete-space-modal';
import {
  Layers,
  Plus,
  Search,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Building2,
  DoorOpen,
  Ruler,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const statusColors = {
  active: 'bg-green-500',
  inactive: 'bg-red-500',
  maintenance: 'bg-yellow-500',
  under_construction: 'bg-blue-500',
};

export default function SpacesPage() {
  const { toast } = useToast();
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [selectedSpaces, setSelectedSpaces] = useState<string[]>([]);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<Space | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    fetchSpaces();
  }, [currentPage, itemsPerPage, searchTerm, statusFilter, projectFilter]);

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

  const fetchSpaces = async () => {
    setLoading(true);
    try {
      const response = await spaceAPI.getAll({
        page: currentPage,
        limit: itemsPerPage,
        search: searchTerm || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        project_id: projectFilter !== 'all' ? projectFilter : undefined,
      });

      console.log('[Spaces Page] API Response:', response);

      if (response.success) {
        // Handle both response.data.spaces and response.spaces
        const spacesData = response.data?.spaces || response.spaces || [];
        const paginationData = response.data?.pagination || response.pagination || {};
        
        console.log('[Spaces Page] Spaces:', spacesData);
        
        setSpaces(spacesData);
        setTotalItems(paginationData.total || 0);
      } else {
        toast({
          title: 'Error',
          description: response.error || 'Failed to fetch spaces',
          variant: 'destructive',
        });
      }
    } catch (error: any) {
      console.error('[Spaces Page] Fetch error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch spaces',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleView = (space: Space) => {
    setSelectedSpace(space);
    setShowViewModal(true);
  };

  const handleEdit = (space: Space) => {
    setSelectedSpace(space);
    setShowEditModal(true);
  };

  const handleDelete = (space: Space) => {
    setSelectedSpace(space);
    setShowDeleteModal(true);
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedSpaces(spaces.map(s => s.id));
    } else {
      setSelectedSpaces([]);
    }
  };

  const handleSelectSpace = (spaceId: string, checked: boolean) => {
    if (checked) {
      setSelectedSpaces(prev => [...prev, spaceId]);
    } else {
      setSelectedSpaces(prev => prev.filter(id => id !== spaceId));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedSpaces.length === 0) return;

    try {
      await Promise.all(
        selectedSpaces.map(id => spaceAPI.delete(id))
      );
      
      toast({
        title: 'Success',
        description: `${selectedSpaces.length} space(s) deleted successfully`,
      });
      
      setSelectedSpaces([]);
      fetchSpaces();
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete spaces',
        variant: 'destructive',
      });
    }
  };

  const totalPages = Math.ceil(totalItems / itemsPerPage);

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Layers className="h-8 w-8" />
            Spaces
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage floors and spaces within your projects
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Space
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search spaces..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={projectFilter} onValueChange={setProjectFilter}>
          <SelectTrigger className="w-[200px]">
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

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
            <SelectItem value="under_construction">Under Construction</SelectItem>
          </SelectContent>
        </Select>

        {selectedSpaces.length > 0 && (
          <Button variant="destructive" onClick={handleBulkDelete}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete ({selectedSpaces.length})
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
                  checked={selectedSpaces.length === spaces.length && spaces.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Floor</TableHead>
              <TableHead>Area</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Rooms</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-12"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8">
                  Loading spaces...
                </TableCell>
              </TableRow>
            ) : spaces.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8">
                  <div className="flex flex-col items-center gap-2">
                    <Layers className="h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground">No spaces found</p>
                    <Button variant="outline" onClick={() => setShowCreateModal(true)}>
                      Create your first space
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              spaces.map((space) => (
                <TableRow key={space.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedSpaces.includes(space.id)}
                      onCheckedChange={(checked) => 
                        handleSelectSpace(space.id, checked as boolean)
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{space.name}</div>
                    {space.description && (
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {space.description}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {space.project_name ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Building2 className="h-3 w-3" />
                        {space.project_name}
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {space.floor_level || <span className="text-muted-foreground">-</span>}
                  </TableCell>
                  <TableCell>
                    {space.area_sqm ? (
                      <div className="flex items-center gap-1 text-sm">
                        <Ruler className="h-3 w-3" />
                        {space.area_sqm} m²
                      </div>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[space.status]}>
                      {space.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <DoorOpen className="h-4 w-4 text-muted-foreground" />
                      {space.room_count || 0}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(space.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleView(space)}>
                          <Eye className="h-4 w-4 mr-2" />
                          View
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(space)}>
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(space)}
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
      {!loading && spaces.length > 0 && (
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
      <CreateSpaceModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onSuccess={fetchSpaces}
      />

      <ViewSpaceModal
        open={showViewModal}
        onOpenChange={setShowViewModal}
        space={selectedSpace}
      />

      <EditSpaceModal
        open={showEditModal}
        onOpenChange={setShowEditModal}
        space={selectedSpace}
        onSuccess={fetchSpaces}
      />

      <DeleteSpaceModal
        open={showDeleteModal}
        onOpenChange={setShowDeleteModal}
        space={selectedSpace}
        onSuccess={fetchSpaces}
      />
    </div>
  );
}