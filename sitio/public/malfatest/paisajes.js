"use strict";
// Un ciclo común de 24 s. Las oscilaciones usan frecuencias enteras y los
// elementos que atraviesan un borde reaparecen fuera de la zona visible.
function crearPaisaje(lienzo, escena, ancho, alto) {
  const W = lienzo.width = ancho, H = lienzo.height = alto;
  const c = lienzo.getContext("2d", {alpha:false});
  const {sin,cos,PI,round:R,floor:F,min,max,abs,pow,sqrt} = Math;
  const TAU = 2*PI, fase = n => n-F(n), onda = n=>sin(n*TAU);
  const corto = min(W,H), X=R(W/2), Y=R(H*.347);
  let semilla=321;
  const azar=n=>F(((semilla=semilla*16807%2147483647)/2147483647)*n);
  const tono = (paleta)=>paleta[azar(paleta.length)];
  function punto(x,y,w,h,color) {
    c.fillStyle=color; c.fillRect(R(x),R(y),R(w),R(h));
  }
  function barra(x,y,l,col) { punto(x,y,l,1,col); }
  function base(color) {punto(0,0,W,H,color);}
  function grad(y,h,...colores) {
    const g=c.createLinearGradient(0,y,0,y+h);
    colores.forEach((s,i)=>g.addColorStop(i/(colores.length-1),s));
    punto(0,y,W,h,g);
  }
  function luz(x,y,tam,color) {
    const gradiente=c.createRadialGradient(x,y,0,x,y,tam);
    gradiente.addColorStop(0,color);gradiente.addColorStop(1,color.slice(0,7)+"00");
    punto(x-tam,y-tam,2*tam,2*tam,gradiente);
  }
  function sol(x,y,rad,color) {
    for(let i=-rad;i<=rad;i++){
      const a=R(sqrt(rad*rad-i*i)); barra(x-a,y+i,2*a+1,color);
    }
  }
  function linea(x,y,x2,y2,col) {
    const d=max(1,R(max(abs(x-x2),abs(y-y2))));
    for(let k=0;k<=d;k++)punto(x+(x2-x)*k/d,y+(y2-y)*k/d,1,1,col);
  }
  function estrella(x,y,color) {
    barra(x-2,y,5,color); punto(x,y-2,1,5,color); barra(x,y,1,"#ffffff");
  }
  function estrellas(t,lim) {
    for(let i=0;i<W*.68;i++){
      const x=azar(W),y=azar(lim);
      c.globalAlpha=.55+.42*onda((1+i%6)*t+i*.18);
      if(i%26===0) estrella(x,y,"#ffeda3");else barra(x,y,1,i%4?"#aec6ff":"#fff4dd");
    }
    c.globalAlpha=1;
  }
  function nube(x,y,a) {
    barra(x-3,y+1,a+10,"#fff5de96");
    punto(x,y-1,a,2,"#fffcdf"); punto(x+5,y-3,a*.56,2,"#fffcef");
    punto(x+9,y-5,a*.28,2,"#fffcef");
  }
  function barquito(x,y,s) {
    for(let j=1;j<s;j++) barra(x-R(j*.53),y-s+j-1,R(j*.53),"#ffedce");
    for(let j=2;j<s;j++) barra(x+1,y-s+j+1,R(j*.35),"#fffdf1");
    punto(x,y-s-2,1,s+2,"#40314d");barra(x,y-s-2,4,"#ef6452");
    barra(x-s*.63,y+1,R(s*1.23),"#552d43");barra(x-s*.47,y+2,s,"#3b2749");
  }
  function casa(x,y,w,h,color,ventana) {
    punto(x,y,w,h,color);punto(x+w-3,y,3,h,"#17163588");
    barra(x-1,y-1,w+2,"#191535");barra(x,y-2,w,"#733d58");
    for(let j=2;j<h-1;j+=5) for(let i=1;i<w-2;i+=4) {
      punto(x+i,y+j,2,2,azar(3)?ventana:"#222048");
    }
  }
  function puerto(t) {
    const nivel=R(H*.465);
    grad(0,nivel,"#080c31","#1b1b59","#473178","#d05586");
    estrellas(t,nivel*.78);
    const luna=R(corto*.043);
    luz(W*.79,H*.157,luna*3.4,"#ffebad55");
    sol(W*.79,H*.157,luna,"#fff8cc");
    sol(W*.79-luna*.43,H*.157-luna*.22,luna-1,"#22205c");
    // Los cerros rodean la bahía, con hileras de casas y luces del puerto.
    for(let f=0;f<3;f++){
      for(let i=0;i<W;i++){
        const k=i/W;
        const a=nivel-R((.064+.112*pow(abs(2*k-1),2)+.024*sin(10*k+f)+.015*cos(19*k+f))*H*(1-f*.28));
        punto(i,a,1,nivel-a,["#453066","#322958","#201f47"][f]);
        for(let j=a+azar(5);j<nivel;j+=4+azar(6)) if(azar(5)===0)
          barra(i,j,azar(2)+1,tono(["#ffba74","#f87575","#ffec99","#68dce3"]));
      }
    }
    for(let i=0;i<W;i+=5+azar(6)){
      const y=nivel-3-azar(8);
      casa(i,y,5+azar(6),nivel-y,tono(["#8e4863","#4b4475","#33617b","#594379"]),"#ffda74");
    }
    for(const k of [.28,.34,.71]){
      const a=R(W*k);
      punto(a,nivel-18,2,18,"#191c40");barra(a-3,nivel-15,18,"#171d3b");
      linea(a-3,nivel-15,a+1,nivel-21,"#191c40");linea(a+1,nivel-21,a+14,nivel-15,"#191c40");
      punto(a+13,nivel-15,1,6,"#191c40");barra(a,nivel-22,2,"#ff604d");
    }
    grad(nivel,H-nivel,"#363468","#141f50","#0d1434");
    for(let i=0;i<W*2;i++) {
      const a=azar(W), y=nivel+azar(H-nivel);
      barra(a+3*onda(i+3*t+y*.1),y,1+azar(8),tono(["#1f285a","#545299","#314477","#232f64"]));
    }
    for(let i=0;i<W;i+=3+azar(10)){
      const col=tono(["#ffc468","#ff8763","#e2bcf7","#79c9ee"]);
      barra(i,nivel-1,3,col);
      for(let j=0;j<13;j++) {
        const y=azar(R(H*.12));
        c.globalAlpha=.9*(1-y/(H*.12));
        barra(i+2*onda(y*.18+4*t+i),nivel+y,1+azar(4),col);
      }
    }
    c.globalAlpha=1;
    for(let i=0;i<4;i++) {
      const a=W*(.23+i*.16)+onda(2*t+i*.2)*2, y=nivel+H*(.04+i*.026)+onda(t*5+i*.43);
      barra(a-6,y,14,"#0e1231");barra(a-4,y+1,10,"#0e1231");
      punto(a-2,y-3,6,3,"#aea4bd");barra(a-1,y-2,3,"#ffe98e");punto(a,y-7,1,4,"#151634");
    }
    // Partículas balísticas. Cada lanzamiento nace y se apaga con opacidad cero.
    const fuegos=["#ff609c","#55edff","#ffd259","#a789ff","#ff9260","#8effbb"];
    for(let i=0;i<18;i++) {
      const p=fase(t-i/18+.012)*6;
      if(p>=1)continue;
      const x=W*(.17+((i*7)%18)/26), y=H*(.162+((i*5)%7)*.021);
      const color=fuegos[i%6], escala=corto*(.115+.024*(i%3));
      if(p<.23) {
        const v=p/.23;
        c.globalAlpha=min(1,v*5);
        for(let j=0;j<9;j++) barra(x+sin(v*4)*1.6,y+(nivel-y)*(1-v)+j,1,j<3?"#ffffed":"#ffa55495");
      } else {
        const q=(p-.23)/.77;
        const radio=escala*(1-pow(1-q,3)), brillo=1-q*q;
        luz(x,y,escala*1.4,color+Math.round(100*brillo).toString(16).padStart(2,"0"));
        for(let j=0;j<54;j++) {
          const a=j*2.39996+i, d=.55+.45*(j%5)/4;
          for(let k=0;k<6;k++) {
            const b=radio*d*(1-k*.072);
            const xx=x+cos(a)*b,yy=y+sin(a)*b+q*q*escala*.62;
            c.globalAlpha=brillo*(1-k*.15);
            barra(xx,yy,k===0&&j%3===0?2:1,k===0&&j%2===0?"#fffbea":color);
          }
        }
        for(let j=0;j<16;j++) {
          c.globalAlpha=brillo*.73;
          barra(x+onda(j*.23+4*t)*j*.54-3,nivel+j*2,2+j%6,color);
        }
      }
      c.globalAlpha=1;
    }
    for(const lado of [0,1]){
      for(let f=0;f<6;f++)for(let j=0;j<8;j++){
        const a=14*j,b=R(H*.5+f*15+a*.61);
        if(a>W*.32||b>H)continue;
        casa(lado?W-a-14:a,b,14,26,tono(["#b14e63","#cc7752","#256677","#60529d","#3b7497"]),"#ffd486");
      }
    }
    for(let i=0;i<W;i++){
      const y=R(H*(.82-.16*abs(i/X-1)) + 6*sin(i*.07));punto(i,y,1,H-y,"#101433");
    }
    for(let x=-12;x<W;x+=18){
      const h=R(H*(.79-.12*abs(x/X-1)))+azar(16);
      casa(x,h,18,H-h,tono(["#392d59","#532f55","#29264a"]),"#efa768");
    }
    grad(H*.93,H*.07,"#0b0d2400","#0b0d24");
  }

  function mar(t) {
    const h=R(H*.36), x=R(W*.37), rad=R(corto*.071);
    grad(0,h,"#4388d5","#7fcde9","#ffd29b");
    luz(x,h-rad*1.35,rad*3,"#ffdf9caa");sol(x,h-rad*1.35,rad,"#fffaca");
    for(let i=0;i<9;i++)nube(fase(i*.39+t)*(W+82)-58,azar(R(h*.65))+8,20+azar(32));
    for(let i=0;i<W;i++){
      const a=R(4+sin(i*.038)*2+sin(i*.14)*1.4+pow(i/W,5)*h*.33);
      punto(i,h-a,1,a,"#5e91a5");
      if(i>W*.72) punto(i,h-R((i-W*.72)*.13),1,R((i-W*.72)*.13),"#416374");
    }
    const faro=R(W*.876);
    punto(faro,h-34,7,27,"#ffead4");punto(faro+5,h-34,2,27,"#bb99a2");
    punto(faro,h-27,7,6,"#db5140");barra(faro-2,h-35,11,"#373754");
    punto(faro,h-39,7,4,"#384159");punto(faro+1,h-39,5,4,"#ffe570");
    barra(faro-1,h-40,9,"#bc4349");barra(faro+1,h-41,5,"#d75d4a");
    grad(h,H-h,"#386eaa","#55b9cd","#239fab","#077487","#085277");
    for(let j=0;j<H-h;j++){
      const z=j/(H-h);
      for(let i=-1;i<13;i++){
        const px=(i+azar(100)/100)*W/12+onda(t*(2+j%3)+j/11+i*.12)*(1+z*7);
        const l=1+azar(6)+F(z*10);
        c.globalAlpha=.18+.14*onda(t*(3+i%2)+j*.1);
        barra(px,h+j,l,i%2?"#eefff1":"#164e88");
      }
      c.globalAlpha=1-z;
      const dx=onda(t*4-j*.045)*4;
      for(let k=0;k<3;k++){
        const x0=x+dx+(azar(30)-15)*(.6+z*2);
        barra(x0,h+j,1+azar(9),k===1?"#ffdd9f":"#fff5b9");
      }
    }
    c.globalAlpha=1;
    for(let i=0;i<8;i++) {
      const a=W*.56+(i%3)*8+4*onda(t+i*.12),b=h*.48+i*3+2*onda(3*t+i*.1);
      const aleteo=R(1+onda(t*14+i/4));
      linea(a-3,b-aleteo,a,b,"#253f5b");linea(a,b,a+3,b-aleteo,"#253f5b");
    }
    for(let i=0;i<2;i++) {
      const a=W*(i?.17:.675)+onda(t+i*.41)*8, b=h+H*(i?.06:.12)+onda(7*t+i*.16);
      barquito(a,b,i?10:21); barra(a-8,b+4,17,"#254d8188");barra(a-4,b+6,7,"#a5f8ed");
    }
    for(let k=0;k<4;k++) {
      for(let i=0;i<W;i++){
        const y=R(H*(.77+k*.08)+5*onda(i/W+t)+2*onda(i*.017+3*t+k*.2)+3*onda(t*2+k/5));
        if(k===2) punto(i,y,1,H-y,"#ffc78a");
        punto(i,y,1,1+R(1+onda(i*.07+t*3)),k===3?"#f3af71":"#d6ffec");
      }
    }
  }
  function circuitos(t) {
    base("#050e20");
    for(let i=0;i<W;i+=6)for(let j=0;j<H;j+=6) barra(i,j,1,"#143241");
    const centro=R(H*.35), diam=R(corto*.27), lado=R(diam/2);
    luz(X,centro,corto*.56,"#00454f");
    for(let s=0;s<4;s++){
      c.save();
      c.translate(X,centro); c.rotate(s*PI/2);
      const dist=[W-X,H-centro,X,centro][s],n=6;
      for(let j=-n;j<=n;j++){
        const y=R(j*(lado-3)/n);
        const arranque=lado+6+(n-abs(j))*4;
        const tramo=R(j*min(9,dist/21));
        const a=arranque+abs(tramo),b=dist-azar(16);
        const fin=max(a+4,b);
        const col=(j+s)%3===0?"#bb80ff":"#39ffe3";
        const pista=(j+s)%3===0?"#533e86":"#126978";
        const trazos=[[lado-1,y],[arranque,y],[a,y+tramo],[fin,y+tramo]];
        for(let i=1;i<trazos.length;i++)linea(...trazos[i-1],...trazos[i],pista);
        punto(lado,y-1,4,2,"#72a9b3");
        sol(fin,y+tramo,2,pista);sol(fin,y+tramo,1,"#060f22");
        const v=fase(t*(4+(j+n)%4)+j*.31+s*.23);
        const cursor=s%2?v:1-v;
        for(let i=0;i<19;i++){
          const px=lado+R((fin-lado)*cursor)+i*(s%2?-1:1);
          if(px<lado||px>fin)continue;
          const py=y+Math.sign(tramo)*min(abs(tramo),max(0,px-arranque));
          c.globalAlpha=(1-i/19)*min(1,v*25,(1-v)*25);
          if(i===0) luz(px,py,10,col+"99");
          barra(px,py,1,i<3?"#f4ffff":col);
        }
        c.globalAlpha=1;
      }
      c.restore();
    }
    for(let i=0;i<60;i++){
      const a=azar(W),b=azar(H);
      if(abs(a-X)<lado*1.5&&abs(b-centro)<lado*1.5)continue;
      punto(a,b,6,3,"#030b1b");punto(a,b,1,3,"#698692");punto(a+5,b,1,3,"#698692");
    }
    const pulso=onda(6*t)*.5+.5;
    luz(X,centro,lado*2.1,"#1bffe43d");
    for(const [m,col] of [[0,"#8de5cf"],[1,"#254a5e"],[3,"#08162b"],[6,"#197b81"],[7,"#0d2333"]])
      punto(X-lado+m,centro-lado+m,2*(lado-m)+1,2*(lado-m)+1,col);
    luz(X,centro,lado,"#0ceed588");
    for(let i=-15;i<0;i++)barra(X-9-R(i*.7),centro+i,10,"#8dffea");
    for(let i=0;i<16;i++)barra(X-1-R(i*.6),centro+i,11,"#8dffea");
    c.globalAlpha=pulso*.8;luz(X,centro,lado*.85,"#e5ffff");c.globalAlpha=1;
  }

  const paleta=["#100a1b","#290d25","#520f25","#86162a","#c8231e","#ef3916","#ff6318","#ff9521","#ffca38","#fff070","#fff9be"];
  function fuego(t) {
    const img=c.createImageData(W,H),datos=new Uint32Array(img.data.buffer);
    const tonos=paleta.map(v=>0xff000000|parseInt(v.slice(1,3),16)|parseInt(v.slice(3,5),16)<<8|parseInt(v.slice(5),16)<<16);
    const tabla=new Float32Array(W+80), chispas=new Float32Array(W+80);
    for(let i=0;i<tabla.length;i++){
      tabla[i]=.145*onda(i*.011+3*t)+.076*onda(i*.032-5*t)+.044*onda(i*.066+7*t)+.018*onda(i*.12-12*t);
      chispas[i]=.08*onda(i*.017+5*t)+.04*onda(i*.058+13*t);
    }
    for(let j=0;j<H;j++) {
      const y=j/H;
      const a=R(32+9*onda(y*1.7+t*7)+4*onda(y*4.2+t*11)+2*onda(y*9+t*17));
      const b=R(32+11*onda(y*2.3+t*8)+4*onda(y*6+t*14));
      const mov=.042*onda(y*4+12*t)+.027*onda(y*9+17*t);
      for(let i=0;i<W;i++) {
        const v=y+tabla[i+a]+chispas[i+b]+mov+.052*tabla[i+10];
        datos[j*W+i]=tonos[max(0,min(10,F((v-.072)*14)))];
      }
    }
    c.putImageData(img,0,0);
    for(let i=0;i<120;i++){
      const p=fase(t*(4+i%6)+azar(100)/100);
      const a=azar(W)+8*onda(2*p+i*.37)+4*onda(p*3+i*.123),b=H*(.82-p*.87);
      c.globalAlpha=sin(p*PI);
      punto(a,b,1,i%3+1,i%2?"#ffe664":"#ff8015");
    }
    c.globalAlpha=1;
  }

  function torres(t) {
    const mar=R(H*.478);
    grad(0,H,"#04102c","#12386a","#5395a5","#0b2546","#111831");
    estrellas(t,mar);
    for(let i=0;i<W;i+=2){
      const u=i/W;
      const b=H*(.27+.067*onda(1.4*u+t)+.018*onda(u*4-t*2)+.008*onda(u*11+t*3));
      const brillo=.51+.23*onda(u*8+t*2)+.12*onda(u*25-t*4);
      c.globalAlpha=brillo;
      const g=c.createLinearGradient(0,b-H*.19,0,b+H*.06);
      g.addColorStop(0,"#38ffc300");g.addColorStop(.55,"#40efce88");g.addColorStop(.76,"#8dffb6");g.addColorStop(1,"#6dfff000");
      punto(i,b-H*.19,2,H*.26,g);
    }
    c.globalAlpha=1;
    const rocas=[[0,.62],[.18,.3],[.25,.57],[.35,.19],[.41,.42],[.425,.47],[.445,.82],[.46,.86],[.475,.51],[.49,.58],[.505,1],[.52,1.02],[.53,.45],[.55,.86],[.57,.83],[.59,.4],[.64,.24],[.76,.48],[.84,.21],[1,.54]];
    let k=1;
    for(let i=0;i<W;i++){
      const u=i/W;
      while(u>rocas[k][0])k++;
      const [a,ya]=rocas[k-1],[b,yb]=rocas[k],h=R((ya+(yb-ya)*(u-a)/(b-a))*H*.211+azar(3));
      const claro=ya<yb;
      const color=claro?"#64608c":"#282d56";
      punto(i,mar-h,1,h,color);
      punto(i,mar-h,1,R(h*(claro?.25:.08)*(.7+.3*onda(i*.2))),claro?"#ffd5ce":"#8fa0c1");
      const monte=R((.07+.028*onda(i/W*2)+.015*onda(i/W*6))*H+azar(4));
      punto(i,mar-monte,1,monte,"#132342");
    }
    for(let i=0;i<H-mar;i++){
      const a=R(2*onda(t*5+i*.055)+2*onda(t*3+i*.14));
      c.drawImage(lienzo,4,max(0,mar-i-1),W-8,1,-5+a,mar+i,W+10,1);
    }
    grad(mar,H-mar,"#09335966","#16426399","#030d24f5");
    for(let i=0;i<W*2;i++)barra(azar(W)+3*onda(i*.2+t*3),mar+azar(H-mar),azar(9)+1,"#95dffe42");
    for(const lado of [0,1]) for(let i=0;i<W*.23;i+=6){
      const a=lado?W-i:i,h=H*(.13+.51*pow(1-i/(W*.23),2))+azar(20);
      punto(a,H-h,2,h,"#08172b");
      for(let y=0;y<h;y+=3){const d=F(y%20*.4+y*.08);punto(a-d,H-h+y,2*d+1,3,"#08172b");}
    }
  }
  // Letreros de 3 x 5 dibujados píxel por píxel, sin tipografías externas.
  const letras={N:"57775",Y:"55222",C:"74447",U:"55557",E:"74647",V:"55552",A:"25755",X:"55255",M:"57755",S:"74717",O:"75557",L:"44447",R:"75655",I:"72227",D:"65556",Z:"71247","2":"71747","5":"74717"};
  function letrero(texto,x,y,s,color) {
    [...texto].forEach((ch,i)=>{
      const glifo=letras[ch]||"00000";
      for(let j=0;j<5;j++) for(let k=0;k<3;k++)
        if(Number(glifo[j])&(4>>k))punto(x+(4*i+k)*s,y+j*s,s,s,color);
    });
  }
  function times(t) {
    grad(0,H,"#10133a","#553570","#d17484","#292346");
    const d=R(corto*.123), suelo=R(H*.61),bola=R(H*.19+H*.075*(1-cos(t*TAU*2))/2);
    for(let i=0;i<W;i+=14){
      const h=azar(R(H*.29));
      casa(i,suelo-h-20,16,h+20,"#252343","#8984b6");
    }
    const ancho=R(corto*.078);
    punto(X-1,bola-19,3,suelo-bola+19,"#c9cef0");
    punto(X-ancho,Y,ancho*2,suelo-Y,"#141c37");
    for(let j=Y;j<suelo;j+=4)barra(X-ancho,j,ancho*2,"#7853a0");
    punto(X-ancho-2,Y,ancho*2+4,16,"#ec406f");
    punto(X-ancho,Y+2,ancho*2,12,"#661b56");
    letrero("NYC",X-11,Y+3,2,"#fff3b4");
    for(let j=0;j<4;j++){
      const m=R(ancho*1.1+j*2);
      barra(X-m,Y+18+j*3,m*2,"#ffe472");
    }
    const rad=R(corto*.063);
    luz(X,bola,rad*3,"#ffe9a6cc");
    sol(X,bola,rad+1,"#fff6cb");
    const luces=["#ff508f","#ffbb49","#ffffbd","#76ffdd","#bda1fb","#72c8fd"];
    for(let j=-rad+1;j<rad;j++)for(let i=-rad+1;i<rad;i++){
      if(i*i+j*j>rad*rad)continue;
      const u=F((i+j+60)/4)+F((i-j+60)/4)+F(t*24);
      barra(X+i,bola+j,1,(i+j+60)%5===0?"#fff9d5":luces[u%6]);
    }
    estrella(X-rad*.5,bola-rad*.5,"white");
    for(const s of [-1,1]){
      const cartel=(a,b,w,h,col)=>punto(s===1?X+a:X-a-w,b,w,h,col);
      let z=d;
      for(let i=0;i<7;i++){
        const w=R(14+i*9),y=R(H*(.24-.057*i))+azar(9);
        cartel(z,y,w,suelo-y,"#171634");
        for(let j=y+3;j<suelo;j+=5)for(let p=2;p<w-2;p+=4)
          cartel(z+p,j,2,3,tono(["#514679","#e3af99","#42446b","#5482b2"]));
        for(let j=0;j<3;j++){
          const b=suelo-6-(j+1)*(23+i*6);
          if(b<y+4)continue;
          const h=20+i*6, col=luces[(i+j+(s===1?2:0))%6];
          cartel(z+1,b,w-2,h,col);cartel(z+2,b+1,w-4,h-2,["#ba1655","#3044a0","#157690","#8539b0"][(i+j)%4]);
          const xx=X+s*(z+w/2),yy=b+h/2;
          const icono=(i+j+(s===1?1:0))%4;
          if(icono===0 && w>=21)letrero("XMAS",xx-7,yy-3,1,"#fff7ca");
          else if(icono===1){
            for(let p=0;p<5;p++)barra(xx-4-p,yy-4+p*2,8+p*2,"#61ffbe");
            estrella(xx,yy-7,"#ffef67");
          } else if(icono===2){
            const tam=F(min(w,h)*.29);
            punto(xx-tam,yy-tam,tam*2,tam*2,"#ff6261");punto(xx-1,yy-tam,3,tam*2,"#ffec92");barra(xx-tam-1,yy-2,tam*2+2,"#fff5a6");
          } else {
            for(let p=0;p<7;p++)cartel(z+3,b+2+F(fase(t*3+p/7)*(h-5)),w-6,2,col);
          }
        }
        z+=w+2;
      }
    }
    grad(suelo,H-suelo,"#331f44","#1e2245","#100f25");
    for(let i=0;i<W*2;i++) {
      const a=azar(W), b=azar(H-suelo);
      barra(a,b+suelo,azar(9)+1,luces[F(a/18)%6]+"66");
    }
    for(let i=0;i<14;i++)punto(i*W/14, H*.74,W*.037,H*.055,"#ffdde489");
    const arbol=R(H*.427);
    punto(X-3,arbol,7,suelo-arbol+2,"#541d37");
    for(let j=0;j<4;j++){
      const h=R(H*.077);
      for(let k=0;k<h;k++){
        const a=F(k*.65+j*3);
        barra(X-a,arbol+j*h*.44+k,2*a+1,k<h-3?"#137054":"#0a443e");
        if(k%4===3)for(let n=-a;n<a;n+=5)barra(X+n,arbol+j*h*.44+k,2,luces[(n+a+j+F(t*12))%6]);
      }
    }
    luz(X,arbol,10,"#ffe269cc");estrella(X,arbol,"#fff687");
    for(let i=0;i<3;i++){
      const x=fase(t*(1+i%2)+i/3)*(W+68)-42,y=suelo+12+i*8;
      punto(x,y,36,8,"#f49e22");punto(x+7,y-6,19,7,"#ffcb45");punto(x+9,y-5,15,5,"#342347");
      punto(x+16,y-5,2,5,"#ffc953");barra(x+14,y-8,6,"#fff1bb");punto(x+33,y+1,3,3,"#fff5c9");
      for(const a of [7,29])sol(x+a,y+8,3,"#14162c");
    }
    for(let i=0;i<W*1.15;i++) {
      const x=azar(W),y=fase(azar(1000)/1000+t*(1+i%3))*H;
      const tam=i%7===0?2:1;
      punto(x+5*onda(3*t+i*.07),y,tam,tam,"#ffffffcc");
    }
  }
  const pintar=[puerto,circuitos,fuego,mar,times,torres][escena];
  return tiempo=>{
    semilla=321;
    c.globalAlpha=1;
    pintar(fase(tiempo));
  };
}
