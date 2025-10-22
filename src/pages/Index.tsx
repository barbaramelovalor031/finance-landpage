import { useState } from "react";
import { Plus, Search, FolderOpen, User, LogOut, Filter, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectModal } from "@/components/ProjectModal";
import { AuthComponent } from "@/components/AuthComponent";
import { useAuth } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { SecurityLevel } from "@/lib/security";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable wrapper for ProjectCard
const SortableProjectCard = ({ project, onEdit, onDelete }: any) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} className="h-full">
      <div className="relative group h-full">
        {/* Drag Handle - apenas este elemento tem os listeners */}
        <div
          {...listeners}
          className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing p-2 bg-white rounded-lg shadow-md"
        >
          <GripVertical className="w-4 h-4 text-gray-400" />
        </div>
        
        {/* ProjectCard sem listeners de drag */}
        <ProjectCard
          project={project}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
};

const Index = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any>(null);
  
  const { user, userProfile, loading: authLoading, logout, isAuthenticated } = useAuth();
  const { 
    filteredProjects, 
    loading: projectsLoading, 
    error, 
    searchTerm, 
    selectedCategory,
    categories,
    addProject, 
    editProject, 
    removeProject, 
    reorderProjects,
    setSearchTerm,
    setSelectedCategory,
    isEmpty,
    hasSearchResults 
  } = useProjects();

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#394462] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show authentication component if not logged in
  if (!isAuthenticated) {
    return <AuthComponent />;
  }

  const handleSaveProject = async (projectData: any) => {
    try {
      if (projectData.id) {
        // Edit existing project
        await editProject(projectData.id, {
          title: projectData.title,
          description: projectData.description,
          url: projectData.url,
          category: projectData.category,
          securityLevel: projectData.securityLevel || SecurityLevel.INTERNAL
        });
      } else {
        // Create new project
        await addProject({
          title: projectData.title,
          description: projectData.description,
          url: projectData.url,
          category: projectData.category,
          securityLevel: projectData.securityLevel || SecurityLevel.INTERNAL
        });
      }
      setEditingProject(null);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to save project:', error);
    }
  };

  const handleEditProject = (project: any) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await removeProject(id);
    } catch (error) {
      console.error('Failed to delete project:', error);
    }
  };

  const handleNewProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = filteredProjects.findIndex(project => project.id === active.id);
      const newIndex = filteredProjects.findIndex(project => project.id === over?.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        const reorderedProjects = arrayMove(filteredProjects, oldIndex, newIndex);
        const projectIds = reorderedProjects.map(project => project.id);
        reorderProjects(projectIds);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img 
                src="/valor-logo.jpg" 
                alt="Valor Logo" 
                className="h-12 w-12 object-contain rounded-lg"
              />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Finance Landpage
                </h1>
                <p className="text-sm text-gray-600">
                  Quick access to documents and resources
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {/* User info */}
              <div className="flex items-center space-x-3">
                {user?.photoURL && (
                  <img 
                    src={user.photoURL} 
                    alt="Profile" 
                    className="w-8 h-8 rounded-full"
                  />
                )}
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">
                    {userProfile?.displayName || user?.displayName || 'User'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user?.email}
                  </p>
                </div>
              </div>
              
              {/* Action buttons */}
              <Button 
                onClick={handleNewProject}
                style={{ backgroundColor: '#394462' }}
                className="hover:opacity-90 text-white font-semibold px-6 py-3 rounded-lg shadow-lg flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                New Project
              </Button>
              
              <Button
                onClick={handleLogout}
                variant="outline"
                className="border-gray-300 hover:bg-gray-50 px-4 py-3 rounded-lg flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-12 bg-white">
        {/* Search and Filter Bar */}
        <div className="mb-12">
          <div className="flex flex-col sm:flex-row gap-4 max-w-4xl">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search projects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-12 py-4 bg-white border border-gray-200 rounded-xl text-base font-medium shadow-sm focus:ring-2 focus:ring-[#394462]/20 focus:border-[#394462]"
              />
            </div>
            
            {/* Category Filter */}
            <div className="sm:w-64">
              <Select value={selectedCategory || "all"} onValueChange={(value) => setSelectedCategory(value === "all" ? "" : value)}>
                <SelectTrigger className="py-4 bg-white border border-gray-200 rounded-xl text-base font-medium shadow-sm focus:ring-2 focus:ring-[#394462]/20 focus:border-[#394462]">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-gray-400" />
                    <SelectValue placeholder="All Categories" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Active Filters Display */}
          {(searchTerm || (selectedCategory && selectedCategory !== 'all')) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm text-gray-500">Active filters:</span>
              
              {searchTerm && (
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-[#394462]/10 text-[#394462] rounded-full text-sm">
                  <Search className="w-3 h-3" />
                  <span>"{searchTerm}"</span>
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="ml-1 hover:text-[#394462]/80"
                  >
                    ×
                  </button>
                </div>
              )}
              
              {selectedCategory && selectedCategory !== 'all' && (
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-[#394462]/10 text-[#394462] rounded-full text-sm">
                  <Filter className="w-3 h-3" />
                  <span>{selectedCategory}</span>
                  <button 
                    onClick={() => setSelectedCategory('')}
                    className="ml-1 hover:text-[#394462]/80"
                  >
                    ×
                  </button>
                </div>
              )}
              
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCategory('');
                }}
                className="text-sm text-gray-400 hover:text-gray-600 underline"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <>
            {/* Results Count */}
            <div className="mb-6">
              <p className="text-gray-600 text-sm">
                Showing {filteredProjects.length} project{filteredProjects.length !== 1 ? 's' : ''}
                {selectedCategory && selectedCategory !== 'all' && ` in "${selectedCategory}"`}
                {searchTerm && ` matching "${searchTerm}"`}
              </p>
            </div>
            
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext 
                items={filteredProjects.map(p => p.id)} 
                strategy={rectSortingStrategy}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 auto-rows-fr">
                  {filteredProjects.map((project) => (
                    <SortableProjectCard
                      key={project.id}
                      project={project}
                      onEdit={handleEditProject}
                      onDelete={handleDeleteProject}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          </>
        ) : (
          <div className="text-center py-20">
            <div className="p-8 rounded-full bg-gray-100 w-24 h-24 mx-auto mb-8 flex items-center justify-center">
              {searchTerm || (selectedCategory && selectedCategory !== 'all') ? (
                <Search className="w-12 h-12 text-gray-400" />
              ) : (
                <FolderOpen className="w-12 h-12 text-gray-400" />
              )}
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-900 font-montserrat">
              {searchTerm || (selectedCategory && selectedCategory !== 'all') ? "No projects found" : "No projects yet"}
            </h3>
            <p className="text-gray-500 mb-8 font-medium text-lg max-w-md mx-auto">
              {searchTerm || (selectedCategory && selectedCategory !== 'all')
                ? "Try adjusting your search or filters, or create a new project."
                : "Start by adding your first links and resources."
              }
            </p>
            {!(searchTerm || (selectedCategory && selectedCategory !== 'all')) && (
              <Button 
                onClick={handleNewProject} 
                style={{ backgroundColor: '#394462' }}
                className="hover:opacity-90 text-white font-semibold px-8 py-4 rounded-lg shadow-lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create First Project
              </Button>
            )}
            {(searchTerm || (selectedCategory && selectedCategory !== 'all')) && (
              <div className="flex justify-center gap-4">
                <Button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('');
                  }}
                  variant="outline"
                  className="border-gray-300 hover:bg-gray-50"
                >
                  Clear Filters
                </Button>
                <Button 
                  onClick={handleNewProject} 
                  style={{ backgroundColor: '#394462' }}
                  className="hover:opacity-90 text-white font-semibold"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create New Project
                </Button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Project Modal */}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveProject}
        project={editingProject}
      />
    </div>
  );
};

export default Index;