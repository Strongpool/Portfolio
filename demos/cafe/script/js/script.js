const tabs = document.querySelectorAll(".tabs button");
const lists = document.querySelectorAll(".menu ul");

tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        tabs.forEach((item) => item.classList.remove("active"));
        lists.forEach((list) => list.classList.remove("active"));
        tab.classList.add("active");
        document.getElementById(tab.dataset.tab).classList.add("active");
    });
});
