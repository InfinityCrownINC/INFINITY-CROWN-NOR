const mobileMenu = document.querySelector(".mobile-menu");
const menuTrigger = mobileMenu.querySelector("summary");

mobileMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
        requestAnimationFrame(() => { mobileMenu.open = false; });
    }
});

document.addEventListener("click", (event) => {
    if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu.open) {
        mobileMenu.open = false;
        menuTrigger.focus();
    }
});
