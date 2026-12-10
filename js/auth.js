/**
 * MTL Inventory Management System - Authentication & Role-Based Access Control
 * Supports all 9 enterprise user roles with role-based menus and dashboards.
 */

window.MTLAuth = (function () {
  'use strict';

  const SESSION_KEY = 'mtl_ims_current_user';

  const ROLES = {
    'System Administrator': {
      shortLabel: 'Sys Admin',
      description: 'Full ERP configuration, user access control, masters, and system oversight.',
      modules: ['*']
    },
    'Inventory Manager': {
      shortLabel: 'Inventory Mgr',
      description: 'Checks stock availability, approves stock routing, oversees warehouses and audits.',
      modules: [
        'dashboard', 'alerts', 'materials', 'categories', 'suppliers',
        'purchase-requisition', 'purchase-order', 'grn', 'quality-control',
        'stock-in', 'stock-out', 'warehouse', 'transfers', 'barcode',
        'stock-verification', 'reports', 'assets'
      ]
    },
    'Purchase Officer': {
      shortLabel: 'Purchase Officer',
      description: 'Manages suppliers, converts shortfalls into Purchase Orders, tracks deliveries.',
      modules: [
        'dashboard', 'alerts', 'materials', 'suppliers',
        'purchase-requisition', 'purchase-order', 'grn', 'reports'
      ]
    },
    'Warehouse Officer': {
      shortLabel: 'Warehouse Officer',
      description: 'Receives goods (GRN), posts Stock-In, issues Stock-Out, manages bins & transfers.',
      modules: [
        'dashboard', 'alerts', 'materials', 'grn', 'stock-in', 'stock-out',
        'warehouse', 'transfers', 'barcode', 'stock-verification', 'assets'
      ]
    },
    'QC Officer': {
      shortLabel: 'QC Officer',
      description: 'Inspects incoming GRN deliveries, approves or rejects batch quality.',
      modules: ['dashboard', 'alerts', 'materials', 'grn', 'quality-control', 'reports']
    },
    'Production Officer': {
      shortLabel: 'Production Officer',
      description: 'Records material consumption on production batches, wastage, and returns.',
      modules: [
        'dashboard', 'alerts', 'materials', 'purchase-requisition',
        'stock-out', 'production', 'wastage', 'reports'
      ]
    },
    'Management / Auditor': {
      shortLabel: 'Auditor / Mgmt',
      description: 'Reviews financial stock reports, variance verifications, and full audit trails.',
      modules: [
        'dashboard', 'alerts', 'departments', 'materials', 'suppliers',
        'purchase-requisition', 'purchase-order', 'stock-verification',
        'production', 'wastage', 'reports', 'audit-logs', 'assets'
      ]
    },
    'Department Manager': {
      shortLabel: 'Dept Manager',
      description: 'Approves or rejects department material requests and monitors usage.',
      modules: [
        'dashboard', 'alerts', 'materials', 'purchase-requisition',
        'stock-out', 'production', 'wastage', 'assets', 'reports'
      ]
    },
    'Department Employee': {
      shortLabel: 'Dept Employee',
      description: 'Raises material requests for department operations and logs returns.',
      modules: ['dashboard', 'materials', 'purchase-requisition', 'wastage', 'assets']
    }
  };

  function getRoleNames() {
    return Object.keys(ROLES);
  }

  function getRoleMeta(roleName) {
    return ROLES[roleName] || ROLES['Department Employee'];
  }

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setCurrentUser(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  }

  function loginWithCredentials(email, password, roleOverride = '') {
    const db = window.MTLData.getDB();
    const cleanEmail = String(email || '').trim().toLowerCase();
    let matched = db.users.find(u => u.email.toLowerCase() === cleanEmail && u.status === 'Active');

    if (!matched && roleOverride) {
      matched = db.users.find(u => u.role === roleOverride && u.status === 'Active');
    }

    if (!matched) {
      return { ok: false, message: 'Invalid email or inactive user account.' };
    }

    if (!password || String(password).length < 4) {
      return { ok: false, message: 'Please enter a valid password (min 4 characters).' };
    }

    const sessionUser = {
      id: matched.id,
      name: matched.name,
      email: matched.email,
      role: roleOverride || matched.role,
      department: matched.department
    };
    setCurrentUser(sessionUser);
    window.MTLData.logAudit('Authentication', 'User Login', `${sessionUser.name} logged in as ${sessionUser.role}`);
    return { ok: true, user: sessionUser };
  }

  function loginAsRole(roleName) {
    const db = window.MTLData.getDB();
    const user = db.users.find(u => u.role === roleName) || {
      id: 'USR-DEMO',
      name: `Demo ${roleName}`,
      email: 'demo@mtl.com',
      role: roleName,
      department: 'Administration'
    };
    const sessionUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: roleName,
      department: user.department
    };
    setCurrentUser(sessionUser);
    window.MTLData.logAudit('Authentication', 'Role Switch / Login', `${sessionUser.name} active as ${roleName}`);
    return sessionUser;
  }

  function logout() {
    const user = getCurrentUser();
    if (user) {
      window.MTLData.logAudit('Authentication', 'User Logout', `${user.name} signed out`);
    }
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  }

  function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    return user;
  }

  function canAccessModule(moduleName, roleName = null) {
    const user = getCurrentUser();
    const effectiveRole = roleName || (user ? user.role : null);
    if (!effectiveRole) return false;
    const meta = getRoleMeta(effectiveRole);
    return meta.modules.includes('*') || meta.modules.includes(moduleName);
  }

  return {
    ROLES,
    getRoleNames,
    getRoleMeta,
    getCurrentUser,
    setCurrentUser,
    loginWithCredentials,
    loginAsRole,
    logout,
    requireAuth,
    canAccessModule
  };
})();
