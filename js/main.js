'use strict';

/* ---------- helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const fmt = (n) => n.toLocaleString('vi-VN') + 'đ';
const CART_KEY = 'banhmibary_cart';
const readCart = () => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } };
const writeCart = (c) => localStorage.setItem(CART_KEY, JSON.stringify(c));

function toast(msg) {
  let t = $('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('is-show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('is-show'), 2200);
}

/* ---------- carousels (home page) ---------- */
function initCarousels() {
  const gallery = $('.owl-dv');
  if (gallery) {
    const c = new Carousel(gallery, { speed: 250, responsive: [{ min: 0, items: 1, margin: 15 }, { min: 800, items: 1, margin: 20 }] });
    $('.prev-dv')?.addEventListener('click', () => c.prev());
    $('.next-dv')?.addEventListener('click', () => c.next());
  }
  const feedback = $('.auto_video');
  if (feedback) {
    const c = new Carousel(feedback, {
      speed: 800,
      // no centre mode: without looping it leaves blank space before the first and after the last slide
      responsive: [
        { min: 0, items: 2, margin: 6 },
        { min: 800, items: 3, margin: 6 },
        { min: 1030, items: 4, margin: 6 },
      ],
    });
    $('.prev-video')?.addEventListener('click', () => c.prev());
    $('.next-video')?.addEventListener('click', () => c.next());
  }
}

/* ---------- mobile menu ---------- */
function initMenu() {
  const menu = $('#menuMobi');
  const overlay = $('.menu_baophu');
  const desktopMenu = $('.menu_cap_cha');
  if (!menu) return;
  // inside #menu_top (z-index: 99) the drawer would be painted under the dark overlay
  document.body.appendChild(menu);
  if (desktopMenu) menu.insertAdjacentHTML('beforeend', '<span class="close_menu"><i class="fas fa-times"></i></span><ul>' + desktopMenu.innerHTML + '</ul>');
  const toggle = (e) => {
    e?.preventDefault();
    const open = menu.classList.toggle('menu_mobi_active');
    overlay.classList.toggle('is-open', open);
  };
  $('.icon_menu_mobi')?.addEventListener('click', toggle);
  overlay?.addEventListener('click', toggle);
  menu.addEventListener('click', (e) => {
    if (e.target.closest('.close_menu')) toggle(e);
  });
}

/* ---------- search (static copy: client-side filter on the menu page) ---------- */
function initSearch() {
  $$('.frm_timkiem').forEach((box) => {
    const input = $('input', box);
    const run = () => {
      const q = input.value.trim().toLowerCase();
      if (!q) { alert('Chưa nhập từ khóa tìm kiếm'); return; }
      const items = $$('.sp_noibat');
      if (items.length) {
        let hit = 0;
        items.forEach((it) => {
          const ok = it.textContent.toLowerCase().includes(q);
          it.style.display = ok ? '' : 'none';
          if (ok) hit++;
        });
        if (!hit) toast('Không tìm thấy sản phẩm phù hợp');
      } else {
        location.href = 'menu-banhmi.html';
      }
    };
    $('button', box)?.addEventListener('click', (e) => { e.preventDefault(); run(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
  });
}

/* ---------- product detail ---------- */
function initProduct() {
  const main = $('.left-pro-detail > a.MagicZoom');
  if (!main) return;
  const mainImg = $('img', main);
  const thumbs = $$('.thumb-pro-detail');
  const select = (t) => {
    thumbs.forEach((x) => x.classList.toggle('is-selected', x === t));
    main.href = t.href;
    mainImg.src = t.href;
  };
  thumbs.forEach((t) => {
    t.addEventListener('click', (e) => { e.preventDefault(); select(t); });
    t.addEventListener('mouseenter', () => select(t));
  });
  main.addEventListener('click', (e) => { e.preventDefault(); openLightbox([main.href], 0); });

  const strip = $('.owl-thumb-pro');
  if (strip) {
    const c = new Carousel(strip, { autoplay: false, speed: 250, responsive: [{ min: 0, items: 3, margin: 10 }, { min: 600, items: 4, margin: 10 }] });
    $('.prev-thumb-pro')?.addEventListener('click', () => c.prev());
    $('.next-thumb-pro')?.addEventListener('click', () => c.next());
  }

  const qty = $('#quantity');
  $$('.quantity-pro-detail button').forEach((b) =>
    b.addEventListener('click', () => {
      const v = parseInt(qty.value, 10) || 1;
      qty.value = Math.max(1, b.dataset.action === 'plus' ? v + 1 : v - 1);
    }));
  qty?.addEventListener('input', () => { qty.value = qty.value.replace(/\D/g, '') || '1'; });

  const buy = $('.addcart');
  buy?.addEventListener('click', (e) => {
    e.preventDefault();
    const cart = readCart();
    const id = buy.dataset.id;
    const n = parseInt(qty?.value, 10) || 1;
    const found = cart.find((i) => i.id === id);
    if (found) found.qty += n;
    else cart.push({ id, name: buy.dataset.name, price: Number(buy.dataset.gia), qty: n, img: mainImg.getAttribute('src'), url: location.pathname.split('/').pop() });
    writeCart(cart);
    location.href = 'gio-hang.html';
  });
}

/* ---------- tabs (product detail) ---------- */
function initTabs() {
  $$('.ul-tabs-pro-detail li').forEach((li) =>
    li.addEventListener('click', () => {
      const root = li.closest('.tabs-pro-detail');
      $$('.ul-tabs-pro-detail li', root).forEach((x) => x.classList.toggle('active', x === li));
      $$('.content-tabs-pro-detail', root).forEach((p) => p.classList.toggle('active', p.classList.contains(li.dataset.tabs)));
    }));
  // star rating: visual feedback only (static copy has no backend)
  $$('.rating--inner .rating li, .rating-system_top .rating li').forEach((li) =>
    li.addEventListener('click', () => {
      const n = Number(li.dataset.star);
      $$('li', li.parentElement).forEach((x) => x.classList.toggle('active', Number(x.dataset.star) <= n));
    }));
}

/* ---------- lightbox (feedback gallery + product image) ---------- */
let lb;
function openLightbox(urls, i) {
  if (!lb) {
    lb = document.createElement('div');
    lb.className = 'lb';
    lb.innerHTML = '<button class="lb__close" aria-label="Đóng">&times;</button><button class="lb__prev" aria-label="Trước">&#8249;</button><img alt=""><button class="lb__next" aria-label="Sau">&#8250;</button>';
    document.body.appendChild(lb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.closest('.lb__close')) lb.classList.remove('is-open');
      else if (e.target.closest('.lb__prev')) show(lb.i - 1);
      else if (e.target.closest('.lb__next')) show(lb.i + 1);
    });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') lb.classList.remove('is-open');
      if (e.key === 'ArrowLeft') show(lb.i - 1);
      if (e.key === 'ArrowRight') show(lb.i + 1);
    });
  }
  const show = (n) => { lb.i = (n + lb.urls.length) % lb.urls.length; $('img', lb).src = lb.urls[lb.i]; };
  lb.urls = urls;
  lb.classList.toggle('single', urls.length < 2);
  $('.lb__prev', lb).style.display = $('.lb__next', lb).style.display = urls.length < 2 ? 'none' : '';
  show(i);
  lb.classList.add('is-open');
}
function initGallery() {
  const links = $$('[data-fancybox]');
  const urls = links.map((a) => a.dataset.src || a.href);
  links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); openLightbox(urls, i); }));
}

/* ---------- article table of contents ---------- */
function initToc() {
  const list = $('.toc-list');
  const content = $('#toc-content');
  if (!list || !content) return;
  const entries = [];
  $$('h1, h2, h3', content).forEach((h, i) => {
    if (!h.textContent.trim()) return;
    h.id = h.id || 'toc-' + i;
    const li = document.createElement('li');
    li.className = 'toc-' + h.tagName.toLowerCase();
    li.innerHTML = `<a href="#${h.id}"></a>`;
    $('a', li).textContent = h.textContent.trim();
    list.appendChild(li);
    entries.push({ heading: h, link: $('a', li) });
  });
  if (!entries.length) return;

  // highlight the section currently being read
  const mark = () => {
    let current = entries[0];
    entries.forEach((e) => { if (e.heading.getBoundingClientRect().top <= 120) current = e; });
    entries.forEach((e) => e.link.classList.toggle('is-active', e === current));
  };
  window.addEventListener('scroll', mark, { passive: true });
  mark();
}

/* ---------- cart (localStorage) ---------- */
function initCart() {
  const cart = readCart();
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $$('.widget_shopping_cart_content').forEach((box) => {
    if (!cart.length) return;
    box.innerHTML = '<ul class="mini-cart__list">' +
      cart.map((i) => `<li>${i.name} × ${i.qty}</li>`).join('') + '</ul>';
  });
  $$('.header-cart-link').forEach((a) => { if (count) a.setAttribute('data-count', count); });

  const wrap = $('.wrap-cart');
  if (!wrap || !cart.length) return;
  const render = () => {
    const items = readCart();
    if (!items.length) { location.reload(); return; }
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    wrap.classList.add('has-items');
    wrap.innerHTML = `<div style="width:100%"><table class="cart-table"><thead><tr><th></th><th>Sản phẩm</th><th>Đơn giá</th><th>SL</th><th>Thành tiền</th><th></th></tr></thead><tbody>${
      items.map((i) => `<tr><td><img src="${i.img}" alt=""></td><td><a href="${i.url}">${i.name}</a></td><td>${fmt(i.price)}</td><td>${i.qty}</td><td>${fmt(i.price * i.qty)}</td><td><button class="cart-remove" data-id="${i.id}" aria-label="Xóa">&times;</button></td></tr>`).join('')
    }</tbody></table><div class="cart-total">Tổng: ${fmt(total)}</div></div>`;
    $$('.cart-remove', wrap).forEach((b) => b.addEventListener('click', () => {
      writeCart(readCart().filter((i) => i.id !== b.dataset.id));
      render();
    }));
  };
  render();
}

/* ---------- forms: static copy cannot submit ---------- */
function initForms() {
  $$('form').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    toast('Bản tĩnh: biểu mẫu chưa gửi dữ liệu');
  }));
  $$('a[data-missing]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
}

document.addEventListener('DOMContentLoaded', () => {
  initCarousels();
  initMenu();
  initSearch();
  initProduct();
  initTabs();
  initGallery();
  initToc();
  initCart();
  initForms();
});
