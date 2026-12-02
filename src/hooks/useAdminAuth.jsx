import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  adminLogin,
  adminLogout,
  verifyAdminSession,
} from '../services/creatorService';
import { getStoredAdminToken, setStoredAdminToken } from '../services/apiClient';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);
  const [role, setRole] = useState('');

  useEffect(() => {
    let active = true;
    async function checkSession() {
      const token = getStoredAdminToken();
      if (!token) {
        if (active) {
          setIsAuthenticated(false);
          setChecking(false);
        }
        return;
      }

      try {
        const res = await verifyAdminSession();
        if (active) {
          setIsAuthenticated(Boolean(res.authenticated));
          setRole(res.role || 'Internal Sourcing Administrator');
        }
      } catch {
        setStoredAdminToken('');
        if (active) {
          setIsAuthenticated(false);
          setRole('');
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    checkSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (passcode) => {
    const res = await adminLogin(passcode);
    setStoredAdminToken(res.token);
    setIsAuthenticated(true);
    setRole(res.role || 'Internal Sourcing Administrator');
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminLogout();
    } catch {
      // Clear local session regardless of server response
    } finally {
      setStoredAdminToken('');
      setIsAuthenticated(false);
      setRole('');
    }
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{ isAuthenticated, checking, role, login, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  }
  return ctx;
}
