const slider = document.querySelector<HTMLElement>('.slider');
const photo = document.querySelector<HTMLImageElement>('#photo');
const avif = document.querySelector<HTMLSourceElement>('#photo-avif');
const caption = slider?.querySelector('span');
if (slider && photo && caption && avif) {
  const photos = [
    [2, 'Técnico trabajando con un destornillador en un notebook abierto'],
    [6, 'Sistema de ventilación del notebook'],
    [11, 'Placa y componentes internos de un notebook']
  ] as const;
  const initial = { avif: avif.srcset, webp: photo.srcset };
  let current = 0;
  slider.hidden = false;
  const announce = () => {
    caption.setAttribute('aria-label', 'Foto ' + (current + 1) + ' de ' + photos.length + '. ' + photo.alt);
  };
  caption.setAttribute('role', 'status');
  announce();
  slider.querySelectorAll('button').forEach((button, index) => {
    button.addEventListener('click', () => {
      current = (current + (index ? 1 : -1) + photos.length) % photos.length;
      const [id, alt] = photos[current]!;
      const file = 'taller' + id;
      avif.srcset = id === 2 ? initial.avif : file + '-400.avif 400w, ' + file + '-720.avif 720w';
      photo.srcset = id === 2 ? initial.webp : file + '-400.webp 400w, ' + file + '.webp 720w';
      photo.src = 'taller' + id + '.webp';
      photo.alt = alt;
      announce();
      caption.textContent = '0' + (current + 1) + ' / 03';
    });
  });
}

const service = document.querySelector<HTMLSelectElement>('#service');
document.querySelectorAll<HTMLElement>('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    if (service && link.dataset.service) service.value = link.dataset.service;
  });
});

const form = document.querySelector<HTMLFormElement>('#consulta');
const submit = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
const label = submit?.querySelector('span');
if (form && submit && label) {
  let pending = false;
  let timer = 0;
  const reset = () => {
    window.clearTimeout(timer);
    pending = false;
    submit.removeAttribute('aria-disabled');
    label.textContent = 'Enviar consulta';
  };
  window.addEventListener('pageshow', reset);
  form.addEventListener('submit', event => {
    if (pending) {
      event.preventDefault();
      return;
    }
    const message = form.querySelector('textarea');
    if (message && !message.value.trim()) {
      event.preventDefault();
      message.setCustomValidity('Describe la falla o escribe tu consulta.');
      message.addEventListener('input', () => message.setCustomValidity(''), { once: true });
      message.reportValidity();
      return;
    }
    // El navegador conserva el POST nativo y la verificación de Formspree.
    pending = true;
    submit.setAttribute('aria-disabled', 'true');
    label.textContent = 'Enviando…';
    timer = window.setTimeout(reset, 15000);
  });
}
