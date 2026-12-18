import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { ROLES, getRolePermissions } from '../utils/permissions';

const STORAGE_ROLE_KEY = 'aorbo_admin_role';
const STORAGE_AUTH_KEY = 'aorbo_admin_logged_in';

const USERS_BY_ROLE = {
  ADMIN: {
    name: 'Aarav Sharma',
    email: 'aarav.sharma@aorbotreks.in',
    avatarInitials: 'AS',
    title: 'Marketplace Operations Lead',
    role: ROLES.ADMIN,
  },
  FINANCE: {
    name: 'Ananya Singh',
    email: 'ananya.singh@aorbotreks.in',
    avatarInitials: 'AS',
    title: 'Senior Settlement Controller',
    role: ROLES.FINANCE,
  },
  SUPPORT: {
    name: 'Rahul Rawat',
    email: 'rahul.rawat@aorbotreks.in',
    avatarInitials: 'RR',
    title: 'Partner Success Specialist',
    role: ROLES.SUPPORT,
  },
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [role, setRoleState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ROLE_KEY);
      return saved && USERS_BY_ROLE[saved] ? saved : ROLES.ADMIN;
    } catch {
      return ROLES.ADMIN;
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_AUTH_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const switchRole = useCallback((nextRole) => {
    if (!USERS_BY_ROLE[nextRole]) return;
    setRoleState(nextRole);
    setIsAuthenticated(true);
    try {
      localStorage.setItem(STORAGE_ROLE_KEY, nextRole);
      localStorage.setItem(STORAGE_AUTH_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  }, []);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    try {
      localStorage.setItem(STORAGE_AUTH_KEY, 'false');
    } catch {
      // ignore
    }
  }, []);

  const loginAs = useCallback(
    (selectedRole) => {
      switchRole(selectedRole || ROLES.ADMIN);
    },
    [switchRole]
  );

  const value = useMemo(
    () => ({
      role,
      user: USERS_BY_ROLE[role],
      permissions: getRolePermissions(role),
      isAuthenticated,
      switchRole,
      logout,
      loginAs,
    }),
    [role, isAuthenticated, switchRole, logout, loginAs]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
