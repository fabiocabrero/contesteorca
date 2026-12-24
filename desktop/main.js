// Conteste Grupo Orca no computador: uma janela própria para o site do conteste, sempre na versão que está no ar.
const { app, BrowserWindow, Menu, shell } = require('electron');

const SITE = 'https://grupo-orca.web.app';
const TESTE = process.argv.includes('--teste');
// janelas que o login do Google abre; todo o resto vai para o navegador
const LOGIN = ['https://grupo-orca.firebaseapp.com', 'https://accounts.google.com'];
const origem = (u) => { try { return new URL(u).origin; } catch { return ''; } };
const externo = (u) => { if (/^https?:$/.test(new URL(u).protocol)) shell.openExternal(u); };

let win;
function abrir() {
  win = new BrowserWindow({
    width: 1200, height: 820, minWidth: 380, minHeight: 560, backgroundColor: '#111827', title: 'Conteste Grupo Orca', show: !TESTE,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url === 'about:blank' || origem(url) === SITE || LOGIN.includes(origem(url))) return { action: 'allow' };
    externo(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => { if (origem(url) !== SITE) { e.preventDefault(); externo(url); } });
  win.webContents.on('did-fail-load', (e, code, desc, url, principal) => {
    if (!principal || code === -3) return;
    if (TESTE) { console.error('falha ao abrir:', desc); app.exit(1); return; }
    win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(`<body style="background:#111827;color:#fff;font:18px system-ui;display:grid;place-items:center;height:90vh;text-align:center"><div><h2>Sem conexão</h2><p>Não consegui abrir o site do conteste. Confira a internet e use <b>Conteste &gt; Início</b> para tentar de novo.</p></div>`));
  });
  if (TESTE) win.webContents.once('did-finish-load', () => {
    const fim = Date.now() + 20000;
    const ver = async () => {
      const txt = await win.webContents.executeJavaScript('document.body.innerText').catch(() => '');
      if (/Conteste/i.test(txt)) { console.log('OK', process.platform, process.arch); app.exit(0); } else if (Date.now() > fim) { console.error('a página abriu vazia'); app.exit(1); } else setTimeout(ver, 500);
    };
    ver();
  });
  win.loadURL(SITE);
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
    { label: 'Conteste', submenu: [
      { label: 'Início', click: () => win?.loadURL(SITE) },
      { label: 'Recarregar', role: 'reload' },
      { label: 'Abrir no navegador', click: () => shell.openExternal(SITE) },
      { type: 'separator' }, { label: 'Sair', role: 'quit' }] },
    { label: 'Editar', role: 'editMenu' },
    { label: 'Exibir', submenu: [{ label: 'Aumentar', role: 'zoomIn' }, { label: 'Diminuir', role: 'zoomOut' }, { label: 'Tamanho normal', role: 'resetZoom' }, { label: 'Tela cheia', role: 'togglefullscreen' }] },
  ]));
  abrir();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) abrir(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
