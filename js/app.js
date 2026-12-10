/**
 * MTL Inventory Management System - Shared Application Shell
 * Loads reusable sidebar/navbar/footer components (with file:// fallback),
 * applies role-based menu filtering, alert badges, and layout toggles.
 */

window.MTLApp = (function () {
  'use strict';

  const FALLBACK_COMPONENTS = {
    'components/sidebar.html': `
<aside class="sidebar" id="appSidebar" aria-label="Main Navigation">
  <div class="sidebar-brand">
    <a href="dashboard.html" class="d-flex align-items-center gap-2 text-decoration-none">
      <img src="assets/logo/mtl-logo.svg" alt="MTL IMS Logo" />
    </a>
    <button type="button" class="btn btn-sm text-light d-lg-none" id="mobileSidebarClose" aria-label="Close Sidebar"><i class="bi bi-x-lg"></i></button>
  </div>
  <div class="sidebar-scroll">
    <div class="sidebar-section-label">Overview</div>
    <ul class="sidebar-nav">
      <li><a class="sidebar-link" href="dashboard.html" data-page="dashboard.html" data-module="dashboard"><i class="bi bi-speedometer2"></i><span class="sidebar-text">Dashboard</span></a></li>
      <li><a class="sidebar-link" href="alerts.html" data-page="alerts.html" data-module="alerts"><i class="bi bi-bell"></i><span class="sidebar-text">Stock Alerts</span><span class="nav-badge" id="sidebarAlertCount">0</span></a></li>
    </ul>
    <div class="sidebar-section-label">Administration &amp; Masters</div>
    <ul class="sidebar-nav">
      <li><a class="sidebar-link" href="users.html" data-page="users.html" data-module="users"><i class="bi bi-people"></i><span class="sidebar-text">User Management</span></a></li>
      <li><a class="sidebar-link" href="departments.html" data-page="departments.html" data-module="departments"><i class="bi bi-building"></i><span class="sidebar-text">Departments</span></a></li>
      <li><a class="sidebar-link" href="materials.html" data-page="materials.html" data-module="materials"><i class="bi bi-box-seam"></i><span class="sidebar-text">Material Master</span></a></li>
      <li><a class="sidebar-link" href="categories.html" data-page="categories.html" data-module="categories"><i class="bi bi-tags"></i><span class="sidebar-text">Categories</span></a></li>
      <li><a class="sidebar-link" href="suppliers.html" data-page="suppliers.html" data-module="suppliers"><i class="bi bi-truck"></i><span class="sidebar-text">Suppliers</span></a></li>
      <li><a class="sidebar-link" href="assets.html" data-page="assets.html" data-module="assets"><i class="bi bi-pc-display"></i><span class="sidebar-text">Asset Management</span></a></li>
    </ul>
    <div class="sidebar-section-label">Procurement &amp; QC</div>
    <ul class="sidebar-nav">
      <li><a class="sidebar-link" href="purchase-requisition.html" data-page="purchase-requisition.html" data-module="purchase-requisition"><i class="bi bi-file-earmark-plus"></i><span class="sidebar-text">Material Requests</span></a></li>
      <li><a class="sidebar-link" href="purchase-order.html" data-page="purchase-order.html" data-module="purchase-order"><i class="bi bi-cart-check"></i><span class="sidebar-text">Purchase Orders</span></a></li>
      <li><a class="sidebar-link" href="grn.html" data-page="grn.html" data-module="grn"><i class="bi bi-clipboard-check"></i><span class="sidebar-text">Goods Receipt (GRN)</span></a></li>
      <li><a class="sidebar-link" href="quality-control.html" data-page="quality-control.html" data-module="quality-control"><i class="bi bi-shield-check"></i><span class="sidebar-text">Quality Control</span></a></li>
    </ul>
    <div class="sidebar-section-label">Warehouse &amp; Stock</div>
    <ul class="sidebar-nav">
      <li><a class="sidebar-link" href="stock-in.html" data-page="stock-in.html" data-module="stock-in"><i class="bi bi-box-arrow-in-down"></i><span class="sidebar-text">Stock-In</span></a></li>
      <li><a class="sidebar-link" href="stock-out.html" data-page="stock-out.html" data-module="stock-out"><i class="bi bi-box-arrow-up"></i><span class="sidebar-text">Stock-Out / Issue</span></a></li>
      <li><a class="sidebar-link" href="warehouse.html" data-page="warehouse.html" data-module="warehouse"><i class="bi bi-houses"></i><span class="sidebar-text">Warehouse Bins</span></a></li>
      <li><a class="sidebar-link" href="transfers.html" data-page="transfers.html" data-module="transfers"><i class="bi bi-arrow-left-right"></i><span class="sidebar-text">Stock Transfer</span></a></li>
      <li><a class="sidebar-link" href="barcode.html" data-page="barcode.html" data-module="barcode"><i class="bi bi-upc-scan"></i><span class="sidebar-text">Barcode Labels</span></a></li>
      <li><a class="sidebar-link" href="stock-verification.html" data-page="stock-verification.html" data-module="stock-verification"><i class="bi bi-check2-square"></i><span class="sidebar-text">Stock Verification</span></a></li>
    </ul>
    <div class="sidebar-section-label">Production &amp; Analytics</div>
    <ul class="sidebar-nav">
      <li><a class="sidebar-link" href="production.html" data-page="production.html" data-module="production"><i class="bi bi-gear-wide-connected"></i><span class="sidebar-text">Production Usage</span></a></li>
      <li><a class="sidebar-link" href="wastage.html" data-page="wastage.html" data-module="wastage"><i class="bi bi-recycle"></i><span class="sidebar-text">Wastage &amp; Returns</span></a></li>
      <li><a class="sidebar-link" href="reports.html" data-page="reports.html" data-module="reports"><i class="bi bi-bar-chart-line"></i><span class="sidebar-text">Reports &amp; Charts</span></a></li>
      <li><a class="sidebar-link" href="audit-logs.html" data-page="audit-logs.html" data-module="audit-logs"><i class="bi bi-journal-text"></i><span class="sidebar-text">Audit Logs</span></a></li>
    </ul>
  </div>
  <div class="sidebar-footer sidebar-text">
    <div class="fw-semibold text-white">Manipal Technologies Ltd.</div>
    <div class="small">Enterprise Inventory v1.0</div>
  </div>
</aside>
<div class="sidebar-backdrop" id="sidebarBackdrop"></div>`,
    'components/navbar.html': `
<header class="top-navbar">
  <div class="navbar-left">
    <button type="button" class="navbar-toggle-btn" id="sidebarToggleBtn" title="Toggle Navigation"><i class="bi bi-list fs-5"></i></button>
    <div>
      <h2 class="navbar-page-title" id="navbarPageTitle">Dashboard</h2>
      <div class="navbar-breadcrumb" id="navbarBreadcrumb">MTL IMS / Overview</div>
    </div>
  </div>
  <div class="navbar-right">
    <div class="dropdown d-none d-md-block">
      <button class="btn btn-sm btn-outline-secondary dropdown-toggle d-flex align-items-center gap-1" type="button" data-bs-toggle="dropdown" aria-expanded="false" title="Switch Demo Role">
        <i class="bi bi-person-badge text-primary"></i><span id="navbarRoleSwitchLabel">Switch Role</span>
      </button>
      <ul class="dropdown-menu dropdown-menu-end shadow-sm" id="roleSwitcherMenu"></ul>
    </div>
    <span class="navbar-role-pill d-none d-sm-inline-flex" id="navbarRoleBadge"><i class="bi bi-shield-lock"></i><span id="navbarRoleText">Role</span></span>
    <a href="alerts.html" class="navbar-icon-btn text-decoration-none" title="View Stock Alerts"><i class="bi bi-bell"></i><span class="navbar-badge-dot" id="navbarAlertBadge">0</span></a>
    <div class="dropdown">
      <button class="btn btn-sm btn-light border d-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
        <span class="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fw-bold" style="width:28px;height:28px;font-size:12px;" id="navbarUserAvatar">MT</span>
        <span class="d-none d-lg-inline text-start">
          <span class="d-block fw-semibold lh-1" style="font-size:12.5px;" id="navbarUserName">User</span>
          <span class="d-block text-muted" style="font-size:11px;" id="navbarUserDept">Department</span>
        </span>
        <i class="bi bi-chevron-down small"></i>
      </button>
      <ul class="dropdown-menu dropdown-menu-end shadow-sm">
        <li class="px-3 py-2 border-bottom">
          <div class="fw-semibold small" id="dropdownUserName">User Name</div>
          <div class="text-muted" style="font-size:11.5px;" id="dropdownUserEmail">user@mtl.com</div>
        </li>
        <li><a class="dropdown-item small" href="dashboard.html"><i class="bi bi-speedometer2 me-2"></i>My Dashboard</a></li>
        <li><button class="dropdown-item small" type="button" id="resetDemoDataBtn"><i class="bi bi-arrow-counterclockwise me-2"></i>Reset Demo Data</button></li>
        <li><hr class="dropdown-divider"></li>
        <li><button class="dropdown-item small text-danger" type="button" id="logoutBtn"><i class="bi bi-box-arrow-right me-2"></i>Sign Out</button></li>
      </ul>
    </div>
  </div>
</header>`,
    'components/footer.html': `
<footer class="app-footer">
  <div><strong>Manipal Technologies Limited (MTL)</strong> &mdash; Enterprise Inventory Management Prototype</div>
  <div><span>HTML5 &bull; CSS3 &bull; Bootstrap 5 &bull; Vanilla JS (localStorage Demo)</span></div>
</footer>`
  };

  async function loadComponent(targetId, path) {
    const container = document.getElementById(targetId);
    if (!container) return;
    // Keep the shell fully static: file:// pages must not depend on fetch/CORS.
    // The component files remain available for editing, while these embedded
    // templates guarantee the same shell in offline and direct-open mode.
    container.innerHTML = FALLBACK_COMPONENTS[path] || '';
  }

  function refreshAlertBadges() {
    const alerts = window.MTLData.getActiveAlerts();
    const count = alerts.length;
    const navBadge = document.getElementById('navbarAlertBadge');
    const sideBadge = document.getElementById('sidebarAlertCount');
    if (navBadge) {
      navBadge.textContent = count;
      navBadge.style.display = count > 0 ? 'inline-flex' : 'none';
    }
    if (sideBadge) {
      sideBadge.textContent = count;
    }
  }

  function applyRoleNavigation(user, currentModule) {
    const links = document.querySelectorAll('.sidebar-link[data-module]');
    links.forEach(link => {
      const mod = link.getAttribute('data-module');
      const allowed = window.MTLAuth.canAccessModule(mod, user.role);
      const li = link.closest('li');
      if (li) {
        li.style.display = allowed ? '' : 'none';
      }
    });

    // Hide empty section labels if all links under them are hidden
    document.querySelectorAll('.sidebar-section-label').forEach(label => {
      const ul = label.nextElementSibling;
      if (!ul || !ul.classList.contains('sidebar-nav')) return;
      const visibleItems = Array.from(ul.children).filter(li => li.style.display !== 'none');
      label.style.display = visibleItems.length ? '' : 'none';
    });

    // Active link highlighting
    const currentFile = window.location.pathname.split('/').pop() || 'dashboard.html';
    document.querySelectorAll('.sidebar-link').forEach(link => {
      const page = link.getAttribute('data-page');
      link.classList.toggle('active', page === currentFile);
    });

    // Guard current page if user role doesn't have access
    if (currentModule && !window.MTLAuth.canAccessModule(currentModule, user.role)) {
      const pageBody = document.querySelector('.page-body');
      if (pageBody) {
        pageBody.innerHTML = `
          <div class="erp-card p-5 text-center my-4">
            <i class="bi bi-shield-exclamation text-warning" style="font-size:48px;"></i>
            <h3 class="mt-3 fw-bold">Access Restricted for ${window.MTLUtils.escapeHtml(user.role)}</h3>
            <p class="text-muted mb-4">Your current role does not have permission to open the <strong>${window.MTLUtils.escapeHtml(currentModule)}</strong> module. Switch role from the top navbar or return to your dashboard.</p>
            <a href="dashboard.html" class="btn btn-primary"><i class="bi bi-arrow-left me-1"></i> Back to Dashboard</a>
          </div>
        `;
      }
      return false;
    }
    return true;
  }

  function bindShellEvents(user) {
    const toggleBtn = document.getElementById('sidebarToggleBtn');
    const closeBtn = document.getElementById('mobileSidebarClose');
    const backdrop = document.getElementById('sidebarBackdrop');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        if (window.innerWidth < 992) {
          document.body.classList.toggle('sidebar-open');
        } else {
          document.body.classList.toggle('sidebar-collapsed');
        }
      });
    }

    const closeMobile = () => document.body.classList.remove('sidebar-open');
    if (closeBtn) closeBtn.addEventListener('click', closeMobile);
    if (backdrop) backdrop.addEventListener('click', closeMobile);

    // Populate user info
    const initials = user.name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
    const setTxt = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setTxt('navbarUserAvatar', initials);
    setTxt('navbarUserName', user.name);
    setTxt('navbarUserDept', user.department);
    setTxt('dropdownUserName', user.name);
    setTxt('dropdownUserEmail', user.email);
    setTxt('navbarRoleText', user.role);

    // Role Switcher dropdown
    const roleMenu = document.getElementById('roleSwitcherMenu');
    if (roleMenu) {
      roleMenu.innerHTML = window.MTLAuth.getRoleNames().map(role => `
        <li>
          <button type="button" class="dropdown-item small d-flex align-items-center justify-content-between ${role === user.role ? 'active' : ''}" data-switch-role="${window.MTLUtils.escapeHtml(role)}">
            <span>${window.MTLUtils.escapeHtml(role)}</span>
            ${role === user.role ? '<i class="bi bi-check2 ms-2"></i>' : ''}
          </button>
        </li>
      `).join('');

      roleMenu.querySelectorAll('[data-switch-role]').forEach(btn => {
        btn.addEventListener('click', () => {
          const nextRole = btn.getAttribute('data-switch-role');
          window.MTLAuth.loginAsRole(nextRole);
          window.location.reload();
        });
      });
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => window.MTLAuth.logout());
    }

    const resetBtn = document.getElementById('resetDemoDataBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('Reset all localStorage demo records back to default MTL sample data?')) {
          window.MTLData.resetDB();
          window.MTLUtils.showToast('Demo data reset to defaults.', 'success');
          setTimeout(() => window.location.reload(), 500);
        }
      });
    }

    // Small local replacement for Bootstrap dropdown behavior.
    document.querySelectorAll('[data-bs-toggle="dropdown"]').forEach(toggle => {
      toggle.addEventListener('click', event => {
        event.stopPropagation();
        const parent = toggle.closest('.dropdown');
        document.querySelectorAll('.dropdown.show').forEach(item => {
          if (item !== parent) item.classList.remove('show');
        });
        if (parent) parent.classList.toggle('show');
      });
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('.dropdown.show').forEach(item => item.classList.remove('show'));
    });

    // Local modal close handling for direct-open static pages.
    document.addEventListener('click', event => {
      const closeButton = event.target.closest('[data-bs-dismiss="modal"]');
      if (!closeButton) return;
      const modal = closeButton.closest('.modal');
      if (modal) window.MTLUtils.closeModal(modal.id);
    });
  }

  /**
   * Initializes authenticated page layout and returns { user, hasAccess }.
   */
  async function initPage({ title, breadcrumb, module }) {
    const user = window.MTLAuth.requireAuth();
    if (!user) return { user: null, hasAccess: false };

    await Promise.all([
      loadComponent('sidebarContainer', 'components/sidebar.html'),
      loadComponent('navbarContainer', 'components/navbar.html'),
      loadComponent('footerContainer', 'components/footer.html')
    ]);

    const titleEl = document.getElementById('navbarPageTitle');
    const crumbEl = document.getElementById('navbarBreadcrumb');
    if (titleEl && title) titleEl.textContent = title;
    if (crumbEl && breadcrumb) crumbEl.textContent = breadcrumb;

    bindShellEvents(user);
    refreshAlertBadges();
    const hasAccess = applyRoleNavigation(user, module);
    return { user, hasAccess };
  }

  return {
    initPage,
    refreshAlertBadges
  };
})();
