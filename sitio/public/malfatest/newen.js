"use strict";

const canvas = document.querySelector(".escena canvas");
const juego = document.querySelector("#juego");
const abrir = document.querySelector("#abrir");
const ctx = canvas.getContext("2d");
const jugar = document.querySelector("#jugar");
const pausa = document.querySelector("#pausa");
const aviso = document.querySelector("#aviso");
const vidas = document.querySelector("#vidas");
const puntos = document.querySelector("#puntos");
const record = document.querySelector("#record");
const gato = new Image();
const meta = 12, suelo = 290, altura = 340;
let ancho, x, estado = "cargando", cantidad, salud, mejor = 0;
let tiempo = 0, distancia = 0, salto = 0, velocidad = 0, espera = 0, invulnerable = 0;
let objetos = [], chispas = [], ultimo = 0, reloj = 0;
const reducido = matchMedia("(prefers-reduced-motion: reduce)");
try { mejor = Number(localStorage.getItem("malfaland.newen.record")) || 0; } catch {}

function ajustar() {
  if(juego.hidden || !canvas.clientHeight) return;
  const anterior = x || 0;
  ancho = Math.max(390, Math.min(1240, altura * canvas.clientWidth / canvas.clientHeight));
  x = Math.min(145, ancho * .21);
  const escala = Math.min(2, devicePixelRatio || 1);
  canvas.width = Math.round(canvas.clientWidth * escala);
  canvas.height = Math.round(canvas.clientHeight * escala);
  ctx.setTransform(canvas.width / ancho, 0, 0, canvas.height / altura, 0, 0);
  if (estado === "jugando") detener();
  for (const objeto of objetos) objeto.x += x - anterior;
  if (estado === "listo") preparar();
}
new ResizeObserver(ajustar).observe(canvas);

function marcador() {
  vidas.textContent = ("♥ ".repeat(salud) + "♡ ".repeat(3 - salud)).trim();
  vidas.setAttribute("aria-label", salud + (salud === 1 ? " vida" : " vidas"));
  puntos.textContent = cantidad + " / " + meta;
  if (cantidad > mejor) {
    mejor = cantidad;
    try { localStorage.setItem("malfaland.newen.record", mejor); } catch {}
  }
  record.textContent = "Récord · " + mejor;
}

function preparar() {
  salud = 3;
  cantidad = tiempo = distancia = salto = velocidad = espera = invulnerable = 0;
  chispas = [];
  objetos = [{ x: ancho * .64, alto: 38, premio: true }];
  marcador();
}

function iniciar() {
  preparar();
  objetos[0].x = Math.min(ancho + 30, x + 425);
  estado = "jugando";
  aviso.textContent = "";
  jugar.textContent = "Saltar";
  pausa.hidden = false;
  if (innerHeight < 500) canvas.parentElement.parentElement.scrollIntoView({ block: "center" });
}

function detener() {
  if (estado !== "jugando") return;
  estado = "pausa";
  aviso.textContent = "En pausa";
  jugar.textContent = "Continuar";
  pausa.hidden = true;
}

function terminar(gano) {
  estado = gano ? "victoria" : "fin";
  aviso.textContent = gano ? "¡12 cascabeles! ¡Ganaste!" : "Fin de la partida · " + cantidad + " / " + meta;
  jugar.textContent = "Otra vez";
  pausa.hidden = true;
}

function accion() {
  if (estado === "pausa") {
    estado = "jugando";
    aviso.textContent = "";
    pausa.hidden = false;
    jugar.textContent = "Saltar";
  } else if (estado === "jugando") {
    espera = .13;
  } else if (estado !== "cargando") iniciar();
}
jugar.addEventListener("click", accion);
pausa.addEventListener("click", () => { detener(); jugar.focus({preventScroll:true}); });
canvas.addEventListener("click", accion);
document.addEventListener("keydown", e => {
  if (juego.hidden || document.querySelector("dialog").open) return;
  if (e.key === "Escape") { detener(); return; }
  if (e.code !== "Space" && e.code !== "ArrowUp") return;
  if (e.target.closest("button, a") && e.code === "Space" && e.target !== jugar) return;
  e.preventDefault();
  if (!e.repeat) accion();
});
document.addEventListener("visibilitychange", () => { if (document.hidden) detener(); });
window.addEventListener("blur", detener);

function destello(cx, cy, color) {
  if (reducido.matches) return;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    chispas.push({ x: cx, y: cy, vx: Math.cos(a)*95, vy: Math.sin(a)*100-35, vida: .45, color });
  }
}

function avanzar(dt) {
  const rapidez = Math.min(410, 245 + tiempo * 5);
  tiempo += dt;
  distancia += dt * rapidez;
  invulnerable = Math.max(0, invulnerable - dt);
  if (espera > 0 && salto === 0) {
    velocidad = 635;
    espera = 0;
  }
  espera -= dt;
  velocidad -= 1620 * dt;
  salto = Math.max(0, salto + velocidad * dt);
  if (!salto) velocidad = 0;

  for (const o of objetos) {
    o.x -= rapidez * dt;
    const cerca = Math.abs(o.x - x);
    if (o.premio && cerca < 47 && salto > 72) {
      o.premio = false;
      cantidad++;
      destello(o.x, suelo - 148, "#ffdf66");
      marcador();
      if (cantidad === meta) { terminar(true); return; }
    }
    if (!o.golpe && cerca < 40 && salto < o.alto - 4 && !invulnerable) {
      o.golpe = true;
      salud--;
      invulnerable = 1;
      destello(x, suelo - 32, "#ff7184");
      marcador();
      if (!salud) { terminar(false); return; }
    }
  }
  const anterior = objetos[objetos.length - 1];
  if (anterior.x < ancho + 60) {
    objetos.push({ x: anterior.x + rapidez * (1.25 + Math.random() * .46),
      alto: 32 + Math.floor(Math.random() * 20), premio: true });
  }
  objetos = objetos.filter(o => o.x > -55);
  for (const p of chispas) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 190 * dt;
    p.vida -= dt;
  }
  chispas = chispas.filter(p => p.vida > 0);
}

function rect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function circulo(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}
function poligono(color, ...vertices) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < vertices.length; i += 2) ctx.lineTo(vertices[i], vertices[i+1]);
  ctx.closePath();
  ctx.fill();
}
function paisaje(t) {
  const cielo = ctx.createLinearGradient(0,0,0,275);
  cielo.addColorStop(0, "#292557");
  cielo.addColorStop(.44, "#a05895");
  cielo.addColorStop(.77, "#ff9179");
  cielo.addColorStop(1, "#ffc37f");
  rect(0,0,ancho,altura,cielo);
  for (let i = 1; i < 60; i++) {
    const sx = (i * 173.17) % ancho, sy = (i * 71.73) % 125;
    ctx.globalAlpha = .55 + .3 * Math.sin(t * 2 + i);
    rect(sx, sy, 2, 2, "#ffeecb");
    if (i % 9 === 0) { rect(sx-3,sy,8,1,"white"); rect(sx,sy-3,1,8,"white"); }
  }
  ctx.globalAlpha = 1;
  const sol = ancho * .79;
  circulo(sol,145,85,"#ffb88624");
  circulo(sol,145,68,"#ffb88633");
  circulo(sol,145,51,"#ffe9ab");
  for (let i = 0; i < 5; i++) rect(sol-55,160+i*7,110,1+i*.7,"#f68b83");
  for (let i = 0; i < 10; i++) {
    const cx = (i*257 + ancho + 150 - (distancia*.028)%(ancho+150))%(ancho+150)-80;
    const cy = 86 + i*47%128;
    rect(cx,cy,95,4,"#ffd3ae55"); rect(cx+17,cy-4,43,4,"#ffd3ae55");
  }
  for (let k=0; k<2; k++) {
    const paso = 216 - k*40;
    const scroll = distancia*(.06 + k*.065);
    for (let i = Math.floor(scroll/paso)-1; i*paso-scroll < ancho; i++) {
      const a = i*paso-scroll, b = 142+k*46+32*Math.sin(i*5.1+k);
      poligono(k ? "#513869" : "#89517e",a-64,290,a+49,b+20,a+80,b,a+132,b+38,a+paso+65,290);
      poligono(k ? "#64406e" : "#a26586",a+80,b,a+132,b+38,a+paso+65,290,a+149,290);
    }
  }
  const offset = distancia * .32;
  for (let i = Math.floor(offset/75)-1; i*75-offset < ancho; i++) {
    const a = i*75-offset, b = 213+Math.sin(i*37)*24;
    rect(a,b,76,100,"#322952");
    if(i%2) poligono("#322952",a-4,b,a+38,b-26,a+80,b);
    else { rect(a+15,b-22,7,22,"#322952"); rect(a+9,b-20,19,2,"#322952"); }
    for(let j=0;j<4;j++) for(let l=0;l<3;l++)
      rect(a+8+j*17,b+9+l*19,8,11,(i+j+l)%3 ? "#483960" : "#ffb975");
  }
  rect(0,suelo,ancho,50,"#201e3b");
  rect(0,suelo,ancho,6,"#f6a377");
  for (let i = -distancia%50; i < ancho; i+=50) {
    poligono("#9e4d60",i+3,298,i+48,298,i+41,317,i-4,317);
    rect(i,316,42,3,"#ca6e60");
    poligono("#673b57",i-15,322,i+30,322,i+22,340,i-23,340);
  }
}

function obstaculo(o,t) {
  const y = suelo - o.alto, a = o.x;
  rect(a-16,y,32,o.alto,"#452538");
  rect(a-13,y+5,26,o.alto-5,"#a44549");
  for(let i=10;i<o.alto;i+=10) {
    rect(a-13,y+i,26,2,"#682d43");
    rect(a+(i%20?4:-6),y+i-8,2,8,"#682d43");
  }
  rect(a-21,y-3,42,13,"#492841");
  rect(a-19,y-1,38,7,"#de6b55");
  rect(a-19,y-1,38,3,"#ffc181");
  if (!o.premio) return;
  const cy = suelo-148+Math.sin(t*4+o.x*.01)*4;
  ctx.save();
  ctx.translate(a,cy);
  ctx.rotate(Math.sin(t*5)*.12);
  circulo(0,0,26,"#ffef7340");
  circulo(0,-13,6,"#743917");
  circulo(0,-13,3,"#ffd142");
  circulo(0,0,15,"#67321d");
  circulo(0,0,13,"#ffaf18");
  circulo(-2,-3,10,"#ffdb44");
  circulo(-6,-6,3,"#fffac3");
  rect(-13,0,26,3,"#b85c18");
  circulo(0,6,3,"#64311d");
  rect(-1,6,2,8,"#64311d");
  ctx.restore();
}

function dibujar(t) {
  paisaje(t);
  for (const o of objetos) obstaculo(o,t);
  if (estado === "cargando") return;
  const corriendo = estado === "jugando" || estado === "pausa";
  let fila = 0, cuadro = Math.floor(t*6)%6, tam = 104, pie = 201;
  if (corriendo) {
    fila = 1; cuadro = salto > 0 ? (velocidad>0 ? 3 : 7) : Math.floor(tiempo*13)%8;
    tam = 91; pie = 174;
  } else if (estado === "fin") {
    fila = 5; cuadro = Math.floor(t*6)%8;
  } else if (estado === "victoria" || t%5 < 1.3) {
    fila = 3; cuadro = Math.floor(t*6)%4;
  }
  ctx.fillStyle = "#201c3680";
  ctx.beginPath(); ctx.ellipse(x,suelo,35-salto*.11,5,0,0,Math.PI*2); ctx.fill();
  if (invulnerable && corriendo && !reducido.matches) ctx.globalAlpha = .68+.3*Math.sin(t*22);
  ctx.drawImage(gato, cuadro*192, fila*208, 192,208, x-tam/2,suelo-salto-pie*tam/192,tam,208*tam/192);
  ctx.globalAlpha = 1;
  for (const p of chispas) rect(p.x,p.y,6,6,p.color);
}

function ciclo(ahora) {
  if (juego.hidden) return;
  const dt = Math.min(.08,(ahora-ultimo)/1000);
  ultimo = ahora;
  if (estado === "jugando") {
    const pasos = Math.ceil(dt*120);
    for(let i=0;i<pasos && estado==="jugando";i++) avanzar(dt/pasos);
  }
  if (estado !== "pausa" && (!reducido.matches || estado==="jugando")) reloj += dt;
  dibujar(reloj);
  requestAnimationFrame(ciclo);
}
gato.onload = () => {
  estado = "listo";
  jugar.disabled = false;
  aviso.textContent = "";
  preparar();
};
gato.onerror = () => { aviso.textContent = "No se pudo cargar a Newen. Recarga la página."; };
gato.src = "./Newen-fiel-spritesheet.png";

abrir.onclick = () => {
  juego.hidden = !juego.hidden;
  abrir.setAttribute("aria-expanded", String(!juego.hidden));
  document.querySelector("#rotulo").textContent = juego.hidden ? "Abrir juego" : "Cerrar juego";
  if (juego.hidden) {
    detener();
    abrir.scrollIntoView({block:"nearest"});
  } else {
    ajustar();
    if (estado === "listo") preparar();
    ultimo = performance.now();
    requestAnimationFrame(ciclo);
    juego.scrollIntoView({block:"nearest",behavior:reducido.matches?"instant":"smooth"});
    if(!jugar.disabled) jugar.focus({preventScroll:true});
  }
};
document.querySelector("dialog").addEventListener("focusin", detener);

const botones = document.querySelectorAll(".colores button");

for (const boton of botones) {
  boton.addEventListener("click", () => {
    document.body.dataset.fondo = boton.value;
    for (const opcion of botones) {
      opcion.setAttribute("aria-pressed", String(opcion === boton));
    }
  });
}
