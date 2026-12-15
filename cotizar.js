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
const form = document.querySelector('form');
form?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  const status = form.querySelector('output');
  button.disabled = true;
  status.textContent = 'Enviando…';
  try {
    const response = await fetch(form.action, {
      method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok || !(await response.json()).ok) throw Error();
    form.reset();
    status.textContent = 'Consulta enviada. Te responderé por correo.';
  } catch {
    status.textContent = 'No se pudo confirmar el envío. Revisa tu conexión e inténtalo nuevamente.';
  } finally {
    button.disabled = false;
  }
});
