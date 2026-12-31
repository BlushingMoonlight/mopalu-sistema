/* As festas do Mopalu: uma por mês, do dia 1 ao dia 5, num lugar que a cidade já tem. Cada linha da FM é uma festa inteira: quem recebe, onde
   fica a barraca, as cinco coisas e a lembrança. O fluxo: docs/fluxo/festas.md */
window.FestasMod=function(X,C){
"use strict";
const{api,Z,R,g,D,Q,VW,VH,RI,open,shut,toast,emote,near,diary,icon,place}=X,{solid,N:LN,MT}=window.PracaMapa;
const ATE=5,PAGA=60,CF=["#e8485f","#ffd45c","#5fc06a","#5ab4f0","#ff9fc0"];
/* ---------- as cinco coisas de cada festa: r pinta num quadro de 16, k diz se já foi feita ---------- */
const sombra=(r,a=2,w=12)=>r(a,14,w,2,"#0003");
const O={
sino(r,i,k,t){sombra(r,1,14);r(1,-2,2,17,D);r(13,-2,2,17,D);r(0,-4,16,3,D);r(1,-3,14,1,"#c98d55");const d=k?Math.round(Math.sin(t*5+i)*1.4):0,c=k?"#ffc21f":"#8f8a86";r(7+d,-1,2,2,D);r(4+d,1,8,8,D);r(3+d,8,10,3,D);r(5+d,2,6,7,c);r(4+d,9,8,1,c);r(6+d,2,1,6,k?"#fff1a8":"#b9b4a8");r(7+d,11,2,2,D)},
castelo(r,i,k,t){sombra(r,0,16);r(1,6,14,9,D);r(2,8,12,6,"#e3c27c");for(const a of[1,6,11]){r(a,3,4,6,D);r(a+1,4,2,5,"#f2dca6")}r(7,10,2,4,"#a8844a");if(k){r(8,-8,1,12,D);const o=Math.floor(t*4+i)%2;r(9,-8,6,5,D);r(9,-7+o,5,3,CF[i])}},
flor(r,i,k){sombra(r);r(3,8,10,7,D);r(4,9,8,5,"#d9773f");r(3,8,10,2,D);r(4,8,8,1,"#f0a06a");r(7,2,2,6,"#3f8f55");if(!k){r(5,3,2,2,"#3f8f55");r(9,1,2,2,"#3f8f55");return}for(const[a,b,q]of[[1,-1,0],[9,-2,1],[5,-6,2]]){const c=CF[(i+q*2)%5];r(a+1,b-1,4,6,D);r(a,b,6,4,D);r(a+2,b,2,4,c);r(a+1,b+1,4,2,c);r(a+2,b+1,2,2,q===1?"#fff":"#ffe27a")}},
poca(r,i,k,t){r(2,5,12,8,"#3f8fc0");r(0,7,16,4,"#3f8fc0");r(3,6,10,6,"#7cc4e8");r(1,8,14,2,"#7cc4e8");r(4,7,4,1,"#dff3fc");if(!k){const u=(t*.7+i*.3)%1;r(8-u*5,9,u*10+1,1,"#dff3fc");return}/* um guarda-chuva de papel boiando na poça */r(8,1,1,8,D);r(2,1,12,3,D);r(4,-1,8,2,D);r(7,-3,3,2,D);r(3,1,10,2,CF[i]);r(5,-1,6,2,CF[i]);r(5,1,2,2,"#fff");r(10,1,2,2,"#fff")},
legume(r,i,k,t){if(k)return;const b=Math.round(Math.abs(Math.sin(t*3+i))*2);r(3,13,10,2,"#0003");const y=-b;[()=>{r(5,5+y,6,8,D);r(6,6+y,4,5,"#f08a2c");r(7,11+y,2,1,"#f08a2c");r(4,1+y,8,4,D);r(5,2+y,6,2,"#5fc06a")},()=>{r(3,4+y,10,9,D);r(4,5+y,8,7,"#d8b06a");r(6,7+y,1,1,"#8a5a34");r(9,9+y,1,1,"#8a5a34");r(5,5+y,3,1,"#f0d39a")},()=>{r(4,3+y,8,10,D);r(5,4+y,6,8,"#f6e05c");for(let q=0;q<4;q++)r(5+q%2,5+q*2+y,5,1,"#d9a92c");r(3,7+y,3,6,"#3f8f55");r(10,7+y,3,6,"#3f8f55")},()=>{r(3,5+y,10,8,D);r(4,6+y,8,6,"#e8485f");r(5,7+y,2,2,"#ff9f9f");r(6,3+y,4,3,D);r(7,4+y,2,1,"#5fc06a")},()=>{r(3,4+y,10,9,D);r(4,5+y,8,7,"#8d68cf");r(5,6+y,2,3,"#c3a8ee");r(7,1+y,2,4,D)}][i]()},
lanterna(r,i,k,t){const b=Math.round(Math.sin(t*1.6+i*2)),y=b;r(1,12,14,2,"#ffffff44");r(1,9+y,14,4,D);r(2,10+y,12,2,"#a8683c");r(3,-1+y,10,11,D);r(4,y,8,9,k?["#ffb347","#ff8f6b","#ffd45c","#ff9fc0","#ffc27a"][i]:"#b9b4a8");r(5,1+y,6,7,k?"#fff1c0":"#cfcabd");r(7,3+y,2,4,k?"#ff8a2c":"#8f8a86");r(4,-3+y,8,2,D)},
catavento(r,i,k,t){sombra(r,5,7);r(7,3,2,12,D);const q=k?Math.floor(t*10+i)%4:0,c=k?CF[i]:"#b9b4a8",f=k?"#fff":"#d9d4c8";if(q%2===0){r(1,-3,14,6,D);r(5,-7,6,14,D);r(2,-2,6,2,c);r(8,0,6,2,c);r(8,-6,2,6,f);r(6,0,2,6,f)}else{for(const[a,b,e]of[[2,-6,c],[9,-6,f],[9,1,c],[2,1,f]]){r(a-1,b-1,7,7,D);r(a,b,5,5,e)}}r(7,-1,2,2,"#ffd45c")},
barco(r,i,k,t){const y=Math.round(Math.sin(t*1.5+i*1.7));r(0,13,16,1,"#ffffff55");r(0,7+y,16,3,D);r(2,10+y,12,3,D);r(1,8+y,14,1,"#fff");r(3,10+y,10,2,"#dfe5f2");r(5,3+y,6,5,D);r(6,4+y,4,4,"#fff");r(7,1+y,2,3,D);if(k){r(8,-9+y,1,11,D);r(9,-9+y,6,5,D);r(9,-8+y,5,3,CF[i]);r(3,5+y,2,3,"#ffb347");r(3,4+y,2,1,"#fff1a8")}},
nota(r,i,k,t,x,y){if(k)return;const b=Math.abs(Math.sin(t*3+i))*3;r(4,14,8,1,"#0003");g.drawImage(icon("note",D),Math.round(x)+1,Math.round(y-b)-1,14,14);g.drawImage(icon("note",CF[i]),Math.round(x)+2,Math.round(y-b),12,12)},
cesto(r,i,k){sombra(r,1,14);if(k){r(3,1,6,6,D);r(8,0,6,7,D);r(4,2,4,4,["#e8485f","#f08a2c","#f6e05c","#8d68cf","#5fc06a"][i]);r(9,1,4,5,["#f6e05c","#5fc06a","#e8485f","#f08a2c","#e8485f"][i]);r(5,0,1,2,"#3f8f55");r(11,-1,1,2,"#3f8f55")}r(1,6,14,9,D);r(2,7,12,7,"#c98d55");for(let q=0;q<3;q++)r(2+q%2,8+q*2,11,1,"#a8744a");r(1,6,14,1,k?D:"#5a3a1e")},
livro(r,i,k,t){sombra(r);r(3,8,10,3,D);r(4,9,8,1,"#c98d55");r(4,11,2,4,D);r(10,11,2,4,D);if(!k){r(3,4,10,5,D);r(4,5,8,2,CF[i]);r(4,7,8,1,"#fff8e6");return}r(1,1,14,7,D);r(2,2,5,5,"#fff8e6");r(9,2,5,5,"#fff8e6");r(7,3,2,5,CF[i]);r(3,3,3,1,"#b9a98a");r(3,5,3,1,"#b9a98a");r(10,3,3,1,"#b9a98a");r(10,5,3,1,"#b9a98a");for(let q=0;q<2;q++){const u=(t*.5+q*.5+i*.2)%1;if(u<.85)r(5+q*5+Math.sin(t*2+q+i)*2,-1-u*10,2,2,["#ffe27a","#fff"][q])}},
fita(r,i,k,t){sombra(r,4,8);r(7,-4,2,19,D);r(6,-6,4,3,D);r(7,-5,2,1,"#ffd45c");if(!k){r(5,2,6,3,D);r(6,3,4,1,"#cfcabd");return}for(let q=0;q<2;q++)for(let a=0;a<7;a++){const y=-3+q*6+Math.round(Math.sin(t*4+a*.9+i+q)*1);r(9+a,y-1,1,5,D);if(a<6)r(9+a,y,1,3,CF[(i+q*2)%5])}}};
/* id, quem recebe, nome, onde, a fala, o que o A faz (sem ele, é passar por cima), o som, a lembrança, barraca, morador, as cinco, cores */
const DO=1046,ME=(...n)=>n.flatMap(f=>[[f,90],[0,20]]),m=(x,y)=>[x,MT+y];
const FM=[
{id:"sinos",r:"pema",n:"Festa dos Sininhos",on:"Na montanha, ao lado dos sinos.",f:"Os cinco sinos pequenos dormiram demais. Acorde todos!",v:"Tocar o sino",s:ME(DO,1318),o:"sino",mv:"sinom0",ic:"bell",b:m(15,9),h:m(17,9),e:[-14,44],p:[m(12,6),m(18,6),m(9,9),m(12,9),m(19,9)],c:["#5ab4f0","#fff"]},
{id:"castelos",r:"kai",n:"Festa dos Castelos",on:"Na praia, perto do castelo de areia.",f:"Castelo sem bandeira é só um monte de areia. Ajude aqui!",v:"Pôr a bandeira",s:ME(660,880),o:"castelo",mv:"castelom0",ic:"flag",b:[9,57],h:[11,57],p:[[13,58],[16,58],[15,61],[12,61],[9,60]],c:["#ffc21f","#fff"]},
{id:"flores",r:"lulu",n:"Festa dos Vasinhos",on:"Na praça, no jardim do sul.",f:"Estes vasos estão com vergonha de abrir. Diga oi para eles!",v:"Dizer oi",s:ME(784,988),o:"flor",mv:"regadorf0",ic:"flower",b:[16,29],h:[18,29],e:[-10,52],p:[[12,28],[14,28],[12,30],[14,30],[19,31]],c:["#ff9fc0","#fff"]},
{id:"pocas",r:"nana",n:"Festa das Poças",on:"Na rua das casas.",f:"Guardei as melhores poças da rua. Pule em todas!",s:[[1200,40],[700,70],[1500,60]],o:"poca",mv:"guardac0",ic:"umbrella",b:[12,38],h:[14,38],p:[[9,36],[11,37],[14,36],[16,37],[18,36]],c:["#5ab4f0","#ffd45c"]},
{id:"sopa",r:"gigi",n:"Festa do Panelão",on:"Na praça, perto da fonte.",f:"A panela é grande, e os legumes fugiram. Traga cinco!",s:ME(587,740),o:"legume",mv:"caldeirao0",ic:"bowl",b:[20,25],h:[22,25],p:[[17,22],[19,23],[25,23],[27,21],[27,24]],c:["#e8485f","#fff"]},
{id:"lanternas",r:"momo",n:"Festa das Luzes do Lago",on:"No lago da praça.",f:"O lago gosta de luz. Vamos acender as cinco lanternas?",v:"Acender",s:ME(880,1174),o:"lanterna",mv:"lanternal0",ic:"lamp",b:[18,9],h:[20,9],p:[[14,7],[16,7],[14,10],[12,9],[15,11]],c:["#ff8f6b","#ffe27a"],l:"#ffb35c"},
{id:"vento",r:"inti",n:"Festa dos Cata-ventos",on:"Na montanha, perto do mirante.",f:"O vento chegou cedo. Solte os cata-ventos e olhe!",v:"Soltar",s:ME(740,1108),o:"catavento",mv:"cataventom0",ic:"fan",b:m(25,9),h:m(27,9),e:[-14,44],p:[m(23,6),m(29,6),m(30,9),m(33,9),m(36,6)],c:["#5fc06a","#fff"]},
{id:"barquinhos",r:"mara",n:"Festa dos Barquinhos",on:"No píer da praia.",f:"Dobrei cinco barquinhos. Falta uma vela em cada um.",v:"Pôr a vela",s:ME(698,932),o:"barco",mv:"barcopa0",ic:"fish",b:[31,75],h:[30,75],p:[[29,71],[32,70],[27,75],[34,74],[29,77]],c:["#3f78e0","#fff"],l:"#ffc27a"},
{id:"musica",r:"lola",n:"Festa das Notas",on:"Na praça, em frente ao palco.",f:"A música escapou do palco! Pegue as notas no pulo!",s:ME(DO,1318,1568),o:"nota",mv:"palcom0",ic:"note",b:[24,17],h:[23,17],e:[-22,36],p:[[17,17],[19,19],[22,18],[25,20],[16,20]],c:["#8d68cf","#ffd45c"]},
{id:"colheita",r:"zuzu",n:"Festa dos Cestos Cheios",on:"Na praça, ao lado da horta.",f:"A horta deu mais do que a gente come. Encha os cestos!",v:"Encher o cesto",s:ME(523,659),o:"cesto",mv:"cestac0",ic:"apple",b:[28,30],h:[30,30],e:[-6,52],p:[[22,30],[24,30],[26,29],[31,28],[35,28]],c:["#f08a2c","#fff"]},
{id:"historias",r:"bia",n:"Festa das Histórias",on:"Na praça, perto da árvore da turma.",f:"Cada livro tem uma história presa. Abra e deixe sair!",v:"Abrir o livro",s:ME(784,1174),o:"livro",mv:"livraoh0",ic:"book",b:[27,20],h:[26,20],p:[[25,17],[24,19],[29,22],[26,23],[23,24]],c:["#5b678c","#ffe27a"],l:"#ffe0a0"},
{id:"desejos",r:"nico",n:"Festa dos Desejos",on:"Na praça, em volta da fonte.",f:"Amarre as fitas. Cada uma leva um desejo para o vento ler.",v:"Amarrar a fita",s:ME(988,1318),o:"fita",mv:"poted0",ic:"star",b:[20,24],h:[22,24],p:[[18,20],[17,22],[25,20],[26,22],[18,25]],c:["#ff9fc0","#ffd45c"]}];
/* ---------- quando: o dia do aparelho ---------- */
let lab=null;
const hoje=()=>lab??X.day(),festa=(d=hoje())=>{const q=new Date(d*864e5);if(q.getUTCDate()>ATE)return null;const f=FM[q.getUTCMonth()],y=q.getUTCFullYear();return{...f,y,k:f.id+y}};
/* z.fm: a festa em curso, o que já foi feito nela e o último ano em que cada uma ficou pronta. Voltar o relógio deixa brincar de novo, sem pagar */
const meu=f=>{const q=Z().fm;if(q.k!==f.k){q.k=f.k;q.a=q.g[f.id]===f.y?[0,1,2,3,4]:[]}return q.a};
/* ---------- a festa montada: a barraca e o que se toca com o A são sólidos enquanto ela dura ---------- */
let act=null,novo=1,mexe={};
const SO=f=>[f.b,[f.b[0]+1,f.b[1]],...(f.v?f.p:[])].filter(([x,y])=>window.PracaMapa.at(x,y)!==3),poe=(f,v)=>{for(const[x,y]of SO(f))solid[y*LN+x]=v};
/* os lugares de todas as festas, o ano inteiro: os achados do dia não nascem neles, e o sorteio dá igual para todo mundo */
const LU=new Set(FM.flatMap(f=>[f.b,[f.b[0]+1,f.b[1]],f.h,...f.p].map(p=>p.join()))),ocupa=(x,y)=>LU.has(x+","+y);
const em=id=>festa()?.r===id;
/* quem recebe fica ao lado da barraca, de dia e de noite; se sair para passear junto, volta depois */
function recebe(f){const m=X.my;let e=X.pets.find(p=>p.r?.id===f.r);if(!e){const r=RI[f.r];e=X.ent({r,f:r.f,col:X.colOf(r.f),sp:2});place(e,...f.h);X.pets.push(e)}if(e===X.follow)return;
 e.wait=9;if(novo)place(e,...f.h);if(e.x===f.h[0]&&e.y===f.h[1]){e.path=[];if(near(e,m)<4)e.flip=m.px>e.px?1:0;return}if(e.mv||e.path.length)return;const la=Math.hypot(m.x-f.h[0],m.y-f.h[1]);if(near(e,m)>8&&la>8||!X.send(e,...f.h))place(e,...f.h)}
function faz(f,i){mexe[i]=X.t+.5;api.tune(f.s);const a=meu(f);if(a.includes(i))return;a.push(i);const z=Z(),n=a.length;emote(X.my,n<5?"note":"star",2);if(n<5)toast(`${n} de 5`);else{const pago=z.fm.g[f.id]||0,ganha=!z.fur[f.mv];if(ganha)z.fur[f.mv]=1;z.fm.g[f.id]=Math.max(pago,f.y);diary(`festejou: ${f.n}`);X.glad();X.quieto();const vale=!ganha&&f.y>pago;if(vale)X.pts(PAGA);api.tune(api.SOM.evo);
  open(f.n,["Pronto! A festa ficou completa.",...(ganha?[`Lembrança: ${C.FUI[f.mv].n}`]:vale?[`+${PAGA} moedas`]:[]),"No ano que vem tem de novo."],[["Oba!",shut]],ganha?{art:y=>X.LOJA.peca(f.mv,320,y+130,3.2),ah:150}:{})}api.save()}
const fala=()=>{const f=act;if(!f)return shut();const n=meu(f).length;open(f.n,n<5?[f.f,`${n} de 5`]:["Ficou lindo! Fique o quanto quiser."],[["Certo",shut]])};
/* o que está na frente vem primeiro: a coisa, feita ou não, a barraca e quem recebe. Do lado só responde quem recebe e o que falta fazer, e só se não
   houver outra coisa na frente nem um amigo por perto */
function reach(){const f=act,m=X.my;if(!f||X.scene||m.boat)return null;const a=meu(f),q=[m.x+m.dir[0],m.y+m.dir[1]],eh=(p,o)=>p[0]===o[0]&&p[1]===o[1],coisa=o=>{const i=f.v?f.p.findIndex(p=>eh(p,o)):-1;return i<0?null:[i,[f.v,()=>faz(f,i)]]};
 const c=coisa(q);if(c)return c[1];if(eh(q,f.b)||eh(q,[f.b[0]+1,f.b[1]]))return[f.n,fala];
 const e=X.TEMPO.forte()?null:X.pets.find(e=>e.r?.id===f.r&&eh([e.x,e.y],f.h)),fe=e&&[e.r.n,()=>X.petopt(e)];if(e&&eh(q,f.h))return fe;
 if(m.cav||X.REDE.perto()||X.O.some(o=>o.id&&(o.door?eh(o.door,[m.x,m.y]):q[0]>=o.x&&q[0]<o.x+o.w&&q[1]>=o.y&&q[1]<o.y+o.h)))return null;
 const la=[[0,-1],[1,0],[-1,0],[0,1]].map(([i,j])=>[m.x+i,m.y+j]);if(e&&la.some(o=>eh(o,f.h)))return fe;
 for(const o of la){const c=coisa(o);if(c&&!a.includes(c[0]))return c[1]}return null}
/* o "Ir até lá" termina de frente para quem recebe: o A já fala com ele */
let vira=null;const olha=f=>{const m=X.my;if(m.mv||m.path.length||m.x!==vira[0]||m.y!==vira[1])return;m.dir=[f.h[0]-m.x,f.h[1]-m.y];if(m.dir[0])m.flip=m.dir[0]>0?1:0;vira=null};
function tick(){const f=festa();if(f?.k!==act?.k){if(act)poe(act,0);act=f;if(f){poe(f,1);meu(f)}}if(!f){vira=null;return}recebe(f);if(X.padOn)vira=null;else if(vira)olha(f);novo=0;const m=X.my;if(f.v||X.scene||X.menu||m.boat)return;const i=f.p.findIndex(p=>p[0]===m.x&&p[1]===m.y);if(i>=0&&!meu(f).includes(i))faz(f,i)}
/* ---------- onde se fica sabendo ---------- */
const opcoes=r=>act&&r.id===act.r?[[act.n,fala,0,"★"]]:[],mural=()=>{const f=festa();return f&&`Festa do mês: ${f.n}`};
/* o quadro livre ao lado de quem recebe, para onde o Menu leva: nunca atrás de um telhado */
const telhado=(x,y)=>X.O.some(o=>o.door&&x>=o.x&&x<o.x+o.w&&y<o.y&&y>=o.y-2),chega=f=>[[0,1],[1,0],[0,-1],[-1,0]].map(([a,b])=>[f.h[0]+a,f.h[1]+b]).find(p=>X.free(...p)&&!telhado(...p)&&![f.b,[f.b[0]+1,f.b[1]],...f.p].some(q=>q[0]===p[0]&&q[1]===p[1]));
function info(){const f=festa();if(!f)return shut();const n=meu(f).length;open(f.n,[f.on,"Do dia 1 ao dia 5, todo ano."],[["Ir até lá",()=>{vira=chega(f);X.LAR.guia(vira)}],["Fechar",shut]],{ah:150,art:y=>X.LOJA.peca(f.mv,320,y+130,3.2)})}
const linhas=()=>{const f=festa();return f?[["A festa do mês",info,0,`${meu(f).length} de 5`,"cake"]]:[]};
/* as próximas doze, para o calendário */
const ano=h0=>{const l=[],q=new Date(h0*864e5),y=q.getUTCFullYear(),k=q.getUTCMonth();for(let i=0;i<13;i++){const d=Date.UTC(y,k+i,1)/864e5,f=festa(d);if(d+ATE-1>=h0&&d<h0+366)l.push([d,f.n,f.on,null,d<=h0])}return l};
/* ---------- o desenho ---------- */
function barraca(f,x,y){const r=(a,b,w,h,c)=>R(x+a,y+b,w,h,c),[c1,c2]=f.c,n=meu(f).length;r(-1,14,34,3,"#0003");r(0,-12,2,27,D);r(30,-12,2,27,D);r(0,2,32,13,D);r(1,3,30,11,"#c98d55");r(1,8,30,1,"#a8744a");r(1,3,30,1,"#e0ac74");/* uma luzinha na bancada para cada coisa feita */for(let i=0;i<5;i++){r(3+i*5,-1,4,4,D);r(4+i*5,0,2,3,i<n?CF[i]:"#6b5a48")}
 r(-3,-17,38,9,D);for(let i=0;i<6;i++){r(-2+i*6,-16,6,5,i%2?c2:c1);r(-1+i*6,-11,4,2,i%2?c2:c1)}r(6,-35,20,19,D);r(7,-34,18,17,"#fff8e6");g.drawImage(X.iconC(f.ic),Math.round(x)+8,Math.round(y)-33)}
/* o varal de bandeirinhas: dois postes e uma corda que passa por trás da barraca; de noite, uma luz sim, outra não */
function varal(f,x,y,nt){const[e0,e1]=f.e||[-22,52];for(const a of[e0,e1]){R(x+a,y-20,2,35,D);R(x+a-1,y-22,4,3,D);R(x+a,y-21,2,1,f.c[0]);R(x+a-2,y+14,7,2,"#0003")}for(let a=e0+2;a<e1;a+=2){const i=(a-e0-2)/2,u=Math.min(1,Math.abs(a-16)/36),q=Math.round(-24+(1-u)*2+Math.sin(u*3.14)*7);R(x+a,y+q,2,1,D);if(i%4===2){const c=i%8===2?f.c[0]:f.c[1];if(nt&&i%8===6){R(x+a,y+q+1,3,3,"#fff1a8")}else{R(x+a-1,y+q+1,5,4,D);R(x+a,y+q+1,3,3,c);R(x+a+1,y+q+4,1,2,D)}}}}
const ve=(p,c,b=40)=>{const x=p[0]*Q-c.x,y=p[1]*Q-c.y;return x<-b||y<-b||x>VW+b||y>VH+b?null:[x,y]};
function coisas(c,L){const f=act;if(!f)return;const a=meu(f),q=ve(f.b,c,60);if(q){const nt=X.night()>.5;L.push([(f.b[1]+1)*Q-4,()=>varal(f,q[0],q[1],nt)]);L.push([(f.b[1]+1)*Q-3,()=>barraca(f,q[0],q[1])])}
 f.p.forEach((p,i)=>{const q=ve(p,c);if(!q)return;const s=mexe[i]>X.t?Math.round(Math.sin(X.t*40)):0,x=Math.round(q[0])+s,y=Math.round(q[1]);L.push([f.o==="poca"?p[1]*Q-20:(p[1]+1)*Q-3,()=>O[f.o]((a,b,w,h,c)=>R(x+a,y+b,w,h,c),i,a.includes(i),X.t,x,y)])})}
function luzes(LUZ,c){const f=act;if(!f)return;const q=ve(f.b,c,60);if(q)LUZ.pon(q[0]+16,q[1]-6,54,"#ffcf8c",1);meu(f).forEach(i=>{const q=ve(f.p[i],c);if(q&&!["legume","nota"].includes(f.o))LUZ.pon(q[0]+8,q[1]+4,f.l?34:22,f.l||"#ffd9a0",f.l?1:.7)})}
return{FM,festa,tick,reach,opcoes,mural,linhas,ano,coisas,luzes,ocupa,chega,telhado,em,meu,fala,info,enter(){novo=1},get act(){return act},set lab(v){lab=v},get lab(){return lab}}};
