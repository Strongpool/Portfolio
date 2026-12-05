import { sendFormData } from "./api.js";
document.addEventListener("DOMContentLoaded", () => {

    const DESKTOP_MIN = 768;

    const header = document.querySelector(".header");
    const burger = document.querySelector(".burger-menu");
    const overlay = document.querySelector(".overlay");
    const burgBtn = document.querySelector("#burger-menu-button");
    const burgCloseBtn = document.querySelector("#burger-close");
    const nav = document.querySelector("#burger-content");
    const orderBtns = document.querySelectorAll(".order-btn");
    const orderSubmitModal = document.querySelector(".order-submit-modal");
    const closeOrderSubmitBtn = document.querySelector("#close-order-submit-btn");

    if (!header || !burger || !overlay || !burgBtn || !burgCloseBtn || !nav) {
        return;
    }

    let isDesktop = null;
    let isMouseDown = false;

    function openModal(whatModal) {
        whatModal.classList.add("open");
        overlay.classList.add("active");
        document.body.classList.add("overflow-hidden");
    }

    function closeModal(whatModal) {
        whatModal.classList.remove("open");
        overlay.classList.remove("active");
        document.body.classList.remove("overflow-hidden");
    }

    function bindOrderForm(formEl) {
        if (!formEl) return;

        const tabs = formEl.querySelectorAll(".contact-methods button");
        const fields = formEl.querySelectorAll("[data-field]");
        const submitBtn = formEl.querySelector(".order-submit");
        const statusEl = formEl.querySelector(".form-status");

        function setContactTab(type) {
            tabs.forEach((t) => t.classList.toggle("current", t.dataset.contact === type));
            fields.forEach((field) => {
                const show = field.dataset.field === type;
                field.required = show;
                field.hidden = !show;
                field.disabled = !show;
            });
        }

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => setContactTab(tab.dataset.contact));
        });

        formEl.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!submitBtn) return;

            const originalValue = submitBtn.value;
            submitBtn.value = "Отправка...";
            submitBtn.disabled = true;
            if (statusEl) statusEl.textContent = "";

            try {
                await sendFormData(formEl);
                formEl.reset();
                setContactTab("email");
                if (statusEl) statusEl.textContent = "Заявка отправлена";
            } catch (error) {
                if (statusEl) {
                    statusEl.textContent =
                        error.message || "Плаки-плаки, я не смог отправить данные";
                }
            } finally {
                submitBtn.value = originalValue;
                submitBtn.disabled = false;
            }
        });

        setContactTab("email");
    }

    function setDesktopLayout(whatModal) {
        closeModal(whatModal);
        header.appendChild(nav);
        nav.classList.add("menu-in-header");
        burgBtn.classList.add("menu-invisible");
        burger.classList.add("menu-invisible");
        overlay.classList.add("menu-invisible");
    }

    function setMobileLayout() {
        burger.appendChild(nav);
        nav.classList.remove("menu-in-header");
        burgBtn.classList.remove("menu-invisible");
        burger.classList.remove("menu-invisible");
        overlay.classList.remove("menu-invisible");
    }

    function syncLayout() {
        const desktop = window.innerWidth >= DESKTOP_MIN;
        if (desktop === isDesktop) return;

        if (desktop) {
            setDesktopLayout(burger);
        } else {
            setMobileLayout();
        }

        isDesktop = desktop;
    }

    burgBtn.addEventListener("click", () => {
        if (isDesktop) return;
        openModal(burger);
    });
    burgCloseBtn.addEventListener("click", () => {
        isMouseDown = false;
        closeModal(burger);
    });
    overlay.addEventListener("mousedown", (e) => {
        isMouseDown = e.target !== overlay;
    });
    overlay.addEventListener("click", (e) => {
        if (e.target === overlay && !isMouseDown) {
            closeModal(burger);
            closeModal(orderSubmitModal);
        }
    });

    orderBtns.forEach((btn) => btn.addEventListener("click", (e) => {
        e.preventDefault();
        closeModal(burger);
        const statusEl = orderSubmitModal?.querySelector(".form-status");
        if (statusEl) statusEl.textContent = "";
        openModal(orderSubmitModal);
    }));

    closeOrderSubmitBtn?.addEventListener("click", () => {
        closeModal(orderSubmitModal);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key !== "Escape") return;
        if (orderSubmitModal?.classList.contains("open")) {
            closeModal(orderSubmitModal);
            return;
        }
        if (burger.classList.contains("open")) {
            closeModal(burger);
        }
    });

    bindOrderForm(document.querySelector("#order-submit-form"));
    bindOrderForm(document.querySelector("#page-order-form"));

    const geoSlides = document.querySelectorAll(".geography-carousel li");
    let geoTimer = null;
    let geoIndex = 0;

    function stopGeoCarousel() {
        if (geoTimer) {
            clearInterval(geoTimer);
            geoTimer = null;
        }
        geoSlides.forEach((slide) => slide.classList.remove("is-active"));
    }

    function startGeoCarousel() {
        if (geoSlides.length === 0) return;
        stopGeoCarousel();
        geoIndex = 0;
        geoSlides[0].classList.add("is-active");

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        geoTimer = setInterval(() => {
            geoSlides[geoIndex].classList.remove("is-active");
            geoIndex = (geoIndex + 1) % geoSlides.length;
            geoSlides[geoIndex].classList.add("is-active");
        }, 4000);
    }

    function syncGeoCarousel() {
        if (window.innerWidth >= DESKTOP_MIN) {
            stopGeoCarousel();
            geoSlides.forEach((slide) => slide.classList.add("is-active"));
        } else {
            startGeoCarousel();
        }
    }

    syncLayout();
    syncGeoCarousel();
    window.addEventListener("resize", () => {
        syncLayout();
        syncGeoCarousel();
    });
});
