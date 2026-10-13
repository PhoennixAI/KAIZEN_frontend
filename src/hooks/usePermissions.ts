import { useEffect, useState } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';

export function usePermissions() {
  const [permissions, setPermissions] = useState<string[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchMe = async () => {
      const token = localStorage.getItem('kaizen_access_token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await axios.get(`${process.env.NEXT_PRIVATE_API_URL || 'http://localhost:3000'}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data && res.data.success) {
          setPermissions(res.data.data.permissions || []);
          setRoles(res.data.data.roles || []);
        }
      } catch (err) {
        console.error('Failed to fetch permissions', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, []);

  const hasPermission = (permission: string) => {
    if (roles.includes('admin')) return true;
    return permissions.includes(permission);
  };

  const hasAnyPermission = (perms: string[]) => {
    if (roles.includes('admin')) return true;
    return perms.some(p => permissions.includes(p));
  };

  const hasRole = (role: string) => roles.includes(role);

  return { permissions, roles, hasPermission, hasAnyPermission, hasRole, loading };
}
