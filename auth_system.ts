'use client';

import React from 'react';
import { 
  signInWithPopup, 
  signOut as firebaseSignOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { auth, googleProvider, ADMIN_EMAILS } from './config';

export interface AuthUser extends User {
  isAdmin?: boolean;
}

/**
 * Fazer login com Google
 */
export async function signInWithGoogle(): Promise<{ user: AuthUser | null; error?: string }> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user as AuthUser;
    
    // Verificar se é admin
    user.isAdmin = isUserAdmin(user.email);
    
    return { user };
  } catch (error: any) {
    console.error('Erro no login:', error);
    
    let errorMessage = 'Erro desconhecido no login';
    
    if (error.code === 'auth/popup-closed-by-user') {
      errorMessage = 'Login cancelado pelo usuário';
    } else if (error.code === 'auth/popup-blocked') {
      errorMessage = 'Popup bloqueado pelo navegador';
    } else if (error.code === 'auth/cancelled-popup-request') {
      errorMessage = 'Solicitação de popup cancelada';
    }
    
    return { user: null, error: errorMessage };
  }
}

/**
 * Fazer logout
 */
export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

/**
 * Verificar se usuário é admin
 */
export function isUserAdmin(email: string | null): boolean {
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

/**
 * Hook para monitorar estado da autenticação
 */
export function useAuth() {
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const authUser = firebaseUser as AuthUser;
        authUser.isAdmin = isUserAdmin(firebaseUser.email);
        setUser(authUser);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return { user, loading };
}

/**
 * Verificar se usuário atual é admin
 */
export function useIsAdmin(): boolean {
  const { user } = useAuth();
  return user?.isAdmin || false;
}

/**
 * Hook para requerer autenticação admin
 */
export function useRequireAdmin() {
  const { user, loading } = useAuth();
  const isAdmin = user?.isAdmin || false;
  
  return {
    user,
    isAdmin,
    loading,
    canAccess: !loading && isAdmin
  };
}