/* Os desvios das estradas do leste: seis caminhos curtos, cada um com uma pista perto da estrada e uma surpresa no fim. O fluxo:
   docs/fluxo/desvios.md. Nada aqui muda onde se anda (DEC-047): a peça sólida toma o lugar de uma árvore, moita ou estaca na água que já
   barrava, e o resto se atravessa. Por isso o aplicativo antigo e o novo andam no mesmo mapa. */
(()=>{"use strict";
const Q=16;
/* [desvio, o caminho por pontos, a cor da trilha, as peças: tipo, x, y, nome, mais] */
const DESVIOS=[
 {id:"martim",ps:[[86,35],[86,31],[92,31]],pecas:[["dvMartim",93,31,"dv_martim"]],chao:[["dvPlaca",85,34,"dv_placa"]]},
 {id:"porta",ps:[[61,27],[55,27],[55,26]],pecas:[["dvLampiao",60,26],["dvPorta",55,25,"dv_porta"]]},
 {id:"sinos",ps:[[103,38],[103,43]],pecas:[["dvSininho",102,40],["dvSinos",105,44,"dv_sinos"],["moitaV",106,44],["moitaV",106,43]],chao:[["dvToco",103,44,"dv_toco"]]},
 {id:"pipa",ps:[[117,58],[109,58]],pecas:[["dvFita",114,57],["dvPipa",109,57,"dv_pipa"]]},
 {id:"esquilo",ps:[[138,36],[133,36],[133,39]],pecas:[["dvRabo",136,37],["dvEsquilo",132,39,"dv_esquilo"]]},
 {id:"lagarto",ps:[[141,45],[146,45]],c:2,chao:[["dvLagarto",147,45,"dv_lagarto",2]]}];
window.DesviosMapa=({poe,perto,at,N,porId,solid})=>{const limpo=new Set(),chao=new Set();
 for(const d of DESVIOS){
  for(const[k,x,y,id]of d.pecas||[]){let o=perto(x-1,y-1,x+1,y+1).find(o=>o.x===x&&o.y===y&&o.w===1&&o.h===1&&o.s!==0);if(!o){if(at(x,y)!==3)throw Error("desvio:"+x+","+y);o=poe(k,x,y)}o.k=k;if(id){o.id=id;porId[id]=o}o.dv=1}
  for(const[k,x,y,id,w=1]of d.chao||[]){poe(k,x,y,w,1,{s:0,dv:1,...(k==="dvPlaca"?{z:0}:{}),...(id?{id}:{})});for(let i=0;i<w;i++)limpo.add(y*N+x+i)}
  const pisa=(x,y,h)=>{const q=y*N+x;if(chao.has(q)||solid[q]||limpo.has(q))return;chao.add(q);if(perto(x-6,y-1,x+1,y+1).some(o=>o.s===0&&o.y===y&&x>=o.x&&x<o.x+o.w))return;poe("dvPisada",x,y,1,1,{s:0,dv:1,c:d.c??(at(x,y)===20?1:0),h})};
  for(let i=1;i<d.ps.length;i++){let[x,y]=d.ps[i-1];const[a,b]=d.ps[i],h=y===b;pisa(x,y,h);while(x!==a||y!==b){x+=Math.sign(a-x);y+=Math.sign(b-y);pisa(x,y,h)}}}
 return limpo};
window.DesviosMod=function(X,C,W){
const T=window.Terras,M=T.M,{hash,D,treeS,PAL}=M,{api,g,h,mk,open,shut,toast,emote,glad,sprite,night,one,Z}=X,noite=()=>night()>.6;
const cir=(R,x,y,q,c)=>{for(let j=-q;j<q;j++){const w=Math.round(Math.sqrt(q*q-(j+.5)**2));R(x-w,y+j,w*2,1,c)}},eli=(R,x,y,a,b,c)=>{for(let j=-b;j<b;j++){const w=Math.round(Math.sqrt(1-((j+.5)/b)**2)*a);R(x-w,y+j,w*2,1,c)}};
/* copa redonda em três tons, com o contorno por fora */
const copa=(R,l,[a,b,d],neve)=>{for(const[x,y,q]of l)cir(R,x,y,q+1,D);for(const[x,y,q]of l){cir(R,x,y,q,d);cir(R,x,y-1,q-1,a)}for(const[x,y,q]of l){R(x-(q>>1),y-q+3,q>>1,2,neve?"#fff":b);R(x-(q>>1)-1,y-q+5,2,2,neve?"#fff":b)}};
const arv=(X1,Y,s)=>{g.fillStyle="#0002";g.fillRect(X1-1,Y+13,18,3);g.drawImage(treeS(s),X1-2,Y-12)};
let mg=-9,mgPeixe=1,mgN=0,px=-9,pN=0,toc=-9,tN=0,so=-9,sN=0,sP=0,es=-9,la=-9;
const MERG=3.6,PIPA=4.2,NOTAS=[[[1320,240],[1760,240],[1480,420]],[[990,240],[1320,240],[1760,240],[1980,420]],[[1760,300],[1480,300],[1175,500]],[[1175,200],[1480,200],[1175,200],[1980,460]]];
/* de noite ninguém pesca; de dia ele mergulha sozinho de tempos em tempos, e também quando chamam */
const mergulho=()=>{if(X.t-mg<MERG)return[X.t-mg,mgPeixe];if(noite())return null;const q=X.t%17;return q<MERG?[q,Math.floor(X.t/17)%2]:null};
const passaro=(R,x,y,asa,peixe,dorme)=>{R(x-1,y,10,8,D);R(x+7,y-2,6,7,D);R(x+12,y+1,5,2,D);R(x-4,y+3,4,3,D);R(x,y+1,8,6,"#2f8fd8");R(x+8,y-1,4,5,"#2f8fd8");R(x+3,y+4,6,3,"#f08a3c");R(x+8,y+3,3,1,"#fff");R(x-3,y+4,4,1,"#1f6cae");
 if(dorme){R(x+8,y+1,4,1,D);return}R(x+10,y,1,1,D);R(x+12,y+1,4,1,"#5b4a3a");R(x,y+1,5,1,"#7fd0ff");if(asa){R(x,y-5,6,6,D);R(x+1,y-4,4,5,"#58b4ee")}if(peixe){R(x+14,y-1,5,6,D);R(x+15,y,3,4,"#cfe6f2");R(x+15,y+4,3,2,"#9fc4d6")}};
function pinta(R,o,X1,Y,s,t){const B=Y+o.h*Q,pis=v=>Math.floor(t*v)%2,neve=s===2,cor=PAL[s].t;
 switch(o.k){
 case"dvPisada":{const v=k=>hash(o.x,o.y,k);if(o.c===2){/* rastro de lagarto: a cauda no meio e os pés dos lados */for(let i=0;i<16;i++)if((i+o.x)%5<4)R(X1+i,Y+8+Math.round(Math.sin((o.x*16+i)*.4)*1.4),1,1,"#a3532a");for(const[a,b]of[[2,4],[6,12],[10,4],[14,12]]){R(X1+a,Y+b,2,2,"#a3532a");R(X1+a+2,Y+b-1,1,1,"#a3532a");R(X1+a+2,Y+b+2,1,1,"#a3532a")}return}
  const c=neve?["#d8cbb2","#bfae92"]:["#d9c08a","#b99c62"],a=o.h?0:Math.round((v(1)-.5)*3),b=o.h?Math.round((v(1)-.5)*3):0;if(o.c===1){const[u,w,z]=neve?["#cfc4a6","#e9e2cc","#a8946a"]:["#c9a03a","#f2d58a","#a87a22"];R(X1,Y,16,16,u);for(let i=0;i<7;i++)R(X1+Math.floor(v(i+3)*11),Y+1+i*2,5,1,i%2?w:z);return}
  eli(R,X1+8+a,Y+8+b,8,o.h?5:6,c[1]);eli(R,X1+8+a,Y+7+b,7,o.h?4:5,c[0]);for(let i=0;i<3;i++)R(X1+3+Math.floor(v(i+4)*9)+a,Y+5+Math.floor(v(i+8)*5)+b,2,1,c[1]);return}
 case"dvPlaca":/* torta, com o pássaro pintado */R(X1+2,Y+13,13,3,"#0003");for(let i=0;i<14;i++)R(X1+7+(i>>2),B-3-i,4,1,D);for(let i=0;i<13;i++)R(X1+8+(i>>2),B-3-i,2,1,"#a8744a");for(let i=0;i<20;i++){const y=B-27+(i>>2);R(X1-1+i,y,1,13,D);if(i>0&&i<19){R(X1-1+i,y+1,1,11,"#dba86e");R(X1-1+i,y+1,1,1,neve?"#fff":"#f2c890");R(X1-1+i,y+10,1,1,"#b98553")}}R(X1+4,B-21,7,4,"#1f6cae");R(X1+9,B-22,4,4,"#1f6cae");R(X1+13,B-20,3,1,"#5b3a22");R(X1+6,B-18,4,2,"#e0702c");R(X1+2,B-20,3,2,"#1f6cae");return;
 case"dvMartim":{const m=mergulho();eli(R,X1+8,B-3,7,2,"#ffffff66");R(X1+5,B-21,5,19,D);R(X1+6,B-20,3,17,"#8a5a34");R(X1+6,B-20,1,17,"#b98553");R(X1+4,B-22,7,3,D);R(X1+5,B-21,5,1,"#dba86e");
  if(!m){passaro(R,X1+3,B-30+(noite()?0:t%3<.2?-1:0),0,0,noite());return}const[u,p]=m,mx=(a,b,k)=>Math.round(a+(b-a)*k),ax=X1+3,ay=B-30,bx=X1+30,by=B-4;
  if(u<.5)passaro(R,ax,ay-Math.round(Math.sin(u*Math.PI)*8),pis(12));else if(u<1.05){const k=(u-.5)/.55;passaro(R,mx(ax,bx,k),mx(ay-8,by-6,k*k),0)}else if(u<1.7){/* some na água */}else if(u<2.6){const k=(u-1.7)/.9;passaro(R,mx(bx,ax,k),mx(by-6,ay,k)-Math.round(Math.sin(k*Math.PI)*10),pis(10),p)}else passaro(R,ax,ay,0,p);
  if(u>1&&u<2.2){const k=(u-1)/1.2,r=4+Math.round(k*11);eli(R,bx+4,by,r,Math.max(1,r>>2),`rgba(230,250,255,${(1-k).toFixed(2)})`);if(k<.5)for(let i=0;i<5;i++)R(bx-6+i*5,by-Math.round(Math.sin(k*2*Math.PI)*(7+i%2*5)),2,2,"#e6fbff")}return}
 case"dvLampiao":{arv(X1,Y,s);const v=Math.round(Math.sin(t*1.4)*.8),n=night()>.3;R(X1+14,B-20,7,2,D);R(X1+18,B-19,1,5,D);R(X1+15+v,B-15,8,2,D);R(X1+14+v,B-13,9,10,D);R(X1+16+v,B-12,5,8,n?["#ffcf6a","#ffe08a"][pis(3)]:"#fbe9b8");R(X1+18+v,B-12,1,8,"#c98d3a");R(X1+16+v,B-3,5,1,"#c0483a");return}
 case"dvPorta":{/* tronco gordo, porta de um palmo e janela que acende de noite */const a=X1+8,n=night()>.45;eli(R,a,B-2,17,4,"#0003");for(let i=0;i<30;i++){const w=22+(i<6?6-i:0)+(i>24?(i-24)*2:0);R(a-w/2-1,B-1-i,w+2,1,D);R(a-w/2,B-1-i,w,1,"#8a5a34");R(a-w/2,B-1-i,4,1,"#a8744a");R(a+w/2-4,B-1-i,4,1,"#6b4426")}for(const[x,y]of[[-9,-22],[5,-25],[7,-9],[-10,-9]])R(a+x,B+y,1,5,"#6b4426");
  copa(R,[[a-13,B-38,11],[a+13,B-38,11],[a,B-46,14],[a-1,B-35,10]],cor,neve);
  /* a porta */R(a-6,B-14,12,14,D);R(a-5,B-16,10,2,D);R(a-3,B-17,6,1,D);const ab=X.t-toc<2.6&&X.t-toc>.7;R(a-5,B-13,10,12,ab?"#ffd98a":"#d8344a");R(a-4,B-15,8,2,ab?"#ffd98a":"#d8344a");
  if(ab){/* quem mora aqui espia */R(a-3,B-9,7,9,D);R(a-4,B-12,3,4,D);R(a+2,B-12,3,4,D);R(a-3,B-11,1,2,"#f2b8a0");R(a+3,B-11,1,2,"#f2b8a0");R(a-2,B-8,5,7,"#b9b2a6");R(a-1,B-7,1,1,D);R(a+1,B-7,1,1,D);R(a,B-5,1,1,"#e8638c")}else{R(a-4,B-13,2,11,"#e85a6c");R(a+2,B-7,2,2,"#ffe27a");R(a,B-13,1,12,"#a82438")}
  R(a-8,B-1,16,2,"#b9a78c");/* a janela */R(a-3,B-28,8,8,D);R(a-2,B-27,6,6,n||ab?["#ffcf6a","#ffe08a"][pis(2)]:"#9fd3ea");R(a+1,B-27,1,6,D);R(a-2,B-24,6,1,D);R(a-4,B-20,10,2,"#5f9a4a");for(let i=0;i<3;i++)R(a-3+i*3,B-21,2,2,neve?"#fff":["#ffd45c","#e8485f","#fff"][i]);
  /* a chaminé, num galho */if(n)for(let i=0;i<3;i++){const u=(t*.3+i/3)%1;R(a+15+Math.round(Math.sin(t+i*2)*2),B-50-Math.round(u*16),3,3,`rgba(240,240,245,${((1-u)*.7).toFixed(2)})`)}return}
 case"dvSininho":{arv(X1,Y,s);const v=Math.round(Math.sin(t*2.2)*1.4);R(X1+3,B-16,1,5,"#e8485f");R(X1+1+v,B-11,6,6,D);R(X1+2+v,B-10,4,4,"#ffd45c");R(X1+2+v,B-10,1,3,"#fff2b8");R(X1+3+v,B-5,2,2,D);R(X1+12,B-15,1,4,"#7fd3ff");R(X1+11-v,B-11,4,6,D);R(X1+12-v,B-10,2,4,"#8fe0ff");if(t%2.6<.3)R(X1+6+v,B-14,2,2,"#fff");return}
 case"dvToco":eli(R,X1+8,Y+12,8,3,"#0003");R(X1+1,Y+6,14,8,D);R(X1+2,Y+7,12,6,"#8a5a34");R(X1+5,Y+9,1,4,"#6b4426");R(X1+10,Y+8,1,5,"#6b4426");eli(R,X1+8,Y+6,8,4,D);eli(R,X1+8,Y+6,7,3,neve?"#fff":"#e0b27a");eli(R,X1+8,Y+6,4,2,"#c98d55");return;
 case"dvSinos":{const a=X1+8,to=X.t-so<2.2,am=to?3:1.2,ve=to?7:1.6;eli(R,a,B-2,15,4,"#0003");for(let i=0;i<34;i++){const w=9+(i<5?(5-i)*2:0);R(a-w/2-1,B-1-i,w+2,1,D);R(a-w/2,B-1-i,w,1,"#a08a78");R(a-w/2,B-1-i,2,1,"#c4b09c")}for(const[x,w]of[[-19,16],[4,16]]){R(a+x,B-31,w,4,D);R(a+x+1,B-30,w-2,2,"#a08a78")}
  /* os vidros pendurados, cada um no seu tempo; os da esquerda são curtos, para não passar no rosto de quem fica embaixo */[[-20,5,"#7fd3ff"],[-14,6,"#ffd45c"],[-8,4,"#ff9fc0"],[7,12,"#8fffc0"],[13,8,"#c9a0ff"],[19,13,"#ffb070"]].forEach(([x,q,c],i)=>{const v=Math.round(Math.sin(t*ve+i*1.7)*am);R(a+x+1,B-30,1,5,D);R(a+x-1+v,B-26,5,q+2,D);R(a+x+v,B-25,3,q,c);R(a+x+v,B-25,1,q-2,"#ffffffcc");if(to&&(Math.floor(t*6)+i)%3===0)R(a+x+4+v,B-28,2,2,"#fff")});
  copa(R,[[a-15,B-39,10],[a+15,B-39,10],[a,B-46,14],[a,B-37,9]],cor,neve);return}
 case"dvFita":T.desenha(R,g,{k:"moitaV",x:o.x,y:o.y,w:1,h:1},X1,Y,s,t,{},0);R(X1+9,B-15,4,4,D);R(X1+10,B-14,2,2,"#ffd45c");for(let i=0;i<13;i++){const y=B-14+Math.round(Math.sin(t*4-i*.7)*(1+i*.16));R(X1+12+i,y-1,1,5,D)}for(let i=0;i<12;i++){const y=B-14+Math.round(Math.sin(t*4-i*.7)*(1+i*.16));R(X1+12+i,y,1,3,i%6<3?"#e8485f":"#ffd45c")}return;
 case"dvPipa":{arv(X1,Y,s);const u=X.t-px,voa=u<PIPA,k=voa?u/PIPA:0,r=voa?Math.sin(k*Math.PI)*21:0,q=k*Math.PI*4,cx=X1+15+Math.round(Math.sin(q)*r),cy=B-33-Math.round((1-Math.cos(q))*r*.75+(voa?Math.sin(k*Math.PI)*9:0))+(voa?0:Math.round(Math.sin(t*2)));
  /* a linha até o galho, a cauda e o losango */const n=14;for(let i=0;i<=n;i++)R(Math.round(X1+9+(cx-X1-9)*i/n),Math.round(B-20+(cy+8-B+20)*i/n),1,1,"#fff");for(let i=0;i<16;i++){const x=cx-1-i-(i>>2),y=cy+9+Math.round(Math.sin(t*5-i*.6)*2.2+i*.25);R(x,y,2,2,i%5===2?D:"#fff6dc");if(i%5===4){R(x-1,y-2,4,5,D);R(x,y-1,2,3,i%2?"#4f8ff0":"#ffd45c")}}
  for(let j=-10;j<=10;j++){const w=Math.round((10-Math.abs(j))*.85)+1;R(cx-w-1,cy+j,w*2+2,1,D)}R(cx-1,cy-12,2,2,D);for(let j=-9;j<=9;j++){const w=Math.round((10-Math.abs(j))*.85);if(w>0){R(cx-w,cy+j,w,1,j<0?"#e8485f":"#ffd45c");R(cx,cy+j,w,1,j<0?"#ffd45c":"#e8485f")}}R(cx-4,cy-3,2,2,D);R(cx+2,cy-3,2,2,D);R(cx-3,cy+2,6,1,D);return}
 case"dvRabo":{arv(X1,Y,s);const v=Math.round(Math.sin(t*2.4)*2);/* alguém esqueceu o rabo do lado de fora */for(const[c,e]of[[D,1],["#c9702b",0]]){cir(R,X1+18,B-14,3+e,c);cir(R,X1+20+(v>>1),B-18,4+e,c);cir(R,X1+20+v,B-23,4+e,c)}R(X1+20+v,B-25,2,3,"#f0a860");R(X1+19+(v>>1),B-19,2,3,"#f0a860");if(t%5<.4)R(X1+11,B-12,2,2,"#fff");return}
 case"dvEsquilo":{/* o toco oco e o dono dele */const a=X1+8,n=noite(),fora=X.t-es<2.8,sobe=n?0:fora?12:Math.max(0,Math.min(9,Math.round(Math.sin(t*.9)*16)));eli(R,a,B-2,12,3,"#0003");
  if(sobe){const y=B-18-sobe;for(const[c,e]of[[D,1],["#c9702b",0]]){cir(R,a+7,y+4,4+e,c);cir(R,a+8,y-1,4+e,c)}R(a+7,y-3,2,4,"#f0a860");R(a-5,y-4,3,4,D);R(a+1,y-4,3,4,D);R(a-6,y-1,11,14,D);R(a-4,y-3,1,2,"#e0914c");R(a+2,y-3,1,2,"#e0914c");R(a-5,y,9,13,"#c9702b");R(a-3,y+6,5,7,"#ffe6c4");R(a-3,y+2,1,2,D);R(a+1,y+2,1,2,D);R(a-1,y+4,2,1,D);if(fora){R(a-3,y+7,6,5,D);R(a-2,y+8,4,3,"#dba03c");R(a-2,y+7,4,1,"#7a4a28")}}
  R(a-10,B-17,20,16,D);R(a-12,B-4,24,3,D);R(a-9,B-15,18,13,"#8a5a34");R(a-9,B-15,4,13,"#a8744a");R(a+5,B-15,4,13,"#6b4426");R(a-11,B-3,22,1,"#6b4426");if(!sobe){eli(R,a,B-17,10,4,D);eli(R,a,B-17,9,3,neve?"#fff":"#e0b27a");eli(R,a,B-17,6,2,"#3a2418")}else{R(a-10,B-18,20,3,D);R(a-9,B-17,18,1,neve?"#fff":"#e0b27a")}
  R(a-4,B-12,8,8,D);R(a-3,B-13,6,1,D);R(a-3,B-11,6,6,"#2a1a12");if(n&&t%4>.3){R(a-2,B-9,2,2,"#ffe27a");R(a+1,B-9,2,2,"#ffe27a")}for(const[x,y]of[[-15,-3],[13,-1],[-12,1]]){R(a+x,B+y,4,3,D);R(a+x+1,B+y+1,2,1,"#dba03c")}return}
 case"dvLagarto":{const n=noite(),da=X.t-la<4,p=n?0:Math.floor(t*(da?6:1.4))%2,bx=X1+7,by=Y+2-(da&&p?1:0),V="#3fb59a",V2="#8fe8c8";eli(R,X1+16,Y+9,18,7,"#7e3a22");eli(R,X1+16,Y+8,17,6,"#e8a878");eli(R,X1+14,Y+6,12,3,"#f6c49a");R(X1+24,Y+10,5,1,"#b8632f");R(X1+5,Y+11,4,1,"#b8632f");
  /* cauda, corpo, cabeça; os pés sobem de dois em dois */for(let i=0;i<9;i++)R(bx-6+i,by+7+Math.round(Math.sin(i*.8+(da?t*8:t))*1.3),2,3,D);for(let i=0;i<8;i++)R(bx-5+i,by+8+Math.round(Math.sin(i*.8+(da?t*8:t))*1.3),2,1,V);for(const[a,q]of[[3,0],[11,1]]){const e=p===q&&!n?3:0;R(bx+a,by+1-e*.7|0,3,5,D);R(bx+a+1,(by+2-e*.7)|0,1,3,V2);R(bx+a+(q?0:0),by+10-(e?0:0)+(p!==q&&!n?-2:0),3,4,D);R(bx+a+1,by+10+(p!==q&&!n?-2:0),1,3,V2)}
  R(bx+1,by+4,15,8,D);R(bx+2,by+5,13,6,V);for(let i=0;i<4;i++)R(bx+3+i*3,by+6,2,2,V2);R(bx+14,by+2,10,9,D);R(bx+15,by+3,8,7,V);R(bx+15,by+3,6,1,V2);if(n||t%4<.15)R(bx+19,by+6,3,1,D);else{R(bx+19,by+4,3,3,"#fff");R(bx+20,by+5,2,2,D)}R(bx+18,by+8,5,1,"#1f6c5a");if(da&&p)R(bx+24,by+7,3,1,"#e8485f");if(n){const u=t*.5%1;R(bx+20+Math.round(u*4),by-3-Math.round(u*9),3,1,"#fff");R(bx+21+Math.round(u*4),by-2-Math.round(u*9),1,1,"#fff");R(bx+20+Math.round(u*4),by-1-Math.round(u*9),3,1,"#fff")}return}}}
const d0=T.desenha;T.desenha=(R,g2,o,X1,Y,s,t,e,nt)=>o.dv&&o.k!=="moitaV"?pinta(R,o,X1,Y,s,t):d0(R,g2,o,X1,Y,s,t,e,nt);
/* o que cada surpresa faz no botão A */
const NOME={dv_placa:"Placa",dv_martim:"Martim-pescador",dv_porta:"Portinha",dv_sinos:"Árvore dos sinos",dv_toco:"Árvore dos sinos",dv_pipa:"Pipa presa",dv_esquilo:"Toco oco",dv_lagarto:"Lagarto"};
const MERGULHOS=["Tchibum! Voltou com um peixinho.","Tchibum! Voltou de bico vazio e fez de conta que era banho."],PORTA=["Toc, toc. Uma vozinha responde: já vai!","Toc, toc. Alguém arrasta uma cadeira do tamanho de um dedal.","Toc, toc. Do outro lado, alguém bate de volta, igualzinho.","Por baixo da porta sai um bilhete minúsculo: volte sempre."],PORTAN=["A janelinha está acesa. Lá dentro, alguém cantarola baixinho.","Cheiro de sopa. A panela deve caber numa casca de noz."],VOLTAS=["Quase! Ela deu duas voltas no ar e prendeu de novo.","Um puxão, duas voltas, e a cauda acenou.","Ela gosta desta árvore. Sempre volta."];
const toca=()=>{so=X.t;api.tune(NOTAS[sN++%NOTAS.length])};
function usa(o){switch(o.id){
 case"dv_placa":open("Placa",["Silêncio. Aqui alguém pesca de mergulho."],[["Certo",shut]]);return true;
 case"dv_martim":if(noite())toast("Dormindo em cima da estaca, de bico guardado.");else if(!mergulho()){mg=X.t;mgPeixe=mgN%2?0:1;api.tune([[2400,60],[2700,60],[0,820],[500,60],[320,120]]);toast(MERGULHOS[mgN++%2],4500)}return true;
 case"dv_porta":{toc=X.t;api.tune([[420,60],[0,110],[420,60]]);const l=noite()?PORTAN:PORTA;toast(l[tN++%l.length],4500);return true}
 case"dv_sinos":case"dv_toco":X.menuOff();X.my.rest={x:103,y:43.65,dv:T.porId.dv_toco,u:X.t+40};X.my.wait=40;sP=X.t+5;toca();W.umaVez("sinos",()=>glad(1));toast("O vento escolhe as notas. Dá para ficar um tempão aqui.",4500);return true;
 case"dv_pipa":if(X.t-px>PIPA){px=X.t;api.tune([[700,90],[900,90],[1200,90],[1600,160],[0,900],[1200,90],[900,140]]);toast(VOLTAS[pN++%VOLTAS.length],4500)}return true;
 case"dv_esquilo":{const n=W.sorteia(["campo","bosque"],132,39);if(!W.umaVez("esquilo",()=>W.guarda(n))){toast("Só cascas. Amanhã o esquilo esconde outra coisa.");return true}es=X.t;open("Toco oco",["O esquilo guardou aqui e esqueceu.",`Dentro: ${n}`],[["Certo",shut]],{art:C.artOf(n),ah:150});return true}
 case"dv_lagarto":if(noite())toast("Dormindo na pedra, que ainda guarda o sol.");else{la=X.t;X.my.dance=X.t+4;emote(X.my,"note",4);api.tune([[900,90],[1200,90],[900,90],[1350,90],[900,90],[1200,90],[1500,200]]);toast("Um pé, depois o outro. A dança do chão quente!",4500)}return true}
 return false}
/* sentado no toco, a árvore continua tocando sozinha */
function tick(){if(X.my.rest?.dv&&X.t>sP&&!X.menu&&!X.scene){sP=X.t+5.5;toca()}}
function sentado(L,c){const r=X.my.rest;if(r?.dv)L.push([(r.dv.y+1)*Q+.5,()=>{const x=Math.round(r.x*Q)-c.x,y=Math.round(r.y*Q)-c.y;g.drawImage(sprite(X.my.f,"joy",Math.floor(X.t*2)%2,0,X.my.col),x-1,y-3);C.dress(g,X.my.f,x,y-2,Z().wear)}])}
/* de noite: raio, altura, cor e força */
const LUZ={dvLampiao:[34,-2,"#ffcf8c",.95],dvPorta:[42,-14,"#ffcf8c",.9],dvSinos:[54,-12,"#c9d6ff",.85],dvSininho:[22,0,"#ffe08a",.6]};
return{nome:o=>NOME[o.id],usa,tick,sentado,luz:o=>LUZ[o.k],DESVIOS}}})();
