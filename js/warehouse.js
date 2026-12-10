/**
 * MTL Inventory Management System - Warehouse, Barcode & Stock Transfer Modules
 */

window.MTLWarehouse = (function () {
  'use strict';

  /* ------------------------------------------------------------------------
   * 1. Warehouse Management (warehouse.html)
   * ------------------------------------------------------------------------ */
  function initWarehouses() {
    const utils = window.MTLUtils;
    const form = document.getElementById('whForm');
    let editingId = null;

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('whSearch')?.value || '').toLowerCase();
      const filtered = db.warehouses.filter(w => {
        return !q || [w.code, w.name, w.zone, w.bin, w.manager].some(v => String(v).toLowerCase().includes(q));
      });

      const tbody = document.getElementById('whTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty-state"><i class="bi bi-houses"></i>No warehouses found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(w => {
          const pct = Math.min(100, Math.round((Number(w.occupied) / Math.max(1, Number(w.capacity))) * 100));
          return `
            <tr>
              <td class="fw-semibold">${utils.escapeHtml(w.code)}</td>
              <td><div class="fw-semibold">${utils.escapeHtml(w.name)}</div><div class="small text-muted">${utils.escapeHtml(w.zone)}</div></td>
              <td><span class="badge bg-light text-dark border">${utils.escapeHtml(w.bin)}</span></td>
              <td>
                <div class="d-flex align-items-center gap-2">
                  <div class="progress flex-grow-1" style="height:8px;min-width:90px;">
                    <div class="progress-bar ${pct > 85 ? 'bg-danger' : pct > 65 ? 'bg-warning' : 'bg-primary'}" style="width:${pct}%"></div>
                  </div>
                  <span class="small fw-semibold">${pct}%</span>
                </div>
                <div class="small text-muted">${utils.formatNumber(w.occupied)} / ${utils.formatNumber(w.capacity)} slots</div>
              </td>
              <td>${utils.escapeHtml(w.manager)}</td>
              <td>${utils.renderStatusBadge(w.status)}</td>
              <td>
                <div class="table-actions">
                  <button class="btn btn-outline-primary btn-icon-sm" data-edit-wh="${w.id}"><i class="bi bi-pencil"></i></button>
                  <button class="btn btn-outline-danger btn-icon-sm" data-del-wh="${w.id}"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
          `;
        }).join('');
      }
      document.getElementById('whCountLabel').textContent = `Showing ${filtered.length} of ${db.warehouses.length} warehouses`;

      tbody.querySelectorAll('[data-edit-wh]').forEach(btn => {
        btn.addEventListener('click', () => {
          const w = db.warehouses.find(x => x.id === btn.getAttribute('data-edit-wh'));
          if (!w) return;
          editingId = w.id;
          document.getElementById('whModalTitle').textContent = 'Edit Warehouse Zone';
          document.getElementById('whCodeInput').value = w.code;
          document.getElementById('whNameInput').value = w.name;
          document.getElementById('whZoneInput').value = w.zone;
          document.getElementById('whBinInput').value = w.bin;
          document.getElementById('whCapInput').value = w.capacity;
          document.getElementById('whOccInput').value = w.occupied;
          document.getElementById('whMgrInput').value = w.manager;
          document.getElementById('whStatusInput').value = w.status;
          utils.openModal('whModal');
        });
      });

      tbody.querySelectorAll('[data-del-wh]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-del-wh');
          if (!confirm(`Delete warehouse ${id}?`)) return;
          const cur = window.MTLData.getDB();
          cur.warehouses = cur.warehouses.filter(x => x.id !== id);
          window.MTLData.saveDB(cur);
          window.MTLData.logAudit('Warehouse', `Deleted ${id}`, `Removed warehouse record`);
          utils.showToast('Warehouse removed.', 'warning');
          render();
        });
      });
    }

    document.getElementById('addWhBtn').addEventListener('click', () => {
      editingId = null;
      form.reset();
      form.classList.remove('was-validated');
      document.getElementById('whModalTitle').textContent = 'Add Warehouse Zone';
      utils.openModal('whModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const payload = {
        code: document.getElementById('whCodeInput').value.trim().toUpperCase(),
        name: document.getElementById('whNameInput').value.trim(),
        zone: document.getElementById('whZoneInput').value.trim(),
        bin: document.getElementById('whBinInput').value.trim(),
        capacity: Number(document.getElementById('whCapInput').value),
        occupied: Number(document.getElementById('whOccInput').value),
        manager: document.getElementById('whMgrInput').value.trim(),
        status: document.getElementById('whStatusInput').value
      };

      if (editingId) {
        const idx = db.warehouses.findIndex(w => w.id === editingId);
        if (idx > -1) db.warehouses[idx] = { ...db.warehouses[idx], ...payload };
        window.MTLData.logAudit('Warehouse', `Updated ${editingId}`, payload.name);
      } else {
        const newId = window.MTLData.nextId('WH', db.warehouses);
        db.warehouses.unshift({ id: newId, ...payload });
        window.MTLData.logAudit('Warehouse', `Created ${newId}`, payload.name);
      }
      window.MTLData.saveDB(db);
      utils.closeModal('whModal');
      utils.showToast('Warehouse saved successfully.', 'success');
      render();
    });

    utils.bindTableControls({ searchInputId: 'whSearch', onChange: render });
    render();
  }

  /* ------------------------------------------------------------------------
   * 2. Barcode Management & Label Printing (barcode.html)
   * ------------------------------------------------------------------------ */
  function initBarcodes() {
    const utils = window.MTLUtils;

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('barcodeSearch')?.value || '').toLowerCase();
      const filtered = db.materials.filter(m => {
        return !q || [m.sku, m.name, m.barcode, m.category].some(v => String(v).toLowerCase().includes(q));
      });

      const grid = document.getElementById('barcodeGrid');
      if (!filtered.length) {
        grid.innerHTML = `<div class="col-12 table-empty-state"><i class="bi bi-upc-scan"></i>No materials match your search.</div>`;
      } else {
        grid.innerHTML = filtered.map(m => `
          <div class="col-md-6 col-xl-4">
            <div class="barcode-card h-100 d-flex flex-column justify-content-between">
              <div>
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="badge bg-primary-subtle text-primary">${utils.escapeHtml(m.sku)}</span>
                  <span class="small text-muted">Bin: ${utils.escapeHtml(m.bin || 'A-01')}</span>
                </div>
                <div class="fw-bold text-dark mb-1">${utils.escapeHtml(m.name)}</div>
                <div class="small text-muted mb-2">${utils.escapeHtml(m.warehouse)}</div>
              </div>
              <div class="my-2">${utils.generateBarcodeSVG(m.barcode || m.sku, m.sku)}</div>
              <div class="d-flex justify-content-between align-items-center pt-2 border-top small no-print">
                <span>Stock: <strong>${m.stock} ${utils.escapeHtml(m.unit)}</strong></span>
                <button class="btn btn-sm btn-outline-secondary" data-regen-barcode="${m.id}"><i class="bi bi-arrow-repeat me-1"></i>Regenerate</button>
              </div>
            </div>
          </div>
        `).join('');

        grid.querySelectorAll('[data-regen-barcode]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-regen-barcode');
            const cur = window.MTLData.getDB();
            const mat = cur.materials.find(x => x.id === id);
            if (mat) {
              mat.barcode = '890101' + Math.floor(100000 + Math.random() * 899999);
              window.MTLData.saveDB(cur);
              window.MTLData.logAudit('Barcode', `Regenerated Barcode`, `${mat.sku}: ${mat.barcode}`);
              utils.showToast(`New barcode assigned to ${mat.sku}.`, 'success');
              render();
            }
          });
        });
      }
    }

    // Barcode Scan Simulator
    const scanForm = document.getElementById('barcodeScanForm');
    if (scanForm) {
      scanForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('barcodeScanInput').value.trim().toLowerCase();
        const db = window.MTLData.getDB();
        const found = db.materials.find(m => String(m.barcode).toLowerCase() === code || String(m.sku).toLowerCase() === code);
        const resBox = document.getElementById('barcodeScanResult');
        if (!found) {
          resBox.innerHTML = `<div class="alert alert-danger py-2 mb-0 small">No material found for barcode/SKU <strong>${utils.escapeHtml(code)}</strong>.</div>`;
        } else {
          resBox.innerHTML = `
            <div class="alert alert-success py-2 mb-0 small d-flex justify-content-between align-items-center">
              <span><strong>${utils.escapeHtml(found.name)}</strong> (${utils.escapeHtml(found.sku)}) &bull; Stock: <strong>${found.stock} ${utils.escapeHtml(found.unit)}</strong> &bull; Bin: ${utils.escapeHtml(found.bin)}</span>
              ${utils.renderStatusBadge(window.MTLData.computeMaterialStatus(found))}
            </div>
          `;
        }
      });
    }

    utils.bindTableControls({ searchInputId: 'barcodeSearch', onChange: render });
    render();
  }

  /* ------------------------------------------------------------------------
   * 3. Stock Transfers (transfers.html)
   * ------------------------------------------------------------------------ */
  function initTransfers() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('transferForm');

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('trfSearch')?.value || '').toLowerCase();
      const st = document.getElementById('trfStatusFilter')?.value || '';

      const filtered = db.transfers.filter(t => {
        const matchQ = !q || [t.id, t.materialName, t.fromWarehouse, t.toWarehouse, t.requestedBy].some(v => String(v).toLowerCase().includes(q));
        const matchS = !st || t.status === st;
        return matchQ && matchS;
      });

      const tbody = document.getElementById('trfTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="7" class="table-empty-state"><i class="bi bi-arrow-left-right"></i>No stock transfers found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(t => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(t.id)}<div class="small text-muted">${utils.escapeHtml(t.date)}</div></td>
            <td class="fw-semibold">${utils.escapeHtml(t.materialName)}</td>
            <td class="fw-bold">${utils.formatNumber(t.qty)}</td>
            <td>${utils.escapeHtml(t.fromWarehouse)}</td>
            <td>${utils.escapeHtml(t.toWarehouse)}</td>
            <td>${utils.renderStatusBadge(t.status)}</td>
            <td>
              ${t.status === 'In Transit'
                ? `<button class="btn btn-sm btn-success" data-complete-trf="${t.id}">Mark Received</button>`
                : `<span class="text-muted small">Completed</span>`}
            </td>
          </tr>
        `).join('');
      }
      document.getElementById('trfCountLabel').textContent = `Showing ${filtered.length} of ${db.transfers.length} transfers`;

      tbody.querySelectorAll('[data-complete-trf]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-complete-trf');
          const cur = window.MTLData.getDB();
          const trf = cur.transfers.find(x => x.id === id);
          if (trf) {
            trf.status = 'Completed';
            window.MTLData.saveDB(cur);
            window.MTLData.logAudit('Stock Transfer', `Completed ${trf.id}`, `Received ${trf.qty} ${trf.materialName} at ${trf.toWarehouse}`);
            utils.showToast(`Transfer ${trf.id} completed.`, 'success');
            render();
          }
        });
      });
    }

    document.getElementById('addTrfBtn').addEventListener('click', () => {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(document.getElementById('trfMatInput'), db.materials.map(m => ({ value: m.id, label: `${m.name} (Stock: ${m.stock})` })), null);
      utils.populateSelect(document.getElementById('trfFromInput'), db.warehouses.map(w => w.name), null, db.warehouses[0]?.name);
      utils.populateSelect(document.getElementById('trfToInput'), db.warehouses.map(w => w.name), null, db.warehouses[1]?.name);
      utils.openModal('trfModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const fromWh = document.getElementById('trfFromInput').value;
      const toWh = document.getElementById('trfToInput').value;
      if (fromWh === toWh) {
        utils.showToast('Source and destination warehouses must be different.', 'warning');
        return;
      }
      const db = window.MTLData.getDB();
      const matId = document.getElementById('trfMatInput').value;
      const mat = db.materials.find(m => m.id === matId);
      const qty = Number(document.getElementById('trfQtyInput').value);

      const newTrf = {
        id: 'TRF-2026-' + String(db.transfers.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        materialId: matId,
        materialName: mat ? mat.name : 'Material',
        qty,
        fromWarehouse: fromWh,
        toWarehouse: toWh,
        requestedBy: user.name,
        status: 'In Transit'
      };
      db.transfers.unshift(newTrf);
      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Stock Transfer', `Initiated ${newTrf.id}`, `Moving ${qty} ${newTrf.materialName} from ${fromWh} to ${toWh}`);
      utils.closeModal('trfModal');
      utils.showToast(`Transfer ${newTrf.id} dispatched.`, 'success');
      render();
    });

    utils.bindTableControls({
      searchInputId: 'trfSearch',
      filterIds: ['trfStatusFilter'],
      onChange: render
    });
    render();
  }

  return {
    initWarehouses,
    initBarcodes,
    initTransfers
  };
})();
