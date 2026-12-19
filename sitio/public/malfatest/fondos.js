"use strict";
(() => {
  const $ = selector => document.querySelector(selector);
  const escenas = [
    ["Valparaíso", "Año Nuevo en Valparaíso"],
    ["Circuitos", "Circuitos eléctricos"],
    ["Fuego", "Fuego vivo"],
    ["Mar", "Mar en calma"],
    ["Nueva York", "Navidad en Times Square"],
    ["Patagonia", "Aurora en Torres del Paine"]
  ];
  const total=escenas.length;
  const circular = i => (i%total+total)%total;
  const reducido=matchMedia("(prefers-reduced-motion: reduce)");
  const fondo=$("#paisaje"),ctx=fondo.getContext("2d",{alpha:false});
  const slides=new Map(), teclas=[];
  let actual=0, quieto=reducido.matches, sinPanel=false;
  let previo=0, reloj=0, inicioGesto=null, transicion=null, desplazamiento=0, ignorar=0;
  let ancho, alto, temporizador;
  const ciclo=24000;
  const hora=()=>reloj/ciclo;
  const pestanas=[$("#tab-botones"),$("#tab-newito")];
  const paneles=[$("#botones"),$("#newito")];
  let activo=0;
  try {
    const guardado=Number(localStorage.getItem("malfatest.paisaje"));
    if(Number.isInteger(guardado)&&guardado>=0&&guardado<total) actual=guardado;
  } catch {}
  function superficie(i) {
    if(!slides.has(i)) {
      const lienzo=document.createElement("canvas");
      const pintar=crearPaisaje(lienzo,i,ancho,alto);
      slides.set(i,{lienzo,pintar});
      if(slides.size>3)slides.delete(slides.keys().next().value);
    }
    return slides.get(i);
  }
  function dibujar(i,x) {
    const s=superficie(i);
    s.pintar(hora());
    ctx.drawImage(s.lienzo,Math.round(x),0);
  }
  function pintar() {
    const delta=Math.round(desplazamiento*ancho);
    dibujar(actual,delta);
    if(delta)dibujar(transicion?.vecino ?? circular(actual-Math.sign(delta)),delta-Math.sign(delta)*ancho);
  }
  function medir() {
    const w=innerWidth, h=innerHeight;
    const escala=Math.max(w/550,h/460,Math.min(w,h)/248,1);
    ancho=fondo.width=Math.round(w/escala);
    alto=fondo.height=Math.round(h/escala);
    slides.clear();
    ordenar();
    pintar();
  }
  function animar(ahora) {
    const dt=ahora-previo;
    if(transicion || (!quieto && dt>=32)) {
      if(!quieto && previo) reloj=(reloj+Math.min(dt,100))%ciclo;
      previo=ahora;
      if(transicion){
        const {inicial,final,vecino,inicio}=transicion;
        const p=Math.min(1,Math.max(0,(ahora-inicio)/310));
        desplazamiento=inicial+(final-inicial)*(1-(1-p)**3);
        if(p>=1){
          if(final)actual=vecino;
          desplazamiento=0;
          transicion=null;
          ordenar();
        }
      }
      pintar();
    }
    requestAnimationFrame(animar);
  }
  function ordenar() {
    const limite=innerWidth<=760?1:2;
    teclas.forEach((b,i)=>{
      const posicion=circular(i-actual+3)-3;
      b.hidden=Math.abs(posicion)>limite;
      b.style.order=posicion;
      b.setAttribute("aria-pressed",String(i===actual));
      b.tabIndex=i===actual?0:-1;
    });
    $("#nombre").textContent=escenas[actual][1];
    $("#numero").textContent="0"+(actual+1)+" / 0"+total;
    fondo.setAttribute("aria-label",escenas[actual][1]);
  }
  function completar() {
    if(!transicion)return;
    if(transicion.final)actual=transicion.vecino;
    desplazamiento=0;
    transicion=null;
    ordenar();
  }
  function cambiar(paso) {
    completar();
    const vecino=circular(actual+paso);
    const sentido=Math.sign(paso);
    const tieneFoco=$(".miniaturas").contains(document.activeElement);
    if(paso) {
      try {localStorage.setItem("malfatest.paisaje",vecino);} catch {}
      if(!reducido.matches) $(".miniaturas").animate([
        {transform:"translateX(0)"},{transform:"translateX("+(-sentido*10)+"px)",opacity:.68},{transform:"translateX(0)"}
      ],{duration:285});
    }
    transicion={inicial:desplazamiento,final:-sentido,vecino:paso?vecino:circular(actual-Math.sign(desplazamiento)),inicio:performance.now()};
    if(reducido.matches || (!paso&&!desplazamiento)) { completar();pintar(); }
    if(tieneFoco && paso) {
      teclas[vecino].hidden=false;
      teclas[vecino].focus({preventScroll:true});
    }
  }
  for(let i=0;i<total;i++){
    const b=document.createElement("button");
    b.className="pais"; b.type="button"; b.title=escenas[i][1];
    b.setAttribute("aria-label",escenas[i][1]);
    const imagen=document.createElement("canvas");
    imagen.setAttribute("aria-hidden","true");
    const mini=crearPaisaje(imagen,i,244,172);
    mini(.015);
    b.append(imagen,document.createTextNode(escenas[i][0]));
    b.onclick=()=>{completar();cambiar(circular(i-actual+3)-3);};
    $(".miniaturas").append(b);
    teclas.push(b);
  }
  $("#anterior").onclick=()=>cambiar(-1);
  $("#siguiente").onclick=()=>cambiar(1);
  function marcarPausa() {
    const b=$("#animar");
    b.title=quieto?"Reanudar animación":"Pausar animación";
    b.setAttribute("aria-label",b.title);
    b.querySelector("path").setAttribute("d",quieto?"M4 2v16l14-8Z":"M4 3h4v14H4zm8 0h4v14h-4Z");
  }
  $("#animar").onclick=()=>{quieto=!quieto;previo=0;marcarPausa();};
  reducido.addEventListener("change",()=>{quieto=reducido.matches;marcarPausa();});
  function mostrarSolo(valor) {
    sinPanel=valor;
    document.body.classList.toggle("solo",valor);
    $("#volver").hidden=!valor;
    (valor?$("#volver"):$("#ver")).focus({preventScroll:true});
  }
  $("#ver").onclick=()=>mostrarSolo(true);
  $("#volver").onclick=()=>mostrarSolo(false);
  function elegir(n,moverFoco=false,dir=n-activo) {
    if(n===activo)return;
    if(!$("#juego").hidden)$("#abrir").click();
    activo=n;
    document.body.classList.toggle("en-newito",n===1);
    pestanas.forEach((b,i)=>{
      b.setAttribute("aria-selected",String(i===n));
      b.tabIndex=i===n?0:-1;paneles[i].hidden=i!==n;
    });
    if(moverFoco)pestanas[n].focus({preventScroll:true});
    if(!reducido.matches)paneles[n].animate([
      {transform:"translateX("+dir*80+"%)",opacity:.45},
      {transform:"translateX(0)",opacity:1}
    ],{duration:330,easing:"cubic-bezier(.2,.8,.2,1)"});
    window.scrollTo(0,0);
  }
  pestanas.forEach((b,i)=>b.onclick=()=>elegir(i));
  document.addEventListener("keydown",e=>{
    if($("dialog").open)return;
    if(e.key==="Escape"&&sinPanel)mostrarSolo(false);
    if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;
    if(e.target.closest(".pestanas")){
      e.preventDefault(); elegir(1-activo,true);
    } else if(!activo) {
      e.preventDefault(); cambiar(e.key==="ArrowLeft"?-1:1);
    }
  });
  // Capturar solo al reconocer una intención horizontal. El scroll vertical
  // y los gestos de la galería y el juego conservan sus controles propios.
  window.addEventListener("pointerdown",e=>{
    ignorar=0;
    if(!e.isPrimary||e.button!==0||e.target.closest("a,dialog,.album,#juego,.opciones,#volver"))return;
    completar();
    inicioGesto={id:e.pointerId,x:e.clientX,y:e.clientY,arrastre:false,
      carpeta:activo===1||!!e.target.closest(".pestanas,.titulo-fondo,.solapa"),elemento:e.target};
  });
  window.addEventListener("pointermove",e=>{
    const g=inicioGesto;
    if(!g||g.id!==e.pointerId)return;
    const dx=e.clientX-g.x,dy=e.clientY-g.y;
    if(!g.arrastre) {
      if(Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)){inicioGesto=null;return;}
      if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.15)return;
      g.arrastre=true;
      g.elemento.setPointerCapture(e.pointerId);
    }
    if(!g.carpeta) {
      desplazamiento=Math.max(-.98,Math.min(.98,dx/innerWidth));
      if(quieto)pintar();
    } else if(!reducido.matches) {
      paneles[activo].style.transform="translateX("+Math.max(-130,Math.min(130,dx*.55))+"px)";
    }
  });
  function soltar(e) {
    const g=inicioGesto;
    if(!g||g.id!==e.pointerId)return;
    inicioGesto=null;
    if(!g.arrastre)return;
    ignorar=performance.now()+250;
    const dx=e.clientX-g.x;
    const cruza=e.type==="pointerup"&&Math.abs(dx)>Math.min(64,innerWidth*.095);
    if(g.carpeta){
      paneles[activo].style.transform="";
      if(cruza)elegir(1-activo,false,-Math.sign(dx));
    } else cambiar(cruza?-Math.sign(dx):0);
  }
  window.addEventListener("pointerup",soltar);
  window.addEventListener("pointercancel",soltar);
  window.addEventListener("click",e=>{
    if(e.detail&&performance.now()<ignorar){e.preventDefault();e.stopImmediatePropagation();ignorar=0;}
  },true);
  // Algunos navegadores suprimen el clic del toque que sigue al arrastre.
  document.querySelectorAll(".pestanas button,#botones button,#volver").forEach(b=>{
    let origen;
    b.addEventListener("touchstart",e=>{ origen=e.touches.length===1?e.touches[0]:null; },{passive:true});
    b.addEventListener("touchend",e=>{
      const fin=e.changedTouches[0];
      if(!origen||!e.cancelable||e.touches.length||
        Math.hypot(fin.clientX-origen.clientX,fin.clientY-origen.clientY)>=9)return;
      e.preventDefault();
      b.click();
    },{passive:false});
  });
  window.addEventListener("resize",()=>{clearTimeout(temporizador);temporizador=setTimeout(medir,70);});
  document.addEventListener("visibilitychange",()=>{previo=0;});
  medir();
  marcarPausa();
  requestAnimationFrame(animar);
})();
