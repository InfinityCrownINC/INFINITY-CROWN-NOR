const menu = document.querySelector('.mobile-menu');
const trigger = menu.querySelector('summary');

menu.addEventListener('click', event => {
    if (!event.target.closest('a')) return;
    requestAnimationFrame(() => { menu.open = false; });
});

document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
});

document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return;
    menu.open = false;
    trigger.focus();
});

matchMedia('(max-width: 46rem)').addEventListener('change', event => {
    if (!event.matches) menu.open = false;
});
