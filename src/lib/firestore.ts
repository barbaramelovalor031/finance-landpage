import {
  collection,
  doc,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { getCurrentUser } from './auth';
import {
  validateProject,
  checkRateLimit,
  auditLog,
  encryptUrl,
  decryptUrl,
  getUserEncryptionKey,
  shouldEncryptUrl,
  SecurityLevel,
  sanitizeInput,
  getClientInfo
} from './security';

export interface Project {
  id: string;
  title: string;
  description: string;
  url: string;
  category?: string;
  userId: string;
  createdBy?: {
    email: string;
    displayName?: string;
    photoURL?: string;
  };
  createdAt: Date;
  updatedAt: Date;
  securityLevel: SecurityLevel;
  isEncrypted?: boolean;
  tags?: string[];
  isActive: boolean;
  order?: number;
}

export interface ProjectInput {
  title: string;
  description: string;
  url: string;
  category?: string;
  securityLevel?: SecurityLevel;
  tags?: string[];
}

// Get current user or throw error
const requireAuth = () => {
  const user = getCurrentUser();
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
};

// Create a new project
export const createProject = async (projectData: ProjectInput): Promise<Project> => {
  const user = requireAuth();
  
  // Rate limiting
  checkRateLimit(user.uid, 50, 3600000); // 50 projects per hour
  
  // Sanitize and validate input
  const sanitizedData = {
    title: sanitizeInput(projectData.title),
    description: sanitizeInput(projectData.description || ''),
    url: projectData.url.trim(),
    category: projectData.category ? sanitizeInput(projectData.category) : undefined,
    securityLevel: projectData.securityLevel || SecurityLevel.INTERNAL,
    tags: projectData.tags?.map(tag => sanitizeInput(tag)) || []
  };

  // Validate project data
  validateProject(sanitizedData);

  try {
    const now = new Date();
    const userKey = getUserEncryptionKey(user.uid);
    
    // Determine if URL should be encrypted
    const shouldEncrypt = shouldEncryptUrl(sanitizedData.securityLevel);
    const finalUrl = shouldEncrypt ? encryptUrl(sanitizedData.url, userKey) : sanitizedData.url;

    // Get current user's project count for order
    const userProjectsQuery = query(
      collection(db, 'projects'),
      where('userId', '==', user.uid),
      where('isActive', '==', true)
    );
    const userProjectsSnapshot = await getDocs(userProjectsQuery);
    const nextOrder = userProjectsSnapshot.size;

    const newProject = {
      ...sanitizedData,
      url: finalUrl,
      userId: user.uid,
      createdBy: {
        email: user.email || '',
        displayName: user.displayName || undefined,
        photoURL: user.photoURL || undefined,
      },
      createdAt: now,
      updatedAt: now,
      isEncrypted: shouldEncrypt,
      isActive: true,
      order: nextOrder
    };

    const docRef = await addDoc(collection(db, 'projects'), newProject);
    
    const project: Project = {
      id: docRef.id,
      ...newProject
    };

    // Audit log
    await auditLog('PROJECT_CREATED', docRef.id, user.uid, {
      projectTitle: sanitizedData.title,
      securityLevel: sanitizedData.securityLevel,
      ...getClientInfo()
    });

    return project;
  } catch (error: any) {
    await auditLog('PROJECT_CREATE_FAILED', null, user.uid, {
      error: error.message,
      ...getClientInfo()
    });
    
    console.error('Failed to create project:', error);
    throw new Error(`Failed to create project: ${error.message}`);
  }
};

// Get all projects for the organization (valorcapitalgroup.com)
export const getUserProjects = async (): Promise<Project[]> => {
  const user = requireAuth();
  
  try {
    // Get all active projects from the organization
    const q = query(
      collection(db, 'projects'),
      where('isActive', '==', true),
      orderBy('order', 'asc'),
      orderBy('updatedAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const userKey = getUserEncryptionKey(user.uid);
    
    const projects: Project[] = querySnapshot.docs.map(doc => {
      const data = doc.data();
      
      // Decrypt URL if encrypted
      let url = data.url;
      if (data.isEncrypted) {
        try {
          url = decryptUrl(data.url, userKey);
        } catch (error) {
          console.error('Failed to decrypt URL for project:', doc.id);
          url = 'ENCRYPTED_URL_ERROR';
        }
      }
      
      return {
        id: doc.id,
        ...data,
        url,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Project;
    });

    // Audit log (limit to avoid spam)
    if (Math.random() < 0.1) { // Log 10% of reads for monitoring
      await auditLog('PROJECTS_RETRIEVED', null, user.uid, {
        projectCount: projects.length,
        ...getClientInfo()
      });
    }

    return projects;
  } catch (error: any) {
    console.error('Failed to get user projects:', error);
    throw new Error(`Failed to retrieve projects: ${error.message}`);
  }
};

// Update a project
export const updateProject = async (projectId: string, updates: Partial<ProjectInput>): Promise<void> => {
  const user = requireAuth();
  
  // Rate limiting
  checkRateLimit(user.uid, 100, 3600000); // 100 updates per hour
  
  try {
    // Sanitize updates
    const sanitizedUpdates: any = {};
    
    if (updates.title !== undefined) {
      sanitizedUpdates.title = sanitizeInput(updates.title);
    }
    if (updates.description !== undefined) {
      sanitizedUpdates.description = sanitizeInput(updates.description);
    }
    if (updates.url !== undefined) {
      sanitizedUpdates.url = updates.url.trim();
    }
    if (updates.category !== undefined) {
      sanitizedUpdates.category = updates.category ? sanitizeInput(updates.category) : null;
    }
    if (updates.tags !== undefined) {
      sanitizedUpdates.tags = updates.tags?.map(tag => sanitizeInput(tag)) || [];
    }
    if (updates.securityLevel !== undefined) {
      sanitizedUpdates.securityLevel = updates.securityLevel;
    }

    // Validate if there are updates
    if (Object.keys(sanitizedUpdates).length === 0) {
      throw new Error('No valid updates provided');
    }

    // Validate updated data
    const tempProject = { title: 'temp', url: 'https://example.com', ...sanitizedUpdates };
    validateProject(tempProject);

    // Handle URL encryption if security level changed
    if (sanitizedUpdates.url || sanitizedUpdates.securityLevel) {
      const userKey = getUserEncryptionKey(user.uid);
      const newSecurityLevel = sanitizedUpdates.securityLevel || SecurityLevel.INTERNAL;
      const shouldEncrypt = shouldEncryptUrl(newSecurityLevel);
      
      if (sanitizedUpdates.url && shouldEncrypt) {
        sanitizedUpdates.url = encryptUrl(sanitizedUpdates.url, userKey);
        sanitizedUpdates.isEncrypted = true;
      } else if (sanitizedUpdates.url && !shouldEncrypt) {
        sanitizedUpdates.isEncrypted = false;
      }
    }

    sanitizedUpdates.updatedAt = new Date();

    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, sanitizedUpdates);

    // Audit log
    await auditLog('PROJECT_UPDATED', projectId, user.uid, {
      updatedFields: Object.keys(sanitizedUpdates),
      ...getClientInfo()
    });
  } catch (error: any) {
    await auditLog('PROJECT_UPDATE_FAILED', projectId, user.uid, {
      error: error.message,
      ...getClientInfo()
    });
    
    console.error('Failed to update project:', error);
    throw new Error(`Failed to update project: ${error.message}`);
  }
};

// Delete a project (soft delete)
export const deleteProject = async (projectId: string): Promise<void> => {
  const user = requireAuth();
  
  try {
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, {
      isActive: false,
      deletedAt: new Date(),
      updatedAt: new Date()
    });

    // Audit log
    await auditLog('PROJECT_DELETED', projectId, user.uid, getClientInfo());
  } catch (error: any) {
    await auditLog('PROJECT_DELETE_FAILED', projectId, user.uid, {
      error: error.message,
      ...getClientInfo()
    });
    
    console.error('Failed to delete project:', error);
    throw new Error(`Failed to delete project: ${error.message}`);
  }
};

// Permanently delete a project (hard delete)
export const permanentlyDeleteProject = async (projectId: string): Promise<void> => {
  const user = requireAuth();
  
  try {
    const projectRef = doc(db, 'projects', projectId);
    await deleteDoc(projectRef);

    // Audit log
    await auditLog('PROJECT_PERMANENTLY_DELETED', projectId, user.uid, getClientInfo());
  } catch (error: any) {
    await auditLog('PROJECT_PERMANENT_DELETE_FAILED', projectId, user.uid, {
      error: error.message,
      ...getClientInfo()
    });
    
    console.error('Failed to permanently delete project:', error);
    throw new Error(`Failed to permanently delete project: ${error.message}`);
  }
};

// Search projects
export const searchProjects = async (searchTerm: string): Promise<Project[]> => {
  const user = requireAuth();
  
  if (!searchTerm.trim()) {
    return getUserProjects();
  }

  try {
    // Note: Firestore doesn't support full-text search natively
    // For production, consider using Algolia or Elasticsearch
    const projects = await getUserProjects();
    
    const searchTermLower = searchTerm.toLowerCase();
    const filteredProjects = projects.filter(project =>
      project.title.toLowerCase().includes(searchTermLower) ||
      project.description.toLowerCase().includes(searchTermLower) ||
      project.category?.toLowerCase().includes(searchTermLower) ||
      project.tags?.some(tag => tag.toLowerCase().includes(searchTermLower))
    );

    return filteredProjects;
  } catch (error: any) {
    console.error('Failed to search projects:', error);
    throw new Error(`Search failed: ${error.message}`);
  }
};

// Real-time subscription to user projects
export const subscribeToUserProjects = (
  callback: (projects: Project[]) => void,
  onError?: (error: Error) => void
) => {
  const user = requireAuth();
  
  const q = query(
    collection(db, 'projects'),
    where('isActive', '==', true),
    orderBy('order', 'asc'),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(q, 
    (querySnapshot) => {
      try {
        const userKey = getUserEncryptionKey(user.uid);
        
        const projects: Project[] = querySnapshot.docs.map(doc => {
          const data = doc.data();
          
          // Decrypt URL if encrypted
          let url = data.url;
          if (data.isEncrypted) {
            try {
              url = decryptUrl(data.url, userKey);
            } catch (error) {
              console.error('Failed to decrypt URL for project:', doc.id);
              url = 'ENCRYPTED_URL_ERROR';
            }
          }
          
          return {
            id: doc.id,
            ...data,
            url,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date()
          } as Project;
        });

        callback(projects);
      } catch (error: any) {
        console.error('Error in real-time subscription:', error);
        onError?.(error);
      }
    },
    (error) => {
      console.error('Firestore subscription error:', error);
      onError?.(error);
    }
  );
};

// Reorder projects
export const reorderProjects = async (projectIds: string[]): Promise<void> => {
  const user = requireAuth();
  
  try {
    // Rate limiting
    checkRateLimit(user.uid, 10, 60000); // 10 reorders per minute

    // Update each project's order
    const batch = projectIds.map(async (projectId, index) => {
      const projectRef = doc(db, 'projects', projectId);
      return updateDoc(projectRef, {
        order: index,
        updatedAt: new Date()
      });
    });

    await Promise.all(batch);

    // Log audit
    await auditLog(user.uid, 'PROJECTS_REORDERED', `Reordered ${projectIds.length} projects`);

  } catch (error: any) {
    console.error('Error reordering projects:', error);
    throw new Error(`Failed to reorder projects: ${error.message}`);
  }
};
