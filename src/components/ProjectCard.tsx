import React from "react";
import {
  ExternalLink,
  Edit2,
  Trash2,
  Globe,
  FileSpreadsheet,
  Presentation,
  FileText,
  Palette,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface Project {
  id: string;
  title: string;
  description: string;
  url: string;
  category?: string;
  createdBy?: {
    email: string;
    displayName?: string;
    photoURL?: string;
  };
  createdAt?: Date | string;
  order?: number;
}

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (id: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onEdit, onDelete }) => {
  const handleVisit = () => {
    if (!project.url) return;
    window.open(project.url, "_blank", "noopener,noreferrer");
  };

  const getDomainFromUrl = (url: string) => {
    try {
      return new URL(url).hostname;
    } catch {
      return url;
    }
  };

  const getCategoryColor = (category?: string) => {
    const colors: Record<string, string> = {
      Spreadsheets: "bg-emerald-100 text-emerald-700 border-emerald-200",
      Presentations: "bg-orange-100 text-orange-700 border-orange-200",
      Productivity: "bg-blue-100 text-blue-700 border-blue-200",
      Design: "bg-purple-100 text-purple-700 border-purple-200",
      Development: "bg-indigo-100 text-indigo-700 border-indigo-200",
      Communication: "bg-pink-100 text-pink-700 border-pink-200",
    };
    return colors[category || ""] || "bg-gray-100 text-gray-700 border-gray-200";
  };

  const getIcon = (title: string) => {
    const t = (title || "").toLowerCase();
    if (t.includes("sheet") || t.includes("planilha")) return <FileSpreadsheet className="w-6 h-6" />;
    if (t.includes("powerpoint") || t.includes("apresenta")) return <Presentation className="w-6 h-6" />;
    if (t.includes("notion")) return <FileText className="w-6 h-6" />;
    if (t.includes("canva") || t.includes("design")) return <Palette className="w-6 h-6" />;
    return <Globe className="w-6 h-6" />;
  };

  return (
    <Card className="group relative bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden h-full flex flex-col">
      <CardContent className="p-6 flex-1 flex flex-col">
          {/* Icon and Actions */}
          <div className="flex items-start justify-between mb-4">
            <div className="p-3 rounded-xl text-gray-900 shadow-md" style={{ backgroundColor: "#f3f4f6" }}>
              {getIcon(project.title)}
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(project)}
                className="h-8 w-8 p-0 hover:bg-gray-100 rounded-lg"
                aria-label="Edit project"
              >
                <Edit2 className="h-4 w-4 text-gray-500" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(project.id)}
                className="h-8 w-8 p-0 hover:bg-red-50 rounded-lg"
                aria-label="Delete project"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            </div>
          </div>

          {/* Title and URL */}
          <div className="mb-4">
            <h3 className="font-bold text-lg text-gray-900 mb-2 line-clamp-2 leading-tight font-montserrat">
              {project.title}
            </h3>
            {project.url && (
              <p className="text-sm text-gray-500 font-medium mb-3 line-clamp-1">
                {getDomainFromUrl(project.url)}
              </p>
            )}
            {project.description && (
              <p className="text-gray-600 text-sm line-clamp-2 leading-relaxed">{project.description}</p>
            )}
          </div>

          {/* Creator Info */}
          {project.createdBy && (
            <div className="mb-4 flex items-center gap-2 text-xs text-gray-500">
              {project.createdBy.photoURL ? (
                <img
                  src={project.createdBy.photoURL}
                  alt={project.createdBy.displayName || project.createdBy.email || "User"}
                  className="w-4 h-4 rounded-full"
                />
              ) : (
                <User className="w-4 h-4" />
              )}
              <span>
                Created by {project.createdBy.displayName || project.createdBy.email}
              </span>
              {project.createdAt && (
                <span className="text-gray-400">
                  • {new Date(project.createdAt).toLocaleDateString("en-US")}
                </span>
              )}
            </div>
          )}

          {/* Category Badge */}
          {project.category && (
            <div className="mb-6">
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(
                  project.category
                )}`}
              >
                {project.category}
              </span>
            </div>
          )}

          {/* Action Button */}
          <Button
            onClick={handleVisit}
            style={{ backgroundColor: "#394462" }}
            className="w-full hover:opacity-90 text-white font-semibold py-3 rounded-lg shadow-md transition-colors duration-200 mt-auto"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Open
          </Button>
        </CardContent>
      </Card>
  );
};

export default ProjectCard;
