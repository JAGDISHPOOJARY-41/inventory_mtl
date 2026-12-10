/**
 * MTL Inventory Management System - Production, Wastage & Returns Modules
 */

window.MTLProduction = (function () {
  'use strict';

  function initProduction() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('prodForm');

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('prodSearch')?.value || '').toLowerCase();
      const dept = document.getElementById('prodDeptFilter')?.value || '';

      const dSel = document.getElementById('prodDeptFilter');
      if (dSel && dSel.options.length <= 1) {
        utils.populateSelect(dSel, db.departments.map(d => d.name), 'All Departments');
      }

      const filtered = db.productionRecords.filter(p => {
        const matchQ = !q || [p.id, p.batchNo, p.materialName, p.operator, p.department].some(v => String(v).toLowerCase().includes(q));
        const matchD = !dept || p.department === dept;
        return matchQ && matchD;
      });

      const tbody = document.getElementById('prodTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="table-empty-state"><i class="bi bi-gear"></i>No production batches found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(p => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(p.id)}<div class="small text-muted">${utils.escapeHtml(p.date)}</div></td>
            <td><span class="badge bg-light text-dark border">${utils.escapeHtml(p.batchNo)}</span></td>
            <td>${utils.escapeHtml(p.department)}</td>
            <td class="fw-semibold">${utils.escapeHtml(p.materialName)}</td>
            <td>${utils.formatNumber(p.plannedQty)}</td>
            <td class="text-primary fw-semibold">${utils.formatNumber(p.consumedQty)}</td>
            <td><span class="text-danger fw-semibold">${p.wastageQty}</span> / <span class="text-success fw-semibold">${p.returnedQty}</span></td>
            <td>${utils.renderStatusBadge(p.status)}<div class="small text-muted">${utils.escapeHtml(p.operator)}</div></td>
          </tr>
        `).join('');
      }
      document.getElementById('prodCountLabel').textContent = `Showing ${filtered.length} of ${db.productionRecords.length} batches`;
    }

    document.getElementById('addProdBtn').addEventListener('click', () => {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(document.getElementById('prodMatInput'), db.materials.map(m => ({ value: m.id, label: `${m.name} (${m.unit})` })), null);
      utils.populateSelect(document.getElementById('prodDeptInput'), db.departments.map(d => d.name), null, 'Production');
      document.getElementById('prodBatchInput').value = 'BATCH-' + Math.floor(400 + Math.random() * 599);
      utils.openModal('prodModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const matId = document.getElementById('prodMatInput').value;
      const mat = db.materials.find(m => m.id === matId);
      const batchNo = document.getElementById('prodBatchInput').value.trim().toUpperCase();
      const dept = document.getElementById('prodDeptInput').value;
      const planned = Number(document.getElementById('prodPlannedInput').value);
      const consumed = Number(document.getElementById('prodConsumedInput').value);
      const wastage = Number(document.getElementById('prodWastageInput').value || 0);
      const returned = Number(document.getElementById('prodReturnedInput').value || 0);

      const rec = {
        id: 'PROD-2026-' + String(db.productionRecords.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        batchNo,
        department: dept,
        materialId: matId,
        materialName: mat ? mat.name : 'Material',
        plannedQty: planned,
        consumedQty: consumed,
        returnedQty: returned,
        wastageQty: wastage,
        operator: user.name,
        status: 'Completed'
      };
      db.productionRecords.unshift(rec);

      if (wastage > 0) {
        db.wastageRecords.unshift({
          id: 'WST-2026-' + String(db.wastageRecords.length + 1).padStart(3, '0'),
          date: utils.todayISO(),
          type: 'Wastage',
          batchNo,
          department: dept,
          materialId: matId,
          materialName: mat ? mat.name : 'Material',
          qty: wastage,
          reason: 'Production run process wastage',
          reportedBy: user.name,
          status: 'Approved'
        });
      }

      if (returned > 0 && mat) {
        mat.stock = Number(mat.stock) + returned;
        window.MTLData.syncStatuses(db);
        db.wastageRecords.unshift({
          id: 'WST-2026-' + String(db.wastageRecords.length + 1).padStart(3, '0'),
          date: utils.todayISO(),
          type: 'Return',
          batchNo,
          department: dept,
          materialId: matId,
          materialName: mat.name,
          qty: returned,
          reason: 'Surplus returned from production batch',
          reportedBy: user.name,
          status: 'Returned'
        });
      }

      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Production', `Logged ${rec.id}`, `Batch ${batchNo}: Consumed ${consumed}, Wastage ${wastage}, Returned ${returned}`);
      window.MTLApp.refreshAlertBadges();
      utils.closeModal('prodModal');
      utils.showToast(`Production batch ${batchNo} recorded.`, 'success');
      render();
    });

    utils.bindTableControls({
      searchInputId: 'prodSearch',
      filterIds: ['prodDeptFilter'],
      onChange: render
    });
    render();
  }

  function initWastage() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('wastageForm');
    let activeTab = '';

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('wstSearch')?.value || '').toLowerCase();

      const filtered = db.wastageRecords.filter(w => {
        const matchTab = !activeTab || w.type === activeTab;
        const matchQ = !q || [w.id, w.batchNo, w.materialName, w.department, w.reason].some(v => String(v).toLowerCase().includes(q));
        return matchTab && matchQ;
      });

      const tbody = document.getElementById('wstTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty-state"><i class="bi bi-recycle"></i>No wastage or return records found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(w => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(w.id)}<div class="small text-muted">${utils.escapeHtml(w.date)}</div></td>
            <td><span class="badge ${w.type === 'Return' ? 'bg-info-subtle text-info-emphasis' : 'bg-danger-subtle text-danger'}">${utils.escapeHtml(w.type)}</span></td>
            <td>${utils.escapeHtml(w.batchNo || '-')} <div class="small text-muted">${utils.escapeHtml(w.department)}</div></td>
            <td class="fw-semibold">${utils.escapeHtml(w.materialName)}</td>
            <td class="fw-bold">${utils.formatNumber(w.qty)}</td>
            <td>${utils.escapeHtml(w.reason)}<div class="small text-muted">By ${utils.escapeHtml(w.reportedBy)}</div></td>
            <td>${utils.renderStatusBadge(w.status)}</td>
          </tr>
        `).join('');
      }
      document.getElementById('wstCountLabel').textContent = `Showing ${filtered.length} of ${db.wastageRecords.length} records`;
    }

    // Tab switching
    document.querySelectorAll('[data-wst-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('[data-wst-tab]').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeTab = tab.getAttribute('data-wst-tab');
        render();
      });
    });

    document.getElementById('addWstBtn').addEventListener('click', () => {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(document.getElementById('wstMatInput'), db.materials.map(m => ({ value: m.id, label: `${m.name} (${m.unit})` })), null);
      utils.populateSelect(document.getElementById('wstDeptInput'), db.departments.map(d => d.name), null, user.department);
      utils.openModal('wastageModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const type = document.getElementById('wstTypeInput').value;
      const matId = document.getElementById('wstMatInput').value;
      const mat = db.materials.find(m => m.id === matId);
      const qty = Number(document.getElementById('wstQtyInput').value);

      if (type === 'Return' && mat) {
        mat.stock = Number(mat.stock) + qty;
        window.MTLData.syncStatuses(db);
      }

      const rec = {
        id: 'WST-2026-' + String(db.wastageRecords.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        type,
        batchNo: document.getElementById('wstBatchInput').value.trim().toUpperCase() || 'GENERAL',
        department: document.getElementById('wstDeptInput').value,
        materialId: matId,
        materialName: mat ? mat.name : 'Material',
        qty,
        reason: document.getElementById('wstReasonInput').value.trim(),
        reportedBy: user.name,
        status: type === 'Return' ? 'Returned' : 'Approved'
      };
      db.wastageRecords.unshift(rec);
      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Wastage & Returns', `Logged ${rec.id}`, `${type} of ${qty} ${rec.materialName}: ${rec.reason}`);
      window.MTLApp.refreshAlertBadges();
      utils.closeModal('wastageModal');
      utils.showToast(`${type} record ${rec.id} saved.`, 'success');
      render();
    });

    utils.bindTableControls({ searchInputId: 'wstSearch', onChange: render });
    render();
  }

  return {
    initProduction,
    initWastage
  };
})();
