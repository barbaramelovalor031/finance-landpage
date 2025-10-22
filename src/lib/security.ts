import CryptoJS from 'crypto-js';
import { collection, addDoc } from 'firebase/firestore';
import { db } from './firebase';

// Security levels for projects
export enum SecurityLevel {
  PUBLIC = 'public',
  INTERNAL = 'internal',
  CONFIDENTIAL = 'confidential',
  RESTRICTED = 'restricted'
}

// Rate limiting storage
const rateLimiter = new Map<string, number[]>();

// Encrypt sensitive URLs
export const encryptUrl = (url: string, userKey: string): string => {
  try {
    return CryptoJS.AES.encrypt(url, userKey).toString();
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('Failed to encrypt URL');
  }
};

// Decrypt URLs
export const decryptUrl = (encryptedUrl: string, userKey: string): string => {
  try {
    const bytes = CryptoJS.AES.decrypt(encryptedUrl, userKey);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    if (!decrypted) {
      throw new Error('Invalid decryption key');
    }
    return decrypted;
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Failed to decrypt URL');
  }
};

// Generate user encryption key from UID
export const getUserEncryptionKey = (uid: string): string => {
  return CryptoJS.SHA256(uid + 'valor_security_salt').toString();
};

// Validate project data
export const validateProject = (project: any): boolean => {
  // Required fields
  if (!project.title || !project.url || typeof project.title !== 'string' || typeof project.url !== 'string') {
    throw new Error('Title and URL are required and must be strings');
  }

  // Title validation
  if (project.title.length < 1 || project.title.length > 255) {
    throw new Error('Title must be between 1 and 255 characters');
  }

  // URL validation
  const urlPattern = /^https?:\/\/.+/;
  if (!urlPattern.test(project.url)) {
    throw new Error('Invalid URL format. Must start with http:// or https://');
  }

  // Check for suspicious domains
  const suspiciousDomains = [
    'malware.com',
    'phishing.net',
    'suspicious.org',
    'malicious.site'
  ];
  
  try {
    const domain = new URL(project.url).hostname.toLowerCase();
    if (suspiciousDomains.includes(domain)) {
      throw new Error('Domain not allowed for security reasons');
    }
  } catch (error) {
    throw new Error('Invalid URL format');
  }

  // Description validation (optional)
  if (project.description && typeof project.description !== 'string') {
    throw new Error('Description must be a string');
  }

  if (project.description && project.description.length > 1000) {
    throw new Error('Description must be less than 1000 characters');
  }

  // Category validation (optional)
  if (project.category && typeof project.category !== 'string') {
    throw new Error('Category must be a string');
  }

  if (project.category && project.category.length > 100) {
    throw new Error('Category must be less than 100 characters');
  }

  return true;
};

// Rate limiting check
export const checkRateLimit = (userId: string, maxRequests: number = 100, windowMs: number = 3600000): boolean => {
  const now = Date.now();
  const userRequests = rateLimiter.get(userId) || [];
  
  // Filter requests within the time window
  const validRequests = userRequests.filter(time => now - time < windowMs);
  
  if (validRequests.length >= maxRequests) {
    throw new Error(`Rate limit exceeded. Maximum ${maxRequests} requests per hour.`);
  }
  
  validRequests.push(now);
  rateLimiter.set(userId, validRequests);
  return true;
};

// Audit logging
export const auditLog = async (
  action: string,
  projectId: string | null,
  userId: string,
  additionalData?: any
): Promise<void> => {
  try {
    const logEntry = {
      action,
      projectId,
      userId,
      timestamp: new Date(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      ...additionalData
    };

    await addDoc(collection(db, 'audit_logs'), logEntry);
  } catch (error) {
    console.error('Failed to log audit entry:', error);
    // Don't throw here to avoid breaking the main operation
  }
};

// Sanitize input data
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocols
    .replace(/data:/gi, ''); // Remove data: protocols
};

// Check if URL should be encrypted based on security level
export const shouldEncryptUrl = (securityLevel: SecurityLevel): boolean => {
  return securityLevel === SecurityLevel.CONFIDENTIAL || securityLevel === SecurityLevel.RESTRICTED;
};

// Get client IP (simplified - in production use proper IP detection)
export const getClientInfo = () => {
  return {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    timestamp: new Date().toISOString()
  };
};
