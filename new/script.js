// Öffnet und schließt die Textfenster.

document.querySelectorAll('[data-open]').forEach((trigger) => {
  trigger.addEventListener('click', () => {
    const dialog = document.getElementById(trigger.dataset.open);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());

  // Klick neben das Fenster schließt es. Der Klick muss dort auch begonnen haben,
  // damit das Markieren von Text das Fenster nicht schließt.
  // (Geprüft wird die Position, weil auch die Scrollleiste zum <dialog> gehört.)
  const isOutside = (event) => {
    const box = dialog.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right ||
           event.clientY < box.top || event.clientY > box.bottom;
  };
  let startedOutside = false;
  dialog.addEventListener('pointerdown', (event) => {
    startedOutside = isOutside(event);
  });
  dialog.addEventListener('click', (event) => {
    if (startedOutside && event.target === dialog && isOutside(event)) dialog.close();
  });
});

// Escape schließt das Fenster automatisch (Standardverhalten von <dialog>).

// ---------- Großansicht der Fotos ----------

const viewer = document.getElementById('viewer');
const image = document.getElementById('viewer-image');
const caption = document.getElementById('viewer-caption');
const count = document.getElementById('viewer-count');
const original = document.getElementById('viewer-original');

let photos = [];   // Links der Miniaturen im geöffneten Projektfenster
let current = 0;

function show(index) {
  current = (index + photos.length) % photos.length;   // am Ende wieder von vorn
  const link = photos[current];
  image.removeAttribute('src');                        // altes Foto nicht stehen lassen
  image.src = link.href;
  image.alt = link.querySelector('img').alt;
  caption.textContent = link.dataset.caption;
  count.textContent = `${current + 1} / ${photos.length}`;
  original.hidden = !link.dataset.original;
  if (link.dataset.original) original.href = link.dataset.original;

  // Nachbarfotos schon laden
  [1, -1].forEach((step) => {
    new Image().src = photos[(current + step + photos.length) % photos.length].href;
  });
}

document.querySelectorAll('.thumbs').forEach((list) => {
  const links = [...list.querySelectorAll('a')];
  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      // Mit Cmd/Strg-Klick öffnet sich das Foto wie gewohnt in einem neuen Tab.
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      photos = links;
      show(index);
      viewer.showModal();
    });
  });
});

viewer.querySelector('.prev').addEventListener('click', () => show(current - 1));
viewer.querySelector('.next').addEventListener('click', () => show(current + 1));

document.addEventListener('keydown', (event) => {
  if (!viewer.open) return;
  if (event.key === 'ArrowLeft') show(current - 1);
  if (event.key === 'ArrowRight') show(current + 1);
});

// Klick auf das Foto: weiter. Wischen auf dem Touchscreen: vor und zurück.
let touchStart = null;
let swiped = false;
image.addEventListener('pointerdown', (event) => {
  swiped = false;
  touchStart = event.pointerType === 'touch' ? { x: event.clientX, y: event.clientY } : null;
});
image.addEventListener('pointerup', (event) => {
  if (!touchStart) return;
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
    swiped = true;
    show(current + (dx < 0 ? 1 : -1));
  }
});
image.addEventListener('click', () => {
  if (!swiped) show(current + 1);
});
