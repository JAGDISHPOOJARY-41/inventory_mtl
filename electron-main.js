/**
 * MTL Inventory Management System - Electron Desktop Main Process
 * Wraps the HTML5/CSS3/Bootstrap/Vanilla JS frontend into a native Windows desktop app.
 */

const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const path = require('path');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1380,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    title: 'MTL Inventory Management System',
    backgroundColor: '#0F172A',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'login.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.maximize();
    mainWindow.show();
  });

  // Open external links (if any) in default OS browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  buildAppMenu();
}

function navigateTo(pageFile) {
  if (mainWindow) {
    mainWindow.loadFile(path.join(__dirname, pageFile));
  }
}

function buildAppMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        { label: 'Login Screen', click: () => navigateTo('login.html') },
        { label: 'Dashboard', click: () => navigateTo('dashboard.html') },
        { type: 'separator' },
        { label: 'Print Current View', accelerator: 'CmdOrCtrl+P', click: () => mainWindow && mainWindow.webContents.print() },
        { type: 'separator' },
        { role: 'quit', label: 'Exit MTL IMS' }
      ]
    },
    {
      label: 'Modules',
      submenu: [
        { label: 'Material Master', click: () => navigateTo('materials.html') },
        { label: 'Material Requests (PR)', click: () => navigateTo('purchase-requisition.html') },
        { label: 'Purchase Orders (PO)', click: () => navigateTo('purchase-order.html') },
        { label: 'Goods Receipt (GRN)', click: () => navigateTo('grn.html') },
        { label: 'Quality Control (QC)', click: () => navigateTo('quality-control.html') },
        { type: 'separator' },
        { label: 'Stock-In', click: () => navigateTo('stock-in.html') },
        { label: 'Stock-Out / Issue', click: () => navigateTo('stock-out.html') },
        { label: 'Production Usage', click: () => navigateTo('production.html') },
        { label: 'Reports & Analytics', click: () => navigateTo('reports.html') },
        { label: 'Audit Logs', click: () => navigateTo('audit-logs.html') }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'togglefullscreen' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'toggleDevTools' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About MTL Inventory Management System',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About MTL IMS',
              message: 'MTL Inventory Management System v1.0',
              detail: 'Manipal Technologies Limited (MTL)\nEnterprise Inventory, Procurement, Warehouse & Production Desktop Prototype.'
            });
          }
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
