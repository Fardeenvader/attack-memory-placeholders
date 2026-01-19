const vscode = require('vscode');

function activate(context) {
  const views = [
    { id: 'attackMemory.timeline', title: 'Timeline' },
    { id: 'attackMemory.investigationCanvas', title: 'Investigation Canvas' },
    { id: 'attackMemory.attackGraph', title: 'Attack Graph' },
    { id: 'attackMemory.engagementDashboard', title: 'Engagement Dashboard' },
    { id: 'attackMemory.kanbanBoard', title: 'Kanban Board' },
  ];

  for (const view of views) {
    const provider = new SimpleWebviewViewProvider(view.id, view.title);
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
      // no-op: placeholder, no background processes
    }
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
