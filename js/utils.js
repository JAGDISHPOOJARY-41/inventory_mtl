/**
 * MTL Inventory Management System - Shared Utility Functions
 * Provides formatting, status badges, toasts, modals, CSV export,
 * form validation, table filtering, and SVG barcode generation.
 */

window.MTLUtils = (function () {
  'use strict';

  function qs(selector, root = document) {
    return root.querySelector(selector);
  }

  function qsa(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayISO() {
    return new Date().toISOString().split('T')[0];
  }

  function nowTimestamp() {
    const d = new Date();
    return d.toISOString().replace('T', ' ').slice(0, 19);
  }

  function formatCurrency(amount) {
    const num = Number(amount || 0);
    return '₹' + num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatNumber(num) {
    return Number(num || 0).toLocaleString('en-IN');
  }

  /**
   * Maps any workflow or inventory status string to a consistent ERP badge.
   */
  function renderStatusBadge(status) {
    const s = String(status || 'Draft').trim();
    const map = {
      'Approved': 'status-success',
      'Completed': 'status-success',
      'In Stock': 'status-success',
      'Issued': 'status-success',
      'Stocked In': 'status-success',
      'Verified': 'status-success',
      'Active': 'status-success',
      'Passed': 'status-success',

      'Pending': 'status-warning',
      'Pending Dept Approval': 'status-warning',
      'Pending QC': 'status-warning',
      'Low Stock': 'status-warning',
      'Partial': 'status-warning',
      'Purchase Required': 'status-warning',
      'In Transit': 'status-warning',
      'Under Maintenance': 'status-warning',

      'Rejected': 'status-danger',
      'Out of Stock': 'status-danger',
      'Discrepancy': 'status-danger',
      'Inactive': 'status-danger',
      'Critical': 'status-danger',

      'Dept Approved': 'status-info',
      'Ready for Issue': 'status-primary',
      'Ordered': 'status-primary',
      'QC Completed': 'status-info',
      'Assigned': 'status-info',

      'Draft': 'status-neutral',
      'Returned': 'status-info'
    };

    const cls = map[s] || 'status-neutral';
    return `<span class="status-badge ${cls}">${escapeHtml(s)}</span>`;
  }

  /**
   * Displays a floating enterprise toast notification.
   */
  function showToast(message, type = 'primary') {
    let container = document.getElementById('mtlToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'mtlToastContainer';
      container.className = 'toast-container-mtl';
      document.body.appendChild(container);
    }

    const iconMap = {
      success: 'bi-check-circle-fill text-success',
      warning: 'bi-exclamation-triangle-fill text-warning',
      danger: 'bi-x-circle-fill text-danger',
      primary: 'bi-info-circle-fill text-primary'
    };

    const toast = document.createElement('div');
    toast.className = `mtl-toast toast-${type}`;
    toast.innerHTML = `
      <i class="bi ${iconMap[type] || iconMap.primary} fs-6 mt-1"></i>
      <div class="flex-grow-1">${escapeHtml(message)}</div>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  /**
   * Opens or hides a Bootstrap 5 modal safely.
   */
  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return null;
    if (window.bootstrap && window.bootstrap.Modal) {
      const instance = window.bootstrap.Modal.getOrCreateInstance(el);
      instance.show();
      return instance;
    }
    el.classList.add('show');
    el.style.display = 'block';
    document.body.classList.add('modal-open');
    return null;
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (!el) return;
    if (window.bootstrap && window.bootstrap.Modal) {
      const instance = window.bootstrap.Modal.getInstance(el) || window.bootstrap.Modal.getOrCreateInstance(el);
      instance.hide();
    } else {
      el.classList.remove('show');
      el.style.display = 'none';
      document.body.classList.remove('modal-open');
    }
  }

  /**
   * Validates required fields inside a form element using Bootstrap classes.
   */
  function validateForm(formEl) {
    if (!formEl) return false;
    formEl.classList.add('was-validated');
    if (!formEl.checkValidity()) {
      showToast('Please fill all required fields correctly.', 'warning');
      return false;
    }
    return true;
  }

  /**
   * Populates a <select> element from an array of { value, label }.
   */
  function populateSelect(selectEl, items, placeholder = 'Select...', selectedValue = '') {
    if (!selectEl) return;
    const opts = [];
    if (placeholder !== null) {
      opts.push(`<option value="">${escapeHtml(placeholder)}</option>`);
    }
    items.forEach(item => {
      const val = typeof item === 'object' ? item.value : item;
      const lbl = typeof item === 'object' ? item.label : item;
      const sel = String(val) === String(selectedValue) ? 'selected' : '';
      opts.push(`<option value="${escapeHtml(val)}" ${sel}>${escapeHtml(lbl)}</option>`);
    });
    selectEl.innerHTML = opts.join('');
  }

  /**
   * Exports an array of plain objects to a downloadable CSV file.
   */
  function exportToCSV(filename, headers, rows) {
    const csvLines = [headers.join(',')];
    rows.forEach(row => {
      const line = row.map(cell => {
        const str = String(cell ?? '').replace(/"/g, '""');
        return `"${str}"`;
      }).join(',');
      csvLines.push(line);
    });
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename} successfully.`, 'success');
  }

  /**
   * Generates a crisp deterministic SVG barcode graphic for any code string.
   */
  function generateBarcodeSVG(code, label = '') {
    const clean = String(code || 'MTL-0000').toUpperCase();
    let x = 14;
    const bars = [];
    for (let i = 0; i < clean.length; i++) {
      const charCode = clean.charCodeAt(i);
      for (let bit = 0; bit < 5; bit++) {
        const w = ((charCode >> bit) & 1) ? 3.2 : 1.5;
        bars.push(`<rect x="${x.toFixed(1)}" y="10" width="${w}" height="54" fill="#0F172A"/>`);
        x += w + 2.1;
      }
      x += 2;
    }
    const width = Math.max(220, Math.ceil(x + 14));
    return `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 96" width="${width}" height="96">
        <rect width="${width}" height="96" fill="#FFFFFF"/>
        ${bars.join('')}
        <text x="${width / 2}" y="80" text-anchor="middle" font-family="monospace" font-size="12" font-weight="700" fill="#0F172A">${escapeHtml(clean)}</text>
        ${label ? `<text x="${width / 2}" y="92" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="9.5" fill="#64748B">${escapeHtml(label)}</text>` : ''}
      </svg>
    `;
  }

  /**
   * Reusable helper to bind search input + dropdown filters + row renderer.
   */
  function bindTableControls({ searchInputId, filterIds = [], onChange }) {
    const searchEl = searchInputId ? document.getElementById(searchInputId) : null;
    if (searchEl) {
      searchEl.addEventListener('input', onChange);
    }
    filterIds.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', onChange);
    });
  }

  return {
    qs,
    qsa,
    escapeHtml,
    todayISO,
    nowTimestamp,
    formatCurrency,
    formatNumber,
    renderStatusBadge,
    showToast,
    openModal,
    closeModal,
    validateForm,
    populateSelect,
    exportToCSV,
    generateBarcodeSVG,
    bindTableControls
  };
})();
