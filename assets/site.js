'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const menu = one('#menu'), nav = one('#nav');
function showMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
menu.addEventListener('click', () => showMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => { if (!menu.contains(event.target)) showMenu(false) });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
const primary = one('#primary');
if (primary) {
  const agent = navigator.userAgent;
  const os = /Android/i.test(agent) ? 'android' : /Windows NT/i.test(agent) ? 'win' : /Linux x86_64/.test(agent) && /Astra/i.test(agent) ? 'linux' : '';
  if (os) {
    const card = one('#os-' + os);
    primary.href = one('a[download]', card).href;
    primary.download = '';
    one('span',primary).textContent = 'Скачать для ' + card.dataset.os;
    primary.title = card.dataset.meta;
    one('.subtle').setAttribute('href', '#download');
    one('.subtle').firstChild.textContent = 'Все платформы ';
  }
  const tabs = all('[role=tab]');
  function select(tab, scroll = false) {
    tabs.forEach(t => {
      const current = t === tab;
      t.setAttribute('aria-selected', String(current));
      t.tabIndex = current ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !current;
    });
    if (scroll) {
      const strip = tab.parentElement;
      const delta = tab.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      strip.scrollLeft += delta - (strip.clientWidth - tab.offsetWidth)/2;
    }
  }
  select(tabs.find(t => t.hash === location.hash) || tabs[0]);
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', e => {e.preventDefault();select(tab,true)});
    tab.addEventListener('keydown', e => {
      const index = {ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1,' ':i}[e.key];
      if (index === undefined) return;
      e.preventDefault();
      select(tabs[index], true);
      tabs[index].focus({preventScroll:true});
    });
  });
  const modal = one('#viewer');
  if (modal.showModal) {
    for (const link of all('.screen')) link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      one('#large').src = link.href;
      one('#large').alt = one('img',link).alt;
      one('#caption').textContent = link.dataset.name;
      modal.showModal();
    });
    one('#close').onclick = () => modal.close();
    modal.addEventListener('click', e => {if (e.target === modal) modal.close()});
  }
}
