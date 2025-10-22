import {
  User,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';
import { auditLog, getClientInfo } from './security';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  lastLoginAt: Date;
  loginCount: number;
  isActive: boolean;
}

// Sign in with Google
export const signInWithGoogle = async (): Promise<User> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Validate domain if specified
    const allowedDomain = import.meta.env.VITE_ALLOWED_DOMAIN;
    if (allowedDomain && user.email) {
      const emailDomain = user.email.split('@')[1];
      if (emailDomain !== allowedDomain) {
        await signOut(auth);
        throw new Error(`Only ${allowedDomain} email addresses are allowed`);
      }
    }

    // Create or update user profile
    await createOrUpdateUserProfile(user);

    // Log successful login
    await auditLog('LOGIN_SUCCESS', null, user.uid, {
      method: 'google',
      domain: user.email?.split('@')[1],
      ...getClientInfo()
    });

    return user;
  } catch (error: any) {
    // Log failed login attempt
    await auditLog('LOGIN_FAILED', null, 'anonymous', {
      method: 'google',
      error: error.message,
      ...getClientInfo()
    });
    
    console.error('Google sign-in failed:', error);
    throw new Error(`Login failed: ${error.message}`);
  }
};

// Sign out
export const signOutUser = async (): Promise<void> => {
  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      await auditLog('LOGOUT', null, currentUser.uid, getClientInfo());
    }
    
    await signOut(auth);
  } catch (error: any) {
    console.error('Sign-out failed:', error);
    throw new Error(`Logout failed: ${error.message}`);
  }
};

// Create or update user profile in Firestore
const createOrUpdateUserProfile = async (user: User): Promise<void> => {
  try {
    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      // Update existing user
      const existingData = userDoc.data() as UserProfile;
      await setDoc(userRef, {
        ...existingData,
        lastLoginAt: new Date(),
        loginCount: (existingData.loginCount || 0) + 1,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL
      }, { merge: true });
    } else {
      // Create new user profile
      const newUserProfile: UserProfile = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || undefined,
        createdAt: new Date(),
        lastLoginAt: new Date(),
        loginCount: 1,
        isActive: true
      };

      await setDoc(userRef, newUserProfile);
    }
  } catch (error) {
    console.error('Failed to create/update user profile:', error);
    // Don't throw here to avoid breaking the login flow
  }
};

// Get user profile from Firestore
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  try {
    const userRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      return userDoc.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Failed to get user profile:', error);
    return null;
  }
};

// Update user profile
export const updateUserProfile = async (
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, updates, { merge: true });
    
    // Update Firebase Auth profile if display name or photo changed
    if (auth.currentUser && (updates.displayName || updates.photoURL)) {
      await updateProfile(auth.currentUser, {
        displayName: updates.displayName,
        photoURL: updates.photoURL
      });
    }

    await auditLog('USER_PROFILE_UPDATED', null, uid, {
      updatedFields: Object.keys(updates),
      ...getClientInfo()
    });
  } catch (error: any) {
    console.error('Failed to update user profile:', error);
    throw new Error(`Profile update failed: ${error.message}`);
  }
};

// Auth state observer
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

// Check if user is authenticated
export const getCurrentUser = (): User | null => {
  return auth.currentUser;
};

// Deactivate user account (soft delete)
export const deactivateAccount = async (uid: string): Promise<void> => {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(userRef, {
      isActive: false,
      deactivatedAt: new Date()
    }, { merge: true });

    await auditLog('ACCOUNT_DEACTIVATED', null, uid, getClientInfo());
  } catch (error: any) {
    console.error('Failed to deactivate account:', error);
    throw new Error(`Account deactivation failed: ${error.message}`);
  }
};
