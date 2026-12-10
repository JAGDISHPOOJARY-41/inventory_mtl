/**
 * MTL Inventory Management System - Role-Based Dashboard Renderer
 * Tailors KPIs, quick actions, pending action queues, and charts for all 9 roles.
 */

window.MTLDashboard = (function () {
  'use strict';

  function buildRoleConfig(role, db, alerts) {
    const reqPendingDept = db.requisitions.filter(r => r.status === 'Pending Dept Approval').length;
    const reqDeptApproved = db.requisitions.filter(r => r.status === 'Dept Approved').length;
    const reqReadyIssue = db.requisitions.filter(r => r.status === 'Ready for Issue').length;
    const reqPurchaseReq = db.requisitions.filter(r => r.status === 'Purchase Required').length;
    const poOrdered = db.purchaseOrders.filter(p => p.status === 'Ordered').length;
    const grnPendingQC = db.grns.filter(g => g.status === 'Pending QC').length;
    const qcApprovedReady = db.grns.filter(g => g.status === 'QC Completed').length;
    const totalStockVal = db.materials.reduce((s, m) => s + Number(m.stock) * Number(m.unitPrice), 0);

    const commonWorkflow = [
      { step: '1. Request', role: 'Dept Employee', count: reqPendingDept, link: 'purchase-requisition.html', hint: 'Pending Approval' },
      { step: '2. Dept Approve', role: 'Dept Manager', count: reqDeptApproved, link: 'purchase-requisition.html', hint: 'Ready for Stock Check' },
      { step: '3. Stock Check', role: 'Inventory Mgr', count: reqReadyIssue + reqPurchaseReq, link: 'purchase-requisition.html', hint: 'Routed Issue / PO' },
      { step: '4. Purchase Order', role: 'Purchase Officer', count: poOrdered, link: 'purchase-order.html', hint: 'Active POs' },
      { step: '5. GRN & QC', role: 'Warehouse / QC', count: grnPendingQC + qcApprovedReady, link: 'quality-control.html', hint: 'Inspection Queue' },
      { step: '6. Stock-In / Out', role: 'Warehouse Officer', count: db.stockInRecords.length + db.stockOutRecords.length, link: 'stock-in.html', hint: 'Movements' },
      { step: '7. Production & Audit', role: 'Prod / Mgmt', count: db.productionRecords.length, link: 'production.html', hint: 'Batches & Logs' }
    ];

    const configs = {
      'System Administrator': {
        subtitle: 'Enterprise ERP Administration, User Roles, Masters & System Audit Control',
        kpis: [
          { label: 'Active Users', value: db.users.filter(u => u.status === 'Active').length, sub: `${db.users.length} total accounts`, icon: 'bi-people', color: 'blue' },
          { label: 'Departments', value: db.departments.length, sub: 'Active cost centers', icon: 'bi-building', color: 'navy' },
          { label: 'Master Materials', value: db.materials.length, sub: `${alerts.length} active stock alerts`, icon: 'bi-box-seam', color: 'orange' },
          { label: 'System Audit Events', value: db.auditLogs.length, sub: 'Tracked across modules', icon: 'bi-journal-check', color: 'green' }
        ],
        actions: [
          { label: 'Manage Users', icon: 'bi-person-plus', href: 'users.html' },
          { label: 'Departments', icon: 'bi-building', href: 'departments.html' },
          { label: 'Material Master', icon: 'bi-box-seam', href: 'materials.html' },
          { label: 'View Audit Logs', icon: 'bi-journal-text', href: 'audit-logs.html' }
        ]
      },
      'Inventory Manager': {
        subtitle: 'Stock Availability Verification, Reorder Monitoring & Warehouse Optimization',
        kpis: [
          { label: 'Inventory Valuation', value: window.MTLUtils.formatCurrency(totalStockVal), sub: `${db.materials.length} SKUs tracked`, icon: 'bi-currency-rupee', color: 'blue' },
          { label: 'Stock Check Queue', value: reqDeptApproved, sub: 'Dept-approved requests', icon: 'bi-clipboard-data', color: 'orange' },
          { label: 'Low / Out of Stock', value: alerts.length, sub: 'Requires replenishment', icon: 'bi-exclamation-triangle', color: 'red' },
          { label: 'Ready for Issue', value: reqReadyIssue, sub: 'Cleared for warehouse', icon: 'bi-check2-circle', color: 'green' }
        ],
        actions: [
          { label: 'Check Request Stock', icon: 'bi-search', href: 'purchase-requisition.html' },
          { label: 'Stock Alerts', icon: 'bi-bell', href: 'alerts.html' },
          { label: 'Stock Verification', icon: 'bi-check2-square', href: 'stock-verification.html' },
          { label: 'Inventory Reports', icon: 'bi-bar-chart-line', href: 'reports.html' }
        ]
      },
      'Purchase Officer': {
        subtitle: 'Supplier Sourcing, Purchase Order Creation & Delivery Follow-up',
        kpis: [
          { label: 'Needs Purchase Order', value: reqPurchaseReq, sub: 'Shortfall requisitions', icon: 'bi-file-earmark-plus', color: 'orange' },
          { label: 'Active POs Ordered', value: poOrdered, sub: 'Awaiting supplier delivery', icon: 'bi-cart-check', color: 'blue' },
          { label: 'Registered Suppliers', value: db.suppliers.length, sub: 'Approved vendors', icon: 'bi-truck', color: 'green' },
          { label: 'Total PO Spend', value: window.MTLUtils.formatCurrency(db.purchaseOrders.reduce((s, p) => s + Number(p.totalAmount), 0)), sub: `${db.purchaseOrders.length} total POs`, icon: 'bi-receipt', color: 'navy' }
        ],
        actions: [
          { label: 'Create Purchase Order', icon: 'bi-cart-plus', href: 'purchase-order.html' },
          { label: 'View Shortfall Requests', icon: 'bi-file-earmark-text', href: 'purchase-requisition.html' },
          { label: 'Manage Suppliers', icon: 'bi-truck', href: 'suppliers.html' },
          { label: 'Track GRN Receipts', icon: 'bi-clipboard-check', href: 'grn.html' }
        ]
      },
      'Warehouse Officer': {
        subtitle: 'Goods Receipt (GRN), Stock-In Posting, Stock-Out Issue & Bin Management',
        kpis: [
          { label: 'Pending Stock Issue', value: reqReadyIssue, sub: 'Approved for dispatch', icon: 'bi-box-arrow-up', color: 'blue' },
          { label: 'Incoming POs (GRN)', value: poOrdered, sub: 'Ready to receive', icon: 'bi-clipboard-check', color: 'orange' },
          { label: 'QC Approved to Stock-In', value: qcApprovedReady, sub: 'Post to warehouse bins', icon: 'bi-box-arrow-in-down', color: 'green' },
          { label: 'Warehouse Zones', value: db.warehouses.length, sub: `${db.transfers.length} transfers logged`, icon: 'bi-houses', color: 'navy' }
        ],
        actions: [
          { label: 'Receive Goods (GRN)', icon: 'bi-clipboard-plus', href: 'grn.html' },
          { label: 'Post Stock-In', icon: 'bi-box-arrow-in-down', href: 'stock-in.html' },
          { label: 'Issue Stock-Out', icon: 'bi-box-arrow-up', href: 'stock-out.html' },
          { label: 'Barcode Labels', icon: 'bi-upc-scan', href: 'barcode.html' }
        ]
      },
      'QC Officer': {
        subtitle: 'Incoming Material Quality Inspection, Batch Acceptance & Rejection Logging',
        kpis: [
          { label: 'GRNs Pending QC', value: grnPendingQC, sub: 'Awaiting inspection', icon: 'bi-hourglass-split', color: 'orange' },
          { label: 'Inspections Completed', value: db.qcRecords.length, sub: 'Logged QC reports', icon: 'bi-shield-check', color: 'green' },
          { label: 'Approved Units', value: db.qcRecords.reduce((s, q) => s + Number(q.approvedQty), 0), sub: 'Cleared for Stock-In', icon: 'bi-check-circle', color: 'blue' },
          { label: 'Rejected Units', value: db.qcRecords.reduce((s, q) => s + Number(q.rejectedQty), 0), sub: 'Defective / transit damage', icon: 'bi-x-circle', color: 'red' }
        ],
        actions: [
          { label: 'Inspect Pending GRNs', icon: 'bi-shield-check', href: 'quality-control.html' },
          { label: 'View GRN Receipts', icon: 'bi-clipboard-check', href: 'grn.html' },
          { label: 'Material Specs', icon: 'bi-box-seam', href: 'materials.html' },
          { label: 'Quality Reports', icon: 'bi-bar-chart-line', href: 'reports.html' }
        ]
      },
      'Production Officer': {
        subtitle: 'Production Batch Material Consumption, Wastage Recording & Surplus Returns',
        kpis: [
          { label: 'Production Batches', value: db.productionRecords.length, sub: 'Recorded runs', icon: 'bi-gear-wide-connected', color: 'blue' },
          { label: 'Total Consumed', value: db.productionRecords.reduce((s, p) => s + Number(p.consumedQty), 0), sub: 'Material units used', icon: 'bi-layers', color: 'green' },
          { label: 'Recorded Wastage', value: db.wastageRecords.filter(w => w.type === 'Wastage').reduce((s, w) => s + Number(w.qty), 0), sub: 'Calibration & scrap', icon: 'bi-exclamation-diamond', color: 'orange' },
          { label: 'Surplus Returned', value: db.wastageRecords.filter(w => w.type === 'Return').reduce((s, w) => s + Number(w.qty), 0), sub: 'Restocked to store', icon: 'bi-recycle', color: 'navy' }
        ],
        actions: [
          { label: 'Record Production', icon: 'bi-gear-wide-connected', href: 'production.html' },
          { label: 'Log Wastage / Return', icon: 'bi-recycle', href: 'wastage.html' },
          { label: 'Request Materials', icon: 'bi-file-earmark-plus', href: 'purchase-requisition.html' },
          { label: 'View Stock-Out', icon: 'bi-box-arrow-up', href: 'stock-out.html' }
        ]
      },
      'Management / Auditor': {
        subtitle: 'Executive Stock Valuation, Variance Audits, Financial Spend & Compliance Trail',
        kpis: [
          { label: 'Total Stock Value', value: window.MTLUtils.formatCurrency(totalStockVal), sub: 'Current inventory assets', icon: 'bi-bank', color: 'blue' },
          { label: 'Asset Register Value', value: window.MTLUtils.formatCurrency(db.assets.reduce((s, a) => s + Number(a.value), 0)), sub: `${db.assets.length} fixed/IT assets`, icon: 'bi-pc-display', color: 'navy' },
          { label: 'Stock Discrepancies', value: db.verifications.filter(v => v.status === 'Discrepancy').length, sub: 'Physical vs system audit', icon: 'bi-exclamation-circle', color: 'red' },
          { label: 'Audit Trail Entries', value: db.auditLogs.length, sub: '100% action traceability', icon: 'bi-journal-text', color: 'green' }
        ],
        actions: [
          { label: 'Analytics & Reports', icon: 'bi-bar-chart-line', href: 'reports.html' },
          { label: 'Audit Logs', icon: 'bi-journal-text', href: 'audit-logs.html' },
          { label: 'Stock Verification', icon: 'bi-check2-square', href: 'stock-verification.html' },
          { label: 'Asset Register', icon: 'bi-pc-display', href: 'assets.html' }
        ]
      },
      'Department Manager': {
        subtitle: 'Department Material Request Approvals, Consumption Tracking & Asset Oversight',
        kpis: [
          { label: 'Awaiting My Approval', value: reqPendingDept, sub: 'Department requisitions', icon: 'bi-check2-circle', color: 'orange' },
          { label: 'Approved Requests', value: db.requisitions.filter(r => r.status !== 'Pending Dept Approval' && r.status !== 'Rejected').length, sub: 'In fulfillment pipeline', icon: 'bi-file-earmark-check', color: 'green' },
          { label: 'Issued Transactions', value: db.stockOutRecords.length, sub: 'Materials received', icon: 'bi-box-arrow-up', color: 'blue' },
          { label: 'Department Assets', value: db.assets.length, sub: 'Tracked equipment', icon: 'bi-pc-display', color: 'navy' }
        ],
        actions: [
          { label: 'Approve / Reject Requests', icon: 'bi-check-square', href: 'purchase-requisition.html' },
          { label: 'View Stock Availability', icon: 'bi-box-seam', href: 'materials.html' },
          { label: 'Issued Stock History', icon: 'bi-box-arrow-up', href: 'stock-out.html' },
          { label: 'Department Reports', icon: 'bi-bar-chart-line', href: 'reports.html' }
        ]
      },
      'Department Employee': {
        subtitle: 'Raise Material Requests, Check Catalog Availability & Track Request Status',
        kpis: [
          { label: 'Total Requests', value: db.requisitions.length, sub: 'Department requisitions', icon: 'bi-file-earmark-text', color: 'blue' },
          { label: 'Pending Approval', value: reqPendingDept, sub: 'With Dept Manager', icon: 'bi-clock-history', color: 'orange' },
          { label: 'Materials Issued', value: db.requisitions.filter(r => r.status === 'Issued').length, sub: 'Completed deliveries', icon: 'bi-check-circle', color: 'green' },
          { label: 'Catalog Materials', value: db.materials.length, sub: 'Available to request', icon: 'bi-box-seam', color: 'navy' }
        ],
        actions: [
          { label: 'Raise Material Request', icon: 'bi-plus-circle', href: 'purchase-requisition.html' },
          { label: 'Browse Materials', icon: 'bi-box-seam', href: 'materials.html' },
          { label: 'Log Material Return', icon: 'bi-recycle', href: 'wastage.html' },
          { label: 'Assigned Assets', icon: 'bi-pc-display', href: 'assets.html' }
        ]
      }
    };

    return {
      roleCfg: configs[role] || configs['Department Employee'],
      workflow: commonWorkflow
    };
  }

  function init() {
    const user = window.MTLAuth.getCurrentUser();
    if (!user) return;

    const db = window.MTLData.getDB();
    const alerts = window.MTLData.getActiveAlerts();
    const utils = window.MTLUtils;
    const { roleCfg, workflow } = buildRoleConfig(user.role, db, alerts);

    // Banner text
    const titleEl = document.getElementById('dashWelcomeTitle');
    const subEl = document.getElementById('dashWelcomeSub');
    if (titleEl) titleEl.textContent = `Welcome back, ${user.name}`;
    if (subEl) subEl.textContent = `${user.role} (${user.department}) — ${roleCfg.subtitle}`;

    // Render KPI Cards
    const kpiGrid = document.getElementById('dashKpiGrid');
    if (kpiGrid) {
      kpiGrid.innerHTML = roleCfg.kpis.map(k => `
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${utils.escapeHtml(k.label)}</div>
            <div class="kpi-value">${utils.escapeHtml(k.value)}</div>
            <div class="kpi-subtext">${utils.escapeHtml(k.sub)}</div>
          </div>
          <div class="kpi-icon ${k.color}">
            <i class="bi ${k.icon}"></i>
          </div>
        </div>
      `).join('');
    }

    // Render Live 7-Step Workflow Pipeline
    const wfEl = document.getElementById('dashWorkflowStepper');
    if (wfEl) {
      wfEl.innerHTML = workflow.map(w => `
        <a href="${w.link}" class="workflow-step text-decoration-none">
          <span class="workflow-step-num">${utils.escapeHtml(w.step)}</span>
          <span class="workflow-step-title">${utils.escapeHtml(w.hint)}</span>
          <span class="workflow-step-role">${utils.escapeHtml(w.role)}</span>
          <span class="workflow-step-count">${w.count}</span>
        </a>
      `).join('');
    }

    // Render Role Quick Actions
    const qaEl = document.getElementById('dashQuickActions');
    if (qaEl) {
      qaEl.innerHTML = roleCfg.actions.map(a => `
        <a href="${a.href}" class="quick-action-tile text-decoration-none">
          <i class="bi ${a.icon}"></i>
          <span>${utils.escapeHtml(a.label)}</span>
        </a>
      `).join('');
    }

    // Pending Workflow Queue Table
    const queueBody = document.getElementById('dashPendingQueueBody');
    if (queueBody) {
      const items = db.requisitions.slice(0, 6);
      queueBody.innerHTML = items.map(r => `
        <tr>
          <td class="fw-semibold">${utils.escapeHtml(r.id)}</td>
          <td>${utils.escapeHtml(r.department)}</td>
          <td>${utils.escapeHtml(r.materialName)}</td>
          <td class="fw-semibold">${utils.formatNumber(r.qty)}</td>
          <td>${utils.renderStatusBadge(r.status)}</td>
          <td><a href="purchase-requisition.html" class="btn btn-sm btn-outline-primary">Open</a></td>
        </tr>
      `).join('');
    }

    // Recent Audit Activity
    const auditEl = document.getElementById('dashRecentAudit');
    if (auditEl) {
      auditEl.innerHTML = db.auditLogs.slice(0, 5).map(a => `
        <div class="d-flex gap-3 py-2 border-bottom">
          <div class="text-primary mt-1"><i class="bi bi-dot fs-4"></i></div>
          <div class="flex-grow-1">
            <div class="d-flex justify-content-between">
              <span class="fw-semibold small">${utils.escapeHtml(a.action)}</span>
              <span class="text-muted" style="font-size:11px;">${utils.escapeHtml(a.timestamp.slice(11, 16))}</span>
            </div>
            <div class="text-muted small">${utils.escapeHtml(a.details)}</div>
            <div class="text-muted" style="font-size:11px;">By ${utils.escapeHtml(a.user)} (${utils.escapeHtml(a.role)})</div>
          </div>
        </div>
      `).join('');
    }

    // Draw Dashboard Charts
    if (window.MTLCharts) {
      const catCounts = {};
      db.materials.forEach(m => {
        catCounts[m.category] = (catCounts[m.category] || 0) + Number(m.stock || 0);
      });
      const labels = Object.keys(catCounts);
      const vals = labels.map(l => catCounts[l]);
      window.MTLCharts.drawBarChart('dashStockChart', labels, vals, '#1D4ED8');

      const inStock = db.materials.filter(m => window.MTLData.computeMaterialStatus(m) === 'In Stock').length;
      const lowStock = db.materials.filter(m => window.MTLData.computeMaterialStatus(m) === 'Low Stock').length;
      const outStock = db.materials.filter(m => window.MTLData.computeMaterialStatus(m) === 'Out of Stock').length;
      window.MTLCharts.drawDonutChart('dashHealthChart', [
        { label: 'In Stock', value: inStock, color: '#16A34A' },
        { label: 'Low Stock', value: lowStock, color: '#D97706' },
        { label: 'Out of Stock', value: outStock, color: '#DC2626' }
      ]);
    }
  }

  return { init };
})();
