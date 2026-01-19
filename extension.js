const vscode = require('vscode');

function activate(context) {
  const views = [
    { id: 'attackMemory.timeline', title: 'Timeline' },
    { id: 'attackMemory.investigationCanvas', title: 'Investigation Canvas', webview: true },
    { id: 'attackMemory.attackGraph', title: 'Attack Graph' },
    { id: 'attackMemory.engagementDashboard', title: 'Engagement Dashboard' },
    { id: 'attackMemory.kanbanBoard', title: 'Kanban Board' },
  ];

  for (const view of views) {
    let provider;
    if (view.webview) {
      provider = new WebViewProvider(view.id, view.title);
    } else {
      provider = new SimpleWebviewViewProvider(view.id, view.title);
    }
    context.subscriptions.push(
      vscode.window.registerWebviewViewProvider(view.id, provider, {
        webviewOptions: { retainContextWhenHidden: true }
      })
    );
  }

  context.subscriptions.push(
    vscode.commands.registerCommand('attackMemory.showTimeline', () => revealView('attackMemory.timeline')),
    vscode.commands.registerCommand('attackMemory.showInvestigationCanvas', () => revealView('attackMemory.investigationCanvas')),
    vscode.commands.registerCommand('attackMemory.showAttackGraph', () => revealView('attackMemory.attackGraph')),
    vscode.commands.registerCommand('attackMemory.showEngagementDashboard', () => revealView('attackMemory.engagementDashboard')),
    vscode.commands.registerCommand('attackMemory.showKanbanBoard', () => revealView('attackMemory.kanbanBoard'))
  );

  async function revealView(id) {
    try {
      await vscode.commands.executeCommand('views.openView', id, true);
    } catch (e) {
      // no-op
    }
  }
}

class WebViewProvider {
  constructor(viewId, title) {
    this.viewId = viewId;
    this.title = title;
    this.webviewView = null;
  }

  resolveWebviewView(webviewView) {
    this.webviewView = webviewView;
    webviewView.title = this.title;
    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: []
    };
    webviewView.webview.html = this.getWebViewHtml();
    webviewView.webview.onDidReceiveMessage(message => {
      this.handleWebviewMessage(message);
    });
  }

  handleWebviewMessage(message) {
    switch (message.command) {
      case 'log':
        console.log('[Investigation Canvas]', message.text);
        break;
      case 'ready':
        console.log('[Investigation Canvas] WebView ready');
        break;
    }
  }

  postMessage(message) {
    if (this.webviewView) {
      this.webviewView.webview.postMessage(message);
    }
  }

  getWebViewHtml() {
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font: 13px/1.4 -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif;
          color: #c9d1d9;
          background: #0e1116;
          padding: 16px;
        }
        .container {
          max-width: 100%;
          height: 100vh;
          display: flex;
          flex-direction: column;
        }
        h2 {
          margin-bottom: 12px;
          font-size: 14px;
          font-weight: 600;
          color: #c9d1d9;
        }
        .canvas {
          flex: 1;
          border: 1px solid #30363d;
          border-radius: 6px;
          background: #161b22;
          padding: 12px;
          overflow: auto;
        }
        .placeholder {
          opacity: 0.7;
          font-size: 12px;
        }
        button {
          margin-top: 8px;
          padding: 6px 12px;
          background: #238636;
          border: 1px solid #2ea043;
          color: #c9d1d9;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }
        button:hover {
          background: #2ea043;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h2>Investigation Canvas</h2>
        <div class="canvas">
          <div class="placeholder">
            <p>WebView foundation loaded.</p>
            <p>Message passing skeleton ready.</p>
            <button id="testBtn">Test Message</button>
          </div>
        </div>
      </div>

      <script>
        const vscode = acquireVsCodeApi();
        vscode.postMessage({ command: 'ready' });
        document.getElementById('testBtn').addEventListener('click', () => {
          vscode.postMessage({ 
            command: 'log', 
            text: 'Test message from Investigation Canvas' 
          });
        });
        window.addEventListener('message', event => {
          const message = event.data;
          console.log('Message received:', message);
        });
      </script>
    </body>
    </html>`;
  }
}

class SimpleWebviewViewProvider {
  constructor(viewId, title) {
    this.viewId = viewId;
    this.title = title;
  }

  resolveWebviewView(webviewView) {
    webviewView.title = this.title;
    webviewView.webview.options = {
      enableScripts: false
    };
    webviewView.webview.html = getPlaceholderHtml(this.title);
  }
}

function getPlaceholderHtml(title) {
  const safeTitle = String(title);
  return `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      body { font: 13px/1.4 -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, sans-serif; color: #c9d1d9; background: #0e1116; margin: 0; }
      .wrap { display: flex; align-items: center; justify-content: center; height: 100vh; }
      .card { border: 1px solid #30363d; border-radius: 8px; padding: 24px; background: #161b22; }
      .title { font-weight: 600; margin-bottom: 8px; }
      .text { opacity: 0.8; }
    </style>
    <title>${safeTitle}</title>
  </head>
  <body>
    <div class="wrap">
      <div class="card">
        <div class="title">${safeTitle}</div>
        <div class="text">Placeholder panel. No logic, no data.</div>
      </div>
    </div>
  </body>
  </html>`;
}

function deactivate() {}

module.exports = { activate, deactivate };
