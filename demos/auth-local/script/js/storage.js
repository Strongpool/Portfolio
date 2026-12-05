// ============================================
// 1. ИНИЦИАЛИЗАЦИЯ
// ============================================

    var users = JSON.parse(localStorage.getItem('users')) || [];

// ============================================
// 2. ФУНКЦИИ
// ============================================

function idGenerator() {
    const withId = users.filter(u => u.id !== undefined && u.id !== null);
    return withId.length > 0 ? Math.max(...withId.map(u => Number(u.id))) + 1 : 1;
}

function getSessionId() {
    const raw = localStorage.getItem('sessionId');
    return raw === null ? null : Number(raw);
}

function setSessionId(id) {
    if (id === null) {
        localStorage.removeItem('sessionId');
        return;
    }
    localStorage.setItem('sessionId', String(id));
}

function getUserById(id) {
    if (id === null || id === undefined || id === '') return null;
    return users.find(u => Number(u.id) === Number(id)) || null;
}

function saveUsers() {
    localStorage.setItem('users', JSON.stringify(users));
}