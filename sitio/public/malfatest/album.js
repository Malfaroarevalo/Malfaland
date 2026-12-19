"use strict";
(() => {
  const fotos = [
    ["Tarde en el Maule", "Newen saluda entre flores al pie de la cordillera", 3, 2],
    ["Noche en los tejados", "Newen mira la luna desde un tejado", 9, 3],
    ["Carrera en la costa", "Newen corre por un muelle junto al mar", 1, 3],
    ["Bosque de hongos", "Newen entre hongos rojos y luciérnagas", 0, 2],
    ["Salto al sol", "Newen salta entre cactus en el desierto", 4, 2],
    ["Primera nevada", "Newen levanta la patita frente a los pinos nevados", 6, 2]
  ];
  const lista = document.querySelector(".fotos");
  const indice = document.querySelector(".indice");
  const visor = document.querySelector("dialog");
  const grande = document.querySelector("#grande");
  const mini = document.querySelector("#mini");
  const tarjetas = [];
  const atlas = new Image();
  let inicio = 0, seleccion = 0, cargado = false;
  const circular = n => (n + fotos.length) % fotos.length;

  // Los paisajes se pintan en una cuadrícula de 160 por 112 píxeles.
  function pintar(lienzo, n, portada = false) {
    const c = lienzo.getContext("2d");
    c.imageSmoothingEnabled = false;
    const r = (x,y,w,h,color) => { c.fillStyle=color; c.fillRect(Math.floor(x),Math.floor(y),w,h); };
    function disco(x,y,radio,color) {
      for (let i=-radio; i<=radio; i++) {
        const d = Math.floor(Math.sqrt(radio*radio-i*i));
        r(x-d,y+i,d*2+1,1,color);
      }
    }
    let semilla = 7 + n;
    const azar = max => { semilla = semilla * 16807 % 2147483647; return Math.floor(semilla/2147483647*max); };
    function pino(x,y,h,sombra,luz) {
      r(x-1,y-h,3,h,sombra);
      for (let j=0;j<3;j++) for(let i=0;i<h*.46;i+=2) {
        const d = Math.floor(i*.46+j);
        r(x-d,y-h+j*h*.22+i,d*2+1,2,sombra);
        r(x-d,y-h+j*h*.22+i,Math.max(1,d),2,luz);
      }
    }
    function nube(x,y) {
      r(x,y,29,2,"#fff7e2"); r(x+4,y-3,21,3,"#fff7e2"); r(x+10,y-6,8,4,"#fff7e2"); r(x-5,y+2,31,1,"#fff9ee99");
    }
    function montanas(base,oscuro,claro,nieve) {
      for(let i=0;i<160;i++) {
        const a = (i+4)%60, y = Math.floor(base + Math.abs(a-30)*.75 + 2*Math.sin(i*.4));
        r(i,y,1,104-y,a<30?claro:oscuro);
        if(nieve && y<base+8) r(i,y,1,Math.ceil(base+9-y+3*Math.sin(i)),a<30?"#fff6e8":"#c5cced");
      }
    }
    const fondos = [
      ["#43b8e1","#99e1f3","#fff2be"], ["#312762","#784a9e","#ffa177"],
      ["#319ddd","#6bd6e7","#fff4cb"], ["#14464c","#488460","#bae179"],
      ["#db6464","#ffac58","#ffe47c"], ["#7190d6","#a3c7f4","#f2faff"]
    ];
    const colores = fondos[n];
    const cielo=c.createLinearGradient(0,0,0,85);
    colores.forEach((v,i)=>cielo.addColorStop(i/2,v));
    r(0,0,160,112,cielo);
    if (n===0 || n===5) {
      disco(124,21,12,"#fff5af"); nube(3,24); nube(83,14); nube(131,34);
      montanas(36,"#757db0","#a3abcf",true);
      for(let i=0;i<160;i++) r(i,65+Math.sin(i*.064)*6,1,50,n===0?"#40877a":"#809bcd");
      for(let i=0;i<24;i++) pino(azar(160),86,12+azar(28),"#275769","#387e79");
      for(const a of [6,151,138]) pino(a,93,42+azar(30),"#193754",n===0?"#24685e":"#c6e9ff");
      r(0,89,160,23,n===0?"#71b54c":"#c4e2ff");
      r(0,89,160,4,n===0?"#afdf56":"#faffff");
      for(let j=0;j<65;j++) {
        const a=azar(160),b=92+azar(20);
        r(a,b,4,1,n===0?"#469246":"#9cc7ed");
        if(n===0 && j%2===0) {
          r(a,b-4,1,5,"#265f4a"); r(a-1,b-5,3,2,["#ff8997","#ffea71","#fff7e4"][j%3]);
        } else if(n===5) r(a,azar(90),2,2,"white");
      }
    } else if(n===1) {
      for(let i=0;i<75;i++) r(azar(160),azar(52),1,1,"#fffad7");
      disco(122,27,20,"#ffd59f44"); disco(122,27,14,"#fff2bb");
      r(115,24,4,3,"#f6d396"); r(122,17,3,2,"#f6d396"); r(126,32,5,2,"#f6d396");
      for(let j=0;j<2;j++) for(let i=-3;i<160;i+=14) {
        const y=43+azar(27)+j*15;
        r(i,y,15,90,j?"#282148":"#563777");
        r(i+3,y-4,6,5,j?"#282148":"#563777");
        for(let a=0;a<3;a++) for(let k=y+3;k<90;k+=6) if(azar(3)) r(i+1+a*4,k,2,3,azar(2)?"#ffba66":"#f48892");
      }
      r(0,88,160,24,"#4c2c51");
      for(let j=0;j<3;j++) for(let i=-8;i<160;i+=14) {
        r(i+j*4,89+j*8,13,6,"#ad5366"); r(i+j*4,89+j*8,12,2,"#fa936b");
      }
      r(10,71,15,18,"#452841"); r(8,67,19,6,"#843a5b");r(8,67,19,2,"#ff9a70");
    } else if(n===2) {
      disco(34,23,13,"#fff3a4"); nube(8,30); nube(71,20); nube(108,34);
      r(0,54,160,55,"#2378b6"); r(0,67,160,27,"#27b1c4");
      for(let i=0;i<99;i++) r(azar(160),55+azar(33),2+azar(10),1,i%3?"#83eddf":"#fff9dc");
      for(let i=0;i<44;i++)r(116+i,56-Math.floor(i*.45),1,Math.floor(i*.45)+3,"#28476a");
      r(127,29,9,24,"#fff4dc"); r(127,37,9,6,"#e74344"); r(126,26,11,4,"#333952");
      r(128,22,7,4,"#ffef86"); r(126,20,11,2,"#ae393c"); r(130,17,3,3,"#ae393c");
      for(let i=0;i<4;i++) { const a=40+i*16,b=14+azar(23); r(a,b,3,1,"#203858");r(a+3,b+1,2,1,"#203858");r(a+5,b,3,1,"#203858"); }
      r(0,89,160,23,"#573047");
      for(let i=0;i<160;i+=16) {r(i,89,15,13,"#ba6854");r(i,89,15,3,"#ffb46e");r(i+3,98,2,2,"#653749");}
      for(let i=0;i<160;i+=35)r(i,103,9,10,"#99524a");
    } else if(n===3) {
      for(let i=0;i<160;i+=13) r(i,0,7+azar(6),90,"#2e6055");
      for(let i=0;i<60;i++) disco(azar(160),azar(29),5+azar(14),i%2?"#30594a":"#153e41");
      for(const a of [5,20,132,151]) { r(a,0,13,97,"#22293b"); r(a+11,0,3,94,"#58404a"); }
      for(let i=0;i<65;i++) disco(azar(160),80+azar(20),3+azar(10),i%2?"#225045":"#336e43");
      r(0,91,160,22,"#1c3832"); r(0,91,160,6,"#659b39");
      for(let i=0;i<27;i++){const a=azar(160),b=azar(88);disco(a,b,3,"#d6fe6333");r(a,b,2,2,"#fdff99");}
      for(const a of [11,26,121,143]) {
        const b=86+azar(16);r(a,b,4,10,"#ffedcf");disco(a+2,b,7,"#dd4140");
        r(a-5,b+2,15,5,"#fff0cb");r(a,b-4,3,2,"#fff4d8");r(a+5,b-1,2,2,"white");
      }
    } else {
      disco(42,37,24,"#fff5a4");
      for(let j=0;j<7;j++) r(15,41+j*4,52,1,"#ffc36b");
      montanas(56,"#bd5454","#de7654",false);
      r(0,82,160,32,"#f6a34f");
      for(let i=0;i<80;i++)r(azar(160),84+azar(28),2+azar(6),1,"#d56f43");
      for(const a of [10,33,125,147]) {
        const b=50+azar(30);r(a,b,7,93-b,"#215051");r(a+1,b,2,92-b,"#6b9442");
        r(a-6,b+12,16,5,"#215051");r(a-7,b+4,4,11,"#215051");r(a+9,b+8,4,9,"#215051");
      }
    }
    const fila=portada?1:fotos[n][2], cuadro=portada?3:fotos[n][3];
    const y = portada ? 20 : [16,16,15,16,4,16][n];
    r(55,95,51,3,"#24173166"); r(61,98,37,1,"#24173144");
    if(cargado) c.drawImage(atlas,cuadro*192,fila*208,192,208,42,y,76,82);
    if(portada) {
      disco(118,60,8,"#7b391e");disco(118,60,6,"#ffcd39");r(114,57,3,2,"#fffaba");r(113,61,11,1,"#b05b22");r(117,62,2,3,"#7b391e");
    }
  }

  function actualizar() {
    tarjetas.forEach(({boton,cuadro,titulo,numero}, i) => {
      const n = circular(inicio+i);
      pintar(cuadro,n);
      titulo.textContent = fotos[n][0];
      numero.textContent = "0"+(n+1);
      boton.setAttribute("aria-label","Ampliar "+fotos[n][0]);
    });
    indice.setAttribute("aria-label","Foto "+(inicio+1)+" de "+fotos.length);
    Array.from(indice.children).forEach((el,i)=>el.classList.toggle("actual",i===inicio));
  }
  function ampliar(n) {
    seleccion = circular(n);
    document.querySelector("#titulo-foto").textContent=fotos[seleccion][0];
    grande.setAttribute("aria-label",fotos[seleccion][1]);
    pintar(grande,seleccion);
    if(!visor.open) visor.showModal();
  }
  function mover(paso) {
    if (visor.open) ampliar(seleccion+paso);
    else { inicio=circular(inicio+paso); actualizar(); }
  }
  for (const foto of fotos) indice.append(document.createElement("i"));
  for(let i=0;i<3;i++) {
    const boton=document.createElement("button");
    boton.type="button"; boton.className="foto";
    boton.innerHTML='<canvas width="160" height="112" aria-hidden="true"></canvas><span><strong></strong><b></b></span>';
    lista.append(boton);
    tarjetas.push({boton,cuadro:boton.querySelector("canvas"),titulo:boton.querySelector("strong"),numero:boton.querySelector("b")});
    boton.onclick=()=>ampliar(inicio+i);
  }
  // Tras un deslizamiento rápido, algunos móviles omiten el clic del toque siguiente.
  document.querySelectorAll(".navegacion button").forEach(b=>{
    const paso=b.classList.contains("prev")?-1:1;
    let origen;
    b.addEventListener("touchstart",e=>{origen=e.touches.length===1?e.touches[0]:null;},{passive:true});
    b.addEventListener("touchend",e=>{
      const fin=e.changedTouches[0];
      if(!origen || !e.cancelable || e.touches.length ||
          Math.hypot(fin.clientX-origen.clientX,fin.clientY-origen.clientY)>12) return;
      e.preventDefault();
      mover(paso);
    },{passive:false});
    b.onclick=()=>mover(paso);
  });
  document.querySelector(".cerrar").onclick=()=>visor.close();
  for(const zona of [lista,grande]) {
    let inicial;
    zona.addEventListener("touchstart",e=>{inicial=e.touches[0];},{passive:true});
    zona.addEventListener("touchend",e=>{
      if (!inicial) return;
      const dx=e.changedTouches[0].clientX-inicial.clientX;
      const dy=e.changedTouches[0].clientY-inicial.clientY;
      if(Math.abs(dx)>36 && Math.abs(dx)>Math.abs(dy)) {
        if(e.cancelable) e.preventDefault();
        mover(dx<0?1:-1);
      }
      inicial=null;
    },{passive:false});
  }
  document.addEventListener("keydown",e=>{
    if(document.querySelector("#newito").hidden || e.target.closest(".pestanas")) return;
    if(e.key==="ArrowLeft" || e.key==="ArrowRight") {
      e.preventDefault();
      mover(e.key==="ArrowRight"?1:-1);
    }
  });
  atlas.onload=()=>{ cargado=true; pintar(mini,1,true); actualizar(); if(visor.open) ampliar(seleccion); };
  atlas.onerror=()=>{ indice.textContent="No se pudo cargar a Newen. Vuelve a cargar la página."; };
  atlas.src="./Newen-fiel-spritesheet.png";
  pintar(mini,1,true);
  actualizar();
})();
