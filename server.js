const express = require('express');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://wknelhrmgspuztehetpa.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;

// Serve the dashboard HTML
app.get('/', (req, res) => {
  res.send(getHTML());
});

// API endpoint — fetches tasks from Supabase and returns JSON
app.get('/api/tasks', async (req, res) => {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/agent_tasks?select=*&order=updated_at.desc`,
      {
        headers: {
          'apikey': SUPABASE_KEY,
          'Authorization': `Bearer ${SUPABASE_KEY}`,
        }
      }
    );
    const tasks = await response.json();
    res.json({ tasks, updated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Task board running on port ${PORT}`);
});

function getHTML() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Magic Pass — Agent Task Board</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #070d1a;
    color: #f1f5f9;
    min-height: 100vh;
    padding: 16px;
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid rgba(245,200,66,0.2);
    flex-wrap: wrap;
    gap: 8px;
  }
  .header h1 {
    font-size: 1.25rem;
    font-weight: 700;
    color: #f5c842;
    letter-spacing: -0.02em;
  }
  .header .subtitle { font-size: 0.75rem; color: #64748b; margin-top: 2px; }
  .refresh-info { font-size: 0.7rem; color: #475569; text-align: right; }
  .stats {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
    flex-wrap: wrap;
  }
  .stat {
    flex: 1;
    min-width: 80px;
    background: #111827;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 10px;
    padding: 10px 14px;
    text-align: center;
  }
  .stat .count { font-size: 1.5rem; font-weight: 700; }
  .stat .label { font-size: 0.65rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 2px; }
  .tasks { display: flex; flex-direction: column; gap: 10px; }
  .task {
    background: #111827;
    border: 1px solid rgba(255,255,255,0.06);
    border-radius: 12px;
    padding: 14px 16px;
    border-left: 3px solid transparent;
    transition: border-color 0.2s;
  }
  .task.status-done { border-left-color: #10b981; }
  .task.status-in_progress { border-left-color: #f5c842; }
  .task.status-pending { border-left-color: #475569; }
  .task.status-blocked { border-left-color: #ef4444; }
  .task-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 8px; }
  .task-title { font-size: 0.875rem; font-weight: 600; flex: 1; line-height: 1.35; }
  .badges { display: flex; gap: 5px; flex-shrink: 0; flex-wrap: wrap; }
  .badge {
    font-size: 0.65rem;
    font-weight: 600;
    padding: 2px 7px;
    border-radius: 99px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .badge-done { background: rgba(16,185,129,0.15); color: #10b981; }
  .badge-in_progress { background: rgba(245,200,66,0.15); color: #f5c842; }
  .badge-pending { background: rgba(71,85,105,0.3); color: #94a3b8; }
  .badge-blocked { background: rgba(239,68,68,0.15); color: #ef4444; }
  .badge-high { background: rgba(239,68,68,0.12); color: #f87171; }
  .badge-medium { background: rgba(251,191,36,0.12); color: #fbbf24; }
  .badge-low { background: rgba(71,85,105,0.2); color: #64748b; }
  .task-meta { display: flex; gap: 12px; font-size: 0.7rem; color: #475569; flex-wrap: wrap; }
  .task-meta span { display: flex; align-items: center; gap: 3px; }
  .task-result { margin-top: 8px; font-size: 0.72rem; color: #64748b; background: rgba(255,255,255,0.03); padding: 8px 10px; border-radius: 6px; line-height: 1.5; }
  .agent-avatar {
    width: 20px; height: 20px; border-radius: 50%;
    display: inline-flex; align-items: center; justify-content: center;
    font-size: 11px;
    background: rgba(124,58,237,0.2);
    border: 1px solid rgba(124,58,237,0.3);
  }
  .loading { text-align: center; padding: 40px; color: #475569; font-size: 0.875rem; }
  .error { text-align: center; padding: 40px; color: #ef4444; font-size: 0.875rem; }
  .spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid rgba(245,200,66,0.2); border-top-color: #f5c842; border-radius: 50%; animation: spin 0.7s linear infinite; margin-right: 6px; vertical-align: middle; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .pulse { animation: pulse 2s ease-in-out infinite; }
  @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }

  .section-label {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #475569;
    margin: 16px 0 8px;
  }
</style>
</head>
<body>

<div class="header">
  <div>
    <h1>🐸 Agent Task Board</h1>
    <div class="subtitle">Magic Pass Plus · Muppet Crew</div>
  </div>
  <div class="refresh-info">
    <div id="last-updated">Loading...</div>
    <div style="margin-top:2px">Auto-refreshes every 60s</div>
  </div>
</div>

<div class="stats" id="stats">
  <div class="stat"><div class="count" id="stat-total">-</div><div class="label">Total</div></div>
  <div class="stat"><div class="count" style="color:#f5c842" id="stat-inprogress">-</div><div class="label">In Progress</div></div>
  <div class="stat"><div class="count" style="color:#10b981" id="stat-done">-</div><div class="label">Done</div></div>
  <div class="stat"><div class="count" style="color:#475569" id="stat-pending">-</div><div class="label">Pending</div></div>
</div>

<div id="tasks-container">
  <div class="loading"><span class="spinner"></span>Loading tasks...</div>
</div>

<script>
const AGENT_EMOJIS = {
  clark: '📢', rocket: '🚀', gary: '🦞', scooter: '📰',
  rizzo: '💰', gonzo: '🎮', janice: '🎨', fozzie: '🎫',
  rowlf: '🏡', bunsen: '🗄️', marty: '🤖'
};

const STATUS_LABELS = {
  done: '✅ Done', in_progress: '🔄 In Progress',
  pending: '⏳ Pending', blocked: '🚫 Blocked', todo: '📋 Todo'
};

let refreshTimer;

async function loadTasks() {
  try {
    const res = await fetch('/api/tasks');
    const data = await res.json();
    
    if (data.error) throw new Error(data.error);
    
    const tasks = data.tasks || [];
    renderTasks(tasks);
    
    document.getElementById('last-updated').textContent = 
      'Updated ' + new Date(data.updated).toLocaleTimeString();
  } catch (err) {
    document.getElementById('tasks-container').innerHTML = 
      '<div class="error">Failed to load tasks: ' + err.message + '</div>';
  }
}

function renderTasks(tasks) {
  // Stats
  document.getElementById('stat-total').textContent = tasks.length;
  document.getElementById('stat-inprogress').textContent = tasks.filter(t => t.status === 'in_progress').length;
  document.getElementById('stat-done').textContent = tasks.filter(t => t.status === 'done').length;
  document.getElementById('stat-pending').textContent = tasks.filter(t => t.status === 'pending' || t.status === 'todo').length;

  // Group by status
  const groups = {
    in_progress: tasks.filter(t => t.status === 'in_progress'),
    blocked: tasks.filter(t => t.status === 'blocked'),
    pending: tasks.filter(t => ['pending','todo'].includes(t.status)),
    done: tasks.filter(t => t.status === 'done'),
  };

  let html = '';

  if (groups.in_progress.length) {
    html += '<div class="section-label">🔄 In Progress</div>';
    html += groups.in_progress.map(renderTask).join('');
  }
  if (groups.blocked.length) {
    html += '<div class="section-label">🚫 Blocked</div>';
    html += groups.blocked.map(renderTask).join('');
  }
  if (groups.pending.length) {
    html += '<div class="section-label">⏳ Pending</div>';
    html += groups.pending.map(renderTask).join('');
  }
  if (groups.done.length) {
    html += '<div class="section-label">✅ Done</div>';
    html += groups.done.map(renderTask).join('');
  }

  if (!tasks.length) html = '<div class="loading">No tasks yet.</div>';

  document.getElementById('tasks-container').innerHTML = '<div class="tasks">' + html + '</div>';
}

function renderTask(task) {
  const emoji = AGENT_EMOJIS[task.assigned_to] || '🤖';
  const statusClass = 'status-' + (task.status || 'pending');
  const statusBadge = 'badge-' + (task.status || 'pending');
  const priorityBadge = 'badge-' + (task.priority || 'medium');
  const statusLabel = STATUS_LABELS[task.status] || task.status;
  const updated = task.updated_at ? new Date(task.updated_at).toLocaleDateString('en-US', {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit'}) : '';

  return \`
    <div class="task \${statusClass}">
      <div class="task-header">
        <div class="task-title">\${task.title || 'Untitled'}</div>
        <div class="badges">
          <span class="badge \${priorityBadge}">\${task.priority || 'medium'}</span>
          <span class="badge \${statusBadge}">\${statusLabel}</span>
        </div>
      </div>
      <div class="task-meta">
        <span>\${emoji} \${task.assigned_to || 'unassigned'}</span>
        <span>📋 \${task.id}</span>
        \${updated ? '<span>🕐 ' + updated + '</span>' : ''}
      </div>
      \${task.result ? '<div class="task-result">' + task.result.substring(0, 200) + (task.result.length > 200 ? '...' : '') + '</div>' : ''}
    </div>
  \`;
}

// Initial load + auto-refresh
loadTasks();
refreshTimer = setInterval(loadTasks, 60000);
</script>
</body>
</html>`;
}
