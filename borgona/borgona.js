// Boda Borgoña 8. Para una boda real, cambia estos enlaces.
const ENLACES = {
  ceremonia: 'https://maps.app.goo.gl/CcEydytYLp9wV98b8',
  recepcion: 'https://maps.app.goo.gl/mJMF11EpTcgLGeJJ6',
  album: 'https://photos.app.goo.gl/b2UVjmavA8Pwxa6X6'
};
const $ = id => document.getElementById(id);

document.addEventListener('click', e => {
  const b = e.target.closest('[data-abre]');
  if (!b) return;
  const q = b.dataset.abre;
  if (q === 'regalos') window.openGiftModal();
  else if (q === 'vestimenta') window.openDressCodeModal();
  else window.open(ENLACES[q], '_blank', 'noopener');
});

// ---- Música: arranca con el toque que abre el sobre ----
const musica = $('musicaFondo'), botonMusica = $('musica');
function suena() { musica.volume = 0.85; musica.play().catch(() => {}); }
musica.addEventListener('play', () => botonMusica.classList.remove('pausa'));
musica.addEventListener('pause', () => botonMusica.classList.add('pausa'));
botonMusica.classList.add('pausa');
botonMusica.addEventListener('click', () => musica.paused ? suena() : musica.pause());
let sonaba = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { sonaba = !musica.paused; musica.pause(); }
  else if (sonaba) suena();
});

// ---- Sobre ----
(function () {
  const intro = $('intro'), video = $('introVideo'), anim = $('introAnim');
  let empezo = false, termino = false, conAnim = false;
  document.documentElement.style.overflow = 'hidden';
  function entrar() {
    if (termino) return;
    termino = true;
    intro.classList.add('fin');
    setTimeout(() => {
      window.scrollTo(0, 0);
      intro.classList.add('fuera');
      document.documentElement.style.overflow = '';
      video.pause();
      document.body.classList.add('dentro');
      botonMusica.hidden = false;
      apariciones();
      setTimeout(() => intro.remove(), 1200);
    }, 700);
  }
  // Si el teléfono no reproduce el video, sale la misma apertura como imagen animada
  function respaldo() {
    if (conAnim || termino) return;
    conAnim = true;
    video.pause(); video.style.display = 'none';
    anim.hidden = false; anim.src = anim.dataset.src;
    setTimeout(entrar, 7400);
  }
  function abrir() {
    if (empezo) return;
    empezo = true;
    intro.classList.add('va');
    suena();
    const p = video.play();
    if (p && p.catch) p.catch(respaldo);
    setTimeout(() => { if (!termino && video.currentTime < 0.1) respaldo(); }, 1200);
  }
  intro.addEventListener('click', abrir);
  intro.addEventListener('keydown', e => { if (e.target === intro && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrir(); } });
  video.addEventListener('timeupdate', () => { if (video.duration && video.currentTime >= video.duration - 0.6) entrar(); });
  video.addEventListener('ended', entrar);
  video.addEventListener('error', () => { if (empezo) respaldo(); });
  $('saltar').addEventListener('click', e => { e.stopPropagation(); suena(); entrar(); });
})();

// ---- Apariciones al bajar ----
function apariciones() {
  const todo = document.querySelectorAll('.ap,.medio,.final');
  const muestra = x => [x, ...x.querySelectorAll('.ap,.guirnalda')].forEach(y => y.classList.add('ve'));
  if (!('IntersectionObserver' in window)) { todo.forEach(muestra); return; }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.matches('.final') ? muestra(e.target) : e.target.classList.add('ve'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  todo.forEach(x => io.observe(x));
}

// ---- Cuenta regresiva ----
(function () {
  const meta = new Date(document.body.dataset.ivFecha).getTime();
  const pon = (id, n) => { $(id).textContent = String(n).padStart(2, '0'); };
  function tic() {
    const s = Math.max(0, Math.floor((meta - Date.now()) / 1000));
    pon('dias', Math.floor(s / 86400)); pon('horas', Math.floor(s / 3600) % 24);
    pon('minutos', Math.floor(s / 60) % 60); pon('segundos', s % 60);
  }
  tic(); setInterval(tic, 1000);
})();

// ---- Fotos: la de arriba se desliza y pasa al fondo ----
(function () {
  const pila = $('pila');
  let orden = [...pila.children], ocupada = false, visible = false, ultimo = 0, x0 = null, y0 = 0;
  const pon = () => orden.forEach((f, i) => { f.dataset.p = Math.min(i, 3); });
  function pasa(der) {
    if (ocupada) return;
    ocupada = true; ultimo = Date.now();
    const f = orden[0];
    f.classList.toggle('der', !!der); f.classList.add('sale');
    orden = [...orden.slice(1), f];
    orden.slice(0, -1).forEach((o, i) => { o.dataset.p = Math.min(i, 3); });
    setTimeout(() => {
      f.style.transition = 'none'; f.dataset.p = 3; f.classList.remove('sale', 'der');
      void f.offsetWidth; f.style.transition = ''; ocupada = false;
    }, 560);
  }
  pon();
  pila.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  pila.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 25 || (Math.abs(dx) < 8 && Math.abs(dy) < 8)) pasa(dx > 25);
  });
  pila.addEventListener('pointercancel', () => { x0 = null; });
  new IntersectionObserver(es => { visible = es[0].isIntersecting; ultimo = Date.now(); }, { threshold: 0.4 }).observe(pila);
  setInterval(() => { if (visible && x0 === null && !document.hidden && Date.now() - ultimo > 2900) pasa(); }, 300);
})();

// ---- Boleto del invitado ----
document.addEventListener('invitavale:listo', e => {
  if (!e.detail) return;
  const n = e.detail.lugares, uno = n === 1;
  $('cupo').textContent = n;
  $('cupoTxt').textContent = uno ? 'lugar' : 'lugares';
  $('reservado').textContent = uno ? 'Reservado para' : 'Reservados para';
  $('para').classList.toggle('largo', e.detail.nombre.length > 24);
});
