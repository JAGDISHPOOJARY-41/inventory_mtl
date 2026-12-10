/**
 * MTL Inventory Management System - Demo Data & localStorage Repository
 * Stores realistic Manipal Technologies Limited (MTL) enterprise seed data.
 */

window.MTLData = (function () {
  'use strict';

  const STORAGE_KEY = 'mtl_ims_db_v1';

  const SEED_DB = {
    departments: [
      { id: 'DEPT-01', code: 'PRT', name: 'Printing', head: 'Raghavendra Rao', location: 'Block A - Ground Floor', budget: 1850000, status: 'Active' },
      { id: 'DEPT-02', code: 'PKG', name: 'Packaging', head: 'Sneha Kulkarni', location: 'Block B - Bay 2', budget: 1200000, status: 'Active' },
      { id: 'DEPT-03', code: 'IT', name: 'IT', head: 'Arjun Shetty', location: 'Block C - 2nd Floor', budget: 950000, status: 'Active' },
      { id: 'DEPT-04', code: 'PRD', name: 'Production', head: 'Vikram Hegde', location: 'Plant 1 - Main Hall', budget: 3200000, status: 'Active' },
      { id: 'DEPT-05', code: 'MNT', name: 'Maintenance', head: 'Suresh Nayak', location: 'Utility Wing', budget: 640000, status: 'Active' },
      { id: 'DEPT-06', code: 'ADM', name: 'Administration', head: 'Meera Pai', location: 'Corporate Block', budget: 520000, status: 'Active' }
    ],

    users: [
      { id: 'USR-001', name: 'Asha Kamath', email: 'admin@mtl.com', role: 'System Administrator', department: 'IT', phone: '9845011001', status: 'Active' },
      { id: 'USR-002', name: 'Rajesh Shenoy', email: 'inventory@mtl.com', role: 'Inventory Manager', department: 'Administration', phone: '9845011002', status: 'Active' },
      { id: 'USR-003', name: 'Deepa Bhat', email: 'purchase@mtl.com', role: 'Purchase Officer', department: 'Administration', phone: '9845011003', status: 'Active' },
      { id: 'USR-004', name: 'Kiran Shetty', email: 'warehouse@mtl.com', role: 'Warehouse Officer', department: 'Production', phone: '9845011004', status: 'Active' },
      { id: 'USR-005', name: 'Neha Alva', email: 'qc@mtl.com', role: 'QC Officer', department: 'Production', phone: '9845011005', status: 'Active' },
      { id: 'USR-006', name: 'Vikram Hegde', email: 'production@mtl.com', role: 'Production Officer', department: 'Production', phone: '9845011006', status: 'Active' },
      { id: 'USR-007', name: 'Prakash Pai', email: 'auditor@mtl.com', role: 'Management / Auditor', department: 'Administration', phone: '9845011007', status: 'Active' },
      { id: 'USR-008', name: 'Raghavendra Rao', email: 'deptmgr@mtl.com', role: 'Department Manager', department: 'Printing', phone: '9845011008', status: 'Active' },
      { id: 'USR-009', name: 'Karthik Poojary', email: 'employee@mtl.com', role: 'Department Employee', department: 'Printing', phone: '9845011009', status: 'Active' },
      { id: 'USR-010', name: 'Sneha Kulkarni', email: 'sneha@mtl.com', role: 'Department Manager', department: 'Packaging', phone: '9845011010', status: 'Active' }
    ],

    categories: [
      { id: 'CAT-01', name: 'Paper & Substrates', code: 'PAP', description: 'Offset printing paper, security paper, art card sheets', status: 'Active' },
      { id: 'CAT-02', name: 'Inks & Toners', code: 'INK', description: 'CMYK printing inks, UV inks, security fluorescent inks', status: 'Active' },
      { id: 'CAT-03', name: 'Packaging Materials', code: 'PKG', description: 'Corrugated cartons, shrink wrap, cardboard sheets', status: 'Active' },
      { id: 'CAT-04', name: 'Adhesives & Binding', code: 'ADH', description: 'Hot-melt binding glue, lamination film, stitching wire', status: 'Active' },
      { id: 'CAT-05', name: 'IT Peripherals', code: 'ITP', description: 'Keyboards, mice, laptops, barcode scanners', status: 'Active' },
      { id: 'CAT-06', name: 'Maintenance Spares', code: 'MNT', description: 'Bearings, press rollers, lubricants, belts', status: 'Active' }
    ],

    suppliers: [
      { id: 'SUP-01', name: 'Paper Supplier A', contact: 'Ramesh Agarwal', email: 'sales@papersuppliera.com', phone: '9880123401', city: 'Bengaluru', category: 'Paper & Substrates', rating: '4.8', status: 'Active' },
      { id: 'SUP-02', name: 'Ink Supplier B', contact: 'Sunita Desai', email: 'orders@inksupplierb.com', phone: '9880123402', city: 'Mumbai', category: 'Inks & Toners', rating: '4.6', status: 'Active' },
      { id: 'SUP-03', name: 'Packaging Supplier C', contact: 'Mahesh Naik', email: 'supply@packagingsupplierc.com', phone: '9880123403', city: 'Mangaluru', category: 'Packaging Materials', rating: '4.7', status: 'Active' },
      { id: 'SUP-04', name: 'TechLine IT Solutions', contact: 'Anand Verma', email: 'b2b@techlineit.com', phone: '9880123404', city: 'Hyderabad', category: 'IT Peripherals', rating: '4.5', status: 'Active' },
      { id: 'SUP-05', name: 'BindWell Chemicals', contact: 'Gopal Krishnan', email: 'dispatch@bindwell.in', phone: '9880123405', city: 'Chennai', category: 'Adhesives & Binding', rating: '4.4', status: 'Active' }
    ],

    warehouses: [
      { id: 'WH-01', code: 'WH-MAIN', name: 'Central Raw Material Store', zone: 'Zone A (Paper & Ink)', bin: 'A-01 to A-18', capacity: 5000, occupied: 3420, manager: 'Kiran Shetty', status: 'Active' },
      { id: 'WH-02', code: 'WH-PKG', name: 'Packaging & Dispatch Hub', zone: 'Zone B (Cartons)', bin: 'B-01 to B-12', capacity: 3500, occupied: 2150, manager: 'Kiran Shetty', status: 'Active' },
      { id: 'WH-03', code: 'WH-IT', name: 'IT & Secured Asset Vault', zone: 'Zone C (Electronics)', bin: 'C-01 to C-08', capacity: 800, occupied: 310, manager: 'Arjun Shetty', status: 'Active' },
      { id: 'WH-04', code: 'WH-PRD', name: 'Production Floor Buffer Store', zone: 'Zone D (Line Side)', bin: 'D-01 to D-10', capacity: 1800, occupied: 980, manager: 'Vikram Hegde', status: 'Active' }
    ],

    materials: [
      { id: 'MAT-101', sku: 'MTL-PAP-001', name: 'Printing Paper (80 GSM A4 Reams)', category: 'Paper & Substrates', unit: 'Reams', stock: 420, reorderLevel: 150, unitPrice: 280, warehouse: 'Central Raw Material Store', bin: 'A-02', supplier: 'Paper Supplier A', barcode: '890101000101', expiryDate: '2028-12-31', status: 'In Stock' },
      { id: 'MAT-102', sku: 'MTL-INK-002', name: 'Black Ink (Offset Drum 20L)', category: 'Inks & Toners', unit: 'Litres', stock: 38, reorderLevel: 50, unitPrice: 950, warehouse: 'Central Raw Material Store', bin: 'A-08', supplier: 'Ink Supplier B', barcode: '890101000102', expiryDate: '2027-06-30', status: 'Low Stock' },
      { id: 'MAT-103', sku: 'MTL-PKG-003', name: 'Cardboard Sheets (3-Ply Industrial)', category: 'Packaging Materials', unit: 'Sheets', stock: 850, reorderLevel: 300, unitPrice: 45, warehouse: 'Packaging & Dispatch Hub', bin: 'B-03', supplier: 'Packaging Supplier C', barcode: '890101000103', expiryDate: '2029-01-01', status: 'In Stock' },
      { id: 'MAT-104', sku: 'MTL-ADH-004', name: 'Binding Adhesive (EVA Hot Melt)', category: 'Adhesives & Binding', unit: 'Kg', stock: 0, reorderLevel: 40, unitPrice: 320, warehouse: 'Central Raw Material Store', bin: 'A-12', supplier: 'BindWell Chemicals', barcode: '890101000104', expiryDate: '2027-03-15', status: 'Out of Stock' },
      { id: 'MAT-105', sku: 'MTL-PKG-005', name: 'Packaging Cartons (Heavy Duty 18x14)', category: 'Packaging Materials', unit: 'Units', stock: 120, reorderLevel: 200, unitPrice: 68, warehouse: 'Packaging & Dispatch Hub', bin: 'B-07', supplier: 'Packaging Supplier C', barcode: '890101000105', expiryDate: '2029-01-01', status: 'Low Stock' },
      { id: 'MAT-106', sku: 'MTL-ITP-006', name: 'Keyboard (USB Enterprise)', category: 'IT Peripherals', unit: 'Units', stock: 34, reorderLevel: 10, unitPrice: 750, warehouse: 'IT & Secured Asset Vault', bin: 'C-02', supplier: 'TechLine IT Solutions', barcode: '890101000106', expiryDate: '2030-01-01', status: 'In Stock' },
      { id: 'MAT-107', sku: 'MTL-ITP-007', name: 'Mouse (Optical Wireless)', category: 'IT Peripherals', unit: 'Units', stock: 42, reorderLevel: 12, unitPrice: 520, warehouse: 'IT & Secured Asset Vault', bin: 'C-03', supplier: 'TechLine IT Solutions', barcode: '890101000107', expiryDate: '2030-01-01', status: 'In Stock' },
      { id: 'MAT-108', sku: 'MTL-ITP-008', name: 'Laptop (Dell Latitude 5440)', category: 'IT Peripherals', unit: 'Units', stock: 6, reorderLevel: 5, unitPrice: 68500, warehouse: 'IT & Secured Asset Vault', bin: 'C-01', supplier: 'TechLine IT Solutions', barcode: '890101000108', expiryDate: '2030-01-01', status: 'In Stock' },
      { id: 'MAT-109', sku: 'MTL-INK-009', name: 'Cyan UV Security Ink', category: 'Inks & Toners', unit: 'Litres', stock: 95, reorderLevel: 30, unitPrice: 1450, warehouse: 'Production Floor Buffer Store', bin: 'D-04', supplier: 'Ink Supplier B', barcode: '890101000109', expiryDate: '2027-01-20', status: 'In Stock' }
    ],

    requisitions: [
      { id: 'PR-2026-001', date: '2026-12-03', requestedBy: 'Karthik Poojary', department: 'Printing', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', qty: 60, priority: 'Normal', purpose: 'Monthly security booklet print run', status: 'Issued', remarks: 'Issued from Central Store' },
      { id: 'PR-2026-002', date: '2026-12-05', requestedBy: 'Karthik Poojary', department: 'Printing', materialId: 'MAT-102', materialName: 'Black Ink (Offset Drum 20L)', qty: 50, priority: 'High', purpose: 'Offset press shift B replenishment', status: 'Purchase Required', remarks: 'Stock (38) below requested (50). Routed to PO.' },
      { id: 'PR-2026-003', date: '2026-12-07', requestedBy: 'Sneha Kulkarni', department: 'Packaging', materialId: 'MAT-103', materialName: 'Cardboard Sheets (3-Ply Industrial)', qty: 150, priority: 'Normal', purpose: 'Export carton lining batch', status: 'Ready for Issue', remarks: 'Stock verified by Inventory Manager' },
      { id: 'PR-2026-004', date: '2026-12-08', requestedBy: 'Karthik Poojary', department: 'Printing', materialId: 'MAT-104', materialName: 'Binding Adhesive (EVA Hot Melt)', qty: 45, priority: 'Urgent', purpose: 'Book binding line 2', status: 'Dept Approved', remarks: 'Approved by Raghavendra Rao' },
      { id: 'PR-2026-005', date: '2026-12-09', requestedBy: 'Karthik Poojary', department: 'Printing', materialId: 'MAT-106', materialName: 'Keyboard (USB Enterprise)', qty: 4, priority: 'Normal', purpose: 'New print operator workstations', status: 'Pending Dept Approval', remarks: 'Awaiting Dept Manager review' }
    ],

    purchaseOrders: [
      { id: 'PO-2026-001', date: '2026-12-01', requisitionId: '', supplierId: 'SUP-01', supplierName: 'Paper Supplier A', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', qty: 200, unitPrice: 280, totalAmount: 56000, expectedDate: '2026-12-06', status: 'Completed', createdBy: 'Deepa Bhat' },
      { id: 'PO-2026-002', date: '2026-12-06', requisitionId: 'PR-2026-002', supplierId: 'SUP-02', supplierName: 'Ink Supplier B', materialId: 'MAT-102', materialName: 'Black Ink (Offset Drum 20L)', qty: 80, unitPrice: 950, totalAmount: 76000, expectedDate: '2026-12-10', status: 'Ordered', createdBy: 'Deepa Bhat' },
      { id: 'PO-2026-003', date: '2026-12-07', requisitionId: '', supplierId: 'SUP-03', supplierName: 'Packaging Supplier C', materialId: 'MAT-105', materialName: 'Packaging Cartons (Heavy Duty 18x14)', qty: 300, unitPrice: 68, totalAmount: 20400, expectedDate: '2026-12-11', status: 'Ordered', createdBy: 'Deepa Bhat' },
      { id: 'PO-2026-004', date: '2026-12-08', requisitionId: '', supplierId: 'SUP-05', supplierName: 'BindWell Chemicals', materialId: 'MAT-104', materialName: 'Binding Adhesive (EVA Hot Melt)', qty: 100, unitPrice: 320, totalAmount: 32000, expectedDate: '2026-12-12', status: 'Draft', createdBy: 'Deepa Bhat' }
    ],

    grns: [
      { id: 'GRN-2026-001', date: '2026-12-05', poId: 'PO-2026-001', supplierName: 'Paper Supplier A', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', orderedQty: 200, receivedQty: 200, invoiceNo: 'INV-PA-8841', warehouse: 'Central Raw Material Store', receivedBy: 'Kiran Shetty', status: 'Stocked In' },
      { id: 'GRN-2026-002', date: '2026-12-08', poId: 'PO-2026-002', supplierName: 'Ink Supplier B', materialId: 'MAT-102', materialName: 'Black Ink (Offset Drum 20L)', orderedQty: 80, receivedQty: 80, invoiceNo: 'INV-IB-3410', warehouse: 'Central Raw Material Store', receivedBy: 'Kiran Shetty', status: 'Pending QC' }
    ],

    qcRecords: [
      { id: 'QC-2026-001', date: '2026-12-05', grnId: 'GRN-2026-001', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', inspectedQty: 200, approvedQty: 198, rejectedQty: 2, inspector: 'Neha Alva', remarks: '2 reams edge-damaged in transit; 198 passed GSM & brightness check.', status: 'Approved' }
    ],

    stockInRecords: [
      { id: 'SIN-2026-001', date: '2026-12-05', sourceType: 'GRN / QC', refId: 'GRN-2026-001', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', qty: 198, warehouse: 'Central Raw Material Store', bin: 'A-02', handledBy: 'Kiran Shetty', status: 'Completed' }
    ],

    stockOutRecords: [
      { id: 'SOUT-2026-001', date: '2026-12-04', requisitionId: 'PR-2026-001', department: 'Printing', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', qty: 60, warehouse: 'Central Raw Material Store', issuedTo: 'Karthik Poojary', issuedBy: 'Kiran Shetty', status: 'Issued' }
    ],

    transfers: [
      { id: 'TRF-2026-001', date: '2026-12-06', materialId: 'MAT-109', materialName: 'Cyan UV Security Ink', qty: 20, fromWarehouse: 'Central Raw Material Store', toWarehouse: 'Production Floor Buffer Store', requestedBy: 'Vikram Hegde', status: 'Completed' },
      { id: 'TRF-2026-002', date: '2026-12-08', materialId: 'MAT-103', materialName: 'Cardboard Sheets (3-Ply Industrial)', qty: 100, fromWarehouse: 'Packaging & Dispatch Hub', toWarehouse: 'Production Floor Buffer Store', requestedBy: 'Sneha Kulkarni', status: 'In Transit' }
    ],

    productionRecords: [
      { id: 'PROD-2026-001', date: '2026-12-06', batchNo: 'BATCH-SEC-401', department: 'Production', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', plannedQty: 55, consumedQty: 52, returnedQty: 3, wastageQty: 2, operator: 'Vikram Hegde', status: 'Completed' },
      { id: 'PROD-2026-002', date: '2026-12-08', batchNo: 'BATCH-UV-402', department: 'Printing', materialId: 'MAT-109', materialName: 'Cyan UV Security Ink', plannedQty: 15, consumedQty: 14, returnedQty: 1, wastageQty: 1, operator: 'Raghavendra Rao', status: 'Completed' }
    ],

    wastageRecords: [
      { id: 'WST-2026-001', date: '2026-12-06', type: 'Wastage', batchNo: 'BATCH-SEC-401', department: 'Production', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', qty: 2, reason: 'Offset press calibration waste', reportedBy: 'Vikram Hegde', status: 'Approved' },
      { id: 'WST-2026-002', date: '2026-12-06', type: 'Return', batchNo: 'BATCH-SEC-401', department: 'Production', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', qty: 3, reason: 'Unused surplus returned to store', reportedBy: 'Vikram Hegde', status: 'Returned' }
    ],

    verifications: [
      { id: 'VER-2026-001', date: '2026-12-07', warehouse: 'Central Raw Material Store', materialId: 'MAT-101', materialName: 'Printing Paper (80 GSM A4 Reams)', systemQty: 420, physicalQty: 420, variance: 0, verifiedBy: 'Rajesh Shenoy', remarks: 'Physical rack count matches system.', status: 'Verified' },
      { id: 'VER-2026-002', date: '2026-12-07', warehouse: 'Central Raw Material Store', materialId: 'MAT-102', materialName: 'Black Ink (Offset Drum 20L)', systemQty: 38, physicalQty: 36, variance: -2, verifiedBy: 'Rajesh Shenoy', remarks: '2L variance noted due to open drum evaporation/test.', status: 'Discrepancy' }
    ],

    assets: [
      { id: 'AST-001', tag: 'MTL-IT-LP-01', name: 'Laptop (Dell Latitude 5440)', category: 'IT Hardware', serialNo: 'DL5440-99182', department: 'IT', assignedTo: 'Arjun Shetty', purchaseDate: '2025-08-12', value: 68500, status: 'Assigned' },
      { id: 'AST-002', tag: 'MTL-IT-KB-14', name: 'Keyboard (USB Enterprise)', category: 'IT Peripherals', serialNo: 'KB-2025-114', department: 'Printing', assignedTo: 'Karthik Poojary', purchaseDate: '2025-10-02', value: 750, status: 'Assigned' },
      { id: 'AST-003', tag: 'MTL-IT-MS-19', name: 'Mouse (Optical Wireless)', category: 'IT Peripherals', serialNo: 'MS-2025-219', department: 'Packaging', assignedTo: 'Sneha Kulkarni', purchaseDate: '2025-10-02', value: 520, status: 'Assigned' },
      { id: 'AST-004', tag: 'MTL-PRD-PR-02', name: 'Heidelberg 4-Color Offset Press', category: 'Plant Machinery', serialNo: 'HD-SM74-002', department: 'Production', assignedTo: 'Vikram Hegde', purchaseDate: '2023-03-18', value: 4250000, status: 'Active' },
      { id: 'AST-005', tag: 'MTL-MNT-GN-01', name: 'Industrial Barcode Printer Zebra ZT411', category: 'Warehouse Equipment', serialNo: 'ZB-411-089', department: 'Maintenance', assignedTo: 'Kiran Shetty', purchaseDate: '2024-11-15', value: 62000, status: 'Under Maintenance' }
    ],

    auditLogs: [
      { id: 'AUD-001', timestamp: '2026-12-05 10:15:22', user: 'Kiran Shetty', role: 'Warehouse Officer', module: 'GRN', action: 'Created GRN-2026-001', details: 'Received 200 Reams of Printing Paper against PO-2026-001' },
      { id: 'AUD-002', timestamp: '2026-12-05 14:20:09', user: 'Neha Alva', role: 'QC Officer', module: 'Quality Control', action: 'Completed QC-2026-001', details: 'Approved 198 Reams, Rejected 2 Reams on GRN-2026-001' },
      { id: 'AUD-003', timestamp: '2026-12-05 16:05:44', user: 'Kiran Shetty', role: 'Warehouse Officer', module: 'Stock-In', action: 'Posted SIN-2026-001', details: 'Added 198 Reams Printing Paper to Central Raw Material Store' },
      { id: 'AUD-004', timestamp: '2026-12-06 09:42:10', user: 'Deepa Bhat', role: 'Purchase Officer', module: 'Purchase Order', action: 'Issued PO-2026-002', details: 'Ordered 80 Litres Black Ink from Ink Supplier B for PR-2026-002' },
      { id: 'AUD-005', timestamp: '2026-12-08 11:30:00', user: 'Raghavendra Rao', role: 'Department Manager', module: 'Material Request', action: 'Approved PR-2026-004', details: 'Approved 45 Kg Binding Adhesive request for Printing department' }
    ]
  };

  function cloneSeed() {
    return JSON.parse(JSON.stringify(SEED_DB));
  }

  function getDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = cloneSeed();
        saveDB(seeded);
        return seeded;
      }
      return JSON.parse(raw);
    } catch (e) {
      console.warn('localStorage unavailable, using in-memory seed:', e);
      return cloneSeed();
    }
  }

  function saveDB(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn('Failed to save DB to localStorage:', e);
    }
    return db;
  }

  function resetDB() {
    const seeded = cloneSeed();
    saveDB(seeded);
    return seeded;
  }

  function computeMaterialStatus(material) {
    const qty = Number(material.stock || 0);
    const reorder = Number(material.reorderLevel || 0);
    if (qty <= 0) return 'Out of Stock';
    if (qty <= reorder) return 'Low Stock';
    return 'In Stock';
  }

  /**
   * Keeps every material's status synced with its stock vs reorderLevel.
   */
  function syncStatuses(db) {
    if (Array.isArray(db.materials)) {
      db.materials.forEach(m => {
        m.status = computeMaterialStatus(m);
      });
    }
    return db;
  }

  function nextId(prefix, list, idField = 'id') {
    const max = (list || []).reduce((acc, item) => {
      const match = String(item[idField] || '').match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return Math.max(acc, num);
    }, 0);
    return `${prefix}-${String(max + 1).padStart(3, '0')}`;
  }

  function logAudit(module, action, details) {
    const db = getDB();
    const user = window.MTLAuth ? window.MTLAuth.getCurrentUser() : null;
    const entry = {
      id: nextId('AUD', db.auditLogs),
      timestamp: window.MTLUtils ? window.MTLUtils.nowTimestamp() : new Date().toISOString(),
      user: user ? user.name : 'System',
      role: user ? user.role : 'System',
      module,
      action,
      details
    };
    db.auditLogs.unshift(entry);
    saveDB(db);
    return entry;
  }

  /**
   * Computes active stock & expiry alerts for navbar & alerts page.
   */
  function getActiveAlerts() {
    const db = getDB();
    const alerts = [];
    const today = new Date();

    db.materials.forEach(m => {
      const status = computeMaterialStatus(m);
      if (status === 'Out of Stock') {
        alerts.push({
          id: `ALT-OOS-${m.id}`,
          severity: 'Critical',
          type: 'Out of Stock',
          materialId: m.id,
          materialName: m.name,
          currentStock: m.stock,
          reorderLevel: m.reorderLevel,
          warehouse: m.warehouse,
          message: `${m.name} has 0 ${m.unit} remaining. Immediate Purchase Order needed.`
        });
      } else if (status === 'Low Stock') {
        alerts.push({
          id: `ALT-LOW-${m.id}`,
          severity: 'Low Stock',
          type: 'Reorder Threshold',
          materialId: m.id,
          materialName: m.name,
          currentStock: m.stock,
          reorderLevel: m.reorderLevel,
          warehouse: m.warehouse,
          message: `Stock (${m.stock} ${m.unit}) is at or below reorder level (${m.reorderLevel} ${m.unit}).`
        });
      }

      if (m.expiryDate) {
        const exp = new Date(m.expiryDate);
        const daysLeft = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
        if (daysLeft <= 60) {
          alerts.push({
            id: `ALT-EXP-${m.id}`,
            severity: daysLeft <= 15 ? 'Critical' : 'Low Stock',
            type: 'Expiry Warning',
            materialId: m.id,
            materialName: m.name,
            currentStock: m.stock,
            reorderLevel: m.reorderLevel,
            warehouse: m.warehouse,
            message: `Expires on ${m.expiryDate} (${daysLeft} days left).`
          });
        }
      }
    });

    return alerts;
  }

  return {
    getDB,
    saveDB,
    resetDB,
    nextId,
    logAudit,
    computeMaterialStatus,
    syncStatuses,
    getActiveAlerts
  };
})();
