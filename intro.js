// Ana ekrandan açılışta: kalem çıkar, deri kapak açılır.
(() => {
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (!app || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const el = (css, parent) => {
    const e = document.createElement('div');
    e.style.cssText = css;
    parent.append(e);
    return e;
  };
  const screen = el('position:fixed;inset:0;z-index:9999;background:#efe3cc;display:flex;align-items:center;justify-content:center;perspective:1200px', document.body);
  screen.setAttribute('aria-hidden', 'true');
  const book = el('position:relative;width:min(62vw,260px);aspect-ratio:3/4', screen);
  el('position:absolute;inset:0;border-radius:6px 16px 16px 6px;background:repeating-linear-gradient(#f6edd9 0 27px,#cdb98f 27px 28px);box-shadow:0 18px 36px #28160a55', book);
  const cover = el('position:absolute;inset:0;border-radius:6px 16px 16px 6px;background:#7a3f22;transform-origin:left center;backface-visibility:hidden', book);
  el('position:absolute;inset:14px 14px 14px 30px;border:2px dashed #d9b77e;border-radius:8px', cover);
  const strap = el('position:absolute;left:-6px;right:-6px;top:47%;height:18px;background:#9a5a30;box-shadow:0 3px 6px #0006', cover);
  const pen = el('position:absolute;left:44%;top:14%;width:12%;height:70%;z-index:2', book);
  pen.innerHTML = '<svg viewBox="0 0 40 260" width="100%" height="100%"><rect x="6" y="0" width="28" height="200" rx="13" fill="#17213d"/><rect x="28" y="14" width="5" height="90" rx="2" fill="#d9a441"/><rect x="6" y="118" width="28" height="9" fill="#d9a441"/><path d="M10 200h20l4 14-14 44-14-44z" fill="#e2b354"/><path d="M20 224v34" stroke="#5a3d10" stroke-width="2"/></svg>';
  const move = (node, frames, delay, duration) => node.animate(frames, { delay, duration, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' });
  let gone = false;
  const close = () => {
    if (gone) return;
    gone = true;
    move(screen, [{ opacity: 1 }, { opacity: 0 }], 0, 350).onfinish = () => screen.remove();
  };
  move(pen, [{ transform: 'none' }, { transform: 'translateY(-55%) rotate(8deg)', offset: .55 }, { transform: 'translate(420%,-70%) rotate(45deg)', opacity: 0 }], 400, 1000);
  move(strap, [{ opacity: 1 }, { transform: 'translateX(40%)', opacity: 0 }], 1200, 400);
  move(cover, [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-155deg)' }], 1500, 1000);
  setTimeout(close, 2600);
  screen.onclick = close;
})();
