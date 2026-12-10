/**
 * MTL Inventory Management System - Procurement & Quality Control Pipeline
 * Covers Material Requests (PR), Purchase Orders (PO), Goods Receipt Notes (GRN),
 * and Quality Control (QC) Inspections.
 */

window.MTLPurchase = (function () {
  'use strict';

  /* ------------------------------------------------------------------------
   * 1. Material Requests / Purchase Requisitions (purchase-requisition.html)
   * ------------------------------------------------------------------------ */
  function initRequisitions() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('prForm');

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('prSearch')?.value || '').toLowerCase();
      const statusFilter = document.getElementById('prStatusFilter')?.value || '';
      const deptFilter = document.getElementById('prDeptFilter')?.value || '';

      const dSel = document.getElementById('prDeptFilter');
      if (dSel && dSel.options.length <= 1) {
        utils.populateSelect(dSel, db.departments.map(d => d.name), 'All Departments');
      }

      const filtered = db.requisitions.filter(r => {
        const matchQ = !q || [r.id, r.requestedBy, r.department, r.materialName, r.purpose].some(v => String(v).toLowerCase().includes(q));
        const matchS = !statusFilter || r.status === statusFilter;
        const matchD = !deptFilter || r.department === deptFilter;
        return matchQ && matchS && matchD;
      });

      const tbody = document.getElementById('prTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="table-empty-state"><i class="bi bi-file-earmark-x"></i>No material requests found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(r => {
          const mat = db.materials.find(m => m.id === r.materialId);
          const avail = mat ? mat.stock : 0;
          const unit = mat ? mat.unit : 'Units';

          let actionBtns = '';
          if (r.status === 'Pending Dept Approval') {
            actionBtns = `
              <button class="btn btn-sm btn-success" data-pr-action="approve" data-id="${r.id}" title="Dept Manager Approve"><i class="bi bi-check-lg"></i> Approve</button>
              <button class="btn btn-sm btn-outline-danger" data-pr-action="reject" data-id="${r.id}" title="Reject"><i class="bi bi-x-lg"></i></button>
            `;
          } else if (r.status === 'Dept Approved') {
            actionBtns = `
              <button class="btn btn-sm btn-primary" data-pr-action="check-stock" data-id="${r.id}"><i class="bi bi-search me-1"></i>Check Stock</button>
            `;
          } else if (r.status === 'Ready for Issue') {
            actionBtns = `<a href="stock-out.html" class="btn btn-sm btn-outline-success"><i class="bi bi-box-arrow-up me-1"></i>Issue Stock</a>`;
          } else if (r.status === 'Purchase Required') {
            actionBtns = `<a href="purchase-order.html?req=${encodeURIComponent(r.id)}" class="btn btn-sm btn-warning text-dark fw-semibold"><i class="bi bi-cart-plus me-1"></i>Create PO</a>`;
          } else {
            actionBtns = `<span class="text-muted small">No pending action</span>`;
          }

          return `
            <tr>
              <td class="fw-semibold">${utils.escapeHtml(r.id)}<div class="small text-muted">${utils.escapeHtml(r.date)}</div></td>
              <td><div class="fw-semibold">${utils.escapeHtml(r.requestedBy)}</div><div class="small text-muted">${utils.escapeHtml(r.department)}</div></td>
              <td><div class="fw-semibold">${utils.escapeHtml(r.materialName)}</div><div class="small text-muted">${utils.escapeHtml(r.purpose)}</div></td>
              <td class="fw-semibold">${utils.formatNumber(r.qty)} ${utils.escapeHtml(unit)}</td>
              <td><span class="small ${avail >= r.qty ? 'text-success fw-semibold' : 'text-danger fw-semibold'}">${utils.formatNumber(avail)} ${utils.escapeHtml(unit)}</span></td>
              <td><span class="badge ${r.priority === 'Urgent' ? 'bg-danger' : r.priority === 'High' ? 'bg-warning text-dark' : 'bg-light text-dark border'}">${utils.escapeHtml(r.priority)}</span></td>
              <td>${utils.renderStatusBadge(r.status)}<div class="small text-muted mt-1">${utils.escapeHtml(r.remarks || '')}</div></td>
              <td><div class="d-flex flex-wrap gap-1">${actionBtns}</div></td>
            </tr>
          `;
        }).join('');
      }

      document.getElementById('prCountLabel').textContent = `Showing ${filtered.length} of ${db.requisitions.length} requisitions`;

      tbody.querySelectorAll('[data-pr-action]').forEach(btn => {
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-pr-action');
          const id = btn.getAttribute('data-id');
          handleRequisitionAction(id, action);
        });
      });
    }

    function handleRequisitionAction(id, action) {
      const db = window.MTLData.getDB();
      const req = db.requisitions.find(r => r.id === id);
      if (!req) return;

      if (action === 'approve') {
        req.status = 'Dept Approved';
        req.remarks = `Approved by ${user.name} (${user.role})`;
        window.MTLData.saveDB(db);
        window.MTLData.logAudit('Material Request', `Approved ${req.id}`, `${req.qty} of ${req.materialName} approved for ${req.department}`);
        utils.showToast(`${req.id} approved. Ready for Inventory Manager stock check.`, 'success');
      } else if (action === 'reject') {
        req.status = 'Rejected';
        req.remarks = `Rejected by ${user.name}`;
        window.MTLData.saveDB(db);
        window.MTLData.logAudit('Material Request', `Rejected ${req.id}`, `Requisition rejected by ${user.name}`);
        utils.showToast(`${req.id} rejected.`, 'warning');
      } else if (action === 'check-stock') {
        const mat = db.materials.find(m => m.id === req.materialId);
        const stock = mat ? Number(mat.stock) : 0;
        if (stock >= Number(req.qty)) {
          req.status = 'Ready for Issue';
          req.remarks = `Stock available (${stock}). Cleared for Warehouse Stock-Out.`;
          utils.showToast(`Stock available (${stock})! Routed to Warehouse Stock-Out.`, 'success');
        } else {
          req.status = 'Purchase Required';
          req.remarks = `Stock (${stock}) < Requested (${req.qty}). Routed to Purchase Officer.`;
          utils.showToast(`Insufficient stock (${stock}/${req.qty}). Routed to Purchase Order.`, 'warning');
        }
        window.MTLData.saveDB(db);
        window.MTLData.logAudit('Material Request', `Stock Check ${req.id}`, req.remarks);
      }
      render();
    }

    document.getElementById('addPrBtn').addEventListener('click', () => {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(
        document.getElementById('prMatInput'),
        db.materials.map(m => ({ value: m.id, label: `${m.name} (Stock: ${m.stock} ${m.unit})` })),
        null
      );
      utils.populateSelect(
        document.getElementById('prDeptInput'),
        db.departments.map(d => d.name),
        null,
        user.department
      );
      utils.openModal('prModal');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const matId = document.getElementById('prMatInput').value;
      const mat = db.materials.find(m => m.id === matId);
      const newReq = {
        id: 'PR-2026-' + String(db.requisitions.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        requestedBy: user.name,
        department: document.getElementById('prDeptInput').value,
        materialId: matId,
        materialName: mat ? mat.name : 'Material',
        qty: Number(document.getElementById('prQtyInput').value),
        priority: document.getElementById('prPriorityInput').value,
        purpose: document.getElementById('prPurposeInput').value.trim(),
        status: 'Pending Dept Approval',
        remarks: 'Awaiting Department Manager approval'
      };
      db.requisitions.unshift(newReq);
      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Material Request', `Created ${newReq.id}`, `Requested ${newReq.qty} of ${newReq.materialName}`);
      utils.closeModal('prModal');
      utils.showToast(`Material Request ${newReq.id} submitted.`, 'success');
      render();
    });

    utils.bindTableControls({
      searchInputId: 'prSearch',
      filterIds: ['prStatusFilter', 'prDeptFilter'],
      onChange: render
    });
    render();
  }

  /* ------------------------------------------------------------------------
   * 2. Purchase Orders (purchase-order.html)
   * ------------------------------------------------------------------------ */
  function initPurchaseOrders() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('poForm');

    function openPOModal(reqObj = null) {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      utils.populateSelect(
        document.getElementById('poSupInput'),
        db.suppliers.map(s => ({ value: s.id, label: `${s.name} (${s.city})` })),
        null
      );
      utils.populateSelect(
        document.getElementById('poMatInput'),
        db.materials.map(m => ({ value: m.id, label: `${m.name} (₹${m.unitPrice}/${m.unit})` })),
        null
      );
      document.getElementById('poExpectedInput').value = utils.todayISO();

      if (reqObj) {
        const mat = db.materials.find(m => m.id === reqObj.materialId);
        const sup = mat ? db.suppliers.find(s => s.name === mat.supplier) : null;
        document.getElementById('poReqIdInput').value = reqObj.id;
        document.getElementById('poMatInput').value = reqObj.materialId;
        if (sup) document.getElementById('poSupInput').value = sup.id;
        const shortfall = mat ? Math.max(reqObj.qty - mat.stock, reqObj.qty) : reqObj.qty;
        document.getElementById('poQtyInput').value = shortfall;
        document.getElementById('poPriceInput').value = mat ? mat.unitPrice : 100;
      } else {
        document.getElementById('poReqIdInput').value = '';
        const firstMat = db.materials[0];
        if (firstMat) document.getElementById('poPriceInput').value = firstMat.unitPrice;
      }
      utils.openModal('poModal');
    }

    document.getElementById('poMatInput').addEventListener('change', (e) => {
      const db = window.MTLData.getDB();
      const mat = db.materials.find(m => m.id === e.target.value);
      if (mat) document.getElementById('poPriceInput').value = mat.unitPrice;
    });

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('poSearch')?.value || '').toLowerCase();
      const stFilter = document.getElementById('poStatusFilter')?.value || '';

      // Shortfall Requisitions waiting for PO
      const pendingPRs = db.requisitions.filter(r => r.status === 'Purchase Required');
      const banner = document.getElementById('poPendingReqContainer');
      if (banner) {
        if (!pendingPRs.length) {
          banner.innerHTML = `<div class="text-muted small">All shortfall requisitions have been converted into Purchase Orders.</div>`;
        } else {
          banner.innerHTML = pendingPRs.map(r => `
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 mb-2 bg-warning-subtle border border-warning rounded">
              <div class="small">
                <strong>${utils.escapeHtml(r.id)}</strong> &bull; ${utils.escapeHtml(r.materialName)} (Qty: <strong>${r.qty}</strong>) for <strong>${utils.escapeHtml(r.department)}</strong>
              </div>
              <button class="btn btn-sm btn-primary" data-convert-req="${r.id}"><i class="bi bi-cart-plus me-1"></i>Convert to PO</button>
            </div>
          `).join('');
          banner.querySelectorAll('[data-convert-req]').forEach(btn => {
            btn.addEventListener('click', () => {
              const req = db.requisitions.find(r => r.id === btn.getAttribute('data-convert-req'));
              if (req) openPOModal(req);
            });
          });
        }
      }

      const filtered = db.purchaseOrders.filter(p => {
        const matchQ = !q || [p.id, p.supplierName, p.materialName, p.requisitionId].some(v => String(v || '').toLowerCase().includes(q));
        const matchS = !stFilter || p.status === stFilter;
        return matchQ && matchS;
      });

      const tbody = document.getElementById('poTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="table-empty-state"><i class="bi bi-cart-x"></i>No purchase orders found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(p => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(p.id)}<div class="small text-muted">${utils.escapeHtml(p.date)}</div></td>
            <td>${p.requisitionId ? `<span class="badge bg-light text-dark border">${utils.escapeHtml(p.requisitionId)}</span>` : '<span class="text-muted small">Direct PO</span>'}</td>
            <td class="fw-semibold">${utils.escapeHtml(p.supplierName)}</td>
            <td>${utils.escapeHtml(p.materialName)}</td>
            <td class="fw-semibold">${utils.formatNumber(p.qty)}</td>
            <td class="fw-semibold">${utils.formatCurrency(p.totalAmount)}</td>
            <td>${utils.renderStatusBadge(p.status)}</td>
            <td>
              <div class="table-actions">
                ${p.status === 'Draft' ? `<button class="btn btn-sm btn-primary" data-po-approve="${p.id}">Issue PO</button>` : ''}
                ${p.status === 'Ordered' ? `<a href="grn.html" class="btn btn-sm btn-outline-success">Receive GRN</a>` : ''}
              </div>
            </td>
          </tr>
        `).join('');
      }

      document.getElementById('poCountLabel').textContent = `Showing ${filtered.length} of ${db.purchaseOrders.length} purchase orders`;

      tbody.querySelectorAll('[data-po-approve]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-po-approve');
          const cur = window.MTLData.getDB();
          const po = cur.purchaseOrders.find(x => x.id === id);
          if (po) {
            po.status = 'Ordered';
            window.MTLData.saveDB(cur);
            window.MTLData.logAudit('Purchase Order', `Issued ${po.id}`, `Sent PO to ${po.supplierName} for ${po.qty} ${po.materialName}`);
            utils.showToast(`${po.id} issued to supplier.`, 'success');
            render();
          }
        });
      });
    }

    document.getElementById('addPoBtn').addEventListener('click', () => openPOModal(null));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const supId = document.getElementById('poSupInput').value;
      const matId = document.getElementById('poMatInput').value;
      const sup = db.suppliers.find(s => s.id === supId);
      const mat = db.materials.find(m => m.id === matId);
      const qty = Number(document.getElementById('poQtyInput').value);
      const price = Number(document.getElementById('poPriceInput').value);
      const reqId = document.getElementById('poReqIdInput').value.trim();

      const newPO = {
        id: 'PO-2026-' + String(db.purchaseOrders.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        requisitionId: reqId,
        supplierId: supId,
        supplierName: sup ? sup.name : 'Supplier',
        materialId: matId,
        materialName: mat ? mat.name : 'Material',
        qty,
        unitPrice: price,
        totalAmount: qty * price,
        expectedDate: document.getElementById('poExpectedInput').value,
        status: document.getElementById('poStatusInput').value,
        createdBy: user.name
      };
      db.purchaseOrders.unshift(newPO);

      if (reqId) {
        const req = db.requisitions.find(r => r.id === reqId);
        if (req) {
          req.status = 'Ordered';
          req.remarks = `PO ${newPO.id} created by ${user.name}`;
        }
      }

      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Purchase Order', `Created ${newPO.id}`, `Ordered ${qty} ${newPO.materialName} from ${newPO.supplierName}`);
      utils.closeModal('poModal');
      utils.showToast(`Purchase Order ${newPO.id} created.`, 'success');
      render();
    });

    utils.bindTableControls({
      searchInputId: 'poSearch',
      filterIds: ['poStatusFilter'],
      onChange: render
    });
    render();

    // Auto-open modal if navigated from requisition ?req=...
    const params = new URLSearchParams(window.location.search);
    const reqParam = params.get('req');
    if (reqParam) {
      const db = window.MTLData.getDB();
      const found = db.requisitions.find(r => r.id === reqParam);
      if (found) openPOModal(found);
    }
  }

  /* ------------------------------------------------------------------------
   * 3. Goods Receipt Note - GRN (grn.html)
   * ------------------------------------------------------------------------ */
  function initGRN() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('grnForm');

    function openGrnModal(poId = '') {
      const db = window.MTLData.getDB();
      form.reset();
      form.classList.remove('was-validated');
      const orderedPOs = db.purchaseOrders.filter(p => p.status === 'Ordered');
      utils.populateSelect(
        document.getElementById('grnPoInput'),
        orderedPOs.map(p => ({ value: p.id, label: `${p.id} — ${p.materialName} (${p.qty})` })),
        orderedPOs.length ? 'Select Ordered PO...' : 'No Ordered POs Available',
        poId
      );
      utils.populateSelect(document.getElementById('grnWhInput'), db.warehouses.map(w => w.name), null);

      const syncPoQty = () => {
        const po = db.purchaseOrders.find(p => p.id === document.getElementById('grnPoInput').value);
        if (po) document.getElementById('grnReceivedQtyInput').value = po.qty;
      };
      document.getElementById('grnPoInput').onchange = syncPoQty;
      if (poId) syncPoQty();
      utils.openModal('grnModal');
    }

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('grnSearch')?.value || '').toLowerCase();
      const st = document.getElementById('grnStatusFilter')?.value || '';

      const orderedPOs = db.purchaseOrders.filter(p => p.status === 'Ordered');
      const queueDiv = document.getElementById('grnPendingPOs');
      if (queueDiv) {
        queueDiv.innerHTML = orderedPOs.length
          ? orderedPOs.map(p => `
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 mb-2 bg-primary-subtle border border-primary-subtle rounded">
                <div class="small"><strong>${utils.escapeHtml(p.id)}</strong> &bull; ${utils.escapeHtml(p.materialName)} (${p.qty} units) from <strong>${utils.escapeHtml(p.supplierName)}</strong></div>
                <button class="btn btn-sm btn-primary" data-receive-po="${p.id}"><i class="bi bi-clipboard-check me-1"></i>Create GRN</button>
              </div>
            `).join('')
          : `<div class="text-muted small">No pending Purchase Orders awaiting warehouse receipt.</div>`;

        queueDiv.querySelectorAll('[data-receive-po]').forEach(b => {
          b.addEventListener('click', () => openGrnModal(b.getAttribute('data-receive-po')));
        });
      }

      const filtered = db.grns.filter(g => {
        const matchQ = !q || [g.id, g.poId, g.supplierName, g.materialName, g.invoiceNo].some(v => String(v).toLowerCase().includes(q));
        const matchS = !st || g.status === st;
        return matchQ && matchS;
      });

      const tbody = document.getElementById('grnTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="table-empty-state"><i class="bi bi-clipboard-x"></i>No GRN records found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(g => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(g.id)}<div class="small text-muted">${utils.escapeHtml(g.date)}</div></td>
            <td><span class="badge bg-light text-dark border">${utils.escapeHtml(g.poId)}</span></td>
            <td>${utils.escapeHtml(g.supplierName)}</td>
            <td>${utils.escapeHtml(g.materialName)}</td>
            <td>${utils.formatNumber(g.receivedQty)} / ${utils.formatNumber(g.orderedQty)}</td>
            <td>${utils.escapeHtml(g.invoiceNo)}</td>
            <td>${utils.renderStatusBadge(g.status)}</td>
            <td>
              ${g.status === 'Pending QC'
                ? `<a href="quality-control.html" class="btn btn-sm btn-warning text-dark fw-semibold">Inspect QC</a>`
                : g.status === 'QC Completed'
                  ? `<a href="stock-in.html" class="btn btn-sm btn-success">Post Stock-In</a>`
                  : `<span class="text-muted small">Completed</span>`}
            </td>
          </tr>
        `).join('');
      }
      document.getElementById('grnCountLabel').textContent = `Showing ${filtered.length} of ${db.grns.length} GRNs`;
    }

    document.getElementById('addGrnBtn').addEventListener('click', () => openGrnModal(''));

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const poId = document.getElementById('grnPoInput').value;
      const po = db.purchaseOrders.find(p => p.id === poId);
      if (!po) {
        utils.showToast('Please select a valid Ordered Purchase Order.', 'warning');
        return;
      }

      const recQty = Number(document.getElementById('grnReceivedQtyInput').value);
      const newGRN = {
        id: 'GRN-2026-' + String(db.grns.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        poId: po.id,
        supplierName: po.supplierName,
        materialId: po.materialId,
        materialName: po.materialName,
        orderedQty: po.qty,
        receivedQty: recQty,
        invoiceNo: document.getElementById('grnInvoiceInput').value.trim(),
        warehouse: document.getElementById('grnWhInput').value,
        receivedBy: user.name,
        status: 'Pending QC'
      };
      db.grns.unshift(newGRN);
      po.status = 'Completed';

      window.MTLData.saveDB(db);
      window.MTLData.logAudit('GRN', `Created ${newGRN.id}`, `Received ${recQty} of ${po.materialName} against ${po.id}`);
      utils.closeModal('grnModal');
      utils.showToast(`${newGRN.id} created and sent to Quality Control.`, 'success');
      render();
    });

    utils.bindTableControls({
      searchInputId: 'grnSearch',
      filterIds: ['grnStatusFilter'],
      onChange: render
    });
    render();
  }

  /* ------------------------------------------------------------------------
   * 4. Quality Control Inspection (quality-control.html)
   * ------------------------------------------------------------------------ */
  function initQC() {
    const utils = window.MTLUtils;
    const user = window.MTLAuth.getCurrentUser();
    const form = document.getElementById('qcForm');

    function openQcModal(grnId) {
      const db = window.MTLData.getDB();
      const grn = db.grns.find(g => g.id === grnId);
      if (!grn) return;
      form.reset();
      form.classList.remove('was-validated');
      document.getElementById('qcGrnIdInput').value = grn.id;
      document.getElementById('qcMaterialLabel').value = `${grn.materialName} (Received: ${grn.receivedQty})`;
      document.getElementById('qcApprovedQtyInput').value = grn.receivedQty;
      document.getElementById('qcApprovedQtyInput').max = grn.receivedQty;
      document.getElementById('qcRejectedQtyInput').value = 0;
      utils.openModal('qcModal');
    }

    document.getElementById('qcApprovedQtyInput').addEventListener('input', () => {
      const db = window.MTLData.getDB();
      const grn = db.grns.find(g => g.id === document.getElementById('qcGrnIdInput').value);
      if (!grn) return;
      const app = Math.min(Number(document.getElementById('qcApprovedQtyInput').value || 0), grn.receivedQty);
      document.getElementById('qcRejectedQtyInput').value = Math.max(0, grn.receivedQty - app);
    });

    function render() {
      const db = window.MTLData.getDB();
      const q = (document.getElementById('qcSearch')?.value || '').toLowerCase();

      const pending = db.grns.filter(g => g.status === 'Pending QC');
      const queueDiv = document.getElementById('qcPendingQueue');
      if (queueDiv) {
        queueDiv.innerHTML = pending.length
          ? pending.map(g => `
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-2 mb-2 bg-warning-subtle border border-warning rounded">
                <div class="small"><strong>${utils.escapeHtml(g.id)}</strong> (${utils.escapeHtml(g.poId)}) &bull; ${utils.escapeHtml(g.materialName)} &mdash; Received: <strong>${g.receivedQty}</strong></div>
                <button class="btn btn-sm btn-primary" data-inspect-grn="${g.id}"><i class="bi bi-shield-check me-1"></i>Perform QC Inspection</button>
              </div>
            `).join('')
          : `<div class="text-muted small">No GRNs pending Quality Control inspection.</div>`;

        queueDiv.querySelectorAll('[data-inspect-grn]').forEach(btn => {
          btn.addEventListener('click', () => openQcModal(btn.getAttribute('data-inspect-grn')));
        });
      }

      const filtered = db.qcRecords.filter(c => {
        return !q || [c.id, c.grnId, c.materialName, c.inspector, c.remarks].some(v => String(v).toLowerCase().includes(q));
      });

      const tbody = document.getElementById('qcTableBody');
      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="8" class="table-empty-state"><i class="bi bi-shield-x"></i>No QC records found.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(c => `
          <tr>
            <td class="fw-semibold">${utils.escapeHtml(c.id)}<div class="small text-muted">${utils.escapeHtml(c.date)}</div></td>
            <td><span class="badge bg-light text-dark border">${utils.escapeHtml(c.grnId)}</span></td>
            <td>${utils.escapeHtml(c.materialName)}</td>
            <td>${utils.formatNumber(c.inspectedQty)}</td>
            <td class="text-success fw-semibold">${utils.formatNumber(c.approvedQty)}</td>
            <td class="text-danger fw-semibold">${utils.formatNumber(c.rejectedQty)}</td>
            <td>${utils.escapeHtml(c.inspector)}</td>
            <td>${utils.renderStatusBadge(c.status)}<div class="small text-muted">${utils.escapeHtml(c.remarks)}</div></td>
          </tr>
        `).join('');
      }
      document.getElementById('qcCountLabel').textContent = `Showing ${filtered.length} of ${db.qcRecords.length} QC inspections`;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!utils.validateForm(form)) return;
      const db = window.MTLData.getDB();
      const grnId = document.getElementById('qcGrnIdInput').value;
      const grn = db.grns.find(g => g.id === grnId);
      if (!grn) return;

      const appQty = Number(document.getElementById('qcApprovedQtyInput').value);
      const rejQty = Number(document.getElementById('qcRejectedQtyInput').value);
      if (appQty + rejQty > grn.receivedQty) {
        utils.showToast('Approved + Rejected cannot exceed received quantity.', 'danger');
        return;
      }

      const status = appQty === 0 ? 'Rejected' : rejQty > 0 ? 'Partial' : 'Approved';
      const newQC = {
        id: 'QC-2026-' + String(db.qcRecords.length + 1).padStart(3, '0'),
        date: utils.todayISO(),
        grnId: grn.id,
        materialId: grn.materialId,
        materialName: grn.materialName,
        inspectedQty: grn.receivedQty,
        approvedQty: appQty,
        rejectedQty: rejQty,
        inspector: user.name,
        remarks: document.getElementById('qcRemarksInput').value.trim(),
        status
      };
      db.qcRecords.unshift(newQC);
      grn.status = appQty > 0 ? 'QC Completed' : 'Rejected';
      grn.qcApprovedQty = appQty;

      window.MTLData.saveDB(db);
      window.MTLData.logAudit('Quality Control', `Completed ${newQC.id}`, `GRN ${grn.id}: ${appQty} approved, ${rejQty} rejected`);
      utils.closeModal('qcModal');
      utils.showToast(`QC Inspection ${newQC.id} recorded. Ready for Stock-In.`, 'success');
      render();
    });

    utils.bindTableControls({ searchInputId: 'qcSearch', onChange: render });
    render();
  }

  return {
    initRequisitions,
    initPurchaseOrders,
    initGRN,
    initQC
  };
})();
