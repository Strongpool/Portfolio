document.addEventListener('DOMContentLoaded', () => {

    // ============================================
    // 1. ИНИЦИАЛИЗАЦИЯ
    // ============================================
    const btnCheck     = document.querySelector('.btn-magic');
    const authOverlay  = document.querySelector('.auth-overlay');
    const authCloseBtn = document.querySelector('.auth-close');
    const tabBtns      = document.querySelectorAll('.tab-btn');
    const forms        = document.querySelectorAll('.auth-form');
    const loginForm    = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const helloPage    = document.querySelector('.btn-tap');
    const userInfo     = document.querySelector('.user-info');
    const logoutBtn    = document.querySelector('.logout-btn');
    const deleteBtn    = document.querySelector('.delete-btn');
    const deleteOverlay = document.querySelector('.delete-overlay');
    const deleteConfirm = document.querySelector('.confirm-delete');
    const deleteCancel = document.querySelector('.cancel-delete');
    const adminPanel   = document.querySelector('.admin-panel');
    const adminActionBtn = document.querySelector('.admin-action-btn');
    const adminActionOverlay = document.querySelector('.admin-action-overlay');
    const closeAdminActions = document.querySelector('.close-admin-actions');
    const usersListBtn = document.querySelector('.users-list-btn');
    const usersListWrapper = document.querySelector('.users-list-wrapper');
    const usersList = document.getElementById('users-list');
    const userOption = document.querySelector('.user-option');
    const deleteUserBtn = document.querySelector('.delete-user-by-admin');
    const grantAdminBtn = document.querySelector('.grant-admin');
    const changeLoginBtn = document.querySelector('.change-users-login');

    let isMouseDownInside = false;

    const ERROR_CODES = {
        error001: 'Заполните все поля',
        error002: 'Пароль должен быть не менее 6 символов',
        error003: 'Введите корректный email',
        error004: 'Неверный email или пароль',
        error005: 'Пароли не совпадают',
        error006: 'Пользователь с таким email уже существует',
        error007: 'Логин уже занят'
    };

    restoreSessionView();

    // ============================================
    // 2. ФУНКЦИИ
    // ============================================

    function getSelectedId() {
        if (!userOption || userOption.dataset.currentId === undefined) return null;
        return Number(userOption.dataset.currentId);
    }

    function restoreSessionView() {
        const user = getUserById(getSessionId());
        if (user) showLoggedIn(user);
        else {
            if (getSessionId() !== null) setSessionId(null);
            showHello();
        }
    }

    function showLoggedIn(user) {
        const sessionUser = user || getUserById(getSessionId());
        if (!sessionUser) {
            setSessionId(null);
            showHello();
            return;
        }
        helloPage.style.display = 'none';
        userInfo.style.display  = 'flex';
        adminPanel.style.display = sessionUser.isAdmin ? 'flex' : 'none';
        userInfo.querySelector('h2').textContent = `Добро пожаловать, ${sessionUser.login}!`;
    }

    function showHello() {
        helloPage.style.display = 'flex';
        userInfo.style.display  = 'none';
        adminPanel.style.display = 'none';
    }

    function doRegistration(login, email, password) {
        const newUser = {
            id: idGenerator(),
            isAdmin: users.length === 0,
            login,
            email,
            password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers();
        setSessionId(newUser.id);

        authOverlay.style.display = 'none';
        resetAuthTabs();
        showLoggedIn(newUser);
    }

    function showErrorMessage(form, message) {
        const errorEl = form.querySelector('.error-message');
        if (errorEl) {
            errorEl.textContent = ERROR_CODES[message] || 'Что-то пошло не так';
        }
    }

    function setupErrorClearing() {
        document.querySelectorAll('.auth-form').forEach(form => {
            form.addEventListener('input', () => {
                const errorEl = form.querySelector('.error-message');
                if (errorEl) errorEl.textContent = '';
            });
        });

        const clearErrors = () => {
            document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        };

        authCloseBtn.addEventListener('click', clearErrors);
        authOverlay.addEventListener('click', (e) => {
            if (e.target === authOverlay && !isMouseDownInside) {
                clearErrors();
            }
        });
    }

    function validateLoginForm(form, email, password) {
        if (!email || !password) {
            showErrorMessage(form, 'error001');
            return null;
        }

        const found = users.find(u => u.email === email && u.password === password);
        if (!found) {
            showErrorMessage(form, 'error004');
            return null;
        }

        return found;
    }

    function validateRegisterForm(form, login, email, password, retryPassword) {
        if (!login || !email || !password || !retryPassword) {
            showErrorMessage(form, 'error001');
            return false;
        }

        if (password.length < 6) {
            showErrorMessage(form, 'error002');
            return false;
        }

        if (password !== retryPassword) {
            showErrorMessage(form, 'error005');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showErrorMessage(form, 'error003');
            return false;
        }

        if (users.find(u => u.email === email)) {
            showErrorMessage(form, 'error006');
            return false;
        }

        if(users.find(u => u.login === login)) {
            showErrorMessage(form, 'error007');
            return false;
        }   

        return true;
    }

    function resetAuthTabs() {
        tabBtns.forEach(b => b.classList.remove('active'));
        forms.forEach(f => f.classList.remove('active'));

        if (tabBtns[0]) tabBtns[0].classList.add('active');
        if (forms[0])   forms[0].classList.add('active');
    }

    function deleteOwnAccaunt() {
        const id = getSessionId();
        if (id === null) {
            showHello();
            return;
        }
        users = users.filter(u => Number(u.id) !== id);
        saveUsers();
        setSessionId(null);
        showHello();
        clearAuthForms();
    }

    function clearAuthForms() {
        document.querySelectorAll('.auth-form input').forEach(input => {
            input.value = '';
        });
    }

    function loadUsers() {
        usersList.innerHTML = '';
        users.forEach((row, index) => {
            const userOptionBtn = document.createElement('button');
            userOptionBtn.classList.add('user-btn');
            userOptionBtn.dataset.id = String(row.id);
            const role = row.isAdmin ? 'Админ' : 'Юзер';
            userOptionBtn.textContent = `${index + 1}. ID: ${row.id}. ${row.login} (${row.email}) - ${role}`;
            usersList.appendChild(userOptionBtn);
        });
    }

    function changeUserLogin(targetId, newLogin) {
        const row = getUserById(targetId);
        if (!row) return;

        row.login = newLogin;
        saveUsers();

        if (getSessionId() === Number(row.id)) {
            userInfo.querySelector('h2').textContent = `Добро пожаловать, ${newLogin}!`;
        }
        loadUsers();
    }

    function grantAdminRights(targetId) {
        const row = getUserById(targetId);
        if (!row) return;

        row.isAdmin = true;
        saveUsers();

        if (getSessionId() === Number(row.id)) {
            adminPanel.style.display = 'flex';
        }
        loadUsers();
    }

    function deleteUserByAdmin(targetId) {
        const id = Number(targetId);
        if (!id) return;

        users = users.filter(u => Number(u.id) !== id);
        saveUsers();

        if (userOption) {
            userOption.style.display = 'none';
            delete userOption.dataset.currentId;
        }

        if (getSessionId() === id) {
            setSessionId(null);
            showHello();
            clearAuthForms();
            return;
        }

        loadUsers();
    }

    // ============================================
    // 3. ОБРАБОТКА ФОРМ
    // ============================================

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email    = loginForm.querySelector('input[type="email"]').value.trim().toLowerCase();
        const password = loginForm.querySelector('input[type="password"]').value;
        const found = validateLoginForm(loginForm, email, password);
        if (!found) return;

        setSessionId(found.id);
        clearAuthForms();
        authOverlay.style.display = 'none';
        resetAuthTabs();
        showLoggedIn(found);
    });

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const login         = document.getElementById('login').value.trim();
        const email         = registerForm.querySelector('input[type="email"]').value.trim().toLowerCase();
        const password      = document.getElementById('password').value;
        const retryPassword = document.getElementById('retry-password').value;

        if (!validateRegisterForm(registerForm, login, email, password, retryPassword)) {
            return;
        }

        doRegistration(login, email, password);
    });

    // ============================================
    // 4. ОТКРЫТИЕ МОДАЛКИ
    // ============================================
    btnCheck.addEventListener('click', () => {
        const sessionUser = getUserById(getSessionId());
        if (sessionUser) showLoggedIn(sessionUser);
        else authOverlay.style.display = 'flex';
    });

    // ============================================
    // 5. УПРАВЛЕНИЕ МОДАЛКОЙ
    // ============================================
    authOverlay.addEventListener('mousedown', (e) => {
        isMouseDownInside = e.target !== authOverlay;
    });

    authCloseBtn.addEventListener('click', () => {
        authOverlay.style.display = 'none';
        resetAuthTabs();
        clearAuthForms();
    });

    authOverlay.addEventListener('click', (e) => {
        if (e.target === authOverlay && !isMouseDownInside) {
            authOverlay.style.display = 'none';
            resetAuthTabs();
            clearAuthForms();
        }
    });

    // ============================================
    // 6. ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
    // ============================================
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            forms.forEach(f => f.classList.remove('active'));

            btn.classList.add('active');

            const targetForm = document.getElementById(btn.dataset.tab + '-form');
            if (targetForm) targetForm.classList.add('active');
        });
    });

    // ============================================
    // 7. ВАЛИДАЦИЯ ФОРМ
    // ============================================
    setupErrorClearing();
    setTimeout(() => {
        clearAuthForms();
    }, 50);

    // ============================================
    // 8. Удаление профиля
    // ============================================
    deleteBtn.addEventListener('click', () => {
        deleteOverlay.style.display = 'flex';
    });

    deleteConfirm.addEventListener('click', () => {
        deleteOwnAccaunt();
        deleteOverlay.style.display = 'none';
    });

    deleteCancel.addEventListener('click', () => {
        deleteOverlay.style.display = 'none';
    });

    // ============================================
    // 9. АДМИН-ПАНЕЛЬ
    // ============================================
    if (adminActionBtn && adminActionOverlay) {
        adminActionBtn.addEventListener('click', () => {
            adminActionOverlay.style.display = 'flex';
        });
    }

    if (closeAdminActions && adminActionOverlay) {
        closeAdminActions.addEventListener('click', () => {
            adminActionOverlay.style.display = 'none';
            usersListWrapper.classList.remove('open');
            if (userOption) {
                userOption.style.display = 'none';
                delete userOption.dataset.currentId;
            }
        });
    }

    usersListBtn.addEventListener('click', () => {
        const willOpen = !usersListWrapper.classList.contains('open');

        if (willOpen) {
            loadUsers();
        }

        usersListWrapper.classList.toggle('open');
        if (userOption) {
            userOption.style.display = 'none';
            delete userOption.dataset.currentId;
        }
    });

    usersList.addEventListener('click', (e) => {
        const clickedBtn = e.target.closest('.user-btn');
        if (!clickedBtn || !userOption) return;

        const clickedId = clickedBtn.dataset.id;
        const isAlreadyOpen =
            userOption.style.display === 'flex' &&
            userOption.dataset.currentId === clickedId;

        if (isAlreadyOpen) {
            userOption.style.display = 'none';
            delete userOption.dataset.currentId;
            return;
        }

        userOption.style.display = 'flex';
        userOption.dataset.currentId = clickedId;
    });

    changeLoginBtn.addEventListener('click', () => {
        const targetId = getSelectedId();
        if (!targetId) return;

        const newLogin = prompt('Введите новый логин для пользователя:');
        if (!newLogin || newLogin.trim() === '') {
            alert('Логин не может быть пустым.');
            return;
        }
        changeUserLogin(targetId, newLogin.trim());
    });

    deleteUserBtn.addEventListener('click', () => {
        deleteUserByAdmin(getSelectedId());
    });

    grantAdminBtn.addEventListener('click', () => {
        grantAdminRights(getSelectedId());
    });

    // ============================================
    // 10. ВЫХОД ИЗ АККАУНТА
    // ============================================
    logoutBtn.addEventListener('click', () => {
        setSessionId(null);
        showHello();
        clearAuthForms();
    });

});
