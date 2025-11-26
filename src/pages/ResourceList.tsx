import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '@/lib/api';
import { ApiResponse, MetadataResponse, DataRecord } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DynamicForm } from '@/components/DynamicForm';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, MoreVertical } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

export default function ResourceList() {
  const { resource } = useParams<{ resource: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [searchValues, setSearchValues] = useState<Record<string, string>>({});
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});

  const { data: metadata } = useQuery({
    queryKey: ['metadata', resource],
    queryFn: () => api.get<MetadataResponse>(`/meta/${resource}`),
    enabled: !!resource,
  });

  const { data: listData, isLoading } = useQuery({
    queryKey: ['list', resource, searchValues, filterValues],
    queryFn: () => {
      const params = new URLSearchParams();
      Object.entries(searchValues).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      Object.entries(filterValues).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const queryString = params.toString();
      return api.get<ApiResponse<DataRecord[]>>(`/${resource}${queryString ? `?${queryString}` : ''}`);
    },
    enabled: !!resource,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post(`/${resource}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['list', resource] });
      setCreateDialogOpen(false);
      toast({
        title: 'Success',
        description: 'Record created successfully',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to create record',
        variant: 'destructive',
      });
    },
  });

  const handleSearch = () => {
    queryClient.invalidateQueries({ queryKey: ['list', resource] });
  };

  const handleClear = () => {
    setSearchValues({});
    setFilterValues({});
  };

  const handleCreate = (data: any) => {
    createMutation.mutate(data);
  };

  if (!metadata) return null;

  const displayFields = metadata.list || [];
  const records = listData?.data || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold capitalize">{resource}</h1>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-card border border-border rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {metadata.search?.map(field => (
            <Input
              key={field.source}
              placeholder={field.label}
              value={searchValues[field.source] || ''}
              onChange={(e) => setSearchValues(prev => ({ ...prev, [field.source]: e.target.value }))}
            />
          ))}
          
          {metadata.filter?.map(field => (
            <Select
              key={field.source}
              value={filterValues[field.source] || ''}
              onValueChange={(value) => setFilterValues(prev => ({ ...prev, [field.source]: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder={field.label} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All</SelectItem>
                {/* Dynamic options would be loaded here */}
              </SelectContent>
            </Select>
          ))}
        </div>
        
        <div className="flex gap-2 mt-4">
          <Button onClick={handleSearch}>
            <Search className="w-4 h-4 mr-2" />
            Search
          </Button>
          <Button variant="outline" onClick={handleClear}>
            Clear
          </Button>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">#</TableHead>
              {displayFields.map(field => (
                <TableHead key={field.source}>{field.label}</TableHead>
              ))}
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={displayFields.length + 2} className="text-center py-8">
                  Loading...
                </TableCell>
              </TableRow>
            ) : records.length === 0 ? (
              <TableRow>
                <TableCell colSpan={displayFields.length + 2} className="text-center py-8">
                  No records found
                </TableCell>
              </TableRow>
            ) : (
              records.map((record, index) => (
                <TableRow key={record.id}>
                  <TableCell>{index + 1}</TableCell>
                  {displayFields.map(field => (
                    <TableCell key={field.source}>
                      {field.type === 'boolean' ? (
                        record[field.source] ? '✓' : '✗'
                      ) : field.type === 'date' ? (
                        record[field.source]
                      ) : (
                        record[field.source]
                      )}
                    </TableCell>
                  ))}
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View</DropdownMenuItem>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        {metadata.delete && (
                          <DropdownMenuItem className="text-destructive">
                            Delete
                          </DropdownMenuItem>
                        )}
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
      <div className="flex justify-center gap-2">
        <Button variant="outline" size="sm">«</Button>
        <Button variant="outline" size="sm">‹</Button>
        <Button variant="default" size="sm">1</Button>
        <Button variant="outline" size="sm">›</Button>
        <Button variant="outline" size="sm">»</Button>
      </div>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New {resource}</DialogTitle>
          </DialogHeader>
          {metadata.create && (
            <DynamicForm
              fields={metadata.create}
              onSubmit={handleCreate}
              onCancel={() => setCreateDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
