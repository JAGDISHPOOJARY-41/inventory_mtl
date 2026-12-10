/**
 * MTL Inventory Management System - Master Data Modules
 * Handles Users, Departments, Material Master, Categories, Suppliers, and Assets
 * using a unified reusable CRUD table/modal controller to avoid duplicated code.
 */

window.MTLMasters = (function () {
  'use strict';

  /**
   * Shared CRUD page engine for Master Data tables.
   */
  function initCrudPage(cfg) {
    const utils = window.MTLUtils;
    let editingId = null;

    const formEl = document.getElementById(cfg.formId);
    const addBtn = document.getElementById(cfg.addBtnId);
    const tbody = document.getElementById(cfg.tbodyId);
    const countEl = document.getElementById(cfg.countId);

    function render() {
      const db = window.MTLData.getDB();
      window.MTLData.syncStatuses(db);
      const list = db[cfg.collection] || [];

      if (cfg.populateFilters) cfg.populateFilters(db);

      const q = (document.getElementById(cfg.searchId)?.value || '').toLowerCase();
      const f1 = cfg.filter1Id ? (document.getElementById(cfg.filter1Id)?.value || '') : '';
      const f2 = cfg.filter2Id ? (document.getElementById(cfg.filter2Id)?.value || '') : '';

      const filtered = list.filter(item => {
        const matchQ = !q || cfg.searchFields(item).some(v => String(v || '').toLowerCase().includes(q));
        const matchF1 = !f1 || (cfg.filter1Fn ? cfg.filter1Fn(item, f1) : true);
        const matchF2 = !f2 || (cfg.filter2Fn ? cfg.filter2Fn(item, f2) : true);
        return matchQ && matchF1 && matchF2;
      });

      if (cfg.updateStats) cfg.updateStats(list, db);

      if (!filtered.length) {
        tbody.innerHTML = `<tr><td colspan="${cfg.colSpan}" class="table-empty-state"><i class="bi bi-inbox"></i>No records match your search or filter.</td></tr>`;
      } else {
        tbody.innerHTML = filtered.map(item => cfg.renderRow(item, utils)).join('');
      }

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} of ${list.length} records`;
      }

      // Bind Edit & Delete buttons
      tbody.querySelectorAll('[data-edit-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-edit-id');
          const currentDb = window.MTLData.getDB();
          const record = (currentDb[cfg.collection] || []).find(r => r.id === id);
          if (!record) return;
          editingId = id;
          if (cfg.prepareModal) cfg.prepareModal(currentDb, record);
          document.getElementById(cfg.modalTitleId).textContent = cfg.editTitle;
          formEl.classList.remove('was-validated');
          utils.openModal(cfg.modalId);
        });
      });

      tbody.querySelectorAll('[data-delete-id]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-delete-id');
          if (!confirm(`Delete record ${id}?`)) return;
          const currentDb = window.MTLData.getDB();
          const idx = (currentDb[cfg.collection] || []).findIndex(r => r.id === id);
          if (idx > -1) {
            const removed = currentDb[cfg.collection].splice(idx, 1)[0];
            window.MTLData.saveDB(currentDb);
            window.MTLData.logAudit(cfg.auditModule, `Deleted ${id}`, cfg.auditLabel(removed));
            utils.showToast(`${id} deleted.`, 'warning');
            window.MTLApp.refreshAlertBadges();
            render();
          }
        });
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        editingId = null;
        formEl.reset();
        formEl.classList.remove('was-validated');
        const db = window.MTLData.getDB();
        if (cfg.prepareModal) cfg.prepareModal(db, null);
        document.getElementById(cfg.modalTitleId).textContent = cfg.addTitle;
        utils.openModal(cfg.modalId);
      });
    }

    if (formEl) {
      formEl.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!utils.validateForm(formEl)) return;
        const db = window.MTLData.getDB();
        const payload = cfg.readForm(db, editingId);

        if (editingId) {
          const idx = db[cfg.collection].findIndex(r => r.id === editingId);
          if (idx > -1) {
            db[cfg.collection][idx] = { ...db[cfg.collection][idx], ...payload };
          }
          window.MTLData.syncStatuses(db);
          window.MTLData.saveDB(db);
          window.MTLData.logAudit(cfg.auditModule, `Updated ${editingId}`, cfg.auditLabel(payload));
          utils.showToast(`${cfg.entityName} updated successfully.`, 'success');
        } else {
          const newId = window.MTLData.nextId(cfg.idPrefix, db[cfg.collection]);
          const created = { id: newId, ...payload };
          db[cfg.collection].unshift(created);
          window.MTLData.syncStatuses(db);
          window.MTLData.saveDB(db);
          window.MTLData.logAudit(cfg.auditModule, `Created ${newId}`, cfg.auditLabel(created));
          utils.showToast(`${cfg.entityName} added successfully.`, 'success');
        }

        utils.closeModal(cfg.modalId);
        window.MTLApp.refreshAlertBadges();
        render();
      });
    }

    utils.bindTableControls({
      searchInputId: cfg.searchId,
      filterIds: [cfg.filter1Id, cfg.filter2Id].filter(Boolean),
      onChange: render
    });

    render();
  }

  function initUsers() {
    initCrudPage({
      collection: 'users',
      entityName: 'User',
      auditModule: 'User Management',
      idPrefix: 'USR',
      formId: 'userForm',
      modalId: 'userModal',
      modalTitleId: 'userModalTitle',
      addTitle: 'Add New User',
      editTitle: 'Edit User Account',
      addBtnId: 'addUserBtn',
      tbodyId: 'usersTableBody',
      countId: 'usersCountLabel',
      searchId: 'userSearch',
      filter1Id: 'userRoleFilter',
      filter2Id: 'userDeptFilter',
      colSpan: 7,
      searchFields: u => [u.id, u.name, u.email, u.role, u.department],
      filter1Fn: (u, v) => u.role === v,
      filter2Fn: (u, v) => u.department === v,
      auditLabel: u => `${u.name} (${u.role} - ${u.department})`,
      populateFilters: (db) => {
        const rSel = document.getElementById('userRoleFilter');
        if (rSel && rSel.options.length <= 1) {
          window.MTLUtils.populateSelect(rSel, window.MTLAuth.getRoleNames(), 'All Roles');
        }
        const dSel = document.getElementById('userDeptFilter');
        if (dSel && dSel.options.length <= 1) {
          window.MTLUtils.populateSelect(dSel, db.departments.map(d => d.name), 'All Departments');
        }
      },
      prepareModal: (db, rec) => {
        window.MTLUtils.populateSelect(document.getElementById('userRoleInput'), window.MTLAuth.getRoleNames(), null, rec ? rec.role : 'Department Employee');
        window.MTLUtils.populateSelect(document.getElementById('userDeptInput'), db.departments.map(d => d.name), null, rec ? rec.department : 'Printing');
        if (rec) {
          document.getElementById('userNameInput').value = rec.name;
          document.getElementById('userEmailInput').value = rec.email;
          document.getElementById('userPhoneInput').value = rec.phone || '';
          document.getElementById('userStatusInput').value = rec.status;
        }
      },
      readForm: () => ({
        name: document.getElementById('userNameInput').value.trim(),
        email: document.getElementById('userEmailInput').value.trim(),
        role: document.getElementById('userRoleInput').value,
        department: document.getElementById('userDeptInput').value,
        phone: document.getElementById('userPhoneInput').value.trim(),
        status: document.getElementById('userStatusInput').value
      }),
      renderRow: (u, utils) => `
        <tr>
          <td class="fw-semibold">${utils.escapeHtml(u.id)}</td>
          <td><div class="fw-semibold">${utils.escapeHtml(u.name)}</div><div class="small text-muted">${utils.escapeHtml(u.email)}</div></td>
          <td><span class="badge bg-primary-subtle text-primary border border-primary-subtle">${utils.escapeHtml(u.role)}</span></td>
          <td>${utils.escapeHtml(u.department)}</td>
          <td>${utils.escapeHtml(u.phone)}</td>
          <td>${utils.renderStatusBadge(u.status)}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-outline-primary btn-icon-sm" data-edit-id="${u.id}" title="Edit"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-outline-danger btn-icon-sm" data-delete-id="${u.id}" title="Delete"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    });
  }

  function initDepartments() {
    initCrudPage({
      collection: 'departments',
      entityName: 'Department',
      auditModule: 'Department Management',
      idPrefix: 'DEPT',
      formId: 'deptForm',
      modalId: 'deptModal',
      modalTitleId: 'deptModalTitle',
      addTitle: 'Add Department',
      editTitle: 'Edit Department',
      addBtnId: 'addDeptBtn',
      tbodyId: 'deptTableBody',
      countId: 'deptCountLabel',
      searchId: 'deptSearch',
      filter1Id: 'deptStatusFilter',
      colSpan: 7,
      searchFields: d => [d.id, d.code, d.name, d.head, d.location],
      filter1Fn: (d, v) => d.status === v,
      auditLabel: d => `${d.code} - ${d.name} (Head: ${d.head})`,
      prepareModal: (db, rec) => {
        if (rec) {
          document.getElementById('deptCodeInput').value = rec.code;
          document.getElementById('deptNameInput').value = rec.name;
          document.getElementById('deptHeadInput').value = rec.head;
          document.getElementById('deptLocationInput').value = rec.location;
          document.getElementById('deptBudgetInput').value = rec.budget;
          document.getElementById('deptStatusInput').value = rec.status;
        }
      },
      readForm: () => ({
        code: document.getElementById('deptCodeInput').value.trim().toUpperCase(),
        name: document.getElementById('deptNameInput').value.trim(),
        head: document.getElementById('deptHeadInput').value.trim(),
        location: document.getElementById('deptLocationInput').value.trim(),
        budget: Number(document.getElementById('deptBudgetInput').value || 0),
        status: document.getElementById('deptStatusInput').value
      }),
      renderRow: (d, utils) => `
        <tr>
          <td class="fw-semibold">${utils.escapeHtml(d.code)}</td>
          <td class="fw-semibold">${utils.escapeHtml(d.name)}</td>
          <td>${utils.escapeHtml(d.head)}</td>
          <td>${utils.escapeHtml(d.location)}</td>
          <td>${utils.formatCurrency(d.budget)}</td>
          <td>${utils.renderStatusBadge(d.status)}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-outline-primary btn-icon-sm" data-edit-id="${d.id}"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-outline-danger btn-icon-sm" data-delete-id="${d.id}"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    });
  }

  function initMaterials() {
    initCrudPage({
      collection: 'materials',
      entityName: 'Material',
      auditModule: 'Material Master',
      idPrefix: 'MAT',
      formId: 'materialForm',
      modalId: 'materialModal',
      modalTitleId: 'materialModalTitle',
      addTitle: 'Add New Material',
      editTitle: 'Edit Material',
      addBtnId: 'addMaterialBtn',
      tbodyId: 'materialsTableBody',
      countId: 'materialsCountLabel',
      searchId: 'materialSearch',
      filter1Id: 'materialCatFilter',
      filter2Id: 'materialStatusFilter',
      colSpan: 8,
      searchFields: m => [m.id, m.sku, m.name, m.category, m.supplier, m.warehouse],
      filter1Fn: (m, v) => m.category === v,
      filter2Fn: (m, v) => window.MTLData.computeMaterialStatus(m) === v,
      auditLabel: m => `${m.sku} - ${m.name} (Stock: ${m.stock} ${m.unit})`,
      updateStats: (list) => {
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('matStatTotal', list.length);
        set('matStatInStock', list.filter(m => m.status === 'In Stock').length);
        set('matStatLow', list.filter(m => m.status === 'Low Stock').length);
        set('matStatOut', list.filter(m => m.status === 'Out of Stock').length);
      },
      populateFilters: (db) => {
        const cSel = document.getElementById('materialCatFilter');
        if (cSel && cSel.options.length <= 1) {
          window.MTLUtils.populateSelect(cSel, db.categories.map(c => c.name), 'All Categories');
        }
      },
      prepareModal: (db, rec) => {
        window.MTLUtils.populateSelect(document.getElementById('matCatInput'), db.categories.map(c => c.name), null, rec ? rec.category : db.categories[0]?.name);
        window.MTLUtils.populateSelect(document.getElementById('matWhInput'), db.warehouses.map(w => w.name), null, rec ? rec.warehouse : db.warehouses[0]?.name);
        window.MTLUtils.populateSelect(document.getElementById('matSupInput'), db.suppliers.map(s => s.name), null, rec ? rec.supplier : db.suppliers[0]?.name);
        if (rec) {
          document.getElementById('matSkuInput').value = rec.sku;
          document.getElementById('matNameInput').value = rec.name;
          document.getElementById('matUnitInput').value = rec.unit;
          document.getElementById('matStockInput').value = rec.stock;
          document.getElementById('matReorderInput').value = rec.reorderLevel;
          document.getElementById('matPriceInput').value = rec.unitPrice;
          document.getElementById('matBinInput').value = rec.bin || '';
          document.getElementById('matExpiryInput').value = rec.expiryDate || '';
        } else {
          document.getElementById('matSkuInput').value = 'MTL-MAT-' + Math.floor(100 + Math.random() * 900);
        }
      },
      readForm: () => {
        const stock = Number(document.getElementById('matStockInput').value || 0);
        const reorderLevel = Number(document.getElementById('matReorderInput').value || 0);
        return {
          sku: document.getElementById('matSkuInput').value.trim().toUpperCase(),
          name: document.getElementById('matNameInput').value.trim(),
          category: document.getElementById('matCatInput').value,
          unit: document.getElementById('matUnitInput').value.trim(),
          stock,
          reorderLevel,
          unitPrice: Number(document.getElementById('matPriceInput').value || 0),
          warehouse: document.getElementById('matWhInput').value,
          bin: document.getElementById('matBinInput').value.trim(),
          supplier: document.getElementById('matSupInput').value,
          expiryDate: document.getElementById('matExpiryInput').value,
          barcode: '890101' + Math.floor(100000 + Math.random() * 899999),
          status: window.MTLData.computeMaterialStatus({ stock, reorderLevel })
        };
      },
      renderRow: (m, utils) => `
        <tr>
          <td class="fw-semibold">${utils.escapeHtml(m.sku)}</td>
          <td><div class="fw-semibold">${utils.escapeHtml(m.name)}</div><div class="small text-muted">Supplier: ${utils.escapeHtml(m.supplier)}</div></td>
          <td>${utils.escapeHtml(m.category)}</td>
          <td class="fw-semibold">${utils.formatNumber(m.stock)} ${utils.escapeHtml(m.unit)}</td>
          <td>${utils.formatNumber(m.reorderLevel)} ${utils.escapeHtml(m.unit)}</td>
          <td>${utils.formatCurrency(m.unitPrice)}</td>
          <td>${utils.renderStatusBadge(m.status)}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-outline-primary btn-icon-sm" data-edit-id="${m.id}" title="Edit"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-outline-danger btn-icon-sm" data-delete-id="${m.id}" title="Delete"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    });
  }

  function initCategories() {
    initCrudPage({
      collection: 'categories',
      entityName: 'Category',
      auditModule: 'Category Management',
      idPrefix: 'CAT',
      formId: 'catForm',
      modalId: 'catModal',
      modalTitleId: 'catModalTitle',
      addTitle: 'Add Category',
      editTitle: 'Edit Category',
      addBtnId: 'addCatBtn',
      tbodyId: 'catTableBody',
      countId: 'catCountLabel',
      searchId: 'catSearch',
      filter1Id: 'catStatusFilter',
      colSpan: 6,
      searchFields: c => [c.id, c.code, c.name, c.description],
      filter1Fn: (c, v) => c.status === v,
      auditLabel: c => `${c.code} - ${c.name}`,
      prepareModal: (db, rec) => {
        if (rec) {
          document.getElementById('catCodeInput').value = rec.code;
          document.getElementById('catNameInput').value = rec.name;
          document.getElementById('catDescInput').value = rec.description;
          document.getElementById('catStatusInput').value = rec.status;
        }
      },
      readForm: () => ({
        code: document.getElementById('catCodeInput').value.trim().toUpperCase(),
        name: document.getElementById('catNameInput').value.trim(),
        description: document.getElementById('catDescInput').value.trim(),
        status: document.getElementById('catStatusInput').value
      }),
      renderRow: (c, utils) => `
        <tr>
          <td class="fw-semibold">${utils.escapeHtml(c.code)}</td>
          <td class="fw-semibold">${utils.escapeHtml(c.name)}</td>
          <td>${utils.escapeHtml(c.description)}</td>
          <td>${utils.renderStatusBadge(c.status)}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-outline-primary btn-icon-sm" data-edit-id="${c.id}"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-outline-danger btn-icon-sm" data-delete-id="${c.id}"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    });
  }

  function initSuppliers() {
    initCrudPage({
      collection: 'suppliers',
      entityName: 'Supplier',
      auditModule: 'Supplier Management',
      idPrefix: 'SUP',
      formId: 'supForm',
      modalId: 'supModal',
      modalTitleId: 'supModalTitle',
      addTitle: 'Add Supplier',
      editTitle: 'Edit Supplier',
      addBtnId: 'addSupBtn',
      tbodyId: 'supTableBody',
      countId: 'supCountLabel',
      searchId: 'supSearch',
      filter1Id: 'supCatFilter',
      colSpan: 7,
      searchFields: s => [s.id, s.name, s.contact, s.email, s.city, s.category],
      filter1Fn: (s, v) => s.category === v,
      auditLabel: s => `${s.name} (${s.city})`,
      populateFilters: (db) => {
        const sel = document.getElementById('supCatFilter');
        if (sel && sel.options.length <= 1) {
          window.MTLUtils.populateSelect(sel, db.categories.map(c => c.name), 'All Categories');
        }
      },
      prepareModal: (db, rec) => {
        window.MTLUtils.populateSelect(document.getElementById('supCatInput'), db.categories.map(c => c.name), null, rec ? rec.category : db.categories[0]?.name);
        if (rec) {
          document.getElementById('supNameInput').value = rec.name;
          document.getElementById('supContactInput').value = rec.contact;
          document.getElementById('supEmailInput').value = rec.email;
          document.getElementById('supPhoneInput').value = rec.phone;
          document.getElementById('supCityInput').value = rec.city;
          document.getElementById('supRatingInput').value = rec.rating || '4.5';
          document.getElementById('supStatusInput').value = rec.status;
        }
      },
      readForm: () => ({
        name: document.getElementById('supNameInput').value.trim(),
        contact: document.getElementById('supContactInput').value.trim(),
        email: document.getElementById('supEmailInput').value.trim(),
        phone: document.getElementById('supPhoneInput').value.trim(),
        city: document.getElementById('supCityInput').value.trim(),
        category: document.getElementById('supCatInput').value,
        rating: document.getElementById('supRatingInput').value || '4.5',
        status: document.getElementById('supStatusInput').value
      }),
      renderRow: (s, utils) => `
        <tr>
          <td class="fw-semibold">${utils.escapeHtml(s.id)}</td>
          <td><div class="fw-semibold">${utils.escapeHtml(s.name)}</div><div class="small text-muted">${utils.escapeHtml(s.email)}</div></td>
          <td><div>${utils.escapeHtml(s.contact)}</div><div class="small text-muted">${utils.escapeHtml(s.phone)}</div></td>
          <td>${utils.escapeHtml(s.category)}</td>
          <td>${utils.escapeHtml(s.city)}</td>
          <td><span class="badge bg-warning-subtle text-dark border">${utils.escapeHtml(s.rating)} ★</span></td>
          <td>${utils.renderStatusBadge(s.status)}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-outline-primary btn-icon-sm" data-edit-id="${s.id}"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-outline-danger btn-icon-sm" data-delete-id="${s.id}"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    });
  }

  function initAssets() {
    initCrudPage({
      collection: 'assets',
      entityName: 'Asset',
      auditModule: 'Asset Management',
      idPrefix: 'AST',
      formId: 'assetForm',
      modalId: 'assetModal',
      modalTitleId: 'assetModalTitle',
      addTitle: 'Register Fixed / IT Asset',
      editTitle: 'Edit Asset Record',
      addBtnId: 'addAssetBtn',
      tbodyId: 'assetsTableBody',
      countId: 'assetsCountLabel',
      searchId: 'assetSearch',
      filter1Id: 'assetDeptFilter',
      filter2Id: 'assetStatusFilter',
      colSpan: 8,
      searchFields: a => [a.id, a.tag, a.name, a.serialNo, a.department, a.assignedTo],
      filter1Fn: (a, v) => a.department === v,
      filter2Fn: (a, v) => a.status === v,
      auditLabel: a => `${a.tag} - ${a.name} (${a.department})`,
      populateFilters: (db) => {
        const dSel = document.getElementById('assetDeptFilter');
        if (dSel && dSel.options.length <= 1) {
          window.MTLUtils.populateSelect(dSel, db.departments.map(d => d.name), 'All Departments');
        }
      },
      prepareModal: (db, rec) => {
        window.MTLUtils.populateSelect(document.getElementById('assetDeptInput'), db.departments.map(d => d.name), null, rec ? rec.department : 'IT');
        if (rec) {
          document.getElementById('assetTagInput').value = rec.tag;
          document.getElementById('assetNameInput').value = rec.name;
          document.getElementById('assetCatInput').value = rec.category;
          document.getElementById('assetSerialInput').value = rec.serialNo;
          document.getElementById('assetAssignedInput').value = rec.assignedTo;
          document.getElementById('assetDateInput').value = rec.purchaseDate;
          document.getElementById('assetValueInput').value = rec.value;
          document.getElementById('assetStatusInput').value = rec.status;
        } else {
          document.getElementById('assetTagInput').value = 'MTL-AST-' + Math.floor(100 + Math.random() * 900);
          document.getElementById('assetDateInput').value = window.MTLUtils.todayISO();
        }
      },
      readForm: () => ({
        tag: document.getElementById('assetTagInput').value.trim().toUpperCase(),
        name: document.getElementById('assetNameInput').value.trim(),
        category: document.getElementById('assetCatInput').value.trim(),
        serialNo: document.getElementById('assetSerialInput').value.trim(),
        department: document.getElementById('assetDeptInput').value,
        assignedTo: document.getElementById('assetAssignedInput').value.trim(),
        purchaseDate: document.getElementById('assetDateInput').value,
        value: Number(document.getElementById('assetValueInput').value || 0),
        status: document.getElementById('assetStatusInput').value
      }),
      renderRow: (a, utils) => `
        <tr>
          <td class="fw-semibold">${utils.escapeHtml(a.tag)}</td>
          <td><div class="fw-semibold">${utils.escapeHtml(a.name)}</div><div class="small text-muted">S/N: ${utils.escapeHtml(a.serialNo)}</div></td>
          <td>${utils.escapeHtml(a.category)}</td>
          <td>${utils.escapeHtml(a.department)}</td>
          <td>${utils.escapeHtml(a.assignedTo)}</td>
          <td>${utils.formatCurrency(a.value)}</td>
          <td>${utils.renderStatusBadge(a.status)}</td>
          <td>
            <div class="table-actions">
              <button class="btn btn-outline-primary btn-icon-sm" data-edit-id="${a.id}"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-outline-danger btn-icon-sm" data-delete-id="${a.id}"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `
    });
  }

  return {
    initUsers,
    initDepartments,
    initMaterials,
    initCategories,
    initSuppliers,
    initAssets
  };
})();
