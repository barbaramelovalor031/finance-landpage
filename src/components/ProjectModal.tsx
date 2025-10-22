import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SecurityLevel } from "@/lib/security";

interface ProjectData {
  id?: string;
  title: string;
  description: string;
  url: string;
  category: string;
  securityLevel?: SecurityLevel;
}

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: ProjectData) => void;
  project?: any | null;
}

export const ProjectModal = ({ isOpen, onClose, onSave, project }: ProjectModalProps) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    url: "",
    category: "",
    securityLevel: SecurityLevel.INTERNAL as SecurityLevel,
  });

  useEffect(() => {
    if (project) {
      setFormData({
        title: project.title,
        description: project.description,
        url: project.url,
        category: project.category || "",
        securityLevel: project.securityLevel || SecurityLevel.INTERNAL,
      });
    } else {
      setFormData({
        title: "",
        description: "",
        url: "",
        category: "",
        securityLevel: SecurityLevel.INTERNAL,
      });
    }
  }, [project, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.url.trim()) {
      return;
    }

    // Ensure URL has protocol
    let url = formData.url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = `https://${url}`;
    }

    onSave({
      ...formData,
      url,
      id: project?.id,
    });
    
    onClose();
  };

  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      url: "",
      category: "",
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px] rounded-xl">
        <DialogHeader>
                  <DialogTitle className="text-xl font-semibold text-gray-900">
          {project ? "Edit Project" : "Add New Project"}
        </DialogTitle>
          <DialogDescription className="text-base font-medium text-muted-foreground">
            {project 
              ? "Update your project information." 
              : "Add a new project to your collection."
            }
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
            <Label htmlFor="title" className="text-sm font-medium text-gray-700">
              Project Title
            </Label>
            <Input
              id="title"
              placeholder="Enter project title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-sm font-medium text-gray-700">
              Description
            </Label>
            <Textarea
              id="description"
              placeholder="Brief description of the project"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              className="mt-1"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="url" className="text-sm font-medium text-gray-700">
              URL
            </Label>
            <Input
              id="url"
              type="url"
              placeholder="https://example.com"
              value={formData.url}
              onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="category" className="text-sm font-medium text-gray-700">
              Category
            </Label>
            <Input
              id="category"
              placeholder="e.g., Productivity, Design, Development"
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="securityLevel" className="text-sm font-medium text-gray-700">
              Security Level
            </Label>
            <Select
              value={formData.securityLevel}
              onValueChange={(value: SecurityLevel) => 
                setFormData(prev => ({ ...prev, securityLevel: value }))
              }
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select security level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SecurityLevel.PUBLIC}>
                  Public - No encryption needed
                </SelectItem>
                <SelectItem value={SecurityLevel.INTERNAL}>
                  Internal - Standard protection
                </SelectItem>
                <SelectItem value={SecurityLevel.CONFIDENTIAL}>
                  Confidential - Encrypted storage
                </SelectItem>
                <SelectItem value={SecurityLevel.RESTRICTED}>
                  Restricted - Maximum security
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-1">
              {formData.securityLevel === SecurityLevel.CONFIDENTIAL || formData.securityLevel === SecurityLevel.RESTRICTED
                ? "URL will be encrypted before storage"
                : "URL will be stored as plain text"
              }
            </p>
          </div>

                  <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="px-4 py-2"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            style={{ backgroundColor: '#394462' }}
            className="hover:opacity-90 text-white px-4 py-2"
          >
            {project ? "Update" : "Create"}
          </Button>
        </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};