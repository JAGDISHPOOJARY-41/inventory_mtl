/**
 * MTL Inventory Management System - Inventory Operations
 * Handles Stock-In, Stock-Out (Issue), Stock Alerts, and Stock Verification.
 */

window.MTLInventory = (function () {
  'use strict';

  /* ------------------------------------------------------------------------
   * 1. Stock-In (stock-in.html)
   * ------------------------------------------------------------------------ */
  function initStockIn() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('stockInForm');

    function postStockInRecord({ sourceType, refId, materialId, qty, warehouse, bin, grnToClose = null }) {
      const db = window.MTLData.getDB();
      const mat = db.materials.find(m => m.id === materialId);
      if (!mat) return;

      mat.stock = Number(mat.stock) + Number(qty);
      if (warehouse) mat.warehouse = warehouse;
      if (bin) mat.bin = bin;
      window.MTLData.syncStatuses(db);

      const rec = {
        id: 'SIN-2026-' + String(db.stockInRecords.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        sourceType,
        refId: refId || 'Manual',
        materialId: mat.id,
        materialName: mat.name,
        qty: Number(qty),
        warehouse: warehouse || mat.warehouse,
        bin: bin || mat.bin || 'A-01',
        handledBy: user.name,
        status: 'Completed'
      };
      db.stockInRecords.unshift(rec);

      if (grnToClose) {
        const grn = db.grns.find(g => g.id === grnToClose);
        if (grn) grn.status = 'Stocked In';
      }

      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Stock-In', `Posted ${rec.id}`, `Added +${qty} ${mat.unit} of ${mat.name} (New Stock: ${mat.stock})`);
      window.MTLApp.refreshAlertBadges();
      utils.showToast(`Stock-In ${rec.id} posted (+${qty} ${mat.unit}).`, 'success');
      render();
    }

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('sinSearch')?.value || '').toLowerCase();

      // QC-Approved GRNs waiting to be Stocked In
      const readyGrns = db.grns.filter(g => g.status === 'QC Completed');
      const queueDiv = document.getElementById('sinReadyGrns');
      if (queueDiv) {
        queueDiv.innerHTML = readyGrns.length
          ? readyGrns.map(g => {
              const qc = db.qcRecords.find(c => c.grnId === g.id);
              const qty = g.qcApprovedQty ?? (qc ? qc.approvedQty : g.receivedQty);
              return `
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 mb-2 bg-success-subtle border border-success rounded">
                  <div class="small">
                    <strong>${utils.escapeHtml(g.id)}</strong> &bull; ${utils.escapeHtml(g.materialName)} &mdash; QC Approved Qty: <strong>${qty}</strong> &rarr; ${utils.escapeHtml(g.warehouse)}
                  </div>
                  <button class="btn btn-sm btn-success" data-post-grn="${g.id}" data-qty="${qty}"><i class="bi bi-box-arrow-in-down me-1"></i>Post to Stock-In</button>
                </div>
              `;
            }).join('')
          : `<div class="text-muted small">No QC-completed GRNs awaiting Stock-In posting.</div>`;

        queueDiv.querySelectorAll('[data-post-grn]').forEach(btn => {
          btn.addEventListener('click', () => {
            const grnId = btn.getAttribute('data-post-grn');
            const qty = Number(btn.getAttribute('data-qty'));
            const grn = db.grns.find(g => g.id === grnId);
            if (!grn) return;
            postStockInRecord({
              sourceType: 'GRN / QC',
              refId: grn.id,
              materialId: grn.materialId,
              qty,
              warehouse: grn.warehouse,
              bin: 'A-01',
              grnToClose: grn.id
            });
          });
        });
      }

      const filtered = db.stockInRecords.filter(r => {
        return !q || [r.id, r.refId, r.materialName, r.warehouse, r.handledBy].some(v => String(v).toLowerCase().includes(q));
      });

      const tbody = document.getElementById('sinTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty-state"><i class="bi bi-box-arrow-in-down"></i>No Stock-In records found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(r => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(r.id)}<div class="small text-muted">${utils.escapeHtml(r.date)}</div></td>
            <td><span class="badge bg-light text-dark border">${utils.escapeHtml(r.sourceType)} (${utils.escapeHtml(r.refId)})</span></td>
            <td class="fw-semibold">${utils.escapeHtml(r.materialName)}</td>
            <td class="text-success fw-bold">+${utils.formatNumber(r.qty)}</td>
            <td>${utils.escapeHtml(r.warehouse)} <span class="small text-muted">(${utils.escapeHtml(r.bin)})</span></td>
            <td>${utils.escapeHtml(r.handledBy)}</td>
            <td>${utils.renderStatusBadge(r.status)}</td>
          </tr>
        `).join('');
      }
      document.getElementById('sinCountLabel').textContent = `Showing ${filtered.length} of ${db.stockInRecords.length} entries`;
    }

    document.getElementById('addSinBtn').addEventListener('click', () => {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(document.getElementById('sinMatInput'), db.materials.map(m => ({ value: m.id, label: `${m.name} (Cur: ${m.stock})` })), null);
      utils.populateSelect(document.getElementById('sinWhInput'), db.warehouses.map(w => w.name), null);
      utils.openModal('stockInModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      postStockInRecord({
        sourceType: document.getElementById('sinSourceInput').value,
        refId: document.getElementById('sinRefInput').value.trim() || 'Direct Entry',
        materialId: document.getElementById('sinMatInput').value,
        qty: Number(document.getElementById('sinQtyInput').value),
        warehouse: document.getElementById('sinWhInput').value,
        bin: document.getElementById('sinBinInput').value.trim() || 'A-01'
      });
      utils.closeModal('stockInModal');
    });

    utils.bindTableControls({ searchInputId: 'sinSearch', onChange: render });
    render();
  }

  /* ------------------------------------------------------------------------
   * 2. Stock-Out / Material Issue (stock-out.html)
   * ------------------------------------------------------------------------ */
  function initStockOut() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('stockOutForm');

    function issueStock({ requisitionId, department, materialId, qty, issuedTo }) {
      const db = window.MTLData.getDB();
      const mat = db.materials.find(m => m.id === materialId);
      if (!mat) return false;
      if (Number(qty) > Number(mat.stock)) {
        utils.showToast(`Insufficient stock for ${mat.name}. Available: ${mat.stock} ${mat.unit}`, 'danger');
        return false;
      }

      mat.stock = Number(mat.stock) - Number(qty);
      window.MTLData.syncStatuses(db);

      const rec = {
        id: 'SOUT-2026-' + String(db.stockOutRecords.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        requisitionId: requisitionId || 'Direct Issue',
        department,
        materialId: mat.id,
        materialName: mat.name,
        qty: Number(qty),
        warehouse: mat.warehouse,
        issuedTo,
        issuedBy: user.name,
        status: 'Issued'
      };
      db.stockOutRecords.unshift(rec);

      if (requisitionId) {
        const req = db.requisitions.find(r => r.id === requisitionId);
        if (req) {
          req.status = 'Issued';
          req.remarks = `Issued via ${rec.id} by ${user.name}`;
        }
      }

      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Stock-Out', `Issued ${rec.id}`, `Issued -${qty} ${mat.unit} of ${mat.name} to ${department} (${issuedTo})`);
      window.MTLApp.refreshAlertBadges();
      utils.showToast(`Stock-Out ${rec.id} issued (-${qty} ${mat.unit}).`, 'success');
      render();
      return true;
    }

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('soutSearch')?.value || '').toLowerCase();

      const readyReqs = db.requisitions.filter(r => r.status === 'Ready for Issue');
      const queueDiv = document.getElementById('soutReadyQueue');
      if (queueDiv) {
        queueDiv.innerHTML = readyReqs.length
          ? readyReqs.map(r => `
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 mb-2 bg-primary-subtle border border-primary-subtle rounded">
                <div class="small">
                  <strong>${utils.escapeHtml(r.id)}</strong> &bull; ${utils.escapeHtml(r.materialName)} (Qty: <strong>${r.qty}</strong>) &rarr; <strong>${utils.escapeHtml(r.department)}</strong> (${utils.escapeHtml(r.requestedBy)})
                </div>
                <button class="btn btn-sm btn-primary" data-issue-req="${r.id}"><i class="bi bi-box-arrow-up me-1"></i>Issue Stock</button>
              </div>
            `).join('')
          : `<div class="text-muted small">No requisitions currently queued for Warehouse issue.</div>`;

        queueDiv.querySelectorAll('[data-issue-req]').forEach(btn => {
          btn.addEventListener('click', () => {
            const req = db.requisitions.find(r => r.id === btn.getAttribute('data-issue-req'));
            if (!req) return;
            issueStock({
              requisitionId: req.id,
              department: req.department,
              materialId: req.materialId,
              qty: req.qty,
              issuedTo: req.requestedBy
            });
          });
        });
      }

      const filtered = db.stockOutRecords.filter(r => {
        return !q || [r.id, r.requisitionId, r.department, r.materialName, r.issuedTo].some(v => String(v).toLowerCase().includes(q));
      });

      const tbody = document.getElementById('soutTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty-state"><i class="bi bi-box-arrow-up"></i>No Stock-Out records found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(r => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(r.id)}<div class="small text-muted">${utils.escapeHtml(r.date)}</div></td>
            <td><span class="badge bg-light text-dark border">${utils.escapeHtml(r.requisitionId)}</span></td>
            <td>${utils.escapeHtml(r.department)}</td>
            <td class="fw-semibold">${utils.escapeHtml(r.materialName)}</td>
            <td class="text-danger fw-bold">-${utils.formatNumber(r.qty)}</td>
            <td><div>${utils.escapeHtml(r.issuedTo)}</div><div class="small text-muted">By ${utils.escapeHtml(r.issuedBy)}</div></td>
            <td>${utils.renderStatusBadge(r.status)}</td>
          </tr>
        `).join('');
      }
      document.getElementById('soutCountLabel').textContent = `Showing ${filtered.length} of ${db.stockOutRecords.length} issue records`;
    }

    document.getElementById('addSoutBtn').addEventListener('click', () => {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(document.getElementById('soutMatInput'), db.materials.map(m => ({ value: m.id, label: `${m.name} (Avail: ${m.stock} ${m.unit})` })), null);
      utils.populateSelect(document.getElementById('soutDeptInput'), db.departments.map(d => d.name), null);
      utils.openModal('stockOutModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const ok = issueStock({
        requisitionId: document.getElementById('soutReqInput').value.trim() || 'Direct Issue',
        department: document.getElementById('soutDeptInput').value,
        materialId: document.getElementById('soutMatInput').value,
        qty: Number(document.getElementById('soutQtyInput').value),
        issuedTo: document.getElementById('soutIssuedToInput').value.trim()
      });
      if (ok) utils.closeModal('stockOutModal');
    });

    utils.bindTableControls({ searchInputId: 'soutSearch', onChange: render });
    render();
  }

  /* ------------------------------------------------------------------------
   * 3. Stock Alerts (alerts.html)
   * ------------------------------------------------------------------------ */
  function initAlerts() {
    const utils = window.MTLUtils;
    function render() {
      const alerts = window.MTLData.getActiveAlerts();
      const sev = document.getElementById('alertSeverityFilter')?.value || '';
      const q = (document.getElementById('alertSearch')?.value || '').toLowerCase();

      const filtered = alerts.filter(a => {
        const matchS = !sev || a.severity === sev;
        const matchQ = !q || [a.materialName, a.type, a.warehouse, a.message].some(v => String(v).toLowerCase().includes(q));
        return matchS && matchQ;
      });

      const tbody = document.getElementById('alertsTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="6" class="table-empty-state"><i class="bi bi-check-circle text-success"></i>All stock levels and expiry dates are healthy.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(a => `
          <tr>
            <td>${utils.renderStatusBadge(a.severity)}</td>
            <td class="fw-semibold">${utils.escapeHtml(a.type)}</td>
            <td class="fw-semibold">${utils.escapeHtml(a.materialName)}</td>
            <td>${utils.formatNumber(a.currentStock)} / Reorder: ${utils.formatNumber(a.reorderLevel)}</td>
            <td>${utils.escapeHtml(a.message)}</td>
            <td>
              <a href="purchase-order.html" class="btn btn-sm btn-primary"><i class="bi bi-cart-plus me-1"></i>Raise PO</a>
            </td>
          </tr>
        `).join('');
      }
      document.getElementById('alertsCountLabel').textContent = `${filtered.length} active alerts`;
    }

    utils.bindTableControls({
      searchInputId: 'alertSearch',
      filterIds: ['alertSeverityFilter'],
      onChange: render
    });
    render();
  }

  /* ------------------------------------------------------------------------
   * 4. Stock Verification / Physical Audit (stock-verification.html)
   * ------------------------------------------------------------------------ */
  function initVerification() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('verForm');

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('verSearch')?.value || '').toLowerCase();
      const st = document.getElementById('verStatusFilter')?.value || '';

      const filtered = db.verifications.filter(v => {
        const matchQ = !q || [v.id, v.materialName, v.warehouse, v.verifiedBy].some(x => String(x).toLowerCase().includes(q));
        const matchS = !st || v.status === st;
        return matchQ && matchS;
      });

      const tbody = document.getElementById('verTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="table-empty-state"><i class="bi bi-check2-square"></i>No verification logs found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(v => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(v.id)}<div class="small text-muted">${utils.escapeHtml(v.date)}</div></td>
            <td>${utils.escapeHtml(v.warehouse)}</td>
            <td class="fw-semibold">${utils.escapeHtml(v.materialName)}</td>
            <td>${utils.formatNumber(v.systemQty)}</td>
            <td>${utils.formatNumber(v.physicalQty)}</td>
            <td class="fw-bold ${v.variance === 0 ? 'text-success' : 'text-danger'}">${v.variance > 0 ? '+' + v.variance : v.variance}</td>
            <td>${utils.renderStatusBadge(v.status)}<div class="small text-muted">${utils.escapeHtml(v.remarks)}</div></td>
            <td>
              ${v.status === 'Discrepancy'
                ? `<button class="btn btn-sm btn-outline-primary" data-reconcile-id="${v.id}">Adjust Stock</button>`
                : `<span class="text-muted small">Matched</span>`}
            </td>
          </tr>
        `).join('');
      }
      document.getElementById('verCountLabel').textContent = `Showing ${filtered.length} of ${db.verifications.length} audits`;

      tbody.querySelectorAll('[data-reconcile-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-reconcile-id');
          const cur = window.MTLData.getDB();
          const ver = cur.verifications.find(x => x.id === id);
          if (!ver) return;
          const mat = cur.materials.find(m => m.id === ver.materialId);
          if (mat) {
            mat.stock = Number(ver.physicalQty);
            window.MTLData.syncStatuses(cur);
          }
          ver.status = 'Verified';
          ver.remarks = `${ver.remarks} (Reconciled to ${ver.physicalQty} by ${user.name})`;
          window.MTLData.saveDB(cur);
          window.MTLData.logAudit('Stock Verification', `Reconciled ${ver.id}`, `Adjusted ${ver.materialName} stock to physical count ${ver.physicalQty}`);
          window.MTLApp.refreshAlertBadges();
          utils.showToast('System stock reconciled with physical count.', 'success');
          render();
        });
      });
    }

    document.getElementById('addVerBtn').addEventListener('click', () => {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(document.getElementById('verMatInput'), db.materials.map(m => ({ value: m.id, label: `${m.name} (Sys: ${m.stock})` })), null);
      utils.populateSelect(document.getElementById('verWhInput'), db.warehouses.map(w => w.name), null);

      const syncSys = () => {
        const mat = db.materials.find(m => m.id === document.getElementById('verMatInput').value);
        if (mat) {
          document.getElementById('verSysQtyInput').value = mat.stock;
          document.getElementById('verPhysQtyInput').value = mat.stock;
        }
      };
      document.getElementById('verMatInput').onchange = syncSys;
      syncSys();
      utils.openModal('verModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const matId = document.getElementById('verMatInput').value;
      const mat = db.materials.find(m => m.id === matId);
      const sysQty = Number(document.getElementById('verSysQtyInput').value);
      const physQty = Number(document.getElementById('verPhysQtyInput').value);
      const variance = physQty - sysQty;

      const rec = {
        id: 'VER-2026-' + String(db.verifications.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        warehouse: document.getElementById('verWhInput').value,
        materialId: matId,
        materialName: mat ? mat.name : 'Material',
        systemQty: sysQty,
        physicalQty: physQty,
        variance,
        verifiedBy: user.name,
        remarks: document.getElementById('verRemarksInput').value.trim(),
        status: variance === 0 ? 'Verified' : 'Discrepancy'
      };
      db.verifications.unshift(rec);
      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Stock Verification', `Logged ${rec.id}`, `${rec.materialName}: Sys ${sysQty}, Phys ${physQty} (Var: ${variance})`);
      utils.closeModal('verModal');
      utils.showToast(`Verification ${rec.id} recorded.`, variance === 0 ? 'success' : 'warning');
      render();
    });

    utils.bindTableControls({
      searchInputId: 'verSearch',
      filterIds: ['verStatusFilter'],
      onChange: render
    });
    render();
  }

  return {
    initStockIn,
    initStockOut,
    initAlerts,
    initVerification
  };
})();
