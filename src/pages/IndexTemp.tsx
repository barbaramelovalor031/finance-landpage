import { useState } from "react";
import { Plus, Search, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectModal } from "@/components/ProjectModal";
import { useToast } from "@/hooks/use-toast";

// Mock data for testing (temporary - replace with Firebase later)
const initialProjects = [
  {
    id: "1",
    title: "Google Sheets",
    description: "Collaborative spreadsheets and data analysis",
    url: "https://sheets.google.com",
    category: "Spreadsheets",
    userId: "temp-user",
    createdAt: new Date(),
    updatedAt: new Date(),
    securityLevel: "internal",
    isActive: true
  },
  {
    id: "2", 
    title: "PowerPoint Online",
    description: "Corporate presentations and templates",
    url: "https://office.live.com/start/PowerPoint.aspx",
    category: "Presentations",
    userId: "temp-user",
    createdAt: new Date(),
    updatedAt: new Date(),
    securityLevel: "internal",
    isActive: true
  },
  {
    id: "3",
    title: "Notion",
    description: "Collaborative workspace and documentation",
    url: "https://notion.so",
    category: "Productivity",
    userId: "temp-user",
    createdAt: new Date(),
    updatedAt: new Date(),
    securityLevel: "internal",
    isActive: true
  },
  {
    id: "4",
    title: "Canva",
    description: "Graphic design and visual materials",
    url: "https://canva.com",
    category: "Design",
    userId: "temp-user",
    createdAt: new Date(),
    updatedAt: new Date(),
    securityLevel: "internal",
    isActive: true
  },
];

const IndexTemp = () => {
  const [projects, setProjects] = useState(initialProjects);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const { toast } = useToast();

  // Mock user data
  const mockUser = {
    displayName: "Valor User",
    email: "user@valorcapitalgroup.com",
    photoURL: null
  };

  const filteredProjects = projects.filter(project =>
    project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveProject = (projectData) => {
    if (projectData.id) {
      // Edit existing project
      setProjects(prev => 
        prev.map(p => p.id === projectData.id ? { 
          ...projectData, 
          id: projectData.id,
          userId: "temp-user",
          updatedAt: new Date()
        } : p)
      );
      toast({
        title: "Project updated!",
        description: "Changes have been saved successfully.",
      });
    } else {
      // Create new project
      const newProject = {
        ...projectData,
        id: Date.now().toString(),
        userId: "temp-user",
        createdAt: new Date(),
        updatedAt: new Date(),
        isActive: true
      };
      setProjects(prev => [...prev, newProject]);
      toast({
        title: "Project created!",
        description: "New project added to your collection.",
      });
    }
    setEditingProject(null);
    setIsModalOpen(false);
  };

  const handleEditProject = (project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDeleteProject = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    toast({
      title: "Project removed",
      description: "The project has been deleted from your collection.",
      variant: "destructive",
    });
  };

  const handleNewProject = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleLogout = () => {
    toast({
      title: "Logout",
      description: "This is just a demo. Firebase authentication not configured yet.",
    });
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
                <div className="w-8 h-8 bg-[#394462] rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">
                    {mockUser.displayName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {mockUser.email}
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
                <span className="hidden sm:inline">Demo Mode</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-8 py-12 bg-white">
        {/* Alert about Firebase configuration */}
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg mb-8">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium">Demo Mode</h3>
              <p className="text-sm mt-1">
                Configure Firebase credentials in the .env file to enable authentication and data persistence.
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-12">
          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 py-4 bg-white border border-gray-200 rounded-xl text-base font-medium shadow-sm focus:ring-2 focus:ring-[#394462]/20 focus:border-[#394462]"
            />
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={handleEditProject}
                onDelete={handleDeleteProject}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="p-8 rounded-full bg-gray-100 w-24 h-24 mx-auto mb-8 flex items-center justify-center">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-gray-900 font-montserrat">
              {searchTerm ? "No projects found" : "No projects yet"}
            </h3>
            <p className="text-gray-500 mb-8 font-medium text-lg max-w-md mx-auto">
              {searchTerm 
                ? "Try adjusting your search or create a new project."
                : "Start by adding your first links and resources."
              }
            </p>
            {!searchTerm && (
              <Button 
                onClick={handleNewProject} 
                style={{ backgroundColor: '#394462' }}
                className="hover:opacity-90 text-white font-semibold px-8 py-4 rounded-lg shadow-lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create First Project
              </Button>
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

export default IndexTemp;
