// El mismo dibujo y el mismo ciclo de 24 s de la carpeta Botones.
declare function crearPaisaje(canvas: HTMLCanvasElement, escena: number, ancho: number, alto: number): (t: number) => void;

const canvas = document.querySelector<HTMLCanvasElement>('#circuitos');
const pause = document.querySelector<HTMLButtonElement>('#movimiento');
if (canvas && pause && typeof crearPaisaje === 'function') {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let inView = true;
  let frame = 0, last = 0, elapsed = 0;
  let draw: (t: number) => void;
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.max(1, w / 640, h / 380, Math.min(w,h) / 246);
    draw = crearPaisaje(canvas, 1, Math.round(w / scale), Math.round(h / scale));
    draw(elapsed / 24000);
  };
  const paint = (time: number) => {
    if (time - last >= 33) {
      if (last) elapsed = (elapsed + Math.min(time - last, 100)) % 24000;
      last = time;
      draw?.(elapsed / 24000);
    }
    frame = requestAnimationFrame(paint);
  };
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (pause) pause.textContent = paused ? 'Animar fondo' : 'Pausar fondo';
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(paint);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = !!entry?.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  pause.hidden = false;
  sync();
}

// Newito edita un borrador local. Solo el formulario original puede enviarlo.
const contact = document.querySelector<HTMLFormElement>('#consulta');
const launcher = document.querySelector<HTMLButtonElement>('#newito');
const dialog = document.querySelector<HTMLDialogElement>('#ayudante');
if (launcher && dialog && contact && typeof dialog.showModal === 'function') {
  const service = contact.querySelector<HTMLSelectElement>('#service')!;
  const message = contact.querySelector<HTMLTextAreaElement>('textarea')!;
  const model = contact.querySelector<HTMLInputElement>('[name=modelo]')!;
  const draft = dialog.querySelector<HTMLFormElement>('#borrador')!;
  const reason = dialog.querySelector<HTMLSelectElement>('#motivo')!;
  const device = dialog.querySelector<HTMLInputElement>('#modelo-ayuda')!;
  const detail = dialog.querySelector<HTMLTextAreaElement>('#detalle')!;
  const hint = dialog.querySelector<HTMLElement>('#consejo')!;
  const tips: Record<string,string> = {
    'Diagnóstico y reparación': '¿Qué ocurre al encenderlo? Indica cuándo comenzó la falla.',
    'Mantención y limpieza': '¿Notas calor, ruido del ventilador o apagados?',
    'Formateo y respaldo': '¿Qué archivos quieres conservar? Omite datos privados.',
    'Mejoras de rendimiento': '¿Qué programas usas y cuándo se pone lento?',
    'Redes y periféricos': '¿Qué dispositivo quieres conectar y qué error aparece?',
    'Diseño web': '¿Para qué negocio es la página y qué funciones necesitas?'
  };
  reason.replaceChildren(...Array.from(service.options, option => option.cloneNode(true)));
  const help = () => {
    hint.textContent = (tips[reason.value] || 'Describe tu consulta con tus propias palabras.') + ' No incluyas contraseñas.';
    dialog.querySelector<HTMLElement>('#equipo')!.hidden = reason.value === 'Diseño web';
  };
  reason.addEventListener('change', help);
  detail.addEventListener('input', () => detail.setCustomValidity(''));
  const helpAtContact = document.querySelector<HTMLButtonElement>('#ayuda-contacto')!;
  const showHelp = () => {
    reason.value = service.value;
    detail.value = message.value;
    device.value = model.value;
    detail.setCustomValidity('');
    help();
    dialog.showModal();
    reason.focus();
  };
  launcher.addEventListener('click', showHelp);
  helpAtContact.addEventListener('click', showHelp);
  dialog.querySelector('#cerrar-ayuda')!.addEventListener('click', () => dialog.close());
  draft.addEventListener('submit', event => {
    event.preventDefault();
    if (!detail.value.trim()) {
      detail.setCustomValidity('Cuéntame un poco más para preparar tu consulta.');
      detail.reportValidity();
      return;
    }
    service.value = reason.value;
    if (reason.value !== 'Diseño web') model.value = device.value.trim();
    message.value = detail.value.trim();
    message.dispatchEvent(new Event('input', { bubbles: true }));
    dialog.close();
    document.querySelector('#cotizar')?.scrollIntoView();
    (contact.querySelector<HTMLElement>(':invalid') || message).focus();
  });
  document.querySelector('#malfaland')?.append(launcher);
  helpAtContact.hidden = false;
  launcher.hidden = false;
}
