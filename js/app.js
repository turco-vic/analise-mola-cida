/* CIDA - Projeto Molas: lógica da página.
   Todos os números vêm de js/dados.js (const ETAPA2), gerado do etapa2_modelo.py por ferramentas/exportar_dados.py. */

const TEAM = [
  {nome:'Henrique de Paula Valim Melo'},
  {nome:'Enzo Alves Turcovic'},
  {nome:'Bruno Henrique da Silva Pereira'},
  {nome:'Maicon Oliveira de Santana'},
  {nome:'Prof. Hugo Sakai Idagawa', papel:'Professor orientador', prof:true},
];

/* ===== utilidades ===== */
const $=id=>document.getElementById(id);
/* Número em pt-BR. Arredonda com toFixed (valor binário exato, como o Python do programa) e não com Intl,
   que arredonda 0,205 para 0,21 onde o relatório traz 0,20. */
const fmt=(v,d=2)=>{if(v==null||isNaN(v))return'-';const[i,f]=(+v).toFixed(d).split('.');return i.replace(/\B(?=(\d{3})+(?!\d))/g,'.')+(f?','+f:'')};
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const REDUCE=matchMedia('(prefers-reduced-motion: reduce)').matches;
const go=id=>$(id).scrollIntoView({behavior:REDUCE?'auto':'smooth'});
const TCRIT=[12.706,4.303,3.182,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.160,2.145,2.131,2.120,2.110,2.101,2.093,2.086];
function stats(v){const a=[...v].sort((x,y)=>x-y),n=a.length,mean=a.reduce((s,x)=>s+x,0)/n,sd=n>1?Math.sqrt(a.reduce((s,x)=>s+(x-mean)**2,0)/(n-1)):0;
  const q=p=>{const k=p*(n-1),i=Math.floor(k),f=k-i;return a[i]+(a[Math.min(i+1,n-1)]-a[i])*f};const q1=q(.25),q3=q(.75),iqr=q3-q1,e=(TCRIT[Math.min(n-2,19)]||1.96)*sd/Math.sqrt(n);
  return{n,mean,sd,med:q(.5),q1,q3,cv:sd/mean*100,ici:mean-e,ics:mean+e,lo:Math.min(...a.filter(x=>x>=q1-1.5*iqr)),hi:Math.max(...a.filter(x=>x<=q3+1.5*iqr))}}
function pearson(x,y){const n=x.length,mx=x.reduce((s,v)=>s+v,0)/n,my=y.reduce((s,v)=>s+v,0)/n;let sxy=0,sxx=0,syy=0;
  for(let i=0;i<n;i++){sxy+=(x[i]-mx)*(y[i]-my);sxx+=(x[i]-mx)**2;syy+=(y[i]-my)**2}return sxy/Math.sqrt(sxx*syy)}
function placeLabels(items,W){const boxes=[],ov=b=>boxes.some(o=>b.x<o.x+o.w&&b.x+b.w>o.x&&b.y<o.y+o.h&&b.y+b.h>o.y);
  items.forEach(it=>{const w=it.t.length*6.2+2,h=11;
    const c=[[it.x+7,it.y+4,'start'],[it.x-7,it.y+4,'end'],[it.x,it.y-8,'middle'],[it.x,it.y+16,'middle'],[it.x+7,it.y-6,'start'],[it.x-7,it.y+14,'end']];
    const bxOf=k=>k[2]==='start'?k[0]:k[2]==='end'?k[0]-w:k[0]-w/2;
    let pick=c[0];for(const k of c){const b={x:bxOf(k),y:k[1]-9,w,h};if(!ov(b)&&b.x>0&&b.x+w<W){pick=k;break}}
    boxes.push({x:bxOf(pick),y:pick[1]-9,w,h});it.lx=pick[0];it.ly=pick[1];it.anchor=pick[2]});return items}
function replay(svg){svg.classList.remove('go');void svg.getBoundingClientRect();if(svg.closest('section').classList.contains('in'))requestAnimationFrame(()=>svg.classList.add('go'))}
function seg(el,items,onPick,start){el.innerHTML=items.map(([k,l])=>`<button data-k="${k}" aria-pressed="${k===start}">${l}</button>`).join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{el.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));onPick(b.dataset.k,true)});onPick(start,false)}

/* ===== dados derivados ===== */
const E=ETAPA2,MOD=E.modelos;
const ROTULO={grupo:'nosso grupo'};
const C_SUSPEITO=new Set(Object.keys(E.exclusoes.C||{}).map(Number));   // molas 71 e 36: C = 260,1 registrado
const SEM_QUEBRA=new Set(Object.keys(E.exclusoes.forca||{}).map(Number)); // mola 56: plastificou sem quebrar
/* 3D das molas ensaiadas: fita com o h medido; raio da curva b = (Ltot − L − h) ÷ 2 e espaçamento a = C ÷ (4n).
   Nas molas com C errado (71 e 36), a = b. */
function geo(m){const b=(m.Ltot-m.L-m.h_medido)/2;return{h:m.h_medido,t:m.t,L:m.L,n:m.n,Ltot:m.Ltot,b,a:C_SUSPEITO.has(m.ID)?b:m.C/(4*m.n)}}
const M=E.molas.map(m=>{const last=m.pts[m.pts.length-1];
  return{...m,id:m.ID,rotulo:ROTULO[m.origem]||m.origem,duct:m.A*100,Ff:m.forca,dLf:last[1],
    idx:m.t*m.h**3/(m.n*m.Ltot**3),esb:m.Ltot/m.h,dh:m.h_medido-m.h,geo:geo(m)}});
M.sort((x,y)=>y.K-x.K);
const byId=Object.fromEntries(M.map(m=>[m.id,m]));
const ORIG=m=>m.origem==='grupo'?'grupo':m.origem==='professor'?'professor':'outros';
const ORIGENS=[['grupo','nosso grupo'],['professor','professor'],['outros','outros grupos']];
const pct=(v,d=1)=>fmt(v*100,d)+'%';
const efeito10=e=>(Math.pow(1.1,e)-1)*100;   // efeito de +10% numa dimensão, pelo expoente do modelo
const fmlModelo=(md)=>`${fmt(md.alfa,md.alfa<1?6:md.alfa<20?2:1)} · `+Object.entries(md.expoentes).map(([k,e])=>`${k==='esbeltez'?'(Ltot/h)':k}<sup>${Math.abs(e)<.005?fmt(0,2):(e<0?'−':'')+fmt(Math.abs(e),2)}</sup>`).join(' · ');
const sgn=(v,d=1)=>(v<0?'−':'+')+fmt(Math.abs(v),d);                 // número com sinal (menos tipográfico)
const sgnPct=(v,d=1)=>sgn(v*100,d)+'%';
const dif=(a,b)=>a/b-1;
const media=a=>a.reduce((s,x)=>s+x,0)/a.length;
const mediana=a=>{const s=[...a].sort((x,y)=>x-y),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2};
/* média do desvio h medido − h nominal; arredonda a 3 casas antes de formatar: a soma em JS dá 0,20500000000000002
   nos outros grupos, e o relatório (como o Python) traz 0,20 */
const mediaDh=k=>Math.round(media(M.filter(m=>ORIG(m)===k).map(m=>m.dh))*1e3)/1e3;

/* ===== valores usados nos textos (cada <span data-v="chave"> recebe V[chave]) ===== */
const V={};
{const n=k=>M.filter(m=>ORIG(m)===k).length,diagK=E.diagnostico.find(d=>d.saida==='K'),ind=E.busca.primeira,ent=E.escolhida,med=E.entregue.medido;
  const prof=M.filter(m=>ORIG(m)==='professor'),queda=m=>{const r=m.pts.map(([f,x])=>f/x),u=r.pop();return 1-u/media(r)};
  const porOrigem=[];E.molas.filter(m=>m.origem.startsWith('grupo ')).forEach(m=>{let g=porOrigem.find(x=>x[0]===m.origem);if(!g)porOrigem.push(g=[m.origem,[]]);g[1].push(m.ID)});
  Object.assign(V,{
   nMolas:M.length,nA:MOD.A.molas,nGrupo:n('grupo'),nProf:n('professor'),nOutros:n('outros'),n17:n('grupo')+n('professor'),
   fK:fmlModelo(MOD.K),r2K:fmt(MOD.K.R2,3),erroK:pct(MOD.K.erro_validacao),fA:fmlModelo(MOD.A),r2A:fmt(MOD.A.R2,3),erroA:pct(MOD.A.erro_validacao),
   erroK6:pct(diagK.erro_molas_de_terceiros),erroKloo17:pct(diagK.erro_deixando_uma_fora),
   Kalvo:fmt(E.alvo.K,3),Aalvo:pct(E.alvo.A,0),Aind0:pct(ind.A,0),mEnt:fmt(ent.m_previsto,1),mInd:fmt(ind.m,1),
   KentMed:fmt(med.K,4),difKentAbs:pct(Math.abs(dif(med.K,ent.K_previsto))),AentMed:pct(med.A),
   difK1:sgnPct(dif(E.pedidas[0].medido.K,E.pedidas[0].K_previsto)),difK2:sgnPct(dif(E.pedidas[1].medido.K,E.pedidas[1].K_previsto)),
   dhGrupo:fmt(mediaDh('grupo'),2),dhOutros:fmt(mediaDh('outros'),2),quedaProf:pct(Math.max(...prof.map(queda)),0),
   listaOutros:porOrigem.map(([o,ids])=>`${ids.length>1?ids.slice(0,-1).join(', ')+' e '+ids[ids.length-1]:ids[0]} do ${o}`).join('; '),
   lnAlfaK:fmt(MOD.K.ln_alfa,3),alfaK:fmt(MOD.K.alfa,1),nMola2:E.pedidas[1].n,
   erroSemN:pct(E.candidatos.find(c=>c.saida==='K'&&c.variaveis==='h, t, Ltot').erro_validacao,0),
   geometrias:fmt(E.busca.geometrias,0),aprovadas:fmt(E.busca.aprovadas.length,0),curvas:fmt(E.curvas_por_h,2),
   C71:fmt(byId[71].C,1),kC:fmt(mediana(M.filter(m=>!C_SUSPEITO.has(m.id)).map(m=>m.C/(m.n*m.h))),1),kL:fmt(E.curvas_por_h,0),
  });}

/* ===== geometria 3D =====
   Braços retos de comprimento L ligados por curvas em U alternadas (semieixos a e b, ver geo()).
   Os braços das pontas ficam presos nas bases quadradas L x L. Sob carga, metade do alongamento abre as curvas
   e metade inclina os braços internos. */
function centerline(p,dL){
  const n=p.n,legs=2*n+1,a=p.a+dL*.5/(4*n),dx=dL*.5/(legs-2),b=p.b,L=p.L,P=[];
  const push=(x,y)=>{const l=P[P.length-1];if(!l||Math.hypot(l[0]-x,l[1]-y)>1e-6)P.push([x,y])};
  const arc=(cx,cy,t0,t1,N)=>{for(let i=0;i<=N;i++){const t=t0+(t1-t0)*i/N;push(cx+a*Math.cos(t),cy+b*Math.sin(t))}};
  let x=0;push(0,L/2);
  for(let k=0;k<legs;k++){const down=k%2===0,y0=down?L/2:-L/2,y1=-y0,tl=(k===0||k===legs-1)?0:dx;
    for(let i=1;i<=6;i++)push(x+tl*i/6,y0+(y1-y0)*i/6);x+=tl;
    if(k<legs-1){if(down)arc(x+a,-L/2,Math.PI,2*Math.PI,20);else arc(x+a,L/2,Math.PI,0,20);x+=2*a}}
  return{P,x0:0,x1:x};
}
function outline(P,hw){const A=[],B=[];for(let i=0;i<P.length;i++){const p0=P[Math.max(0,i-1)],p1=P[Math.min(P.length-1,i+1)];let tx=p1[0]-p0[0],ty=p1[1]-p0[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;A.push([P[i][0]-ty*hw,P[i][1]+tx*hw]);B.push([P[i][0]+ty*hw,P[i][1]-tx*hw])}return A.concat(B.reverse())}
function bases(p,c){const hw=p.h/2;return[[c.x0+hw-p.L,c.x0+hw],[c.x1-hw,c.x1-hw+p.L]]}
function extent(p,dL){const c=centerline(p,dL);return{w:c.x1-c.x0+2*p.L-p.h,h:p.Ltot,t:p.t}}
const PLA=0xF4F5F7,BASE=0xDDE3EC;
const MAT={pla:new THREE.MeshStandardMaterial({color:PLA,roughness:.72}),base:new THREE.MeshStandardMaterial({color:BASE,roughness:.8})};
const lineMat=()=>new THREE.LineBasicMaterial({color:new THREE.Color(cssv('--ink')||'#14212E'),transparent:true,opacity:.5});
function buildSpring(p,dL,mat,lm){
  const g=new THREE.Group(),c=centerline(p,dL||0),O=outline(c.P,p.h/2),sh=new THREE.Shape();
  sh.moveTo(O[0][0],O[0][1]);for(let i=1;i<O.length;i++)sh.lineTo(O[i][0],O[i][1]);sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:p.t,bevelEnabled:false,curveSegments:1});geo.translate(0,0,-p.t/2);
  g.add(new THREE.Mesh(geo,mat));g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,28),lm));
  bases(p,c).forEach(([xa,xb])=>{const bg=new THREE.BoxGeometry(xb-xa,p.L,p.t);bg.translate((xa+xb)/2,0,0);g.add(new THREE.Mesh(bg,MAT.base));g.add(new THREE.LineSegments(new THREE.EdgesGeometry(bg),lm))});
  const bs=bases(p,c),cx=(bs[0][0]+bs[1][1])/2;g.children.forEach(o=>o.geometry.translate(-cx,0,0));return g;
}
const dispose=g=>g.children.forEach(o=>o.geometry.dispose());
class Viewer{
  constructor(el){this.el=el;this.r=new THREE.WebGLRenderer({antialias:true,alpha:true});this.r.setPixelRatio(Math.min(devicePixelRatio,2));el.appendChild(this.r.domElement);
    this.s=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(28,1,1,6000);this.s.add(new THREE.HemisphereLight(0xffffff,0x8a96a3,.85));
    const d=new THREE.DirectionalLight(0xffffff,.75);d.position.set(.6,1,1.4);this.s.add(d);this.pv=new THREE.Group();this.s.add(this.pv);
    this.mat=MAT.pla.clone();this.lm=lineMat();this.reset();let drag=null;const cv=this.r.domElement;
    cv.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId);this.user=true});
    cv.addEventListener('pointermove',e=>{if(!drag)return;this.pv.rotation.y+=(e.clientX-drag[0])*.008;if(e.pointerType==='mouse')this.pv.rotation.x+=(e.clientY-drag[1])*.008;drag=[e.clientX,e.clientY];this.draw()});
    cv.addEventListener('pointerup',()=>drag=null);cv.addEventListener('pointercancel',()=>drag=null);cv.addEventListener('dblclick',()=>{this.reset();this.draw()});
    new ResizeObserver(()=>this.resize()).observe(el)}
  reset(){this.pv.rotation.set(.62,-.42,0)}
  resize(){const w=this.el.clientWidth,h=this.el.clientHeight;if(!w||!h)return;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.fit();this.draw()}
  fit(){if(!this.box)return;const{w,h,t}=this.box,R=.5*Math.hypot(w,h,t),v=this.cam.fov*Math.PI/360,hz=Math.atan(Math.tan(v)*this.cam.aspect);this.cam.position.set(0,0,R/Math.sin(Math.min(v,hz))*1.03);this.cam.lookAt(0,0,0);this.cam.updateProjectionMatrix()}
  show(p,dL,box){if(this.g){this.pv.remove(this.g);dispose(this.g)}this.g=buildSpring(p,dL,this.mat,this.lm);this.pv.add(this.g);if(box){this.box=box;this.fit()}this.draw()}
  tint(f){const k=Math.pow(Math.max(0,Math.min(1,f)),4)*.8;this.mat.color.set(PLA).lerp(new THREE.Color(cssv('--amber')||'#C7801A'),k)}
  theme(){this.lm.color.set(cssv('--ink'));this.draw()}
  draw(){this.r.render(this.s,this.cam)}
}
function dlAt(m,F){const p=[[0,0],...m.pts];for(let i=1;i<p.length;i++)if(F<=p[i][0]+1e-9){const[f0,d0]=p[i-1],[f1,d1]=p[i];return d0+(d1-d0)*(F-f0)/((f1-f0)||1)}return F/m.K}

/* ===== navegação de apresentação ===== */
const SECS=[...document.querySelectorAll('section.sec')];
SECS.forEach((s,i)=>{s.dataset.from=i%2?'right':'left';const nb=s.querySelector('.sh .num');if(nb)nb.textContent=String(i).padStart(2,'0')});
$('dots').innerHTML=SECS.map((s,i)=>`<button data-i="${i}" aria-label="${s.dataset.title}"><span>${i?String(i).padStart(2,'0')+' ':''}${s.dataset.title}</span></button>`).join('');
$('dots').querySelectorAll('button').forEach(b=>b.onclick=()=>SECS[b.dataset.i].scrollIntoView({behavior:REDUCE?'auto':'smooth'}));
let curSec=0;
function onScroll(){const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;$('prog').style.width=(h>0?y/h*100:0)+'%';
  let k=0;SECS.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.45)k=i});
  if(k!==curSec||!$('secNow').textContent){curSec=k;$('secNow').textContent=k?`${String(k).padStart(2,'0')}  ${SECS[k].dataset.title}`:'';
    $('dots').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',i===k))}}
addEventListener('scroll',onScroll,{passive:true});onScroll();
addEventListener('keydown',e=>{const tg=document.activeElement&&document.activeElement.tagName;if(['INPUT','SELECT','TEXTAREA'].includes(tg))return;
  let d=0;if(['ArrowDown','PageDown'].includes(e.key))d=1;if(['ArrowUp','PageUp'].includes(e.key))d=-1;if(!d)return;
  const nx=Math.max(0,Math.min(SECS.length-1,curSec+d));if(nx!==curSec||d<0){e.preventDefault();SECS[nx].scrollIntoView({behavior:REDUCE?'auto':'smooth'})}});
$('startBtn').onclick=()=>go('equipe');$('startBtn').setAttribute('aria-label','Ir para a primeira seção');
$('goProj').onclick=()=>go('projeto');
(function contadores(){const n=k=>M.filter(m=>ORIG(m)===k).length,Ks=M.map(m=>m.K);
  $('stats').innerHTML=[
   [M.length,0,'',`molas no modelo<br>${n('grupo')} do nosso grupo, ${n('professor')} do professor, ${n('outros')} de outros grupos`],
   [M.reduce((s,m)=>s+m.pts.length,0),0,'','pontos de ensaio<br>carga × alongamento'],
   [Math.round(Math.max(...Ks)/Math.min(...Ks)),0,'×','de variação na rigidez<br>entre a mais mole e a mais rígida'],
  ].map(([v,d,suf,t])=>`<div class="stat"><strong data-count="${v}" data-dec="${d}" data-suf="${suf}">0</strong><span>${t}</span></div>`).join('')})();

/* revelação ao rolar: as animações entram e saem conforme o scroll */
const io=new IntersectionObserver(es=>es.forEach(e=>{const s=e.target;
  if(e.isIntersecting){s.classList.add('in');
    s.querySelectorAll('.st').forEach(st=>[...st.children].forEach((c,i)=>c.style.setProperty('--i',i)));
    s.querySelectorAll('svg.chart').forEach(sv=>requestAnimationFrame(()=>sv.classList.add('go')));
    s.querySelectorAll('[data-count]').forEach(countUp);if(s.id==='inicio')$('hero').classList.add('go')}
  else{s.classList.remove('in');s.querySelectorAll('svg.chart').forEach(sv=>sv.classList.remove('go'));
    s.querySelectorAll('[data-count]').forEach(resetCount);if(s.id==='inicio')$('hero').classList.remove('go')}
}),{rootMargin:'-12% 0px -12% 0px',threshold:0});
SECS.forEach(s=>io.observe(s));
function countUp(el){const to=+el.dataset.count,dec=+el.dataset.dec||0,pre=el.dataset.pre||'',suf=el.dataset.suf||'',run=(el._run||0)+1;el._run=run;
  if(REDUCE){el.textContent=pre+fmt(to,dec)+suf;return}const t0=performance.now(),T=1400;
  const st=t=>{if(el._run!==run)return;const k=Math.min(1,(t-t0)/T),e=1-Math.pow(1-k,3);el.textContent=pre+fmt(to*e,dec)+suf;if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
function resetCount(el){el._run=(el._run||0)+1;if(!REDUCE)el.textContent=(el.dataset.pre||'')+fmt(0,+el.dataset.dec||0)+(el.dataset.suf||'')}

/* ===== 00 abertura: ensaio em loop ===== */
requestAnimationFrame(()=>$('hero').classList.add('go'));
const heroV=new Viewer($('heroStage'));heroV.lm.color.set('#9fb3ff');heroV.lm.opacity=.45;heroV.theme=function(){this.draw()};let hi=0,hT0=0,heroOn=true,last=0;
function heroSet(){const m=M[hi];heroV.box=extent(m.geo,m.dLf);heroV.fit();$('heroCap').textContent=`Mola ${m.id}, K = ${fmt(m.K,4)} kgf/mm`}
heroSet();heroV.show(M[0].geo,0,null);
function heroLoop(t){requestAnimationFrame(heroLoop);if(!heroOn||REDUCE||document.hidden)return;if(t-last<33)return;last=t;
  if(!hT0)hT0=t;const T=3600,k=(t-hT0)/T;if(k>=1){hT0=t;hi=(hi+1)%M.length;heroSet();return}
  const m=M[hi],s=Math.sin(Math.min(1,k/.92)*Math.PI);heroV.tint(s);heroV.show(m.geo,m.dLf*s,null);if(!heroV.user)heroV.pv.rotation.y=-.42+Math.sin(t/4000)*.25}
requestAnimationFrame(heroLoop);
new IntersectionObserver(es=>heroOn=es[0].isIntersecting).observe($('heroStage'));

/* ===== 01 equipe ===== */
const ini=n=>n.replace('Prof. ','').split(' ').filter(w=>w.length>2&&w[0]===w[0].toUpperCase()).map(w=>w[0]);
$('team').innerHTML=TEAM.map(p=>{const i=ini(p.nome);return`<div class="member${p.prof?' prof':''}"><div class="mono">${i[0]}${i[i.length-1]}</div><h3>${p.nome}</h3>${p.papel?`<p>${p.papel}</p>`:''}</div>`}).join('');
/* rodapé: equipe e a mola desenhada no topo (zigue-zague com curvas, como as do 3D) */
$('footTeam').innerHTML=TEAM.map(p=>`<li>${p.nome}${p.papel?`<small>${p.papel}</small>`:''}</li>`).join('');
{const w=28,r=w/2;let d='M0 20 H80',x=80,k=0;while(x+w<=1120){const up=k++%2===0;d+=` V${up?18:22} a${r} ${r} 0 0 ${up?1:0} ${w} 0`;x+=w}d+=' V20 H1200';$('footPath').setAttribute('d',d)}

/* ===== 02 desenho técnico e legenda ===== */
const GL=[
 {k:'h',n:'Espessura do fio',w:'Largura da fita vista de frente. Os modelos usam o h nominal (1,5, 2,0, 2,5 ou 3,0 mm).',e:`No modelo, +10% em h deixa a mola cerca de ${fmt(efeito10(MOD.K.expoentes.h),0)}% mais rígida.`},
 {k:'t',n:'Altura da mola',w:'Profundidade impressa (eixo Z), medida de lado.',e:'Muda a rigidez quase na mesma proporção: dobrar t quase dobra K.'},
 {k:'L',n:'Trecho reto',w:'Parte reta de cada braço, sem contar a curva. As bases das pontas são quadrados de lado L.',e:'Braços mais longos deixam a mola mais macia e mais dúctil.'},
 {k:'n',n:'Número de espiras',w:'Cada espira é uma onda completa, com duas curvas.',e:'Cada espira a mais funciona como uma mola em série: a rigidez cai.'},
 {k:'Ltot',n:'Largura total',w:'Largura da região ondulada, de uma curva até a curva oposta, por fora.',e:`No modelo, +10% em Ltot deixa a mola cerca de ${fmt(-efeito10(MOD.K.expoentes.Ltot),0)}% menos rígida.`},
 {k:'C',n:'Comprimento da mola',w:'Comprimento só da parte ondulada, sem as bases.',e:'É a referência da dutilidade.'},
 {k:'m',n:'Massa',w:'Peso da peça inteira na balança, em gramas.',e:`Quase não tem relação com K (r = ${fmt(E.correlacoes_ln.find(c=>c.variavel==='m').K,2)} em ln): é consequência da geometria.`},
 {k:'K',n:'Rigidez',w:'Média de carga ÷ alongamento dos pontos do ensaio, em kgf/mm.',e:'Quanto maior, mais força para esticar 1 mm.',wide:true},
 {k:'F',n:'Força na falha',w:'Carga do último ponto do ensaio, em kgf.',e:'',wide:true},
 {k:'A',n:'Dutilidade',w:'Alongamento na falha ÷ C, em %. Quanto a mola estica antes de falhar.',e:'',wide:true},
];
$('glossary').innerHTML=GL.map(g=>`<button class="gi${g.wide?' wide':''}" data-k="${g.k}"><b>${g.k}</b><span><strong>${g.n}</strong>${g.w}${g.e?` <em style="color:var(--ink);font-style:normal">${g.e}</em>`:''}</span></button>`).join('');
(function drawing(){
  const p={h:3,t:8,L:24,n:3,b:10,a:10};p.Ltot=p.L+2*p.b+p.h;p.C=4*p.n*p.a;
  const S=3.05,ox=60,oy=165,X=x=>ox+x*S,Y=y=>oy-y*S,c=centerline(p,0),O=outline(c.P,p.h/2),bs=bases(p,c);
  const sx=bs[0][0],XX=x=>X(x-sx);
  let s=`<path class="part" d="M${O.map(q=>XX(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join('L')}Z"/>`;
  bs.forEach(([a,b])=>s+=`<rect class="part base" x="${XX(a)}" y="${Y(p.L/2)}" width="${(b-a)*S}" height="${p.L*S}"/>`);
  let i=0;const tick=(x,y)=>`<line class="a-fade" style="--i:${i}" x1="${x-4}" y1="${y+4}" x2="${x+4}" y2="${y-4}"/>`;
  const dim=(k,x1,y1,x2,y2,lx,ly,ext)=>{let g=`<g class="dimg" data-k="${k}">`;(ext||[]).forEach(e=>g+=`<line class="a-line" pathLength="1" style="--i:${i}" x1="${e[0]}" y1="${e[1]}" x2="${e[2]}" y2="${e[3]}" stroke-dasharray="1" opacity=".6"/>`);
    g+=`<line class="a-line" pathLength="1" style="--i:${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${tick(x1,y1)}${tick(x2,y2)}<text class="a-fade" style="--i:${i}" x="${lx}" y="${ly}" text-anchor="middle">${k}</text></g>`;i++;return g};
  const top=Y(p.Ltot/2),bot=Y(-p.Ltot/2);
  const xL=XX(bs[0][0])-26;s+=dim('Ltot',xL,top,xL,bot,xL-16,(top+bot)/2+5,[[xL-4,top,XX(3*p.a),top],[xL-4,bot,XX(p.a),bot]]);
  const xb=XX(bs[0][0])-8;s+=dim('L',xb,Y(p.L/2),xb,Y(-p.L/2),xb-10,Y(0)+5,[]);
  const lx2=XX(2*p.a)+14;s+=dim('L',lx2,Y(p.L/2),lx2,Y(-p.L/2),lx2+12,Y(0)+5,[]);
  const hx=XX(4*p.a),hy=Y(0);s+=dim('h',hx-p.h/2*S,hy,hx+p.h/2*S,hy,hx+p.h/2*S+14,hy+5,[[hx-p.h/2*S,hy-8,hx-p.h/2*S,hy+4],[hx+p.h/2*S,hy-8,hx+p.h/2*S,hy+4]]);
  const yC=bot+30;s+=dim('C',XX(0),yC,XX(c.x1),yC,(XX(0)+XX(c.x1))/2,yC+18,[[XX(0),Y(-p.L/2),XX(0),yC+4],[XX(c.x1),Y(-p.L/2),XX(c.x1),yC+4]]);
  let gn=`<g class="dimg" data-k="n">`;for(let k=0;k<p.n;k++){const xa=XX(4*p.a*k),xb2=XX(4*p.a*(k+1)),y=top-16;gn+=`<path class="dl a-line" pathLength="1" style="--i:${i+k}" d="M${xa+3} ${y+6}V${y}H${xb2-3}V${y+6}"/><text class="a-fade" style="--i:${i+k};font-size:12px!important" x="${(xa+xb2)/2}" y="${y-5}" text-anchor="middle">${k+1}ª</text>`}
  s+=gn+`<text x="${XX(0)-4}" y="${top-24}" style="font-size:13px!important;font-style:italic;font-weight:700" text-anchor="end">n =</text></g>`;i+=p.n;
  const vx=XX(bs[1][1])+40,tw=p.t*S;s+=`<rect class="part" x="${vx}" y="${top}" width="${tw}" height="${bot-top}"/><text x="${vx+tw/2}" y="${bot+18}" text-anchor="middle">vista lateral</text>`;
  s+=dim('t',vx,top-12,vx+tw,top-12,vx+tw/2,top-20,[[vx,top-16,vx,top],[vx+tw,top-16,vx+tw,top]]);
  s+=`<text x="${XX(bs[0][0])+p.L*S/2}" y="${Y(p.L/2)-6}" text-anchor="middle">base L × L</text>`;
  s+=`<text x="${XX(c.x1)}" y="${bot+70}" text-anchor="end">vista frontal (fora de escala real)</text>`;
  $('drawing').innerHTML=s;
})();
function hl(k,on){document.querySelectorAll(`.dimg[data-k="${k}"],.gi[data-k="${k}"]`).forEach(e=>e.classList.toggle('hl',on))}
document.querySelectorAll('.gi,.dimg').forEach(el=>{const k=el.dataset.k;el.addEventListener('mouseenter',()=>hl(k,true));el.addEventListener('mouseleave',()=>hl(k,false));
  el.addEventListener('focus',()=>hl(k,true));el.addEventListener('blur',()=>hl(k,false));el.addEventListener('click',()=>{const on=!el.classList.contains('hl');document.querySelectorAll('.hl').forEach(x=>x.classList.remove('hl'));hl(k,on)})});

/* ===== 03 amostras ===== */
(function thumbs(){
  const W=480,H=320,r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(W,H,false);
  const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,W/H,1,6000);s.add(new THREE.HemisphereLight(0xffffff,0x8a96a3,.85));
  const d=new THREE.DirectionalLight(0xffffff,.75);d.position.set(.6,1,1.4);s.add(d);const pv=new THREE.Group();pv.rotation.set(.62,-.42,0);s.add(pv);const lm=lineMat();
  const big=Math.max(...M.map(m=>{const e=extent(m.geo,0);return .5*Math.hypot(e.w,e.h,e.t)})),v=cam.fov*Math.PI/360,hz=Math.atan(Math.tan(v)*cam.aspect);
  cam.position.set(0,0,big/Math.sin(Math.min(v,hz))*1.02);cam.lookAt(0,0,0);const img={};
  M.forEach(m=>{const g=buildSpring(m.geo,0,MAT.pla,lm);pv.add(g);r.render(s,cam);img[m.id]=r.domElement.toDataURL('image/png');pv.remove(g);dispose(g)});r.dispose();
  $('thumbs').innerHTML=M.map(m=>`<button class="thumb" data-id="${m.id}" aria-pressed="false"><img src="${img[m.id]}" alt="Mola ${m.id} em 3D">
   <div class="r1"><span class="id">${m.id}</span><span class="tag ${ORIG(m)}">${m.rotulo}</span></div><div class="r2">K <span class="n">${fmt(m.K,4)}</span>, A <span class="n">${fmt(m.duct,1)}</span>%</div></button>`).join('');
  document.querySelectorAll('.thumb').forEach(b=>b.onclick=()=>{select(byId[b.dataset.id]);go('ensaio')});
})();
(function hdiff(){
  const ordem=['professor','grupo','outros'],L=[...M].sort((a,b)=>ORIG(a)===ORIG(b)?a.dh-b.dh:ordem.indexOf(ORIG(a))-ordem.indexOf(ORIG(b))),W=560,H=230,pl=40,pr=10,pt=12,pb=34,bw=(W-pl-pr)/L.length;
  const Y=v=>pt+(.35-v)/.45*(H-pt-pb);let s='';
  [-.1,0,.1,.2,.3].forEach(v=>s+=`<line class="${v?'gr':'ax'}" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${v>0?'+':''}${fmt(v,1)}</text>`);
  L.forEach((m,i)=>{const x=pl+i*bw+bw*.18,w=bw*.64,y0=Y(0),y1=Y(m.dh);
    s+=`<rect class="a-col d-${ORIG(m)}" style="--i:${i}" x="${x}" y="${Math.min(y0,y1)}" width="${w}" height="${Math.max(1,Math.abs(y1-y0))}" rx="2"><title>Mola ${m.id}: h ${fmt(m.h_medido,2)} medido, ${fmt(m.h,1)} nominal</title></rect>`;
    s+=`<text class="idl" x="${x+w/2}" y="${H-pb+14}" text-anchor="middle">${m.id}</text>`});
  s+=`<text x="${pl}" y="${H-4}">média: professor ${sgn(mediaDh('professor'),2)} mm, nosso grupo ${sgn(mediaDh('grupo'),2)} mm, outros grupos ${sgn(mediaDh('outros'),2)} mm</text>`;
  $('hdiff').innerHTML=s;
})();
const COLS=[['id','ID',0],['rotulo','Origem',-1],['h','h nom.',1],['h_medido','h med.',2],['t','t',2],['L','L',2],['n','n',0],['Ltot','Ltot',2],['C','C',2],['m','m (g)',1],['K','K (kgf/mm)',4],['duct','A (%)',1]];
let sortK='K',sortDir=-1;
function dataTable(){const rows=[...M].sort((a,b)=>((a[sortK]??-1)>(b[sortK]??-1)?1:-1)*sortDir);
  $('dataT').innerHTML=`<thead><tr>${COLS.map(([k,l])=>`<th${k===sortK?` aria-sort="${sortDir>0?'ascending':'descending'}"`:''}><button data-k="${k}">${l}</button></th>`).join('')}</tr></thead><tbody class="click">`+
  rows.map(m=>`<tr data-id="${m.id}">${COLS.map(([k,,d])=>`<td>${d<0?`<span class="tag ${ORIG(m)}">${m[k]}</span>`:k==='id'?m.id:fmt(m[k],d)}</td>`).join('')}</tr>`).join('')+'</tbody>';
  $('dataT').querySelectorAll('th button').forEach(b=>b.onclick=()=>{if(sortK===b.dataset.k)sortDir*=-1;else{sortK=b.dataset.k;sortDir=-1}dataTable()});
  $('dataT').querySelectorAll('tbody tr').forEach(tr=>tr.onclick=()=>{select(byId[tr.dataset.id]);go('ensaio')})}
dataTable();
/* filtro das miniaturas por origem */
seg($('thumbFilt'),[['todas','Todas'],['grupo','Nosso grupo'],['professor','Professor'],['grupo 1','Grupo 1'],['grupo 2','Grupo 2'],['grupo 3','Grupo 3']],k=>{
  document.querySelectorAll('.thumb').forEach(b=>{b.hidden=k!=='todas'&&byId[b.dataset.id].origem!==k})},'todas');
/* limites do projeto (objetivo 2) */
{const Lm=E.limites,f=(k,d)=>`${fmt(Lm[k][0],d)} a ${fmt(Lm[k][1],d)}`;
  $('lims').innerHTML=[`<b>h</b> de ${f('h',1)} mm`,`<b>t</b> de ${f('t',1)} mm`,
    ...(Lm.L[0]===Lm.Ltot[0]&&Lm.L[1]===Lm.Ltot[1]?[`<b>L</b> e <b>Ltot</b> de ${f('L',0)} mm`]:[`<b>L</b> de ${f('L',0)} mm`,`<b>Ltot</b> de ${f('Ltot',0)} mm`]),
    `<b>C</b> de ${f('C',0)} mm`,`<b>n</b> de ${f('n',0)} espiras`].map(t=>`<li>${t}</li>`).join('')}
/* as duas relações usadas para deduzir a espessura nominal */
function relChart(id,yOf,k,yLab,excluir){
  const W=280,H=240,pl=40,pr=10,pt=14,pb=34,pts=M.map(m=>({m,y:yOf(m),fora:excluir(m)})),ys=pts.map(p=>p.y),y1=Math.max(...ys)*1.08;
  const X=v=>pl+(v-1.35)/(3.15-1.35)*(W-pl-pr),Y=v=>H-pb-v/y1*(H-pt-pb),off={grupo:-.045,professor:0,outros:.045};let s='';
  for(let i=0;i<=4;i++){const v=y1*i/4;s+=`<line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-5}" y="${Y(v)+4}" text-anchor="end">${fmt(v,0)}</text>`}
  [1.5,2,2.5,3].forEach(v=>s+=`<text x="${X(v)}" y="${H-pb+15}" text-anchor="middle">${fmt(v,1)}</text>`);
  s+=`<line class="fit a-line" pathLength="1" x1="${X(1.4)}" y1="${Y(k*1.4)}" x2="${X(3.1)}" y2="${Y(k*3.1)}"/>`;
  pts.forEach((p,i)=>s+=`<circle class="a-dot ${p.fora?'oco':'d-'+ORIG(p.m)}" style="--i:${i}" cx="${X(p.m.h+off[ORIG(p.m)])}" cy="${Y(p.y)}" r="4"><title>Mola ${p.m.id}: ${fmt(p.y,1)}${p.fora?' (C errado, fora da relação)':''}</title></circle>`);
  s+=`<line class="ax" x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}"/><text x="${W-pr}" y="${H-4}" text-anchor="end">h nominal (mm)</text><text x="${pl}" y="${pt-4}">${yLab}</text>`;
  $(id).innerHTML=s}
{const kC=mediana(M.filter(m=>!C_SUSPEITO.has(m.id)).map(m=>m.C/(m.n*m.h)));
  relChart('relC',m=>m.C/m.n,kC,'C ÷ n (mm)',m=>C_SUSPEITO.has(m.id));
  relChart('relL',m=>m.Ltot-m.L,E.curvas_por_h,'Ltot − L (mm)',()=>false);
  $('relNote').textContent=`Linhas: C ÷ n = ${fmt(kC,2)}·h (mediana, sem as molas 71 e 36, de C errado, em branco) e Ltot − L = ${fmt(E.curvas_por_h,2)}·h (no programa, a mediana das molas ensaiadas). Azul: nosso grupo; cinza: professor; azul-claro: outros grupos.`}
/* Anexo C: pontos de todos os ensaios */
{const np=Math.max(...E.molas.map(m=>m.pts.length)),carga=v=>String(v).replace('.',',');
  $('anexoC').innerHTML=`<thead><tr><th>ID</th>${Array.from({length:np},(_,i)=>`<th>Ponto ${i+1}</th>`).join('')}</tr></thead><tbody class="click">`+
   E.molas.map(m=>`<tr data-id="${m.ID}"><td>${m.ID}</td>${Array.from({length:np},(_,i)=>`<td>${m.pts[i]?`${carga(m.pts[i][0])} ; ${fmt(m.pts[i][1],2)}`:''}</td>`).join('')}</tr>`).join('')+'</tbody>';
  $('anexoC').querySelectorAll('tbody tr').forEach(tr=>tr.onclick=()=>{select(byId[tr.dataset.id]);go('ensaio')})}

/* ===== 04 bancada ===== */
const rig=new Viewer($('rigStage'));let cur=null,anim=null;
/* além das 23 molas do ajuste, a bancada mostra a mola entregue, ensaiada depois (para na plastificação) */
const ENTREGUE=(()=>{const d=E.entregue,md=d.medidas,g={ID:'entregue',h_medido:md.h,t:md.t,L:md.L,n:md.n,Ltot:md.Ltot,C:md.C};
  return{id:'entregue',titulo:'Mola entregue',lab:'entregue',rotulo:'nosso grupo',origem:'grupo',K:d.medido.K,C:md.C,m:md.m,Ff:d.medido.forca,duct:d.medido.A*100,
    pts:d.pts,dLf:d.pts[d.pts.length-1][1],ult:d.ultima_carga_sem_alongamento,flag:'Plastificou',fl:'Força na plastificação',geo:geo(g)}})();
const BANC=[...M,ENTREGUE],BANC_BY=Object.fromEntries(BANC.map(m=>[m.id,m]));
$('pick').innerHTML=`<optgroup label="Molas do ajuste">`+M.map(m=>`<option value="${m.id}">Mola ${m.id} (${m.rotulo})</option>`).join('')+`</optgroup><optgroup label="Ensaiada depois do ajuste"><option value="entregue">Mola entregue (nosso grupo)</option></optgroup>`;
$('pick').onchange=()=>select(BANC_BY[$('pick').value]);
function curveSVG(m,F){
  const W=420,H=240,pl=42,pr=14,pt=14,pb=34,xmax=Math.max(...M.map(q=>q.dLf),m.dLf,m.medPt?m.medPt[1]:0)*1.05,ymax=Math.max(m.Ff*1.15,.6,(m.ult||0)*1.1,m.medPt?m.medPt[0]*1.15:0);
  const X=v=>pl+v/xmax*(W-pl-pr),Y=v=>H-pb-Math.min(v,ymax)/ymax*(H-pt-pb);let s='';
  for(let i=0;i<=4;i++){const v=ymax*i/4;s+=`<line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${fmt(v,1)}</text>`}
  for(let i=0;i<=4;i++){const v=xmax*i/4;s+=`<text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${fmt(v,0)}</text>`}
  const lab=[];M.forEach(q=>{if(q===m)return;s+=`<polyline class="faint" points="${[[0,0],...q.pts].map(([f,d])=>`${X(d)},${Y(f)}`).join(' ')}"/>`;const e=q.pts[q.pts.length-1];if(e[0]<=ymax)lab.push({x:X(e[1]),y:Y(e[0]),t:String(q.id)})});
  placeLabels(lab,W).forEach(l=>s+=`<text x="${l.lx}" y="${l.ly}" text-anchor="${l.anchor}" style="font-size:9px;opacity:.6">${l.t}</text>`);
  if(m.ult)s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(m.ult)}" y2="${Y(m.ult)}" stroke="var(--ink-2)" stroke-dasharray="3 4"/><text x="${W-pr}" y="${Y(m.ult)-5}" text-anchor="end" style="fill:var(--ink-2)">${fmt(m.ult,1)} kgf: última carga, sem alongamento registrado</text>`;
  const xe=Math.min(m.dLf*1.06,xmax);s+=`<line class="fit" x1="${X(0)}" y1="${Y(0)}" x2="${X(xe)}" y2="${Y(m.K*xe)}"/>`;
  if(m.medPt){const[mf,md]=m.medPt;s+=`<rect x="${X(md)-6}" y="${Y(mf)-6}" width="12" height="12" transform="rotate(45 ${X(md)} ${Y(mf)})" fill="var(--ink)"><title>medido pelo professor</title></rect><text x="${X(md)-10}" y="${Y(mf)-10}" text-anchor="end" class="idl">medido</text>`}
  s+=`<polyline class="cur"${m.prev?' stroke-dasharray="7 5"':''} points="${[[0,0],...m.pts].map(([f,d])=>`${X(d)},${Y(f)}`).join(' ')}"/>`;
  m.pts.forEach(([f,d])=>s+=`<circle class="pt" cx="${X(d)}" cy="${Y(f)}" r="3"><title>${fmt(f,3)} kgf, ${fmt(d,2)} mm</title></circle>`);
  const e=m.pts[m.pts.length-1];s+=`<text class="idl" x="${X(e[1])+6}" y="${Y(e[0])-6}" style="fill:var(--red)">${m.lab||m.id}${m.ult?' (plastificação)':''}</text>`;
  s+=`<circle class="live" cx="${X(dlAt(m,F))}" cy="${Y(F)}" r="5.5"/>`;
  s+=`<line class="ax" x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}"/><line class="ax" x1="${pl}" x2="${pl}" y1="${pt}" y2="${H-pb}"/><text x="${W-pr}" y="${H-4}" text-anchor="end">alongamento (mm)</text><text x="${pl}" y="${pt-3}">carga (kgf)</text>`;
  $('curve').innerHTML=s}
function setLoad(F){const m=cur,dl=dlAt(m,F),fr=F/m.Ff;$('loadV').textContent=fmt(F,3)+' kgf';$('rDL').textContent=fmt(dl,1);$('rDu').textContent=fmt(dl/m.dLf*m.duct,1);
  rig.tint(fr);rig.show(m.geo,dl,null);curveSVG(m,F);$('rigFlag').textContent=m.flag||(SEM_QUEBRA.has(m.id)?'Plastificou sem quebrar':'Falha');$('rigFlag').classList.toggle('on',fr>=.999)}
function select(m){cur=m;stopAnim();$('pick').value=m.id;
  $('rigTitle').textContent=m.titulo||'Mola '+m.id;$('rFl').textContent=m.fl||'Força na falha';
  $('rigSub').innerHTML=`<span class="tag ${ORIG(m)}">${m.rotulo}</span>`;
  $('rK').textContent=fmt(m.K,4);$('rC').textContent=fmt(m.C,2);$('rF').textContent=fmt(m.Ff,3);$('rM').textContent=fmt(m.m,1);
  const av=[];['A','forca','m','C'].forEach(s=>{const mot=(E.exclusoes[s]||{})[m.id];if(mot)av.push(mot)});
  if(m.aviso)av.push(m.aviso);const w=$('rWarn');w.hidden=!av.length;w.textContent=av.length?(m.aviso?'':'Observação: ')+[...new Set(av)].join('; ')+(m.aviso?'':'.'):'';
  rig.box=extent(m.geo,m.dLf);rig.fit();$('loadR').value=0;setLoad(0);
  document.querySelectorAll('.thumb').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id==m.id))}
function stopAnim(){if(anim){cancelAnimationFrame(anim);anim=null}}
$('loadR').oninput=e=>{stopAnim();setLoad(cur.Ff*e.target.value/1000)};
$('play').onclick=()=>{stopAnim();const t0=performance.now(),T=4200;
  const st=t=>{const k=Math.min(1,(t-t0)/T);$('loadR').value=Math.round(k*1000);setLoad(cur.Ff*k);anim=k<1?requestAnimationFrame(st):null};anim=requestAnimationFrame(st)};
select(M[0]);

const NOME_SAIDA={K:'rigidez',A:'dutilidade',forca:'força',m:'massa',C:'comprimento'};
const lista=ids=>ids.length>1?ids.slice(0,-1).join(', ')+' e '+ids[ids.length-1]:ids.join('');
/* ===== 4.1 e 4.2 retas, correlação e candidatos ===== */
const erroTxt=e=>fmt(e*100,e>=.3?0:1)+'%';        // como no relatório: 170%, 40%, 9,3%, 23,0%
const nm=(v,d=2)=>(v<0?'−':'')+fmt(Math.abs(v),d);  // número com menos tipográfico, sem "+"
const sig3=v=>{const s=(+v).toPrecision(3);return(+s<1?s:String(+s)).replace('.',',')};
/* lê "K = 136,6 · h^2,75 · L^0,09" (texto gerado pelo programa) em {h:2.75, L:0.09} */
const expoentesDe=f=>Object.fromEntries([...f.matchAll(/(\w+)\^(-?[\d,]+)/g)].map(([,k,e])=>[k,+e.replace(',','.')]));
const cand=(s,v)=>E.candidatos.find(c=>c.saida===s&&c.variaveis===v);
const corr=Object.fromEntries(E.correlacoes_ln.map(c=>[c.variavel,c]));
const zDe=(lista,id)=>lista.find(r=>r.ID===id);
Object.assign(V,{
  r2Ind:fmt(E.retas[1].R2,3),erroInd:erroTxt(E.retas[1].erro_validacao),nA20:MOD.A.residuos_antes.length,
  rEsbK:sgn(corr.esbeltez.K,2),rLK:sgn(corr.L.K,2),rhK:sgn(corr.h.K,2),rEsbA:sgn(corr.esbeltez.A,2),rLA:sgn(corr.L.A,2),rhA:sgn(corr.h.A,2),
  expL5:fmt(expoentesDe(cand('K','h, t, L, n, Ltot').formula).L,2),erroKmassa:erroTxt(cand('K','h, L, m').erro_validacao),
  erroAesbn:pct(cand('A','esbeltez, n').erro_validacao),erroAesb:pct(cand('A','esbeltez').erro_validacao),
  erroA5:pct(cand('A','h, t, L, n, Ltot').erro_validacao,0),erroAaula:pct(cand('A','h, L, m').erro_validacao),
  expAh:sgn(expoentesDe(cand('A','h, Ltot').formula).h,2),expALtot:sgn(expoentesDe(cand('A','h, Ltot').formula).Ltot,2),
});

/* Tabela 1: coeficientes com 3 algarismos significativos, como no relatório */
$('retaT').innerHTML=`<thead><tr><th>Modelo</th><th>R²</th><th>Erro de validação</th><th>Fórmula</th></tr></thead><tbody>`+
  E.retas.map(r=>{const[a,b]=[...r.formula.matchAll(/[\d,]+(?= ·)|(?<=\+ )[\d,]+/g)].map(x=>+x[0].replace(',','.')),
    x=r.variaveis.endsWith('indice_rigidez')?'índice':'t';
    return`<tr><td>K = a·${x} + b${x==='índice'?' (etapa 1)':''}</td><td>${fmt(r.R2,3)}</td><td>${erroTxt(r.erro_validacao)}</td><td>K = ${sig3(a)}·${x} + ${sig3(b)}</td></tr>`}).join('')+'</tbody>';

/* Tabela 2 como mapa de calor; |r| ≥ 0,70 em cor cheia */
(function(){const W=420,H=300,pl=150,pt=30,cw=(W-pl-10)/2,rh=(H-pt-4)/E.correlacoes_ln.length,
  NOME={h:'h',t:'t',L:'L',n:'n',Ltot:'Ltot',C:'C',m:'m',esbeltez:'Esbeltez Ltot/h'};
  let s=['ln K','ln A'].map((t,j)=>`<text x="${pl+cw*j+cw/2}" y="${pt-10}" text-anchor="middle" style="font-size:13px;fill:var(--ink);font-weight:800">${t}</text>`).join('');
  E.correlacoes_ln.forEach((c,i)=>{const y=pt+i*rh;
    s+=`<text x="${pl-12}" y="${y+rh/2+4}" text-anchor="end" style="font-size:12.5px;fill:var(--ink);font-weight:700;font-style:${c.variavel==='esbeltez'?'normal':'italic'}">${NOME[c.variavel]}</text>`;
    ['K','A'].forEach((k,j)=>{const r=c[k],forte=Math.abs(r)>=.7,cor=r<0?'#3f4b5e':'#2f5bea';
      s+=`<g class="a-fade" style="--i:${i*2+j}"><rect x="${pl+cw*j+3}" y="${y+2}" width="${cw-6}" height="${rh-4}" rx="7" fill="${cor}" fill-opacity="${forte?1:.07+Math.abs(r)*.3}"${forte?'':` stroke="${cor}" stroke-opacity=".25"`}><title>ln ${NOME[c.variavel]} × ln ${k}: r = ${fmt(r,3)}</title></rect>
        <text x="${pl+cw*j+cw/2}" y="${y+rh/2+5}" text-anchor="middle" style="font-size:14px;font-weight:800;fill:${forte?'#fff':'var(--ink)'}">${sgn(r,2)}</text></g>`})});
  $('corrHeat').innerHTML=s})();

/* Tabelas 3 e 4 como barras do erro de validação, na ordem do relatório */
function candChart(id,saida,linhas){const W=560,pl=198,bw=190,rh=56,pt=4,H=pt+linhas.length*rh,mx=Math.max(...linhas.map(([v])=>cand(saida,v).erro_validacao))*1.05,X=e=>e/mx*bw;
  let s='';linhas.forEach(([v,obs],i)=>{const c=cand(saida,v),y=pt+i*rh,esc=obs==='escolhido';
    if(esc)s+=`<rect x="0" y="${y}" width="${W}" height="${rh-4}" rx="10" fill="var(--blue-soft)"/>`;
    s+=`<text x="${pl-10}" y="${y+21}" text-anchor="end" style="font-size:13px;fill:var(--ink);font-weight:800">${v}${v==='h, L, m'?' (aula)':''}</text>
      <text x="${pl-10}" y="${y+38}" text-anchor="end" style="font-size:11px;fill:var(--ink-2)">R² ${fmt(c.R2,3)} · ajust. ${fmt(c.R2_ajustado,3)}</text>
      <rect class="a-bar ${esc?'bp':'bn'}" style="--i:${i}" x="${pl}" y="${y+12}" width="${X(c.erro_validacao)}" height="22" rx="3"/>
      <text class="a-fade" style="--i:${i};font-size:12.5px;fill:var(--ink);font-weight:800" x="${pl+X(c.erro_validacao)+7}" y="${y+28}">${erroTxt(c.erro_validacao)}</text>`;
    if(obs)s+=`<text x="${W-4}" y="${y+28}" text-anchor="end" style="font-size:11px;fill:var(--ink-2);font-weight:${esc?800:600}">${obs}</text>`});
  $(id).setAttribute('viewBox',`0 0 ${W} ${H}`);$(id).innerHTML=s}
candChart('candK','K',[['h, t, n, Ltot','escolhido'],['h, t, L, n, Ltot',`expoente de L = ${V.expL5}`],['h, t, L, n','L no lugar de Ltot'],['h, t, Ltot','sem n'],['h, L, m','com a massa']]);
candChart('candA','A',[['esbeltez, n','escolhido'],['h, Ltot',''],['esbeltez',''],['h, n, Ltot',''],['h, L, m',''],['h, t, L, n, Ltot','variáveis demais']]);

/* ===== 4.3 outliers: boxplot da etapa 1 e resíduo padronizado ===== */
const MET={K:{n:'Rigidez K',u:'kgf/mm',d:4},Ff:{n:'Força na falha',u:'kgf',d:2},duct:{n:'Dutilidade A',u:'%',d:1},dLf:{n:'Alongamento na falha',u:'mm',d:1},m:{n:'Massa',u:'g',d:1}};
const SETS=[['todas',M],...ORIGENS.map(([k,l])=>[l,M.filter(m=>ORIG(m)===k)])];
function drawBox(k,again){const f=MET[k],W=600,H=640,pl=110,pr=14,pt=10,pb=26,all=M.map(m=>m[k]),lo=Math.min(...all),hi=Math.max(...all),pd=(hi-lo)*.06,x0=lo-pd,x1=hi+pd,X=v=>pl+(v-x0)/(x1-x0)*(W-pl-pr);
  let s='';for(let i=0;i<=5;i++){const v=x0+(x1-x0)*i/5;s+=`<line class="gr" x1="${X(v)}" x2="${X(v)}" y1="${pt}" y2="${H-pb}"/><text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${fmt(v,f.d>2?3:f.d)}</text>`}
  const rh=(H-pt-pb)/SETS.length;let di=0;
  SETS.forEach(([nmS,arr],ri)=>{const st=stats(arr.map(m=>m[k])),cy=pt+ri*rh+22,bh=24;
    s+=`<text class="idl" x="${pl-10}" y="${cy+4}" text-anchor="end" style="font-size:12px">${nmS} (${arr.length})</text>`;
    s+=`<g class="a-box" style="--i:${ri}"><line class="wh" x1="${X(st.lo)}" x2="${X(st.q1)}" y1="${cy}" y2="${cy}"/><line class="wh" x1="${X(st.q3)}" x2="${X(st.hi)}" y1="${cy}" y2="${cy}"/><line class="wh" x1="${X(st.lo)}" x2="${X(st.lo)}" y1="${cy-7}" y2="${cy+7}"/><line class="wh" x1="${X(st.hi)}" x2="${X(st.hi)}" y1="${cy-7}" y2="${cy+7}"/>
      <rect class="box" x="${X(st.q1)}" y="${cy-bh/2}" width="${Math.max(1,X(st.q3)-X(st.q1))}" height="${bh}" rx="2"/><line class="med" x1="${X(st.med)}" x2="${X(st.med)}" y1="${cy-bh/2}" y2="${cy+bh/2}"/></g>`;
    const lanes=[];[...arr].sort((a,b)=>a[k]-b[k]).forEach(m=>{const x=X(m[k]);let l=0;while(lanes[l]!=null&&x-lanes[l]<22)l++;lanes[l]=x;const y=cy+bh/2+16+l*17,out=m[k]<st.lo||m[k]>st.hi;
      s+=`<g class="a-dot" style="--i:${di++}"><circle class="d-${ORIG(m)}" cx="${x}" cy="${y}" r="4"${out?' stroke="var(--red)" stroke-width="2"':''}><title>Mola ${m.id}: ${fmt(m[k],f.d)} ${f.u}${out?' (fora do limite do boxplot)':''}</title></circle><text class="idl" x="${x}" y="${y-6}" text-anchor="middle">${m.id}</text></g>`})});
  $('box').innerHTML=s;if(again)replay($('box'))}
seg($('boxSeg'),Object.entries(MET).map(([k,v])=>[k,v.n]),drawBox,'K');

{const rK=MOD.K.residuos_antes,rA=MOD.A.residuos_antes,maxK=rK.reduce((a,b)=>Math.abs(b.residuo_padronizado)>Math.abs(a.residuo_padronizado)?b:a),
  r65=zDe(rA,65),ca=cand('A','esbeltez, n'),ea=expoentesDe(ca.formula);
  Object.assign(V,{maxZKid:maxK.ID,maxZK:sgn(maxK.residuo_padronizado,1),z65:sgn(r65.residuo_padronizado,1),A65real:pct(r65.real,0),A65mod:pct(r65.modelo,0),
    r2Aantes:fmt(ca.R2,3),expEsbAntes:fmt(ea.esbeltez,2),expEsb:fmt(MOD.A.expoentes.esbeltez,2),expNAantes:fmt(ea.n,2),expNA:fmt(MOD.A.expoentes.n,2),
    z73final:fmt(zDe(MOD.A.residuos_final,73).residuo_padronizado,1),nForca:MOD.forca.molas,nMassa:MOD.m.molas,nC:MOD.C.molas});

  /* Figura 2: resíduo padronizado, K à esquerda e A à direita, molas na ordem da Tabela 5 */
  const W=1100,H=420,pw=530,pt=40,pb=50,ids=rK.map(r=>r.ID),Y=z=>pt+(3.5-z)/7*(H-pt-pb);let s='',i=0;
  [['Rigidez K',rK,0],['Dutilidade A',rA,570]].forEach(([tit,lista,x0])=>{const pl=x0+34,X=j=>pl+(j+.5)*(pw-34)/ids.length;
    s+=`<text x="${x0}" y="18" style="font-size:14px;fill:var(--ink);font-weight:800">${tit} (${lista.length} molas)</text>`;
    [-3,-2,-1,0,1,2,3].forEach(z=>s+=`<text x="${pl-8}" y="${Y(z)+4}" text-anchor="end">${sgn(z,0).replace('+0','0').replace('−0','0')}</text>`);
    s+=`<line class="ax" x1="${pl}" x2="${x0+pw}" y1="${Y(0)}" y2="${Y(0)}"/>`;
    [-2,2].forEach(z=>s+=`<line x1="${pl}" x2="${x0+pw}" y1="${Y(z)}" y2="${Y(z)}" stroke="var(--ink-2)" stroke-width="1.4" stroke-dasharray="6 5"/>`);
    ids.forEach((id,j)=>{const r=zDe(lista,id),x=X(j);
      s+=`<text x="${x}" y="${H-pb+16}" text-anchor="end" transform="rotate(-60 ${x} ${H-pb+16})" style="font-size:10px">${id}</text>`;
      if(!r){s+=`<text x="${x}" y="${Y(0)-6}" text-anchor="middle" style="font-size:9px">fora</text>`;return}
      const z=r.residuo_padronizado,fora=Math.abs(z)>2;
      s+=`<g class="a-dot" style="--i:${i++}"><line x1="${x}" x2="${x}" y1="${Y(0)}" y2="${Y(z)}" stroke="${fora?'var(--red)':'#c3ccd9'}" stroke-width="2"/><circle class="d-${ORIG(byId[id])}" cx="${x}" cy="${Y(z)}" r="${fora?7:4.5}"${fora?' stroke="var(--red)" stroke-width="3"':''}><title>Mola ${id}: z = ${sgn(z,2)}</title></circle>${fora?`<text x="${x+12}" y="${Y(z)+5}" style="font-size:12px;fill:var(--ink);font-weight:800">mola ${id}: ${sgn(z,2)}</text>`:''}</g>`})});
  s+=`<text x="${W/2}" y="${H-4}" text-anchor="middle">Mola (ordem da Tabela 5). Azul: nosso grupo · cinza: professor · azul-claro: outros grupos</text>`;
  $('zFig').innerHTML=s;

  /* Tabela 5 */
  const k4=v=>nm(v,4),z2=v=>sgn(v,2);
  $('residT').innerHTML=`<thead><tr><th>ID</th><th>K real</th><th>K modelo</th><th>Res K</th><th>z K</th><th>A real</th><th>A modelo</th><th>Res A</th><th>z A</th></tr></thead><tbody>`+
    rK.map(r=>{const a=zDe(rA,r.ID);return`<tr${a&&Math.abs(a.residuo_padronizado)>2?' class="sel"':''}><td>${r.ID}</td><td>${k4(r.real)}</td><td>${k4(r.modelo)}</td><td>${sgn(r.Res,4)}</td><td>${z2(r.residuo_padronizado)}</td>`+
      (a?`<td>${pct(a.real)}</td><td>${pct(a.modelo)}</td><td>${sgnPct(a.Res)}</td><td>${z2(a.residuo_padronizado)}</td>`:'<td>–</td><td>–</td><td>–</td><td>fora (dado)</td>')+'</tr>'}).join('')+'</tbody>';}

/* ===== 4.4 modelos finais ===== */
const lnForma=(md,saida,nomeVar)=>`ln ${saida} = ${nm(md.ln_alfa,3)} `+Object.entries(md.expoentes).map(([k,e])=>`${e<0?'−':'+'} ${fmt(Math.abs(e),3)}·ln ${nomeVar(k)}`).join(' ');
$('lnK').textContent=lnForma(MOD.K,'K',k=>k);
$('lnA').textContent=lnForma(MOD.A,'A',k=>k==='esbeltez'?'(Ltot/h)':k);
Object.assign(V,{lnAlfaA:nm(MOD.A.ln_alfa,3),alfaA:fmt(MOD.A.alfa,6)});
$('modT').innerHTML=`<thead><tr><th>Saída</th><th>Fórmula</th><th>R²</th><th>Erro valid.</th><th>Molas</th></tr></thead><tbody>`+
  [['Rigidez K','K'],['Dutilidade A','A'],['Força na falha (kgf)','forca'],['Massa (g)','m'],['Comprimento C (mm)','C']].map(([l,k])=>`<tr><td>${l}</td><td>${fmlModelo(MOD[k])}</td><td>${fmt(MOD[k].R2,3)}</td><td>${pct(MOD[k].erro_validacao)}</td><td>${MOD[k].molas}</td></tr>`).join('')+'</tbody>';

/* passo a passo de um modelo de potência: termos do ln somados um a um (usado também na seção 4.6) */
const nb=v=>String(+(+v).toFixed(2)).replace('.',',');
const nb1=v=>Math.abs(v*10-Math.round(v*10))<1e-9?fmt(v,1):nb(v);   // 3 → 3,0; 9,94 → 9,94
function termos(md,mola){return[{lab:'ln α',val:md.ln_alfa},...Object.entries(md.expoentes).map(([k,e])=>{const x=k==='esbeltez'?mola.Ltot/mola.h:mola[k];
  return{lab:`${fmt(e,3).replace('-','−')}·ln ${k==='esbeltez'?'(Ltot/h)':k}`,val:e*Math.log(x)}})]}
const somaTxt=ts=>ts.map((t,i)=>i?`${t.val<0?'−':'+'} ${fmt(Math.abs(t.val),3)}`:nm(t.val,3)).join(' ');
function cascata(svg,ts,saida){const W=420,pl=118,pr=56,pt=6,rh=28,H=pt+(ts.length+1)*rh+20;let acc=0;const pos=ts.map(t=>{const a=acc;acc+=t.val;return[a,acc]});
  const all=[0,...pos.flat()],lo=Math.min(...all),hi=Math.max(...all),pd=(hi-lo)*.04,X=v=>pl+(v-lo+pd)/(hi-lo+2*pd)*(W-pl-pr);
  let s=`<line class="ax" x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${H-20}"/>`;
  ts.forEach((t,i)=>{const[a,b]=pos[i],y=pt+i*rh;
    s+=`<text x="${pl-8}" y="${y+18}" text-anchor="end" style="font-size:11.5px;fill:var(--ink-2)">${t.lab}</text>
      <rect class="a-fade ${t.val<0?'bn':'bp'}" style="--i:${i}" x="${Math.min(X(a),X(b))}" y="${y+5}" width="${Math.max(1.5,Math.abs(X(b)-X(a)))}" height="18" rx="2"/>
      <text class="a-fade" style="--i:${i};font-size:11px;fill:var(--ink);font-weight:700" x="${Math.max(X(a),X(b))+5}" y="${y+18}">${sgn(t.val,3)}</text>`;
    if(i<ts.length-1)s+=`<line x1="${X(b)}" x2="${X(b)}" y1="${y+23}" y2="${y+rh+5}" stroke="#9aa6b8" stroke-dasharray="2 2"/>`});
  const y=pt+ts.length*rh;
  s+=`<text x="${pl-8}" y="${y+18}" text-anchor="end" style="font-size:12px;fill:var(--ink);font-weight:800">ln ${saida}</text><circle class="a-fade" style="--i:${ts.length}" cx="${X(acc)}" cy="${y+14}" r="6" fill="var(--red)"/><text class="a-fade" style="--i:${ts.length};font-size:12px;fill:var(--ink);font-weight:800" x="${X(acc)+(acc<(lo+hi)/2?11:-11)}" y="${y+18}" text-anchor="${acc<(lo+hi)/2?'start':'end'}">${nm(acc,3)}</text>`;
  [Math.ceil(lo),0,Math.floor(hi)].filter((v,i,a)=>a.indexOf(v)===i).forEach(v=>s+=`<text x="${X(v)}" y="${H-4}" text-anchor="middle">${nm(v,0)}</text>`);
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.innerHTML=s;return acc}
{const m=byId[107],tK=termos(MOD.K,m),tA=termos(MOD.A,m),lk=cascata($('cas107'),tK,'K'),la=tA.reduce((s,t)=>s+t.val,0),Kp=Math.exp(lk),Ap=Math.exp(la);
  Object.assign(V,{h107:nb(m.h),t107:nb(m.t),n107:m.n,Ltot107:nb(m.Ltot)});
  $('ex107K').innerHTML=`ln K = ${somaTxt(tK)} = <b>${nm(lk,3)}</b>, logo K = e<sup>${nm(lk,3)}</sup> = <b>${fmt(Kp,3)} kgf/mm</b>, contra ${fmt(m.K,3)} medido (diferença de ${pct(Math.abs(dif(Kp,m.K)))}).`;
  $('ex107A').innerHTML=`Para a dutilidade, ln A = ${somaTxt(tA)} = ${nm(la,3)}, logo A = <b>${fmt(Ap,3)}</b>, contra ${fmt(m.A,3)} medido (${pct(Math.abs(dif(Ap,m.A)))}).`;}

/* gráfico log × log de real × previsto (Figuras 3 e 4) */
function logXY(svg,pts,o){const W=+svg.viewBox.baseVal.width,H=+svg.viewBox.baseVal.height,pl=46,pr=12,pt=14,pb=40,L=Math.log10,
  lo=L(o.lo),hi=L(o.hi),X=v=>pl+(L(v)-lo)/(hi-lo)*(W-pl-pr),Y=v=>H-pb-(L(v)-lo)/(hi-lo)*(H-pt-pb);
  let s=`<rect x="${pl}" y="${pt}" width="${W-pl-pr}" height="${H-pt-pb}" fill="none" stroke="#e1e6ee"/>`;
  o.ticks.forEach(v=>s+=`<line class="gr" x1="${X(v)}" x2="${X(v)}" y1="${pt}" y2="${H-pb}"/><line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${X(v)}" y="${H-pb+14}" text-anchor="middle">${o.tf(v)}</text><text x="${pl-5}" y="${Y(v)+4}" text-anchor="end">${o.tf(v)}</text>`);
  s+=`<line x1="${X(o.lo)}" y1="${Y(o.lo)}" x2="${X(o.hi)}" y2="${Y(o.hi)}" stroke="var(--ink-2)" stroke-width="1.3" stroke-dasharray="5 4"/>`;
  const lab=pts.filter(p=>p.lab).map(p=>({x:X(p.x),y:Y(p.y),t:p.lab}));placeLabels(lab,W);
  pts.forEach((p,i)=>s+=`<circle class="a-dot ${p.cls}" style="--i:${i}" cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.r||4.5}"${p.cls==='oco'?'':' stroke="#fff" stroke-width="1"'}><title>${p.tit}</title></circle>`);
  lab.forEach(l=>s+=`<text class="a-fade" style="font-size:11px;fill:var(--ink);font-weight:800" x="${l.lx}" y="${l.ly}" text-anchor="${l.anchor}">${l.t}</text>`);
  s+=`<text x="${(pl+W-pr)/2}" y="${H-6}" text-anchor="middle" style="fill:var(--ink-2)">${o.xl}</text><text x="${pl}" y="${pt-4}" style="fill:var(--ink-2)">${o.yl}</text>`;
  svg.innerHTML=s}
const tK=v=>String(v).replace('.',','),tA=v=>fmt(v*100,0)+'%';
logXY($('fig3K'),MOD.K.residuos_final.map(r=>({x:r.real,y:r.modelo,cls:'d-'+ORIG(byId[r.ID]),tit:`Mola ${r.ID}: real ${fmt(r.real,4)}, modelo ${fmt(r.modelo,4)}`})),
  {lo:.006,hi:.25,ticks:[.01,.02,.05,.1,.2],tf:tK,xl:'K real (kgf/mm)',yl:'K do modelo'});
logXY($('fig3A'),MOD.A.residuos_final.map(r=>({x:r.real,y:r.modelo,cls:'d-'+ORIG(byId[r.ID]),tit:`Mola ${r.ID}: real ${pct(r.real)}, modelo ${pct(r.modelo)}`})),
  {lo:.17,hi:1,ticks:[.2,.3,.5,.7,1],tf:tA,xl:'A real',yl:'A do modelo'});

/* expoentes da rigidez com o intervalo de confiança de 95% */
(function(){const T={t:1,h:3,n:-1,Ltot:-3},IC=E.intervalo_expoentes.K,L=Object.entries(MOD.K.expoentes),W=540,H=190,pl=60,pr=20,pt=8,pb=22,X=v=>pl+(v+3.5)/7*(W-pl-pr),bh=(H-pt-pb)/L.length;
  let s=`<line class="ax" x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${H-pb}"/>`;[-3,-2,-1,0,1,2,3].forEach(v=>s+=`<text x="${X(v)}" y="${H-6}" text-anchor="middle">${nm(v,0)}</text>`);
  L.forEach(([par,e],i)=>{const y=pt+i*bh,cy=y+bh/2,[a,b]=IC[par],th=T[par];
    s+=`<text x="${pl-10}" y="${cy+5}" text-anchor="end" style="font-style:italic;font-weight:700;font-size:14px;fill:var(--ink)">${par}</text>`;
    s+=`<rect class="a-bar ${e<0?'neg bn':'bp'}" style="--i:${i}" x="${Math.min(X(0),X(e))}" y="${y+bh*.24}" width="${Math.abs(X(e)-X(0))}" height="${bh*.52}" rx="2"/>`;
    s+=`<g class="a-fade" style="--i:${i}"><line x1="${X(a)}" x2="${X(b)}" y1="${cy}" y2="${cy}" stroke="var(--ink)" stroke-width="1.6"/><line x1="${X(a)}" x2="${X(a)}" y1="${cy-6}" y2="${cy+6}" stroke="var(--ink)" stroke-width="1.6"/><line x1="${X(b)}" x2="${X(b)}" y1="${cy-6}" y2="${cy+6}" stroke="var(--ink)" stroke-width="1.6"/>
      <line style="stroke:var(--red);stroke-width:3" x1="${X(th)}" x2="${X(th)}" y1="${y+2}" y2="${y+bh-2}"/>
      <text x="${e<0?X(0)+8:X(0)-8}" y="${cy+4}" text-anchor="${e<0?'start':'end'}">${nm(e,2)} (IC ${nm(a,2)} a ${nm(b,2)}; teoria ${nm(th,0)})</text></g>`});
  $('elast').innerHTML=s})();

function pairSVG(pairs){const ids=pairs.flatMap(q=>q.slice(0,2)),W=360,pl=118,pr=64,mx=Math.max(...ids.map(id=>byId[id].K)),X=v=>v/mx*(W-pl-pr);
  let s='',y=4;pairs.forEach(([a,b,p],pi)=>{[a,b].forEach((id,j)=>{const m=byId[id];s+=`<text x="${pl-8}" y="${y+15}" text-anchor="end" style="font-size:12px;fill:var(--ink-2)">Mola ${id} (${p} = ${fmt(m[p],2)})</text><rect class="a-bar ${j?'bp':'bn'}" style="--i:${pi*2+j}" x="${pl}" y="${y+3}" width="${X(m.K)}" height="17" rx="2"/><text class="a-fade" style="--i:${pi*2+j}" x="${pl+X(m.K)+6}" y="${y+16}">K ${fmt(m.K,4)}</text>`;y+=24});y+=6});
  return`<svg class="chart" viewBox="0 0 ${W} ${y}" role="img" aria-label="Rigidez de dois pares de molas que só mudam a altura">${s}</svg>`}
$('pares').innerHTML=pairSVG([[101,107,'t'],[37,42,'t']]);
{const r=(a,b,k)=>fmt(byId[a][k]/byId[b][k],2),ic=E.intervalo_expoentes.A.n;
  Object.assign(V,{rt107:r(107,101,'t'),rK107:r(107,101,'K'),rt42:r(42,37,'t'),rK42:r(42,37,'K'),
    A107:pct(byId[107].A),A101:pct(byId[101].A),A42:pct(byId[42].A),A37:pct(byId[37].A),icAn:`${nm(ic[0],2)} a ${nm(ic[1],2)}`});}

/* ===== 4.5 validação e superajuste ===== */
{const D=Object.fromEntries(E.diagnostico.map(d=>[d.saida,d])),dK=D.K,T=E.teste_outros_grupos,[v4,v7]=E.teste_mais_variaveis,m17=E.modelos_17.K,Ks=M.map(m=>m.K);
  $('t7').innerHTML=`<thead><tr><th>Saída</th><th>Erro no ajuste</th><th>Erro deixa-uma-fora</th><th>Erro nas ${dK.molas_de_terceiros} novas</th><th>R² ajuste</th><th>R² ${dK.molas_de_terceiros} novas</th></tr></thead><tbody>`+
    [['Rigidez K','K'],['Dutilidade A','A'],['Massa','m']].map(([l,k],i)=>{const d=D[k];return`<tr${i?'':' class="sel"'}><td>${l}</td><td>${pct(d.erro_dentro_do_ajuste)}</td><td>${pct(d.erro_deixando_uma_fora)}</td><td>${pct(d.erro_molas_de_terceiros)}</td><td>${fmt(d.R2_no_ajuste,3)}</td><td>${fmt(d.R2_molas_de_terceiros,3)}</td></tr>`}).join('')+'</tbody>';
  $('antesDepois').innerHTML=`<thead><tr><th>Expoente</th><th>${m17.molas} molas</th><th>${MOD.K.molas} molas</th></tr></thead><tbody>`+
    Object.entries(MOD.K.expoentes).map(([k,e])=>`<tr><td><i>${k}</i></td><td>${nm(m17.expoentes[k],2)}</td><td>${nm(e,2)}</td></tr>`).join('')+'</tbody>';
  Object.assign(V,{erroKajuste17:pct(dK.erro_dentro_do_ajuste),r2K6:fmt(dK.R2_molas_de_terceiros,3),
    errosNovas:lista(T.map(t=>`${sgnPct(t.K_erro,0)} (${t.ID})`)),
    mudancaExp:Object.entries(MOD.K.expoentes).map(([k,e])=>`${k}: ${nm(m17.expoentes[k],2)} → ${nm(e,2)}`).join('; '),
    r2_4var:fmt(v4.R2_ajuste,4),r2_7var:fmt(v7.R2_ajuste,4),erro_7var:pct(v7.erro_6_novas),varK:fmt(Math.max(...Ks)/Math.min(...Ks),0)});
  /* Figura 4: x = K real, y = K previsto pelo modelo das 17 molas */
  logXY($('fig4'),[...E.teste_ajuste_17.map(r=>({x:r.K_real,y:r.K_previsto,cls:'oco',tit:`Mola ${r.ID} (ajuste): real ${fmt(r.K_real,4)}, previsto ${fmt(r.K_previsto,4)}`})),
    ...T.map(t=>({x:t.K_real,y:t.K_previsto,cls:'d-outros',r:6,lab:`${t.ID}: ${sgnPct(t.K_erro,0)}`,tit:`Mola ${t.ID} (${t.origem}): real ${fmt(t.K_real,4)}, previsto ${fmt(t.K_previsto,4)}`}))],
    {lo:.006,hi:.25,ticks:[.01,.02,.05,.1,.2],tf:tK,xl:'K real (kgf/mm)',yl:`K previsto pelo modelo das ${m17.molas} molas`});}

/* ===== 4.6 mola com K = 0,075 kgf/mm ===== */
const IND=E.busca.primeira,ENT=E.escolhida,ENS=E.entregue,LIM10=E.limite_10;
/* previsão de qualquer saída por um modelo de potência (mesma conta do programa) */
const prever=(md,g)=>md.alfa*Object.entries(md.expoentes).reduce((p,[k,e])=>p*Math.pow(k==='esbeltez'?g.Ltot/g.h:g[k],e),1);
const intervalo=(o,k,f)=>`${f(o[k+'_previsto'])} (${f(o[k+'_min'])} a ${f(o[k+'_max'])})`;
{const med=ENS.medido,imp=ENS.como_impressa,hs=[...new Set(M.map(m=>m.h))].sort((a,b)=>a-b).map(h=>fmt(h,1));
  Object.assign(V,{
    esb10:fmt(LIM10.esbeltez_para_10[IND.n],0),Lmin:fmt(E.limites.L[0],0),esbMinDes:fmt(LIM10.menor_esbeltez_desenho,0),hMax:fmt(E.limites.h[1],0),tMin:fmt(E.limites.t[0],1),
    minAlim:'cerca de '+pct(LIM10.menor_A_limites.A,0),minAlim0:pct(LIM10.menor_A_limites.A,0),esbMinAlim:fmt(LIM10.menor_A_limites.esbeltez,0),
    minAfaixa:'cerca de '+pct(LIM10.menor_A_faixa_ensaiada,0),minAfaixa0:pct(LIM10.menor_A_faixa_ensaiada,0),
    indh:fmt(IND.h,1),indt:fmt(IND.t,2),indn:IND.n,indLtot:nb(IND.Ltot),enth:fmt(ENT.h,1),entT:fmt(ENT.t,1),entLtot:nb(ENT.Ltot),
    t101:fmt(byId[101].t,2),Ltot101:nb(byId[101].Ltot),dlInd:fmt(IND.A*IND.C,0),FInd:fmt(IND.forca,1),
    AentPrev:pct(ENT.A_previsto),AindPrev:pct(IND.A),FentPrev:fmt(ENT.forca_previsto,2),FindPrev:fmt(IND.forca,2),maisLeve:pct(1-IND.m/ENT.m_previsto,0),
    hsEnsaiados:lista(hs.map(String)).replace(/ e (?=[^e]*$)/,' ou '),
    emh:fmt(ENS.medidas.h,2),emt:fmt(ENS.medidas.t,2),emn:ENS.medidas.n,emL:fmt(ENS.medidas.L,2),emLtot:nb(ENS.medidas.Ltot),emC:fmt(ENS.medidas.C,2),emm:fmt(ENS.medidas.m,1),
    emdh:fmt(ENS.medidas.h-ENT.h,2),difKalvoAbs:pct(Math.abs(dif(med.K,E.alvo.K))),Kreta:fmt(ENS.K_reta_origem,3),
    difRetaPrev:pct(dif(ENS.K_reta_origem,ENT.K_previsto)),difMediaReta:pct(dif(ENS.K_reta_origem,med.K)),maxDifMediaReta:pct(E.maior_dif_media_reta.valor),
    FentMed:fmt(med.forca,3),dlEnt:fmt(ENS.pts[ENS.pts.length-1][1],2),ultimaCarga:fmt(ENS.ultima_carga_sem_alongamento,1),
    impT:fmt(imp.t,2),impLtot:nb(imp.Ltot),impK:fmt(imp.K_previsto,3),impDif:sgnPct(dif(med.K,imp.K_previsto)),impMin:fmt(imp.K_min,3),impMax:fmt(imp.K_max,3)});}

/* dutilidade prevista × esbeltez: por que 10% não é alcançável */
(function(){const W=560,H=360,pl=48,pr=16,pt=16,pb=40,x0=4,x1=30,y1=1,X=v=>pl+(v-x0)/(x1-x0)*(W-pl-pr),Y=v=>H-pb-v/y1*(H-pt-pb),md=MOD.A;
  const Ae=(esb,n)=>md.alfa*Math.pow(esb,md.expoentes.esbeltez)*Math.pow(n,md.expoentes.n);let s='';
  s+=`<rect x="${X(x0)}" y="${pt}" width="${X(LIM10.menor_esbeltez_desenho)-X(x0)}" height="${H-pt-pb}" fill="#eef1f6"/>`;
  s+=`<text x="${X(x0)+8}" y="${pt+16}" style="fill:var(--ink-2)">fora do desenho</text><text x="${X(x0)+8}" y="${pt+30}" style="fill:var(--ink-2)">(esbeltez &lt; ${fmt(LIM10.menor_esbeltez_desenho,0)})</text>`;
  for(let v=0;v<=1.001;v+=.2)s+=`<line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${fmt(v*100,0)}%</text>`;
  [5,10,15,20,25,30].forEach(v=>s+=`<text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${v}</text>`);
  s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(E.alvo.A)}" y2="${Y(E.alvo.A)}" stroke="var(--red)" stroke-width="2" stroke-dasharray="7 5"/><text x="${W-pr}" y="${Y(E.alvo.A)-7}" text-anchor="end" style="fill:var(--ink);font-weight:800">alvo ${pct(E.alvo.A,0)}</text>`;
  [3,4,5].forEach((n,i)=>{const pts=[];for(let e=x0;e<=x1;e+=.25)pts.push(`${X(e)},${Y(Math.min(Ae(e,n),y1))}`);
    s+=`<polyline class="a-line" style="--i:${i}" points="${pts.join(' ')}" fill="none" stroke="${['#93a9f5','#2f5bea','#1b3a9e'][i]}" stroke-width="2.2"/><text x="${X(x1)-4}" y="${Y(Math.min(Ae(x1,n),y1))+(i===2?-8:14)}" text-anchor="end" style="fill:var(--ink-2);font-weight:700">n = ${n}</text>`});
  const e10=LIM10.esbeltez_para_10[IND.n];
  s+=`<line x1="${X(e10)}" x2="${X(e10)}" y1="${Y(E.alvo.A)}" y2="${H-pb}" stroke="var(--ink)" stroke-width="1.5"/><circle cx="${X(e10)}" cy="${Y(E.alvo.A)}" r="5" fill="var(--red)"/><text x="${X(e10)+8}" y="${Y(E.alvo.A)+20}" style="fill:var(--ink);font-weight:700">10% pediria ≈ ${fmt(e10,0)}</text>`;
  MOD.A.residuos_final.forEach((r,i)=>{const m=byId[r.ID];s+=`<circle class="a-dot d-${ORIG(m)}" style="--i:${i}" cx="${X(m.esb)}" cy="${Y(m.A)}" r="4" fill-opacity=".75"><title>Mola ${m.id}: esbeltez ${fmt(m.esb,1)}, A ${pct(m.A)}</title></circle>`});
  const mn=LIM10.menor_A_limites;
  s+=`<circle cx="${X(mn.esbeltez)}" cy="${Y(mn.A)}" r="6" fill="#fff" stroke="var(--red)" stroke-width="2.5"/><text x="${X(mn.esbeltez)+9}" y="${Y(mn.A)+18}" style="fill:var(--ink);font-weight:800">menor nos limites: ${pct(mn.A)}</text>`;
  s+=`<line class="ax" x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}"/><text x="${(pl+W-pr)/2}" y="${H-6}" text-anchor="middle" style="fill:var(--ink-2)">esbeltez Ltot/h</text><text x="${pl}" y="${pt-4}" style="fill:var(--ink-2)">dutilidade A</text>`;
  $('esbChart').innerHTML=s})();

/* dispersão das geometrias aprovadas: massa × dutilidade */
(function(){const W=560,H=360,pl=48,pr=16,pt=16,pb=40,ap=E.busca.aprovadas,xs=ap.map(a=>a.m),x0=0,x1=Math.ceil(Math.max(...xs,ENT.m_previsto)/5)*5,y1=Math.ceil(Math.max(...ap.map(a=>a.A))*10)/10,
  X=v=>pl+(v-x0)/(x1-x0)*(W-pl-pr),Y=v=>H-pb-v/y1*(H-pt-pb);let s='';
  for(let v=0;v<=y1+1e-9;v+=.1)s+=`<line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${fmt(v*100,0)}%</text>`;
  for(let v=0;v<=x1;v+=5)s+=`<text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${v}</text>`;
  s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(E.alvo.A)}" y2="${Y(E.alvo.A)}" stroke="var(--red)" stroke-width="2" stroke-dasharray="7 5"/><text x="${W-pr}" y="${Y(E.alvo.A)-7}" text-anchor="end" style="fill:var(--ink);font-weight:800">alvo ${pct(E.alvo.A,0)}</text>`;
  s+=`<g class="a-fade">`+ap.map(a=>`<circle cx="${X(a.m).toFixed(1)}" cy="${Y(a.A).toFixed(1)}" r="2.2" fill="#8a97ab" fill-opacity=".45"/>`).join('')+'</g>';
  [[IND.m,IND.A,'indicada pelo modelo','var(--blue)',1],[ENT.m_previsto,ENT.A_previsto,'entregue','var(--red)',-1]].forEach(([m,A,t,c,v],i)=>
    s+=`<g class="a-fade" style="--i:${i+2}"><circle cx="${X(m)}" cy="${Y(A)}" r="7" fill="${c}" stroke="#fff" stroke-width="2"><title>${t}: ${fmt(m,1)} g, ${pct(A)}</title></circle><line x1="${X(m)}" x2="${X(m)+24}" y1="${Y(A)}" y2="${Y(A)+v*(i?60:34)}" stroke="${c}"/><text x="${X(m)+28}" y="${Y(A)+v*(i?60:34)+(v>0?12:-4)}" text-anchor="start" style="fill:var(--ink);font-weight:800;font-size:12px">${t} (${fmt(m,1)} g; ${pct(A)})</text></g>`);
  s+=`<line class="ax" x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}"/><text x="${(pl+W-pr)/2}" y="${H-6}" text-anchor="middle" style="fill:var(--ink-2)">massa prevista (g)</text><text x="${pl}" y="${pt-4}" style="fill:var(--ink-2)">dutilidade prevista</text>`;
  $('buscaChart').innerHTML=s})();

/* Tabela 8 e barras de intervalo lado a lado */
{const L=[['h','h',v=>fmt(v,1)+' mm',v=>fmt(v,1)+' mm'],['t','t',v=>fmt(v,2)+' mm',v=>fmt(v,1)+' mm'],['n','n',v=>v,v=>v],['L','L',v=>fmt(v,1)+' mm',v=>fmt(v,1)+' mm'],['Ltot','Ltot',v=>nb(v)+' mm',v=>nb(v)+' mm']];
  const C=o=>'≈ '+fmt(o.C_previsto,0)+' mm',k3=v=>fmt(v,3),p0=v=>pct(v,0),f1=v=>fmt(v,1);
  const P=[['K','Rigidez K prevista',o=>`${k3(o.K_previsto)} kgf/mm (${k3(o.K_min)} a ${k3(o.K_max)})`],['A','Dutilidade A prevista',o=>`${p0(o.A_previsto)} (${p0(o.A_min)} a ${p0(o.A_max)})`],
    ['forca','Força na falha prevista',o=>`${f1(o.forca_previsto)} kgf (${f1(o.forca_min)} a ${f1(o.forca_max)})`],['m','Massa prevista',o=>`${f1(o.m_previsto)} g (${f1(o.m_min)} a ${f1(o.m_max)})`]];
  $('t8').innerHTML=`<thead><tr><th>Medida</th><th>Indicada pelo modelo</th><th>Entregue</th></tr></thead><tbody>`+
    L.map(([k,l,fi,fe])=>`<tr><td>${l}</td><td>${fi(IND[k])}</td><td>${fe(ENT[k])}</td></tr>`).join('')+`<tr><td>C</td><td>${C(IND)}</td><td>${C(ENT)}</td></tr>`+
    P.map(([k,l,f])=>`<tr><td>${l}</td><td>${f(IND)}</td><td>${f(ENT)}</td></tr>`).join('')+'</tbody>';
  /* quatro painéis; em cada um, indicada (azul) e entregue (escuro) com o intervalo */
  const W=520,ph=78,pl=150,pr=70;let s='';
  [['K','Rigidez K (kgf/mm)',k3],['A','Dutilidade A',v=>pct(v,0)],['forca','Força na falha (kgf)',f1],['m','Massa (g)',f1]].forEach(([k,t,f],i)=>{
    const lo=Math.min(IND[k+'_min'],ENT[k+'_min']),hi=Math.max(IND[k+'_max'],ENT[k+'_max']),pd=(hi-lo)*.08,X=v=>pl+(v-lo+pd)/(hi-lo+2*pd)*(W-pl-pr),y0=i*ph+4;
    s+=`<text x="0" y="${y0+14}" style="font-size:12px;fill:var(--ink);font-weight:800">${t}</text>`;
    [['indicada',IND,'var(--blue)'],['entregue',ENT,'var(--red)']].forEach(([n,o,c],j)=>{const y=y0+28+j*22;
      s+=`<text x="${pl-10}" y="${y+4}" text-anchor="end" style="font-size:11.5px;fill:var(--ink-2)">${n}</text>
        <g class="a-fade" style="--i:${i*2+j}"><line x1="${X(o[k+'_min'])}" x2="${X(o[k+'_max'])}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="6" stroke-opacity=".3" stroke-linecap="round"/>
        <circle cx="${X(o[k+'_previsto'])}" cy="${y}" r="5.5" fill="${c}"/><text x="${X(o[k+'_max'])+8}" y="${y+4}" style="font-size:11px;fill:var(--ink);font-weight:700">${f(o[k+'_previsto'])}</text></g>`})});
  $('t8bars').setAttribute('viewBox',`0 0 ${W} ${4*ph+6}`);$('t8bars').innerHTML=s;}

/* calculadora passo a passo */
const CALC=[['ind','Mola indicada pelo modelo',{...IND,K_previsto:IND.K,A_previsto:IND.A}],['ent','Mola entregue',{...ENT,medido:ENS.medido}],
  ...E.pedidas.map((p,i)=>['p'+i,p.mola+' (proposta pelo professor)',p]),
  ...[...M].sort((a,b)=>a.id-b.id).map(m=>['m'+m.id,`Mola ${m.id} (${m.rotulo})`,{...m,medido:{K:m.K,A:m.A}}])];
$('calcPick').innerHTML=`<optgroup label="Molas novas">`+CALC.slice(0,4).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')+`</optgroup><optgroup label="Molas ensaiadas">`+CALC.slice(4).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')+'</optgroup>';
function calc(k){const[,nome,g]=CALC.find(c=>c[0]===k),tK=termos(MOD.K,g),tA=termos(MOD.A,g),lk=cascata($('calcK'),tK,'K'),la=cascata($('calcA'),tA,'A'),Kp=Math.exp(lk),Ap=Math.exp(la),md=g.medido;
  $('calcDims').textContent=`${nome}: h = ${nb1(g.h)} mm, t = ${nb1(g.t)} mm, n = ${g.n}, Ltot = ${nb1(g.Ltot)} mm, esbeltez Ltot/h = ${fmt(g.Ltot/g.h,2)}.`;
  const ic=(s,f)=>g[s+'_min']!=null?` (intervalo de 95%: ${f(g[s+'_min'])} a ${f(g[s+'_max'])})`:'';
  $('calcKtxt').innerHTML=`ln K = ${somaTxt(tK)} = ${nm(lk,3)}, logo <b>K = e<sup>${nm(lk,3)}</sup> = ${fmt(Kp,4)} kgf/mm</b>${ic('K',v=>fmt(v,4))}`+(md?`. Medido: ${fmt(md.K,4)} kgf/mm (${sgnPct(dif(md.K,Kp))}).`:'.');
  $('calcAtxt').innerHTML=`ln A = ${somaTxt(tA)} = ${nm(la,3)}, logo <b>A = ${pct(Ap)}</b>${ic('A',v=>pct(v,0))}`+(md&&md.A!=null?`. Medido: ${pct(md.A,g.mola?2:1)} (${sgn((md.A-Ap)*100,1)} pontos).`:'.');
  /* t isolado para K = 0,075 kgf/mm com o h, n e Ltot desta mola */
  const e=MOD.K.expoentes,base=MOD.K.alfa*Math.pow(g.h,e.h)*Math.pow(g.n,e.n)*Math.pow(g.Ltot,e.Ltot),t=Math.pow(E.alvo.K/base,1/e.t);
  $('tCalc').innerHTML=`Para h = ${nb1(g.h)} mm, n = ${g.n} e Ltot = ${nb1(g.Ltot)} mm , ela dá <b>t = ${fmt(t,2)} mm</b> para K = ${fmt(E.alvo.K,3)} kgf/mm`+(k==='ent'?`, arredondado para ${fmt(ENT.t,1)} mm.`:k==='ind'?'.':` (esta mola tem t = ${nb1(g.t)} mm).`)}
$('tIsolado').innerHTML=`t = [ K<sub>alvo</sub> ÷ (${fmt(MOD.K.alfa,1)} · h<sup>${nm(MOD.K.expoentes.h,2)}</sup> · n<sup>${nm(MOD.K.expoentes.n,2)}</sup> · Ltot<sup>${nm(MOD.K.expoentes.Ltot,2)}</sup>) ]<sup>1/${fmt(MOD.K.expoentes.t,2)}</sup>`;
$('calcPick').onchange=e=>calc(e.target.value);calc('ent');$('calcPick').value='ent';

/* ensaio da mola entregue: pontos, média e reta pela origem */
(function(){const W=520,H=330,pl=46,pr=16,pt=18,pb=40,pts=ENS.pts,ult=ENS.ultima_carga_sem_alongamento,x1=30,y1=4,X=v=>pl+v/x1*(W-pl-pr),Y=v=>H-pb-v/y1*(H-pt-pb),last=pts[pts.length-1];let s='';
  for(let v=0;v<=y1;v++)s+=`<line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${v}</text>`;
  for(let v=0;v<=x1;v+=5)s+=`<text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${v}</text>`;
  s+=`<line x1="${pl}" x2="${W-pr}" y1="${Y(ult)}" y2="${Y(ult)}" stroke="var(--ink-2)" stroke-dasharray="3 4"/><text x="${pl+6}" y="${Y(ult)-6}" style="fill:var(--ink-2);font-weight:700">${fmt(ult,1)} kgf: última carga aplicada, sem alongamento registrado</text>`;
  s+=`<line class="a-fade" x1="${X(0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(ENS.medido.K*x1)}" stroke="var(--blue)" stroke-width="2"/><line class="a-fade" x1="${X(0)}" y1="${Y(0)}" x2="${X(x1)}" y2="${Y(ENS.K_reta_origem*x1)}" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="6 4"/>`;
  s+=`<text x="${X(17)}" y="${Y(ENS.medido.K*17)+20}" text-anchor="start" style="fill:var(--blue);font-weight:800">média: K = ${fmt(ENS.medido.K,4)}</text><text x="${X(14)}" y="${Y(ENS.K_reta_origem*14)-12}" text-anchor="end" style="fill:var(--ink);font-weight:800">reta pela origem: K = ${fmt(ENS.K_reta_origem,3)}</text>`;
  s+=`<polyline class="cur" points="${[[0,0],...pts].map(([f,d])=>`${X(d)},${Y(f)}`).join(' ')}"/>`;
  pts.forEach(([f,d],i)=>s+=`<circle class="a-dot pt" style="--i:${i}" cx="${X(d)}" cy="${Y(f)}" r="${i===pts.length-1?6.5:4}"${i===pts.length-1?' fill="var(--red)"':''}><title>${fmt(f,3)} kgf, ${fmt(d,2)} mm</title></circle>`);
  s+=`<text x="${X(last[1])}" y="${Y(last[0])-16}" text-anchor="end" style="fill:var(--ink);font-weight:800">plastificação: ${fmt(last[0],3)} kgf, ${fmt(last[1],2)} mm</text>`;
  s+=`<line class="ax" x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}"/><text x="${(pl+W-pr)/2}" y="${H-6}" text-anchor="middle" style="fill:var(--ink-2)">alongamento (mm)</text><text x="${pl}" y="${pt-5}" style="fill:var(--ink-2)">carga (kgf)</text>`;
  $('entChart').innerHTML=s})();
$('t9').innerHTML=`<thead><tr><th>Ponto</th><th>Carga (kgf)</th><th>Alongamento (mm)</th><th>Carga ÷ alongamento (kgf/mm)</th></tr></thead><tbody>`+
  ENS.pts.map(([f,d],i)=>`<tr><td>${i+1}${i===ENS.pts.length-1?' (plastificação)':''}</td><td>${fmt(f,3)}</td><td>${fmt(d,2)}</td><td>${fmt(f/d,4)}</td></tr>`).join('')+
  `<tr><td>${ENS.pts.length+1} (última carga aplicada)</td><td>${fmt(ENS.ultima_carga_sem_alongamento,3)}</td><td>-</td><td>-</td></tr><tr class="sel"><td>Rigidez K (média dos pontos 1 a ${ENS.pts.length})</td><td></td><td></td><td>${fmt(ENS.medido.K,4)}</td></tr></tbody>`;
{const md=ENS.medido,k3=v=>fmt(v,3);
  $('t10').innerHTML=`<thead><tr><th>Medida</th><th>Alvo do professor</th><th>Previsto</th><th>Medido</th><th>Diferença do previsto</th></tr></thead><tbody>`+[
    ['Rigidez K (kgf/mm)',fmt(E.alvo.K,3),`${fmt(ENT.K_previsto,4)} (${k3(ENT.K_min)} a ${k3(ENT.K_max)})`,fmt(md.K,4),sgnPct(dif(md.K,ENT.K_previsto))],
    ['Dutilidade A (na plastificação)',pct(E.alvo.A,0),`${pct(ENT.A_previsto)} (${pct(ENT.A_min,0)} a ${pct(ENT.A_max,0)})`,pct(md.A),sgn((md.A-ENT.A_previsto)*100,1)+' pontos'],
    ['Força na plastificação (kgf)','-',intervalo(ENT,'forca',v=>fmt(v,2)),fmt(md.forca,3),sgnPct(dif(md.forca,ENT.forca_previsto))],
    ['Massa (g)','-',intervalo(ENT,'m',v=>fmt(v,1)),fmt(md.m,1),sgnPct(dif(md.m,ENT.m_previsto))],
    ['Comprimento C (mm)','-',intervalo(ENT,'C',v=>fmt(v,1)),fmt(md.C,1),sgnPct(dif(md.C,ENT.C_previsto))],
  ].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')+'</tbody>';}
$('verEntregue').onclick=()=>{select(ENTREGUE);go('ensaio')};

/* ===== 4.7 molas 1 e 2 do professor, e as quatro molas novas em 3D ===== */
const [P1,P2]=E.pedidas;
{const rA=p=>pct(Math.abs(dif(p.medido.A,p.A_previsto)),0),dA=p=>sgn((p.medido.A-p.A_previsto)*100,1)+' pontos';
  Object.assign(V,{C1prev:fmt(P1.C_previsto,1),C2prev:fmt(P2.C_previsto,1),faixaN:`${E.limites.n[0]} a ${E.limites.n[1]}`,
    A1med:pct(P1.medido.A,2),A1prev:pct(P1.A_previsto),dA1:dA(P1),A2med:pct(P2.medido.A,2),A2prev:pct(P2.A_previsto),dA2:dA(P2),rA1:rA(P1),rA2:rA(P2)});
  const k4=v=>fmt(v,4),p0=v=>pct(v,0),f2=v=>fmt(v,2),f1=v=>fmt(v,1);
  $('t11').innerHTML=`<thead><tr><th></th><th>Mola 1</th><th>Mola 2</th></tr></thead><tbody>`+[
    ['h; t; L (mm)',p=>`${nb(p.h)}; ${nb1(p.t)}; ${nb1(p.L)}`],['n; Ltot; C (mm)',p=>`${p.n}; ${nb(p.Ltot)}; ${nb(p.C)}`],
    ['Rigidez K (kgf/mm)',p=>intervalo(p,'K',k4)],['Dutilidade A',p=>`${p0(p.A_previsto)} (${p0(p.A_min)} a ${p0(p.A_max)})`],
    ['Força na falha (kgf)',p=>intervalo(p,'forca',f2)],['Massa (g)',p=>intervalo(p,'m',f1)]].map(([l,f])=>`<tr><td>${l}</td><td>${f(P1)}</td><td>${f(P2)}</td></tr>`).join('')+'</tbody>';
  $('t12').innerHTML=`<thead><tr><th>Medida</th><th>Previsto</th><th>Medido</th><th>Diferença</th></tr></thead><tbody>`+[P1,P2].flatMap(p=>[
    [`${p.mola}: rigidez K (kgf/mm)`,intervalo(p,'K',k4),fmt(p.medido.K,4),sgnPct(dif(p.medido.K,p.K_previsto))],
    [`${p.mola}: dutilidade A`,`${pct(p.A_previsto)} (${p0(p.A_min)} a ${p0(p.A_max)})`,pct(p.medido.A,2),dA(p)]]).map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')+'</tbody>';}

/* geometria 3D de uma mola de projeto: mesma regra das ensaiadas (b = (Ltot − L − h) ÷ 2, a = C ÷ 4n) */
const geoProjeto=(o,C)=>geo({ID:'projeto',h_medido:o.h,t:o.t,L:o.L,n:o.n,Ltot:o.Ltot,C});
/* barras de intervalo com o previsto (ponto) e o medido (losango), quando houver */
function barrasPrev(o,med){const L=[['K','Rigidez K',v=>fmt(v,4),'kgf/mm',v=>fmt(v,o.mola?4:3)],['A','Dutilidade A',v=>pct(v,1),'',v=>pct(v,0),v=>pct(v,o.mola?2:1)],['forca',med&&med.forca!=null&&o===ENT?'Força na plastificação':'Força na falha',v=>fmt(v,2),'kgf',v=>fmt(v,2),v=>fmt(v,3)],['m','Massa',v=>fmt(v,1),'g']];
  const W=320,rh=60,pl=4,pr=4;let s='';
  L.forEach(([k,t,f,u,fi=f,fm=f],i)=>{const p=o[k+'_previsto']??o[k],lo=o[k+'_min'],hi=o[k+'_max'],mv=med&&med[k],a=Math.min(lo,mv??lo),b=Math.max(hi,mv??hi),pd=(b-a)*.06,X=v=>pl+(v-a+pd)/(b-a+2*pd)*(W-pl-pr),y=i*rh;
    s+=`<text x="0" y="${y+13}" style="font-size:11.5px;fill:var(--ink);font-weight:800">${t}</text><text x="${W}" y="${y+13}" text-anchor="end" style="font-size:11px;fill:var(--ink-2)">${f(p)} ${u} (${fi(lo)} a ${fi(hi)})</text>
      <line x1="${X(lo)}" x2="${X(hi)}" y1="${y+30}" y2="${y+30}" stroke="var(--blue)" stroke-opacity=".3" stroke-width="8" stroke-linecap="round"/><circle cx="${X(p)}" cy="${y+30}" r="5.5" fill="var(--blue)"><title>previsto: ${f(p)}</title></circle>`;
    if(mv!=null)s+=`<rect x="${X(mv)-6}" y="${y+24}" width="12" height="12" transform="rotate(45 ${X(mv)} ${y+30})" fill="var(--red)" stroke="#fff" stroke-width="1.5"><title>medido: ${fm(mv)}</title></rect><text x="${X(mv)}" y="${y+48}" text-anchor="middle" style="font-size:10.5px;fill:var(--ink);font-weight:800">medido ${fm(mv)}</text>`});
  return`<svg class="chart" viewBox="0 0 ${W} ${L.length*rh}" role="img" aria-label="Previsão com intervalo de 95%">${s}</svg>`}
const NOVAS=[
  {k:'p1',t:'Mola 1',sub:'proposta pelo professor',o:P1,g:geoProjeto(P1,P1.C),med:P1.medido},
  {k:'p2',t:'Mola 2',sub:'proposta pelo professor',o:P2,g:geoProjeto(P2,P2.C),med:P2.medido,aviso:`Extrapolação: ${P2.fora_da_faixa}.`},
  {k:'ind',t:'Mola indicada pelo modelo',sub:'ainda não produzida',o:{...IND,K_previsto:IND.K,A_previsto:IND.A,forca_previsto:IND.forca,m_previsto:IND.m},g:geoProjeto(IND,IND.C)},
  {k:'ent',t:'Mola entregue',sub:'ensaiada',o:ENT,g:geoProjeto(ENT,ENT.C_previsto),gi:ENTREGUE.geo,med:ENS.medido}];
const dimTxt=(o,C)=>`h ${nb1(o.h)} · t ${nb1(o.t)} · L ${nb1(o.L)} · n ${o.n} · Ltot ${nb(o.Ltot)} · C ${nb1(C)} mm`;
$('molas3d').innerHTML=NOVAS.map(m=>`<article class="card-box mola3d">
  <div class="stage soft" id="st_${m.k}"><div class="cap"><b>${m.t}</b><span>${m.sub}</span></div><div class="hint">Arraste para girar</div></div>
  ${m.gi?`<div class="seg" id="seg_${m.k}"></div>`:''}
  <p class="note" id="dim_${m.k}">${dimTxt(m.o,m.o.C_previsto&&m.k!=='p1'&&m.k!=='p2'?m.o.C_previsto:m.o.C)}</p>
  ${m.aviso?`<p class="note warn">${m.aviso} Na rigidez a extrapolação é a mais segura; na dutilidade a incerteza é maior.</p>`:''}
  ${barrasPrev(m.o,m.med)}
  ${m.k==='p1'||m.k==='p2'?`<button class="btn btn-primary" data-banc="${m.k}">Ver a previsão na bancada</button>`:''}</article>`).join('');
const V3=[];
NOVAS.forEach(m=>{const v=new Viewer($('st_'+m.k));v.box=extent(m.g,0);v.fit();v.show(m.g,0,null);V3.push(v);
  if(m.gi)seg($('seg_'+m.k),[['p','Projeto'],['i','Impressa (medida)']],k=>{const g=k==='i'?m.gi:m.g;v.box=extent(g,0);v.fit();v.show(g,0,null);
    $('dim_'+m.k).textContent=k==='i'?dimTxt(E.entregue.medidas,E.entregue.medidas.C)+' (medidas da mola impressa)':dimTxt(m.o,m.o.C_previsto)},'p')});

/* na bancada: molas 1 e 2 como reta prevista até a força prevista, com o ponto medido pelo professor (K e A) */
E.pedidas.forEach((p,i)=>{const F=p.forca_previsto,dl=F/p.K_previsto,dm=p.medido.A*p.C;
  const o={id:'p'+(i+1),titulo:p.mola+' (previsão)',lab:p.mola,rotulo:'proposta pelo professor',origem:'professor',K:p.K_previsto,C:p.C,m:p.m_previsto,Ff:F,duct:p.A_previsto*100,
    pts:[[F,dl]],dLf:dl,prev:true,flag:'Previsão',fl:'Força na falha prevista',medPt:[p.medido.K*dm,dm],geo:geoProjeto(p,p.C),
    aviso:`Reta prevista pelo modelo (K = ${fmt(p.K_previsto,4)} kgf/mm até a força na falha prevista). O losango é o medido pelo professor: K = ${fmt(p.medido.K,4)} kgf/mm e A = ${pct(p.medido.A,2)} (alongamento de A × C).${p.fora_da_faixa?' Extrapolação: '+p.fora_da_faixa+'.':''}`};
  BANC.push(o);BANC_BY[o.id]=o});
$('pick').insertAdjacentHTML('beforeend',`<optgroup label="Previsão do modelo">${E.pedidas.map((p,i)=>`<option value="p${i+1}">${p.mola} (previsão)</option>`).join('')}</optgroup>`);
document.querySelectorAll('[data-banc]').forEach(b=>b.onclick=()=>{select(BANC_BY[b.dataset.banc==='p1'?'p1':'p2']);go('ensaio')});

/* ===== 4.3 (lista de exclusões por resíduo) e exclusões de dado (3.1) ===== */
{const por={};Object.entries(MOD).forEach(([s,md])=>md.fora_por_residuo.forEach(id=>(por[id]=por[id]||[]).push(NOME_SAIDA[s])));
  const nenhuma=Object.keys(MOD).filter(s=>!MOD[s].fora_por_residuo.length).map(s=>NOME_SAIDA[s]);
  $('resid').innerHTML=[...Object.entries(por).map(([id,ss])=>`A mola ${id} sai do modelo de ${lista(ss)}.`),...(nenhuma.length?[`Nenhuma mola sai do modelo de ${lista(nenhuma)}.`]:[])].map(t=>`<li>${t}</li>`).join('');}
$('excl').innerHTML=Object.entries(E.exclusoes).map(([s,d])=>`${NOME_SAIDA[s][0].toUpperCase()+NOME_SAIDA[s].slice(1)}: sem ${lista(Object.keys(d))}.`).map(t=>`<li>${t}</li>`).join('');
/* ===== 4.8 limitações e 5 conclusões ===== */
{const [p1,p2]=E.pedidas,e=MOD.K.expoentes,base=MOD.K.alfa*Math.pow(ENT.h,e.h)*Math.pow(ENT.n,e.n)*Math.pow(ENT.Ltot,e.Ltot);
  Object.assign(V,{entn:ENT.n,entL:fmt(ENT.L,1),indt1:fmt(IND.t,1),esbInd:fmt(IND.esbeltez,1),tEnt:fmt(Math.pow(E.alvo.K/base,1/e.t),2),
    K1prev:fmt(p1.K_previsto,4),A1prev0:pct(p1.A_previsto,0),K2prev:fmt(p2.K_previsto,4),A2prev0:pct(p2.A_previsto,0),K1med:fmt(p1.medido.K,4),K2med:fmt(p2.medido.K,4),
    difK2abs:pct(Math.abs(dif(p2.medido.K,p2.K_previsto))),expKh:sgn(e.h,2),expKLtot:sgn(e.Ltot,2),r2RetaT:fmt(E.retas[0].R2,3),
    erroK5:pct(cand('K','h, t, L, n, Ltot').erro_validacao),erroKL:pct(cand('K','h, t, L, n').erro_validacao),efMh:sgn(efeito10(Math.round(MOD.m.expoentes.h*100)/100),0)+'%'});
  $('tIsolado2').innerHTML=$('tIsolado').innerHTML;
  /* Tabela 13: efeito de +10% em cada dimensão, pelos expoentes; na dutilidade h e Ltot entram pela esbeltez Ltot/h */
  const expo=(s,k)=>{const x=MOD[s].expoentes;if(s==='A'&&(k==='h'||k==='Ltot'))return(k==='h'?-1:1)*x.esbeltez;return x[k]};
  const incerto=(s,k)=>{const ic=(E.intervalo_expoentes[s]||{})[k];return ic&&ic[0]<0&&ic[1]>0};
  /* como no relatório, o efeito sai do expoente com 2 casas (o que aparece nas fórmulas): n na rigidez dá −10%, e não −9% */
  const cel=(s,k)=>{const x=expo(s,k);if(x==null||Math.abs(x)<.005)return'<td class="nulo">sem efeito</td>';const v=efeito10(Math.round(x*100)/100);
    return`<td class="${v<0?'neg':'pos'}">${sgn(v,0)}%${incerto(s,k)?' (incerto)':''}</td>`};
  $('t13').innerHTML=`<thead><tr><th>Dimensão</th><th>Rigidez K</th><th>Dutilidade A</th><th>Força na falha</th><th>Massa</th></tr></thead><tbody>`+
    [['h','Espessura do fio h'],['t','Altura t'],['n','Espiras n'],['Ltot','Largura total Ltot']].map(([k,l])=>`<tr><td>${l}</td>${['K','A','forca','m'].map(s=>cel(s,k)).join('')}</tr>`).join('')+'</tbody>';
  $('notes').innerHTML=[
    `O modelo vale para molas com o mesmo padrão de desenho (Ltot − L ≈ ${V.kL}·h; C ÷ n ≈ ${V.kC}·h) e dentro da faixa ensaiada.`,
    'A espessura nominal foi deduzida das medidas (C ÷ n e Ltot − L) e não pôde ser confirmada com o professor e os outros grupos a tempo; as molas originais foram descartadas após o ensaio e não puderam ser medidas de novo.',
    'Os dados vêm de cinco fontes de medição diferentes: nosso grupo, o professor e os grupos 1, 2 e 3.',
    `O modelo de dutilidade tem erro de 15% a 17% e foi ajustado com ${MOD.A.molas} molas.`,
    `O erro de validação de ${V.erroK} da rigidez também foi o critério de escolha do modelo, por isso tende a ser um pouco otimista. As medidas mais independentes são o teste com as ${V.nOutros} molas de outros grupos (${V.erroK6}) e as três molas ensaiadas depois do ajuste (erro médio de ${pct(E.erro_medio_3_novas.K)} na rigidez e de ${pct(E.erro_medio_3_novas.A)} na dutilidade).`,
    'As molas cuja rigidez caía muito no fim do ensaio, sinal de plastificação antes da ruptura, ficaram fora (seção Dados utilizados), então o modelo de dutilidade descreve molas que rompem sem plastificar muito antes.',
    `Depois do ajuste, três molas novas foram ensaiadas: a entregue e as molas 1 e 2 do professor. A indicada pelo modelo não foi produzida; o próximo passo é ensaiá-la. Na mola entregue, a dutilidade vem do ponto de plastificação (${V.FentMed} kgf); o ensaio foi até ${V.ultimaCarga} kgf, mas sem alongamento registrado nessa carga. Nas molas do ajuste o último ponto é a ruptura; como a ruptura vem depois da plastificação, os ${V.AentMed} são um limite inferior da dutilidade dela, e a comparação com o previsto é aproximada.`,
    `A mola entregue não é a indicada pelo modelo: a de h = ${V.indh} mm tem a mesma rigidez e dutilidade prevista com cerca de ${V.maisLeve} menos massa.`,
  ].map(t=>`<li>${t}</li>`).join('');}

/* ===== tema ===== */
const th=()=>[heroV,rig,...V3].forEach(v=>v.theme());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',th);
new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

/* ===== números nos textos: cada <span data-v> recebe o valor calculado do ETAPA2 ===== */
document.querySelectorAll('[data-v]').forEach(el=>{const k=el.dataset.v;if(!(k in V)){console.error('Sem valor para data-v="'+k+'"');return}el.innerHTML=V[k]});
