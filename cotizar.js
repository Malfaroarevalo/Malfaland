const slider = document.querySelector('.slider');
if (slider) {
  const photos = [
    [2, 'Técnico trabajando con un destornillador en un notebook abierto'],
    [6, 'Sistema de ventilación del notebook'],
    [11, 'Placa y componentes internos de un notebook']
  ];
  const photo = document.querySelector('#photo');
  let current = 0;
  slider.hidden = false;
  slider.querySelectorAll('button').forEach((button, index) => {
    button.onclick = () => {
      current = (current + (index ? 1 : -1) + photos.length) % photos.length;
      photo.src = 'taller' + photos[current][0] + '.webp';
      photo.alt = photos[current][1];
      slider.querySelector('span').textContent = '0' + (current + 1) + ' / 03';
    };
  });
}
document.querySelectorAll('[data-service]').forEach(link => {
  link.onclick = () => { document.querySelector('#service').value = link.dataset.service; };
});
