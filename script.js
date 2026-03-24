// ── STATE ──
let apiKey = localStorage.getItem('openrouter_api_key') || '';
let sessions = JSON.parse(localStorage.getItem('cm_sessions') || '[]');
let currentSessionId = null;
let pendingFiles = []; // {name, size, content, type}
let isStreaming = false;

// ── INIT ──
(function init() {
  if (apiKey) {
    document.getElementById('apiModal').style.display = 'none';
  }
  renderHistory();
  if (sessions.length === 0) newChat();
  else loadSession(sessions[0].id);
})();

function saveApiKey() {
  const k = document.getElementById('apiKeyInput').value.trim();
  if (!k) { showToast('Please enter an API key'); return; }
  apiKey = k;
  localStorage.setItem('openrouter_api_key', k);
  document.getElementById('apiModal').style.display = 'none';
}

function changeKey() {
  document.getElementById('apiKeyInput').value = '';
  document.getElementById('apiModal').style.display = 'flex';
}

// ── SESSIONS ──
function newChat() {
  const id = Date.now().toString();
  const session = { id, title: 'New Chat', messages: [], createdAt: Date.now() };
  sessions.unshift(session);
  saveSessions();
  loadSession(id);
  renderHistory();
}

function loadSession(id) {
  currentSessionId = id;
  const session = getSession(id);
  document.getElementById('chatTitle').textContent = session.title;

  // Mark active
  document.querySelectorAll('.history-item').forEach(el => {
    el.classList.toggle('active', el.dataset.id === id);
  });

  // Render messages
  const inner = document.getElementById('messagesInner');
  inner.innerHTML = '';
  if (session.messages.length === 0) {
    inner.innerHTML = `
      <div class="welcome" id="welcomeScreen">
        <div class="welcome-icon">🧠</div>
        <h2>How can I help you?</h2>
        <p>Ask me anything — code debugging, explanations, writing, analysis, or just a conversation.</p>
        <div class="welcome-chips">
          <div class="chip" onclick="useChip(this)">🐛 Fix a bug in my code</div>
          <div class="chip" onclick="useChip(this)">📖 Explain a concept</div>
          <div class="chip" onclick="useChip(this)">✍️ Review my code</div>
          <div class="chip" onclick="useChip(this)">⚡ Optimize this function</div>
          <div class="chip" onclick="useChip(this)">🔒 Find security issues</div>
          <div class="chip" onclick="useChip(this)">💡 Suggest improvements</div>
        </div>
      </div>`;
  } else {
    session.messages.forEach(m => appendBubble(m.role, m.content, m.files, false));
  }
  scrollBottom();
}

function getSession(id) {
  return sessions.find(s => s.id === id);
}

function saveSessions() {
  localStorage.setItem('cm_sessions', JSON.stringify(sessions));
}

function deleteSession(id, e) {
  e.stopPropagation();
  sessions = sessions.filter(s => s.id !== id);
  saveSessions();
  renderHistory();
  if (currentSessionId === id) {
    if (sessions.length > 0) loadSession(sessions[0].id);
    else newChat();
  }
}

function renderHistory() {
  const list = document.getElementById('historyList');
  if (sessions.length === 0) {
    list.innerHTML = `<div style="font-size:12px;color:var(--muted);padding:8px 10px;">No chats yet</div>`;
    return;
  }
  list.innerHTML = sessions.map(s => `
    <div class="history-item ${s.id === currentSessionId ? 'active' : ''}" 
         data-id="${s.id}" onclick="loadSession('${s.id}')">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
      <span>${escHtml(s.title)}</span>
      <button class="history-del" onclick="deleteSession('${s.id}', event)" title="Delete">✕</button>
    </div>
  `).join('');
}

// ── FILE HANDLING ──
function handleFileSelect(input) {
  Array.from(input.files).forEach(file => {
    const reader = new FileReader();
    reader.onload = (e) => {
      pendingFiles.push({ name: file.name, size: file.size, content: e.target.result, type: file.type });
      renderAttachPreview();
    };
    if (file.type.startsWith('image/')) reader.readAsDataURL(file);
    else reader.readAsText(file);
  });
  input.value = '';
}

function renderAttachPreview() {
  const strip = document.getElementById('attachPreview');
  if (pendingFiles.length === 0) { strip.classList.remove('show'); return; }
  strip.classList.add('show');
  strip.innerHTML = pendingFiles.map((f, i) => `
    <div class="attach-chip">
      <span>${fileIcon(f.name)}</span>
      <span>${escHtml(f.name)}</span>
      <span style="color:var(--muted);font-size:11px;">(${fmtSize(f.size)})</span>
      <button class="attach-chip-remove" onclick="removeFile(${i})">✕</button>
    </div>
  `).join('');
}

function removeFile(i) {
  pendingFiles.splice(i, 1);
  renderAttachPreview();
}

function fileIcon(name) {
  const ext = name.split('.').pop().toLowerCase();
  const map = { js:'🟨', ts:'🔷', py:'🐍', html:'🌐', css:'🎨', json:'📋', md:'📝', txt:'📄', java:'☕', cpp:'⚙️', c:'⚙️', cs:'💜', php:'🐘', rb:'💎', go:'🐹', rs:'🦀', sql:'🗄️', sh:'🔧', png:'🖼️', jpg:'🖼️', jpeg:'🖼️', pdf:'📕' };
  return map[ext] || '📄';
}

function fmtSize(b) {
  if (b < 1024) return b + 'B';
  if (b < 1024*1024) return (b/1024).toFixed(1) + 'KB';
  return (b/1024/1024).toFixed(1) + 'MB';
}

// ── SEND ──
async function sendMessage() {
  if (isStreaming) return;
  if (!apiKey) { document.getElementById('apiModal').style.display = 'flex'; return; }

  const input = document.getElementById('msgInput');
  const text = input.value.trim();
  if (!text && pendingFiles.length === 0) return;

  const files = [...pendingFiles];
  pendingFiles = [];
  renderAttachPreview();
  input.value = '';
  autoResize(input);

  // Hide welcome
  const welcome = document.getElementById('welcomeScreen');
  if (welcome) welcome.remove();

  // Append user bubble
  appendBubble('user', text, files, true);
  scrollBottom();

  // Build messages for API
  const session = getSession(currentSessionId);

  // Build content for this message
  let userContent = text;
  if (files.length > 0) {
    const fileTexts = files.map(f => {
      if (f.type.startsWith('image/')) return `[Image attached: ${f.name}]`;
      return `\n\n--- File: ${f.name} ---\n${f.content}\n--- End of ${f.name} ---`;
    }).join('\n');
    userContent = (text ? text + '\n' : '') + fileTexts;
  }

  // Save user message
  session.messages.push({ role: 'user', content: text || '[Files attached]', files });
  if (session.messages.length === 1) {
    session.title = (text || files[0]?.name || 'Chat').slice(0, 36);
    document.getElementById('chatTitle').textContent = session.title;
    renderHistory();
  }
  saveSessions();

  // Show typing
  const typingId = 'typing-' + Date.now();
  appendTyping(typingId);
  scrollBottom();

  isStreaming = true;
  document.getElementById('sendBtn').disabled = true;

  try {
    // Build API messages
    const apiMessages = session.messages.slice(0, -1).map(m => ({
      role: m.role,
      content: m.role === 'user' ? (m.content + (m.files?.length ? '\n' + m.files.filter(f => !f.type.startsWith('image/')).map(f => `\n--- File: ${f.name} ---\n${f.content}\n---`).join('') : '')) : m.content
    }));
    apiMessages.push({ role: 'user', content: userContent });

    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'stepfun/step-3.5-flash:free',
        messages: [
          { role: 'system', content: 'You are CodeMind, an expert AI assistant specializing in code analysis, debugging, and explanation. You can also answer general questions. Format code with markdown code blocks. Be concise but thorough.' },
          ...apiMessages
        ]
      })
    });

    const data = await res.json();
    document.getElementById(typingId)?.remove();

    if (data.error) {
      appendBubble('ai', `⚠️ Error: ${data.error.message}`, [], true);
    } else {
      const reply = data.choices?.[0]?.message?.content || '(No response)';
      appendBubble('ai', reply, [], true);
      session.messages.push({ role: 'assistant', content: reply, files: [] });
      saveSessions();
    }
  } catch (err) {
    document.getElementById(typingId)?.remove();
    appendBubble('ai', `⚠️ Network error: ${err.message}`, [], true);
  }

  isStreaming = false;
  document.getElementById('sendBtn').disabled = false;
  scrollBottom();
}

// ── RENDER ──
function appendBubble(role, content, files = [], animate = true) {
  const inner = document.getElementById('messagesInner');
  const row = document.createElement('div');
  row.className = `msg-row ${role}`;
  if (!animate) row.style.animation = 'none';

  const isUser = role === 'user';

  let filesHtml = '';
  if (files && files.length > 0) {
    filesHtml = files.map(f => `
      <div class="file-preview">
        <span class="file-preview-icon">${fileIcon(f.name)}</span>
        <div>
          <div class="file-preview-name">${escHtml(f.name)}</div>
          <div class="file-preview-size">${fmtSize(f.size)}</div>
        </div>
      </div>
    `).join('');
  }

  const formattedContent = isUser ? escHtml(content) : formatMarkdown(content);

  row.innerHTML = `
    <div class="avatar ${role}">${isUser ? 'U' : '🧠'}</div>
    <div style="flex:1;min-width:0;">
      <div class="bubble ${role}">
        ${filesHtml}
        <div>${formattedContent}</div>
      </div>
      ${!isUser ? `
        <div class="bubble-actions">
          <button class="bubble-action-btn" onclick="copyBubble(this, ${JSON.stringify(content).replace(/</g,'&lt;')})">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
            Copy
          </button>
        </div>` : ''}
    </div>
  `;

  inner.appendChild(row);
}

function appendTyping(id) {
  const inner = document.getElementById('messagesInner');
  const row = document.createElement('div');
  row.className = 'msg-row ai';
  row.id = id;
  row.innerHTML = `
    <div class="avatar ai">🧠</div>
    <div class="bubble ai">
      <div class="typing-dot"><span></span><span></span><span></span></div>
    </div>
  `;
  inner.appendChild(row);
}

function copyBubble(btn, text) {
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = '✓ Copied';
    setTimeout(() => { btn.innerHTML = '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg> Copy'; }, 1500);
  });
}

function formatMarkdown(text) {
  return text
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    // code blocks
    .replace(/```(\w+)?\n?([\s\S]*?)```/g, (_, lang, code) =>
      `<pre><code class="lang-${lang||''}">${code.trim()}</code></pre>`)
    // inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // headers
    .replace(/^### (.+)$/gm, '<h4 style="font-size:14px;font-weight:600;margin:12px 0 6px;color:var(--accent)">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 style="font-size:15px;font-weight:700;margin:14px 0 7px;">$1</h3>')
    .replace(/^# (.+)$/gm, '<h2 style="font-size:17px;font-weight:700;margin:16px 0 8px;">$1</h2>')
    // lists
    .replace(/^- (.+)$/gm, '<li style="margin:3px 0;padding-left:4px;">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, m => `<ul style="padding-left:18px;margin:8px 0;">${m}</ul>`)
    // numbered lists
    .replace(/^\d+\. (.+)$/gm, '<li style="margin:3px 0;">$1</li>')
    // line breaks
    .replace(/\n\n/g, '</p><p style="margin:8px 0;">')
    .replace(/\n/g, '<br>');
}

function escHtml(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
}

function scrollBottom() {
  const w = document.getElementById('messagesWrap');
  setTimeout(() => { w.scrollTop = w.scrollHeight; }, 50);
}

function useChip(el) {
  document.getElementById('msgInput').value = el.textContent.replace(/^[^\w]+/, '').trim();
  document.getElementById('msgInput').focus();
  autoResize(document.getElementById('msgInput'));
}

function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
}

function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 160) + 'px';
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}