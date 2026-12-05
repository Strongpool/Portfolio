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
        error006: 'Пользователь с таким email уже существует'
    };

    // Загрузка данных из localStorage
    let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    let users       = JSON.parse(localStorage.getItem('users'))       || [];

    // Восстановление состояния страницы
    if (currentUser !== null) {
        showLoggedIn();
    } else {
        showHello();
    }

    // ============================================
    // 2. ФУНКЦИИ
    // ============================================

    function showLoggedIn(){
        helloPage.style.display = 'none';
        userInfo.style.display  = 'flex';
        currentUser.isAdmin ? adminPanel.style.display = 'flex' : adminPanel.style.display = 'none';
        userInfo.querySelector('h2').textContent = `Добро пожаловать, ${currentUser.login}!`;
    }

    function showHello(){
        helloPage.style.display = 'flex';
        userInfo.style.display  = 'none';
        adminPanel.style.display = 'none';
    }

    function saveState() {
        localStorage.setItem('users', JSON.stringify(users));
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
}

    function doRegistration(login, email, password) {
        const user = {isAdmin: false, login, email, password };

        currentUser = user;
        users.push(user);

        if(!users.some(u => u.email !== email)){
            currentUser.isAdmin = true;
        }

        saveState();

        authOverlay.style.display = 'none';
        resetAuthTabs();
        showLoggedIn();

        console.log('currentUser:', currentUser);
    }

    function doLogin(email, password) {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            currentUser = user;
            saveState();
            authOverlay.style.display = 'none';
            resetAuthTabs();
            showLoggedIn();
        }
    }

    function showErrorMessage(form, message) {
        const errorEl = form.querySelector('.error-message');
        if (errorEl) {
            errorEl.textContent = ERROR_CODES[message] || 'Что-то пошло не так';
        }
    };

    function setupErrorClearing() {
        // Очистка при вводе в поля
        document.querySelectorAll('.auth-form').forEach(form => {
            form.addEventListener('input', () => {
                const errorEl = form.querySelector('.error-message');
                if (errorEl) errorEl.textContent = '';
            });
        });

        // Очистка ошибок при закрытии модалки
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

    function validateLoginForm(loginForm, email, password) {
        if (!email || !password) {
            showErrorMessage(loginForm, 'error001');
            return false;
        }

        const user = users.find(u => u.email === email && u.password === password);
        if (!user) {
            showErrorMessage(loginForm, 'error004');
            return false;
        }

        return true;
    };

    function validateRegisterForm(registerForm, login, email, password, retryPassword) {
        
        if (!login || !email || !password || !retryPassword) {
            showErrorMessage(registerForm, 'error001');
            return false;
        }

        if (password.length < 6) {
            showErrorMessage(registerForm, 'error002');
            return false;
        }

        if (password !== retryPassword) {
            showErrorMessage(registerForm, 'error005');
            return false;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showErrorMessage(registerForm, 'error003');
            return false;
        }

        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            showErrorMessage(registerForm, 'error006');
            return false;
        }

        return true;
    };
    
    function resetAuthTabs() {
        tabBtns.forEach(b => b.classList.remove('active'));
        forms.forEach(f => f.classList.remove('active'));

        if (tabBtns[0]) tabBtns[0].classList.add('active');
        if (forms[0])   forms[0].classList.add('active');
    }

    function deleteOwnAccaunt() {
        if (!currentUser) return;
        users = users.filter(u => u.email !== currentUser.email);
        currentUser = null;
        saveState();
        showHello();
        clearAuthForms();
    };

    function clearAuthForms(){
        document.querySelectorAll('.auth-form input').forEach(input =>{
            input.value = '';
        })
    };

    function loadUsers(){
        usersList.innerHTML = '';
        users.forEach((user, index) => {
            const userOptionBtn = document.createElement('button');
            userOptionBtn.classList.add('user-btn');
            userOptionBtn.dataset.email = user.email;
            const role = user.isAdmin ? 'Админ' : 'Юзер';
            userOptionBtn.textContent = `${index + 1}. ${user.login} (${user.email})` + ` - ${role}`;
            usersList.appendChild(userOptionBtn);
        });
    }

    function changeUserLogin(email, newLogin) {
        const user = users.find(u => u.email === email);
        if(!user) return;

        user.login = newLogin;
        saveState();

        if (currentUser && currentUser.email === email) {
            currentUser.login = newLogin;
            saveState();
            userInfo.querySelector('h2').textContent = `Добро пожаловать, ${newLogin}!`;
        }
        loadUsers();
    }

    function grantAdminRights(email) {
        const user = users.find(u => u.email === email);
        if(!user) return;
        user.isAdmin = true;
        saveState();
        console.log(`Пользователю ${user.login} выданы права администратора.`);
        loadUsers();
    }

    function deleteUserByAdmin(email) {
        users = users.filter(u => u.email !== email);
        saveState();
        if(currentUser && currentUser.email === email) {
            deleteOwnAccaunt();
        }
        loadUsers();
    } 

    // ============================================
    // 3. ОБРАБОТКА ФОРМ
    // ============================================

        loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email    = loginForm.querySelector('input[type="email"]').value.trim();
        const password = loginForm.querySelector('input[type="password"]').value.trim();

        if (!validateLoginForm(loginForm, email, password)) {
            return;
        }

        doLogin(email, password);
    });

        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const login         = document.getElementById('login').value.trim();
            const email         = registerForm.querySelector('input[type="email"]').value.trim();
            const password      = document.getElementById('password').value.trim();
            const retryPassword = document.getElementById('retry-password').value.trim();

            if (!validateRegisterForm(registerForm, login, email, password, retryPassword)) {
                return;
            }

            doRegistration(login, email, password);
        });


    // ============================================
    // 4. ОТКРЫТИЕ МОДАЛКИ
    // ============================================
    btnCheck.addEventListener('click', () => {
        currentUser = JSON.parse(localStorage.getItem('currentUser'));

        if (currentUser === null) {
            authOverlay.style.display = 'flex';
        } else {
            showLoggedIn();
        }
    });


    // ============================================
    // 5. УПРАВЛЕНИЕ МОДАЛКОЙ
    // ============================================
    authOverlay.addEventListener('mousedown', (e) =>{
        isMouseDownInside = e.target !== authOverlay;
    });

    authCloseBtn.addEventListener('click', () => {
        authOverlay.style.display = 'none';
        resetAuthTabs();
        clearAuthForms()
    });

    authOverlay.addEventListener('click', (e) => {
        if (e.target === authOverlay && !isMouseDownInside) {
            authOverlay.style.display = 'none';
            resetAuthTabs();
            clearAuthForms()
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
    deleteBtn.addEventListener('click', () =>{
        deleteOverlay.style.display = "flex";
    });

    deleteConfirm.addEventListener('click', () =>{
        deleteOwnAccaunt();
        deleteOverlay.style.display = "none";
    });

    deleteCancel.addEventListener('click', () =>{
        deleteOverlay.style.display = "none";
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
            if(userOption){
                userOption.style.display = 'none';
            }
        });
    }

    usersListBtn.addEventListener('click', () => {
        const willOpen = !usersListWrapper.classList.contains('open');

        if (willOpen) {
            loadUsers();
        }

        usersListWrapper.classList.toggle('open');
        if (userOption) userOption.style.display = 'none';
    });

    // Один обработчик на контейнере usersList
    usersList.addEventListener('click', (e) => {
        const clickedBtn = e.target.closest('.user-btn');
    
        if (clickedBtn) {
            const email = clickedBtn.dataset.email;
            const user = users.find(u => u.email === email);
        
            if (user && userOption) {
                // Проверяем, открыт ли уже userOption для этого же пользователя
                const isAlreadyOpen = 
                    userOption.style.display === 'flex' && 
                    userOption.dataset.currentEmail === email;

                if (isAlreadyOpen) {
                    // Закрываем при повторном клике
                    userOption.style.display = 'none';
                } else {
                    // Показываем и сохраняем email
                    userOption.style.display = 'flex';
                    userOption.dataset.currentEmail = email;
                    console.log('Выбран пользователь:', user);
                }
            }
        }
    });

    changeLoginBtn.addEventListener('click', () => {
        const emailToChange = userOption.dataset.currentEmail;
        const newLogin = prompt("Введите новый логин для пользователя:");
        if(!newLogin || newLogin.trim() === "") {
            alert("Логин не может быть пустым.");
            return;
        }
        changeUserLogin(emailToChange, newLogin.trim());
    });

    deleteUserBtn.addEventListener('click', () => {
        const emailToDelete = userOption.dataset.currentEmail;
        deleteUserByAdmin(emailToDelete);
    });

    grantAdminBtn.addEventListener('click', () => {
        const emailToGrant = userOption.dataset.currentEmail;
        grantAdminRights(emailToGrant);
    });

    // ============================================
    // 10. ВЫХОД ИЗ АККАУНТА
    // ============================================
    logoutBtn.addEventListener('click', () => {
        currentUser = null;
        saveState();

        showHello();

        clearAuthForms();
    });

});