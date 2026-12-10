# MTL Inventory Management System

An enterprise frontend prototype built for **Manipal Technologies Limited (MTL)** using **HTML5**, **CSS3**, and **Vanilla JavaScript** (`localStorage` persistence). It is self-contained and does not require the .NET API, PostgreSQL, Bootstrap CDN, or an application server.

---

## 1. Project Purpose

The **MTL Inventory Management System** is designed to manage raw materials, suppliers, multi-warehouse stock, departmental material requisitions, purchase orders, Goods Receipt Notes (GRN), quality control inspections, stock movements, production consumption, wastage/returns, stock verification, asset registers, executive charts/reports, and compliance audit logs across multiple departments.

---

## 2. Folder Structure

```text
MTL-Inventory-System/
│
├── index.html                   # Portal landing & workflow overview
├── login.html                   # Role-based enterprise login + 1-click role demo
├── dashboard.html               # Role-tailored KPI dashboard, charts & workflow tracker
├── users.html                   # User & RBAC management
├── departments.html             # Department & budget management
├── materials.html               # Material master catalog & stock levels
├── categories.html              # Material categories
├── suppliers.html               # Approved supplier directory
├── purchase-requisition.html    # Material requests, approvals & stock check routing
├── purchase-order.html          # Purchase orders & shortfall conversion
├── grn.html                     # Goods Receipt Note (GRN) receiving dock
├── quality-control.html         # QC inspection & batch acceptance/rejection
├── stock-in.html                # Post QC-approved goods & opening stock
├── stock-out.html               # Issue stock to approved department requests
├── warehouse.html               # Warehouse zones, bins & capacity utilization
├── barcode.html                 # SVG barcode label generator & scan simulator
├── transfers.html               # Inter-warehouse stock transfers
├── production.html              # Production batch consumption tracking
├── wastage.html                 # Production wastage & surplus store returns
├── alerts.html                  # Low stock, out of stock & expiry alerts
├── stock-verification.html      # Physical cycle count & stock reconciliation
├── reports.html                 # Vanilla JS Canvas charts, valuation & CSV export
├── audit-logs.html              # Immutable action audit trail & CSV export
├── assets.html                  # Fixed & IT asset register
│
├── css/
│   ├── style.css                # Enterprise theme, sidebar, navbar, badges, toasts
│   ├── static.css               # Local layout, form, modal, dropdown & icon styles
│   ├── dashboard.css            # KPI cards, workflow stepper, login layout
│   ├── forms.css                # Modals, validation & barcode cards
│   └── tables.css               # Data table toolbars, search/filter bars
│
├── js/
│   ├── utils.js                 # Formatting, badges, toasts, CSV export, SVG barcodes
│   ├── data.js                  # Seed data & localStorage repository (MTLData)
│   ├── auth.js                  # 9-role RBAC & session management (MTLAuth)
│   ├── app.js                   # Static shell, dropdowns, modals & role navigation (MTLApp)
│   ├── dashboard.js             # Role-specific dashboard KPIs & queues
│   ├── materials.js             # Reusable CRUD engine for master pages
│   ├── purchase.js              # Requisition -> PO -> GRN -> QC pipeline
│   ├── inventory.js             # Stock-In, Stock-Out, Alerts, Verification
│   ├── warehouse.js             # Warehouses, Barcodes, Transfers
│   ├── production.js            # Production batches, Wastage & Returns
│   └── reports.js               # Pure Vanilla JS Canvas charts, Reports & Audit Logs
│
├── assets/
│   ├── images/workflow-diagram.svg
│   ├── icons/favicon.svg
│   └── logo/mtl-logo.svg
│
└── components/
    ├── sidebar.html
    ├── navbar.html
    └── footer.html
```

---

## 3. User Roles Supported (9 Roles)

1. **System Administrator** — Full access to all 23 modules, users, masters, and audit logs.
2. **Inventory Manager** — Verifies stock on approved requests, manages stock alerts, verification, and reports.
3. **Purchase Officer** — Converts shortfall requisitions into Purchase Orders and manages suppliers.
4. **Warehouse Officer** — Receives goods (GRN), posts Stock-In, issues Stock-Out, manages bins, barcodes, and transfers.
5. **QC Officer** — Inspects incoming GRN deliveries and records approved/rejected quantities.
6. **Production Officer** — Logs material consumption on production batches, wastage, and surplus returns.
7. **Management / Auditor** — Reviews stock valuation reports, physical discrepancies, asset registers, and audit logs.
8. **Department Manager** — Approves or rejects department material requests and monitors usage.
9. **Department Employee** — Raises material requests, checks catalog availability, and logs returns.

---

## 4. End-to-End Workflow Demonstrated

1. **Login (`login.html`)** &rarr; Sign in or click any of the 9 demo role buttons (or use the top-navbar **Switch Role** menu anytime).
2. **Department Employee** raises a Material Request on `purchase-requisition.html` (`Pending Dept Approval`).
3. **Department Manager** approves or rejects the request (`Dept Approved`).
4. **Inventory Manager** clicks **Check Stock**:
   - If stock is sufficient &rarr; status becomes `Ready for Issue` &rarr; **Warehouse Officer** issues on `stock-out.html` (stock decrements).
   - If stock is insufficient &rarr; status becomes `Purchase Required` &rarr; **Purchase Officer** converts to a Purchase Order on `purchase-order.html`.
5. **Warehouse Officer** receives ordered PO on `grn.html` (`Pending QC`).
6. **QC Officer** inspects GRN on `quality-control.html` and records approved/rejected quantities (`QC Completed`).
7. **Warehouse Officer** posts QC-approved quantity to `stock-in.html` (stock increments).
8. **Production Officer** records batch consumption, wastage, and surplus returns on `production.html` & `wastage.html`.
9. **Management / Auditor** inspects Canvas charts, CSV exports, and full audit trails on `reports.html` & `audit-logs.html`.

---

## 5. How to Run the Website

### Option A: Open Directly (No Server Required)
Open `index.html` or `login.html` directly in Chrome or Edge. The shared shell, modals, dropdowns, demo data, and navigation work without `fetch()` or CDN dependencies.

### Option B: Local Static Server
Run any static HTTP server from inside `MTL-Inventory-System/`:

```bash
# Using Python 3
python -m http.server 8080
```
Then open `http://localhost:8080/login.html` in your browser.

> **Tip:** Click **Reset Demo Data** in the user dropdown (top-right navbar) at any time to restore the default MTL dataset.

---

## 6. Future Backend Integration Idea

The frontend data layer is centralized in `js/data.js` (`window.MTLData`), making backend migration straightforward:
- Replace `getDB()` / `saveDB()` calls in `js/data.js` with asynchronous `fetch()` calls to a REST API (e.g., Node.js/Express, Python FastAPI, or Spring Boot) backed by PostgreSQL/MySQL.
- Replace `MTLAuth` session storage in `js/auth.js` with JWT / HTTP-only cookie authentication and server-side RBAC middleware.
- Persist `auditLogs` in an append-only database table for regulatory compliance.
