// Configuration
const API_BASE = '/api';
let currentSessionId = null;

// DOM Elements
const sessionList = document.getElementById('session-list');
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const newSessionBtn = document.getElementById('new-session-btn');
const currentSessionTitle = document.getElementById('current-session-title');
const memoryModal = document.getElementById('memory-modal');
const searchMemoryBtn = document.getElementById('search-memory-btn');
const extractMemoryBtn = document.getElementById('extract-memory-btn');
const closeMemoryModal = document.querySelector('.close-modal');
const memorySearchInput = document.getElementById('memory-search-input');
const doSearchBtn = document.getElementById('do-search-btn');
const searchResults = document.getElementById('search-results');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    fetchSessions();
    
    // Event Listeners
    newSessionBtn.addEventListener('click', createSession);
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Modal Listeners
    searchMemoryBtn.addEventListener('click', () => memoryModal.classList.add('active'));
    closeMemoryModal.addEventListener('click', () => memoryModal.classList.remove('active'));
    doSearchBtn.addEventListener('click', searchMemories);
    extractMemoryBtn.addEventListener('click', extractMemory);
    
    // Auto-resize textarea
    userInput.addEventListener('input', () => {
        userInput.style.height = 'auto';
        userInput.style.height = userInput.scrollHeight + 'px';
    });
});

// --- API Calls ---

async function fetchSessions() {
    try {
        const res = await fetch(`${API_BASE}/sessions`);
        const sessions = await res.json();
        renderSessions(sessions);
    } catch (err) {
        console.error('Fetch sessions failed', err);
    }
}

async function createSession() {
    try {
        const res = await fetch(`${API_BASE}/sessions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: `Hội thoại mới ${new Date().toLocaleTimeString()}` })
        });
        const newSession = await res.json();
        await fetchSessions();
        selectSession(newSession.id, newSession.title);
    } catch (err) {
        alert('Không thể tạo phiên mới');
    }
}

async function selectSession(id, title) {
    currentSessionId = id;
    currentSessionTitle.innerText = title;
    
    // Enable input
    userInput.disabled = false;
    sendBtn.disabled = false;
    userInput.placeholder = "Hỏi tôi bất cứ điều gì...";
    
    // Update active class in UI
    document.querySelectorAll('.session-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.id === id) item.classList.add('active');
    });

    // Clear and Show welcome message or history
    chatMessages.innerHTML = `
        <div class="ai-typing-indicator">
            <span class="status-text">Đang tải lịch sử...</span>
        </div>
    `;
    
    // In a real app, I'd fetch history here. For now, empty start.
    chatMessages.innerHTML = `
        <div class="welcome-screen">
            <div class="welcome-icon"><i class="fas fa-robot"></i></div>
            <h1>Phiên làm việc: ${title}</h1>
            <p>Hãy bắt đầu cuộc trò chuyện. Tôi sẽ ghi nhớ những gì bạn nói.</p>
        </div>
    `;
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text || !currentSessionId) return;

    // Add User Message to UI
    appendMessage('user', text);
    userInput.value = '';
    userInput.style.height = 'auto';

    // Show AI "Typing"
    const aiMessageId = appendMessage('ai', '...', true);

    try {
        const res = await fetch(`${API_BASE}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                session_id: currentSessionId, 
                message: text 
            })
        });
        
        const data = await res.json();
        updateMessage(aiMessageId, data.reply);
    } catch (err) {
        updateMessage(aiMessageId, 'Có lỗi xảy ra khi gọi AI. Hãy đảm bảo Ollama đang chạy.');
    }
}

async function searchMemories() {
    const query = memorySearchInput.value.trim();
    if (!query || !currentSessionId) return;

    searchResults.innerHTML = '<div class="loader-small"></div>';
    
    try {
        const res = await fetch(`${API_BASE}/memories/search?query=${encodeURIComponent(query)}&session_id=${currentSessionId}`);
        const data = await res.json();
        
        searchResults.innerHTML = '';
        if (data.length === 0) {
            searchResults.innerHTML = '<p style="text-align:center; color:gray;">Không tìm thấy kỷ niệm nào phù hợp.</p>';
            return;
        }

        data.forEach(mem => {
            const div = document.createElement('div');
            div.className = 'memory-result';
            div.innerHTML = `
                <p>${mem.content}</p>
                <div class="memory-meta">
                    <span class="importance-badge">Importance: ${Math.round(mem.importance * 100)}%</span>
                </div>
            `;
            searchResults.appendChild(div);
        });
    } catch (err) {
        searchResults.innerHTML = '<p style="color:red;">Lỗi tìm kiếm.</p>';
    }
}

async function extractMemory() {
    if (!currentSessionId) return;
    
    const btnIcon = extractMemoryBtn.querySelector('i');
    btnIcon.classList.add('fa-spin');
    
    try {
        const res = await fetch(`${API_BASE}/memories/extract`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ session_id: currentSessionId })
        });
        const data = await res.json();
        alert('Tóm tắt thành công: ' + data.content);
    } catch (err) {
        alert('Lỗi khi ép tóm tắt.');
    } finally {
        btnIcon.classList.remove('fa-spin');
    }
}

// --- UI Helpers ---

function renderSessions(sessions) {
    sessionList.innerHTML = '';
    sessions.forEach(s => {
        const li = document.createElement('li');
        li.className = `session-item ${currentSessionId === s.id ? 'active' : ''}`;
        li.dataset.id = s.id;
        li.innerText = s.title;
        li.title = s.title;
        li.onclick = () => selectSession(s.id, s.title);
        sessionList.appendChild(li);
    });
}

function appendMessage(role, text, isAITyping = false) {
    const div = document.createElement('div');
    const id = 'msg-' + Date.now();
    div.id = id;
    div.className = `message message-${role}`;
    div.innerText = text;
    
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    return id;
}

function updateMessage(id, text) {
    const el = document.getElementById(id);
    if (el) {
        el.innerText = text;
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}
