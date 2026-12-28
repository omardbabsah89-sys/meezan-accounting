const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('meezanDesktop', {
  isDesktop: true,
  platform: process.platform,
});
