(async () => {
  const env = await window.electronAPI.getEnv();
  const { CLIENT_ID, CLIENT_SECRET, REDIRECT_URI } = env;

  const statusEl = document.getElementById('status');
  const authBtn = document.getElementById('auth');

  authBtn.onclick = async () => {
    // Generate the Google OAuth URL
    const authUrl = window.electronAPI.generateAuthUrl(
      CLIENT_ID, CLIENT_SECRET, REDIRECT_URI
    );

    // Open in default browser
    window.electronAPI.openAuthWindow(authUrl);
    alert('Authorize in your browser. The app will wait for the redirect automatically.');

    // Wait for Google to redirect to localhost with the code
    const code = await window.electronAPI.listenForCode(3000);
    if (!code) {
      statusEl.textContent = '❌ Authorization failed';
      return;
    }

    // Exchange code for access/refresh token
    const token = await window.electronAPI.exchangeCodeForToken(
      CLIENT_ID, CLIENT_SECRET, REDIRECT_URI, code
    );

    await window.electronAPI.saveToken(token);
    statusEl.textContent = '✅ Authorized successfully';
  };
})();
