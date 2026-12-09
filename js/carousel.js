/* Minimal vanilla carousel (replaces owl.carousel) */
class Carousel {
  constructor(el, opts) {
    this.el = el;
    this.opts = Object.assign({ autoplay: true, timeout: 5000, speed: 250, center: false, responsive: [] }, opts);
    this.index = 0;
    this.build();
    this.bind();
    this.layout();
    if (this.opts.autoplay) this.play();
  }

  build() {
    const slides = Array.from(this.el.children);
    this.outer = document.createElement('div');
    this.outer.className = 'owl-stage-outer';
    this.stage = document.createElement('div');
    this.stage.className = 'owl-stage';
    this.items = slides.map((s) => {
      const item = document.createElement('div');
      item.className = 'owl-item';
      item.appendChild(s);
      this.stage.appendChild(item);
      return item;
    });
    this.outer.appendChild(this.stage);
    this.el.appendChild(this.outer);
    this.el.classList.add('owl-loaded');
  }

  // Pick the options for the current viewport width (mobile-first breakpoints)
  settings() {
    const w = window.innerWidth;
    let s = { items: 1, margin: 0, center: this.opts.center };
    this.opts.responsive.forEach((r) => { if (w >= r.min) s = Object.assign({}, s, r); });
    return s;
  }

  layout() {
    this.s = this.settings();
    const width = this.outer.clientWidth;
    const { items, margin } = this.s;
    this.itemWidth = (width - margin * (Math.ceil(items) - 1)) / items;
    this.items.forEach((it) => {
      it.style.width = this.itemWidth + 'px';
      it.style.marginRight = margin + 'px';
    });
    this.go(this.index, false);
  }

  maxIndex() {
    return this.s.center ? this.items.length - 1 : Math.max(0, this.items.length - Math.floor(this.s.items));
  }

  offsetFor(i) {
    const step = this.itemWidth + this.s.margin;
    let x = i * step;
    if (this.s.center) x -= (this.outer.clientWidth - this.itemWidth) / 2;
    return x;
  }

  go(i, animate = true) {
    const max = this.maxIndex();
    this.index = i > max ? 0 : i < 0 ? max : i;
    this.stage.style.transitionDuration = animate ? this.opts.speed + 'ms' : '0ms';
    this.stage.style.transform = `translate3d(${-this.offsetFor(this.index)}px,0,0)`;
  }

  next() { this.go(this.index + 1); }
  prev() { this.go(this.index - 1); }

  play() {
    this.stop();
    this.timer = setInterval(() => this.next(), this.opts.timeout);
  }
  stop() { clearInterval(this.timer); }

  bind() {
    window.addEventListener('resize', () => this.layout());
    this.el.addEventListener('mouseenter', () => this.stop());
    this.el.addEventListener('mouseleave', () => this.opts.autoplay && this.play());

    // Pointer drag / swipe
    let startX = 0, dx = 0, dragging = false;
    this.outer.addEventListener('pointerdown', (e) => {
      dragging = true; startX = e.clientX; dx = 0;
      this.el.classList.add('is-dragging');
      this.outer.setPointerCapture(e.pointerId);
    });
    this.outer.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      this.stage.style.transform = `translate3d(${-this.offsetFor(this.index) + dx}px,0,0)`;
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      this.el.classList.remove('is-dragging');
      if (Math.abs(dx) > 50) dx < 0 ? this.next() : this.prev();
      else this.go(this.index);
    };
    this.outer.addEventListener('pointerup', end);
    this.outer.addEventListener('pointercancel', end);
  }
}
window.Carousel = Carousel;
