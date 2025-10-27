const { contextBridge, ipcRenderer, shell } = require('electron');
const { google } = require('googleapis');
const http = require('http');

contextBridge.exposeInMainWorld('electronAPI', {
  saveToken: (t) => ipcRenderer.invoke('save-token', t),
  loadToken: () => ipcRenderer.invoke('load-token'),
  getEnv: () => ipcRenderer.invoke('get-env'),

  // Open browser URL
  openAuthWindow: (url) => shell.openExternal(url),

  // Generate auth URL in Node context
  generateAuthUrl: (clientId, clientSecret, redirectUri) => {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    return oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: ['https://www.googleapis.com/auth/calendar.readonly']
    });
  },

  // Start a tiny HTTP server to capture the redirect code
  listenForCode: (port = 3000) => {
    return new Promise((resolve) => {
      const server = http.createServer((req, res) => {
        if (req.url.includes('/oauth2callback')) {
          const url = new URL(req.url, `http://localhost:${port}`);
          const code = url.searchParams.get('code');
          res.end('Authorization received! You can close this window.');
          server.close();
          resolve(code);
        }
      });
      server.listen(port);
    });
  },

  // Exchange code for token
  exchangeCodeForToken: async (clientId, clientSecret, redirectUri, code) => {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
  }
});
