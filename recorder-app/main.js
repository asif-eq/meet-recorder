require('dotenv').config();
const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const TOKEN_FILE = path.join(app.getPath('userData'), 'token.json');

function createWindow() {
  const win = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });
  win.loadFile('index.html');
}

app.whenReady().then(createWindow);

// IPC handlers
ipcMain.handle('save-token', (_, token) => {
  fs.writeFileSync(TOKEN_FILE, JSON.stringify(token));
  return true;
});

ipcMain.handle('load-token', () => {
  if (fs.existsSync(TOKEN_FILE)) return JSON.parse(fs.readFileSync(TOKEN_FILE));
  return null;
});

ipcMain.handle('get-env', () => ({
  CLIENT_ID: process.env.CLIENT_ID,
  CLIENT_SECRET: process.env.CLIENT_SECRET,
  REDIRECT_URI: process.env.REDIRECT_URI
}));

// Debug: confirm .env loaded
console.log('🔍 Loaded .env:', {
  CLIENT_ID: process.env.CLIENT_ID,
  CLIENT_SECRET: process.env.CLIENT_SECRET ? '[HIDDEN]' : 'MISSING',
  REDIRECT_URI: process.env.REDIRECT_URI
});
