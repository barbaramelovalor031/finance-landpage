import { useState, useEffect, useCallback } from 'react';
import {
  Project,
  ProjectInput,
  createProject,
  getUserProjects,
  updateProject,
  deleteProject,
  searchProjects,
  subscribeToUserProjects,
  reorderProjects
} from '../lib/firestore';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

interface ProjectsState {
  projects: Project[];
  loading: boolean;
  error: string | null;
  searchTerm: string;
  selectedCategory: string;
  filteredProjects: Project[];
}

export const useProjects = () => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [state, setState] = useState<ProjectsState>({
    projects: [],
    loading: false,
    error: null,
    searchTerm: '',
    selectedCategory: '',
    filteredProjects: []
  });

  // Load projects when user is authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      setState(prev => ({
        ...prev,
        projects: [],
        filteredProjects: [],
        loading: false,
        error: null
      }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    // Set up real-time subscription
    const unsubscribe = subscribeToUserProjects(
      (projects) => {
        setState(prev => ({
          ...prev,
          projects,
          filteredProjects: filterProjects(projects, prev.searchTerm, prev.selectedCategory),
          loading: false,
          error: null
        }));
      },
      (error) => {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message
        }));
        toast({
          title: "Error loading projects",
          description: error.message,
          variant: "destructive"
        });
      }
    );

    return unsubscribe;
  }, [isAuthenticated, toast]);

  // Filter projects based on search term and category
  const filterProjects = useCallback((projects: Project[], searchTerm: string, selectedCategory: string): Project[] => {
    let filtered = projects;

    // Filter by category first
    if (selectedCategory && selectedCategory !== '' && selectedCategory !== 'all') {
      filtered = filtered.filter(project => 
        project.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Then filter by search term
    if (searchTerm.trim()) {
      const searchTermLower = searchTerm.toLowerCase();
      filtered = filtered.filter(project =>
        project.title.toLowerCase().includes(searchTermLower) ||
        project.description.toLowerCase().includes(searchTermLower) ||
        project.category?.toLowerCase().includes(searchTermLower) ||
        project.tags?.some(tag => tag.toLowerCase().includes(searchTermLower))
      );
    }

    return filtered;
  }, []);

  // Update filtered projects when search term or category changes
  useEffect(() => {
    setState(prev => ({
      ...prev,
      filteredProjects: filterProjects(prev.projects, prev.searchTerm, prev.selectedCategory)
    }));
  }, [state.searchTerm, state.selectedCategory, filterProjects]);

  // Search projects
  const setSearchTerm = useCallback((searchTerm: string) => {
    setState(prev => ({
      ...prev,
      searchTerm,
      filteredProjects: filterProjects(prev.projects, searchTerm, prev.selectedCategory)
    }));
  }, [filterProjects]);

  // Set selected category
  const setSelectedCategory = useCallback((selectedCategory: string) => {
    setState(prev => ({
      ...prev,
      selectedCategory,
      filteredProjects: filterProjects(prev.projects, prev.searchTerm, selectedCategory)
    }));
  }, [filterProjects]);

  // Add new project
  const addProject = useCallback(async (projectData: ProjectInput): Promise<Project> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const newProject = await createProject(projectData);
      
      toast({
        title: "Project created!",
        description: "New project added to your collection.",
      });

      return newProject;
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to create project';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      
      toast({
        title: "Error creating project",
        description: errorMessage,
        variant: "destructive"
      });
      
      throw error;
    }
  }, [toast]);

  // Edit existing project
  const editProject = useCallback(async (projectId: string, updates: Partial<ProjectInput>): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      await updateProject(projectId, updates);
      
      toast({
        title: "Project updated!",
        description: "Changes have been saved successfully.",
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to update project';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      
      toast({
        title: "Error updating project",
        description: errorMessage,
        variant: "destructive"
      });
      
      throw error;
    }
  }, [toast]);

  // Remove project
  const removeProject = useCallback(async (projectId: string): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      await deleteProject(projectId);
      
      toast({
        title: "Project removed",
        description: "The project has been deleted from your collection.",
        variant: "destructive"
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to delete project';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      
      toast({
        title: "Error deleting project",
        description: errorMessage,
        variant: "destructive"
      });
      
      throw error;
    }
  }, [toast]);

  // Clear error
  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  // Refresh projects manually
  const refreshProjects = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      const projects = await getUserProjects();
      setState(prev => ({
        ...prev,
        projects,
        filteredProjects: filterProjects(projects, prev.searchTerm, prev.selectedCategory),
        loading: false
      }));
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to refresh projects';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      
      toast({
        title: "Error refreshing projects",
        description: errorMessage,
        variant: "destructive"
      });
    }
  }, [isAuthenticated, filterProjects, toast]);

  // Reorder projects
  const reorderProjectsList = useCallback(async (projectIds: string[]) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      await reorderProjects(projectIds);
      
      toast({
        title: "Projects reordered",
        description: "The new order has been saved successfully.",
      });
    } catch (error: any) {
      const errorMessage = error.message || 'Failed to reorder projects';
      setState(prev => ({ ...prev, error: errorMessage, loading: false }));
      
      toast({
        title: "Error reordering projects",
        description: errorMessage,
        variant: "destructive"
      });
    }
  }, [toast]);

  // Get unique categories from projects
  const getCategories = useCallback((): string[] => {
    const categories = state.projects
      .map(project => project.category)
      .filter((category): category is string => !!category && category.trim() !== '')
      .map(category => category.trim());
    
    return Array.from(new Set(categories)).sort();
  }, [state.projects]);

  return {
    projects: state.projects,
    filteredProjects: state.filteredProjects,
    loading: state.loading,
    error: state.error,
    searchTerm: state.searchTerm,
    selectedCategory: state.selectedCategory,
    categories: getCategories(),
    addProject,
    editProject,
    removeProject,
    reorderProjects: reorderProjectsList,
    setSearchTerm,
    setSelectedCategory,
    clearError,
    refreshProjects,
    isEmpty: state.projects.length === 0,
    hasSearchResults: state.filteredProjects.length > 0 || !state.searchTerm
  };
};
