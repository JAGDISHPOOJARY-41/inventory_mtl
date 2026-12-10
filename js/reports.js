/**
 * MTL Inventory Management System - Reports, Charts & Audit Logs
 * Provides pure Vanilla JS Canvas charts (shared with Dashboard) and handles
 * reports.html and audit-logs.html.
 */

window.MTLCharts = (function () {
  'use strict';

  function setupCanvas(canvas) {
    if (!canvas) return null;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 460;
    const height = rect.height || 260;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  /**
   * Draws a clean vertical bar chart on a <canvas> element.
   */
  function drawBarChart(canvasId, labels, values, color = '#1D4ED8', valuePrefix = '') {
    const canvas = document.getElementById(canvasId);
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;

    const pad = { top: 24, right: 20, bottom: 44, left: 54 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const maxVal = Math.max(10, ...values) * 1.15;

    ctx.font = '11px Inter, Segoe UI, Arial, sans-serif';
    ctx.strokeStyle = '#E2E8F0';
    ctx.fillStyle = '#64748B';
    ctx.lineWidth = 1;

    // Horizontal grid lines
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
      const y = pad.top + (plotH / steps) * i;
      const val = Math.round(maxVal - (maxVal / steps) * i);
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(width - pad.right, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(valuePrefix + val.toLocaleString('en-IN'), pad.left - 8, y + 4);
    }

    const count = Math.max(1, labels.length);
    const slotW = plotW / count;
    const barW = Math.min(44, slotW * 0.54);

    labels.forEach((lbl, idx) => {
      const val = Number(values[idx] || 0);
      const barH = (val / maxVal) * plotH;
      const x = pad.left + slotW * idx + (slotW - barW) / 2;
      const y = pad.top + plotH - barH;

      ctx.fillStyle = Array.isArray(color) ? color[idx % color.length] : color;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x, y, barW, barH, [5, 5, 0, 0]) : ctx.rect(x, y, barW, barH);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px Inter, Segoe UI, Arial, sans-serif';
      ctx.fillText(valuePrefix + val.toLocaleString('en-IN'), x + barW / 2, y - 6);

      ctx.fillStyle = '#475569';
      ctx.font = '11px Inter, Segoe UI, Arial, sans-serif';
      const shortLbl = String(lbl).length > 11 ? String(lbl).slice(0, 10) + '…' : String(lbl);
      ctx.fillText(shortLbl, x + barW / 2, height - pad.bottom + 18);
    });
  }

  /**
   * Draws a crisp Donut Chart with right-side legend.
   */
  function drawDonutChart(canvasId, items) {
    const canvas = document.getElementById(canvasId);
    const setup = setupCanvas(canvas);
    if (!setup) return;
    const { ctx, width, height } = setup;

    const palette = ['#1D4ED8', '#16A34A', '#D97706', '#DC2626', '#0284C7', '#0F172A'];
    const total = items.reduce((s, i) => s + Number(i.value || 0), 0) || 1;
    const cx = Math.min(width * 0.3, 130);
    const cy = height / 2;
    const radius = Math.min(cx - 18, cy - 18, 86);
    const innerR = radius * 0.56;

    let startAngle = -Math.PI / 2;
    items.forEach((item, idx) => {
      const slice = (Number(item.value || 0) / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, startAngle + slice);
      ctx.closePath();
      ctx.fillStyle = item.color || palette[idx % palette.length];
      ctx.fill();
      startAngle += slice;
    });

    // Center cutout
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px Inter, Segoe UI, Arial, sans-serif';
    ctx.fillText(total.toLocaleString('en-IN'), cx, cy + 4);
    ctx.fillStyle = '#64748B';
    ctx.font = '10.5px Inter, Segoe UI, Arial, sans-serif';
    ctx.fillText('Total', cx, cy + 18);

    // Legend
    const lx = cx + radius + 28;
    let ly = Math.max(28, cy - (items.length * 24) / 2);
    items.forEach((item, idx) => {
      const col = item.color || palette[idx % palette.length];
      ctx.fillStyle = col;
      ctx.fillRect(lx, ly, 11, 11);
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'left';
      ctx.font = '12px Inter, Segoe UI, Arial, sans-serif';
      ctx.fillText(`${item.label} (${item.value})`, lx + 18, ly + 10);
      ly += 24;
    });
  }

  return { drawBarChart, drawDonutChart };
})();

window.MTLReportsPage = (function () {
  'use strict';

  function initReports() {
    const db = window.MTLData.getDB();
    const utils = window.MTLUtils;

    const totalStockValue = db.materials.reduce((s, m) => s + (Number(m.stock) * Number(m.unitPrice)), 0);
    const totalPOValue = db.purchaseOrders.reduce((s, p) => s + Number(p.totalAmount || 0), 0);
    const totalConsumed = db.productionRecords.reduce((s, p) => s + Number(p.consumedQty || 0), 0);
    const totalWastage = db.wastageRecords.filter(w => w.type === 'Wastage').reduce((s, w) => s + Number(w.qty || 0), 0);

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('repStockValue', utils.formatCurrency(totalStockValue));
    set('repPOValue', utils.formatCurrency(totalPOValue));
    set('repConsumed', utils.formatNumber(totalConsumed) + ' Units');
    set('repWastage', utils.formatNumber(totalWastage) + ' Units');

    // Category Valuation Chart
    const catTotals = {};
    db.materials.forEach(m => {
      catTotals[m.category] = (catTotals[m.category] || 0) + (Number(m.stock) * Number(m.unitPrice));
    });
    const catLabels = Object.keys(catTotals);
    const catValues = catLabels.map(k => Math.round(catTotals[k]));
    window.MTLCharts.drawBarChart('repCategoryChart', catLabels, catValues, '#1D4ED8', '₹');

    // Stock Health Donut
    const inStock = db.materials.filter(m => window.MTLData.computeMaterialStatus(m) === 'In Stock').length;
    const lowStock = db.materials.filter(m => window.MTLData.computeMaterialStatus(m) === 'Low Stock').length;
    const outStock = db.materials.filter(m => window.MTLData.computeMaterialStatus(m) === 'Out of Stock').length;
    window.MTLCharts.drawDonutChart('repStatusChart', [
      { label: 'In Stock', value: inStock, color: '#16A34A' },
      { label: 'Low Stock', value: lowStock, color: '#D97706' },
      { label: 'Out of Stock', value: outStock, color: '#DC2626' }
    ]);

    // Department Usage Chart
    const deptUsage = {};
    db.stockOutRecords.forEach(s => {
      deptUsage[s.department] = (deptUsage[s.department] || 0) + Number(s.qty || 0);
    });
    db.productionRecords.forEach(p => {
      deptUsage[p.department] = (deptUsage[p.department] || 0) + Number(p.consumedQty || 0);
    });
    const deptLabels = Object.keys(deptUsage);
    const deptValues = deptLabels.map(k => deptUsage[k]);
    window.MTLCharts.drawBarChart('repDeptUsageChart', deptLabels, deptValues, '#0F172A');

    // Material Valuation Table
    const tbody = document.getElementById('repValuationBody');
    if (tbody) {
      tbody.innerHTML = db.materials.map(m => {
        const st = window.MTLData.computeMaterialStatus(m);
        const val = Number(m.stock) * Number(m.unitPrice);
        return `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(m.sku)}</td>
            <td>${utils.escapeHtml(m.name)}</td>
            <td>${utils.escapeHtml(m.category)}</td>
            <td>${utils.formatNumber(m.stock)} ${utils.escapeHtml(m.unit)}</td>
            <td>${utils.formatCurrency(m.unitPrice)}</td>
            <td class="fw-semibold">${utils.formatCurrency(val)}</td>
            <td>${utils.renderStatusBadge(st)}</td>
          </tr>
        `;
      }).join('');
    }

    const exportBtn = document.getElementById('exportReportCsvBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const headers = ['SKU', 'Material', 'Category', 'Stock', 'Unit', 'Unit Price', 'Valuation', 'Status'];
        const rows = db.materials.map(m => [
          m.sku, m.name, m.category, m.stock, m.unit, m.unitPrice,
          Number(m.stock) * Number(m.unitPrice),
          window.MTLData.computeMaterialStatus(m)
        ]);
        utils.exportToCSV(`MTL-Inventory-Report-${utils.todayISO()}.csv`, headers, rows);
      });
    }
  }

  function initAuditLogs() {
    const utils = window.MTLUtils;
    const render = () => {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('auditSearch')?.value || '').toLowerCase();
      const modFilter = document.getElementById('auditModuleFilter')?.value || '';
      const roleFilter = document.getElementById('auditRoleFilter')?.value || '';

      // Populate filters once
      const modSel = document.getElementById('auditModuleFilter');
      if (modSel && modSel.options.length <= 1) {
        const mods = [...new Set(db.auditLogs.map(a => a.module))];
        utils.populateSelect(modSel, mods, 'All Modules');
      }
      const roleSel = document.getElementById('auditRoleFilter');
      if (roleSel && roleSel.options.length <= 1) {
        utils.populateSelect(roleSel, window.MTLAuth.getRoleNames(), 'All Roles');
      }

      const filtered = db.auditLogs.filter(a => {
        const matchQ = !q || [a.id, a.user, a.module, a.action, a.details].some(v => String(v).toLowerCase().includes(q));
        const matchM = !modFilter || a.module === modFilter;
        const matchR = !roleFilter || a.role === roleFilter;
        return matchQ && matchM && matchR;
      });

      const tbody = document.getElementById('auditLogsBody');
      if (tbody) {
        if (!filtered.length) {
          tbody.innerHTML = `<tr><td colspan="6" class="table-empty-state"><i class="bi bi-journal-x"></i>No matching audit records found.</td></tr>`;
        } else {
          tbody.innerHTML = filtered.map(a => `
            <tr>
              <td class="text-nowrap small fw-semibold">${utils.escapeHtml(a.id)}</td>
              <td class="text-nowrap small text-muted">${utils.escapeHtml(a.timestamp)}</td>
              <td><div class="fw-semibold">${utils.escapeHtml(a.user)}</div><div class="small text-muted">${utils.escapeHtml(a.role)}</div></td>
              <td><span class="badge bg-light text-dark border">${utils.escapeHtml(a.module)}</span></td>
              <td class="fw-semibold text-primary">${utils.escapeHtml(a.action)}</td>
              <td>${utils.escapeHtml(a.details)}</td>
            </tr>
          `).join('');
        }
      }
      const countEl = document.getElementById('auditCountLabel');
      if (countEl) countEl.textContent = `Showing ${filtered.length} of ${db.auditLogs.length} audit events`;
    };

    utils.bindTableControls({
      searchInputId: 'auditSearch',
      filterIds: ['auditModuleFilter', 'auditRoleFilter'],
      onChange: render
    });

    const exportBtn = document.getElementById('exportAuditCsvBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const db = window.MTLData.getDB();
        utils.exportToCSV(
          `MTL-Audit-Logs-${utils.todayISO()}.csv`,
          ['ID', 'Timestamp', 'User', 'Role', 'Module', 'Action', 'Details'],
          db.auditLogs.map(a => [a.id, a.timestamp, a.user, a.role, a.module, a.action, a.details])
        );
      });
    }
    render();
  }

  return { initReports, initAuditLogs };
})();
