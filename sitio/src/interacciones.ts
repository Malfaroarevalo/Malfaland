const slider = document.querySelector<HTMLElement>('.slider');
const photo = document.querySelector<HTMLImageElement>('#photo');
const caption = slider?.querySelector('span');
if (slider && photo && caption) {
  const photos = [
    [2, 'Técnico trabajando con un destornillador en un notebook abierto'],
    [6, 'Sistema de ventilación del notebook'],
    [11, 'Placa y componentes internos de un notebook']
  ] as const;
  let current = 0;
  slider.hidden = false;
  slider.querySelectorAll('button').forEach((button, index) => {
    button.addEventListener('click', () => {
      current = (current + (index ? 1 : -1) + photos.length) % photos.length;
      const [id, alt] = photos[current]!;
      photo.src = 'taller' + id + '.webp';
      photo.alt = alt;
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
