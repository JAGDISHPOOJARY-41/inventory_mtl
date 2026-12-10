/**
 * MTL Inventory Management System - Electron Preload Script
 */

const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('MTLDesktop', {
  isDesktopApp: true,
  platform: process.platform
});
