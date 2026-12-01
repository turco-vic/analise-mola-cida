/* Molas serpentina sob medida: lógica da página.
   Dados e modelos ficam em js/dados.js (MOLAS, MODELOS, ALVO, LIMITES). */

const TEAM = [
  {nome:'Enzo Alves Turcovic'},
  {nome:'Henrique de Paula Valim Melo'},
  {nome:'Bruno Henrique da Silva Pereira'},
  {nome:'Maicon Oliveira de Santana'},
  {nome:'Prof. Hugo Sakai Idagawa', papel:'Professor orientador', prof:true},
];

/* ===== utilidades ===== */
const $=id=>document.getElementById(id);
const fmt=(v,d=2)=>(v==null||isNaN(v))?'-':(+v).toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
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
const M=MOLAS.map(m=>({...m,a:m.C/(4*m.n),b:(m.Ltot-m.L-m.h)/2,idx:m.t*m.h**3/(m.n*m.Ltot**3),esb:m.Ltot/m.h,dh:m.h-m.hnom}));
M.sort((x,y)=>y.K-x.K);
const byId=Object.fromEntries(M.map(m=>[m.id,m]));
const ORIG=m=>m.origem==='grupo'?'grupo':'professor';
const ev=(md,g)=>md.c*Object.entries(md.e).reduce((p,[k,e])=>p*Math.pow(g[k],e),1);

/* ===== geometria 3D =====
   Braços retos de comprimento L ligados por curvas em U alternadas (semieixos a = C/4n e b = (Ltot-L-h)/2).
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
SECS.forEach((s,i)=>s.dataset.from=i%2?'right':'left');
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
function heroSet(){const m=M[hi];heroV.box=extent(m,m.dLf);heroV.fit();$('heroCap').textContent=`Mola ${m.id}, K = ${fmt(m.K,4)} kgf/mm`}
heroSet();heroV.show(M[0],0,null);
function heroLoop(t){requestAnimationFrame(heroLoop);if(!heroOn||REDUCE||document.hidden)return;if(t-last<33)return;last=t;
  if(!hT0)hT0=t;const T=3600,k=(t-hT0)/T;if(k>=1){hT0=t;hi=(hi+1)%M.length;heroSet();return}
  const m=M[hi],s=Math.sin(Math.min(1,k/.92)*Math.PI);heroV.tint(s);heroV.show(m,m.dLf*s,null);if(!heroV.user)heroV.pv.rotation.y=-.42+Math.sin(t/4000)*.25}
requestAnimationFrame(heroLoop);
new IntersectionObserver(es=>heroOn=es[0].isIntersecting).observe($('heroStage'));

/* ===== 01 equipe ===== */
const ini=n=>n.replace('Prof. ','').split(' ').filter(w=>w.length>2&&w[0]===w[0].toUpperCase()).map(w=>w[0]);
$('team').innerHTML=TEAM.map(p=>{const i=ini(p.nome);return`<div class="member${p.prof?' prof':''}"><div class="mono">${i[0]}${i[i.length-1]}</div><h3>${p.nome}</h3>${p.papel?`<p>${p.papel}</p>`:''}</div>`}).join('');

/* ===== 02 desenho técnico e legenda ===== */
const GL=[
 {k:'h',n:'Espessura do fio',w:'Largura da fita vista de frente. Os modelos usam o h nominal (1,5, 2,0, 2,5 ou 3,0 mm).',e:'No modelo, +10% em h deixa a mola cerca de 29% mais rígida.'},
 {k:'t',n:'Altura da mola',w:'Profundidade impressa (eixo Z), medida de lado.',e:'Muda a rigidez quase na mesma proporção: dobrar t quase dobra K.'},
 {k:'L',n:'Comprimento do braço',w:'Trecho reto de cada braço, sem contar a curva. As bases das pontas são quadrados de lado L.',e:'Braços mais longos deixam a mola mais macia e mais dúctil.'},
 {k:'n',n:'Número de espiras',w:'Cada espira é uma onda completa, com duas curvas.',e:'Cada espira a mais funciona como uma mola em série: a rigidez cai.'},
 {k:'Ltot',n:'Largura total',w:'Largura da região ondulada, de uma curva até a curva oposta, por fora.',e:'No modelo, +10% em Ltot deixa a mola cerca de 23% mais macia.'},
 {k:'C',n:'Comprimento da mola',w:'Comprimento só da parte ondulada, sem as bases.',e:'É a referência da dutilidade.'},
 {k:'m',n:'Massa',w:'Peso da peça inteira na balança, em gramas.',e:'Quase não se relaciona com K (r ≈ 0,06): o que importa é a forma.'},
 {k:'K',n:'Rigidez',w:'Média de carga ÷ alongamento dos pontos do ensaio, em kgf/mm.',e:'Quanto maior, mais força para esticar 1 mm.',wide:true},
 {k:'F',n:'Carga limite',w:'Carga de plastificação: a maior carga antes de a deformação ficar permanente.',e:'',wide:true},
 {k:'A',n:'Dutilidade',w:'Alongamento até plastificar ÷ C, em %. Quanto a mola estica antes de deformar de vez.',e:'',wide:true},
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
  const big=Math.max(...M.map(m=>{const e=extent(m,0);return .5*Math.hypot(e.w,e.h,e.t)})),v=cam.fov*Math.PI/360,hz=Math.atan(Math.tan(v)*cam.aspect);
  cam.position.set(0,0,big/Math.sin(Math.min(v,hz))*1.02);cam.lookAt(0,0,0);const img={};
  M.forEach(m=>{const g=buildSpring(m,0,MAT.pla,lm);pv.add(g);r.render(s,cam);img[m.id]=r.domElement.toDataURL('image/png');pv.remove(g);dispose(g)});r.dispose();
  $('thumbs').innerHTML=M.map(m=>`<button class="thumb" data-id="${m.id}" aria-pressed="false"><img src="${img[m.id]}" alt="Mola ${m.id} em 3D">
   <div class="r1"><span class="id">${m.id}</span><span class="tag ${ORIG(m)}">${m.origem}</span></div><div class="r2">K <span class="n">${fmt(m.K,4)}</span>, A <span class="n">${fmt(m.duct,1)}</span>%</div></button>`).join('');
  document.querySelectorAll('.thumb').forEach(b=>b.onclick=()=>{select(byId[b.dataset.id]);go('ensaio')});
})();
(function hdiff(){
  const L=[...M].sort((a,b)=>a.origem===b.origem?a.dh-b.dh:(a.origem==='professor'?-1:1)),W=560,H=230,pl=40,pr=10,pt=12,pb=34,bw=(W-pl-pr)/L.length;
  const Y=v=>pt+(.35-v)/.45*(H-pt-pb);let s='';
  [-.1,0,.1,.2,.3].forEach(v=>s+=`<line class="${v?'gr':'ax'}" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${v>0?'+':''}${fmt(v,1)}</text>`);
  L.forEach((m,i)=>{const x=pl+i*bw+bw*.18,w=bw*.64,y0=Y(0),y1=Y(m.dh);
    s+=`<rect class="a-col d-${ORIG(m)}" style="--i:${i}" x="${x}" y="${Math.min(y0,y1)}" width="${w}" height="${Math.max(1,Math.abs(y1-y0))}" rx="2"><title>Mola ${m.id}: h ${fmt(m.h,2)} medido, ${fmt(m.hnom,1)} nominal</title></rect>`;
    s+=`<text class="idl" x="${x+w/2}" y="${H-pb+14}" text-anchor="middle">${m.id}</text>`});
  s+=`<text x="${pl}" y="${H-4}">cinza: professor (−0,03 mm em média). azul: grupo (+0,23 mm em média)</text>`;
  $('hdiff').innerHTML=s;
})();
const COLS=[['id','Mola',0],['origem','Origem',-1],['h','h medido',2],['hnom','h nominal',1],['t','t',2],['L','L',2],['n','n',0],['Ltot','Ltot',2],['C','C',2],['m','m (g)',1],['K','K (kgf/mm)',4],['R2','R²',4],['Ff','Carga limite (kgf)',3],['dLf','Along. limite (mm)',2],['duct','A (%)',1]];
let sortK='K',sortDir=-1;
function dataTable(){const rows=[...M].sort((a,b)=>((a[sortK]??-1)>(b[sortK]??-1)?1:-1)*sortDir);
  $('dataT').innerHTML=`<thead><tr>${COLS.map(([k,l])=>`<th${k===sortK?` aria-sort="${sortDir>0?'ascending':'descending'}"`:''}><button data-k="${k}">${l}</button></th>`).join('')}</tr></thead><tbody class="click">`+
  rows.map(m=>`<tr data-id="${m.id}">${COLS.map(([k,,d])=>`<td>${d<0?`<span class="tag ${ORIG(m)}">${m[k]}</span>`:k==='id'?m.id+(m.aviso?' <span class="warn" title="tem observação">!</span>':''):fmt(m[k],d)}</td>`).join('')}</tr>`).join('')+'</tbody>';
  $('dataT').querySelectorAll('th button').forEach(b=>b.onclick=()=>{if(sortK===b.dataset.k)sortDir*=-1;else{sortK=b.dataset.k;sortDir=-1}dataTable()});
  $('dataT').querySelectorAll('tbody tr').forEach(tr=>tr.onclick=()=>{select(byId[tr.dataset.id]);go('ensaio')})}
dataTable();

/* ===== 04 bancada ===== */
const rig=new Viewer($('rigStage'));let cur=null,anim=null;
$('pick').innerHTML=M.map(m=>`<option value="${m.id}">Mola ${m.id} (${m.origem})</option>`).join('');
$('pick').onchange=()=>select(byId[$('pick').value]);
function curveSVG(m,F){
  const W=420,H=240,pl=42,pr=14,pt=14,pb=34,xmax=Math.max(...M.map(q=>q.dLf),m.dLf)*1.05,ymax=Math.max(m.Ff*1.15,.6);
  const X=v=>pl+v/xmax*(W-pl-pr),Y=v=>H-pb-Math.min(v,ymax)/ymax*(H-pt-pb);let s='';
  for(let i=0;i<=4;i++){const v=ymax*i/4;s+=`<line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${fmt(v,1)}</text>`}
  for(let i=0;i<=4;i++){const v=xmax*i/4;s+=`<text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${fmt(v,0)}</text>`}
  const lab=[];M.forEach(q=>{if(q===m)return;s+=`<polyline class="faint" points="${[[0,0],...q.pts].map(([f,d])=>`${X(d)},${Y(f)}`).join(' ')}"/>`;const e=q.pts[q.pts.length-1];if(e[0]<=ymax)lab.push({x:X(e[1]),y:Y(e[0]),t:String(q.id)})});
  placeLabels(lab,W).forEach(l=>s+=`<text x="${l.lx}" y="${l.ly}" text-anchor="${l.anchor}" style="font-size:9px;opacity:.6">${l.t}</text>`);
  const xe=Math.min(m.dLf*1.06,xmax);s+=`<line class="fit" x1="${X(0)}" y1="${Y(0)}" x2="${X(xe)}" y2="${Y(m.K*xe)}"/>`;
  s+=`<polyline class="cur" points="${[[0,0],...m.pts].map(([f,d])=>`${X(d)},${Y(f)}`).join(' ')}"/>`;
  m.pts.forEach(([f,d])=>s+=`<circle class="pt" cx="${X(d)}" cy="${Y(f)}" r="3"><title>${fmt(f,3)} kgf, ${fmt(d,2)} mm</title></circle>`);
  const e=m.pts[m.pts.length-1];s+=`<text class="idl" x="${X(e[1])+6}" y="${Y(e[0])-6}" style="fill:var(--red)">${m.id}</text>`;
  s+=`<circle class="live" cx="${X(dlAt(m,F))}" cy="${Y(F)}" r="5.5"/>`;
  s+=`<line class="ax" x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}"/><line class="ax" x1="${pl}" x2="${pl}" y1="${pt}" y2="${H-pb}"/><text x="${W-pr}" y="${H-4}" text-anchor="end">alongamento (mm)</text><text x="${pl}" y="${pt-3}">carga (kgf)</text>`;
  $('curve').innerHTML=s}
function setLoad(F){const m=cur,dl=dlAt(m,F),fr=F/m.Ff;$('loadV').textContent=fmt(F,3)+' kgf';$('rDL').textContent=fmt(dl,1);$('rDu').textContent=fmt(dl/m.dLf*m.duct,1);
  rig.tint(fr);rig.show(m,dl,null);curveSVG(m,F);$('rigFlag').textContent=m.estourou?'Estourou':'Início da plastificação';$('rigFlag').classList.toggle('on',fr>=.999)}
function select(m){cur=m;stopAnim();if(byId[m.id])$('pick').value=m.id;
  $('rigTitle').textContent=m.prop?'Mola proposta':'Mola '+m.id;
  $('rigSub').innerHTML=m.prop?'previsão dos modelos, não é ensaio':`<span class="tag ${ORIG(m)}">dados do ${m.origem==='grupo'?'grupo':'professor'}</span>`;
  $('rK').textContent=fmt(m.K,4);$('rR2').textContent=m.R2==null?'-':fmt(m.R2,4);$('rF').textContent=fmt(m.Ff,3);$('rM').textContent=fmt(m.m,1);
  const w=$('rWarn');w.hidden=!m.aviso;w.textContent=m.aviso?'Observação: '+m.aviso+'.':'';
  rig.box=extent(m,m.dLf);rig.fit();$('loadR').value=0;setLoad(0);
  document.querySelectorAll('.thumb').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id==m.id))}
function stopAnim(){if(anim){cancelAnimationFrame(anim);anim=null}}
$('loadR').oninput=e=>{stopAnim();setLoad(cur.Ff*e.target.value/1000)};
$('play').onclick=()=>{stopAnim();const t0=performance.now(),T=4200;
  const st=t=>{const k=Math.min(1,(t-t0)/T);$('loadR').value=Math.round(k*1000);setLoad(cur.Ff*k);anim=k<1?requestAnimationFrame(st):null};anim=requestAnimationFrame(st)};
select(M[0]);

/* ===== 05 estatística ===== */
const MET={K:{n:'Rigidez K',u:'kgf/mm',d:4},Ff:{n:'Carga limite',u:'kgf',d:2},duct:{n:'Dutilidade A',u:'%',d:1},dLf:{n:'Alongamento limite',u:'mm',d:1},m:{n:'Massa',u:'g',d:1}};
const SETS=[['todas',M],['grupo',M.filter(m=>m.origem==='grupo')],['professor',M.filter(m=>m.origem==='professor')]];
function drawBox(k,again){const f=MET[k],W=600,H=400,pl=86,pr=14,pt=10,pb=26,all=M.map(m=>m[k]),lo=Math.min(...all),hi=Math.max(...all),pd=(hi-lo)*.06,x0=lo-pd,x1=hi+pd,X=v=>pl+(v-x0)/(x1-x0)*(W-pl-pr);
  let s='';for(let i=0;i<=5;i++){const v=x0+(x1-x0)*i/5;s+=`<line class="gr" x1="${X(v)}" x2="${X(v)}" y1="${pt}" y2="${H-pb}"/><text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${fmt(v,f.d>2?3:f.d)}</text>`}
  const rh=(H-pt-pb)/3;let di=0;
  SETS.forEach(([nm,arr],ri)=>{const st=stats(arr.map(m=>m[k])),cy=pt+ri*rh+22,bh=24;
    s+=`<text class="idl" x="${pl-10}" y="${cy+4}" text-anchor="end" style="font-size:12px">${nm} (${arr.length})</text>`;
    s+=`<g class="a-box" style="--i:${ri}"><line class="wh" x1="${X(st.lo)}" x2="${X(st.q1)}" y1="${cy}" y2="${cy}"/><line class="wh" x1="${X(st.q3)}" x2="${X(st.hi)}" y1="${cy}" y2="${cy}"/><line class="wh" x1="${X(st.lo)}" x2="${X(st.lo)}" y1="${cy-7}" y2="${cy+7}"/><line class="wh" x1="${X(st.hi)}" x2="${X(st.hi)}" y1="${cy-7}" y2="${cy+7}"/>
      <rect class="box" x="${X(st.q1)}" y="${cy-bh/2}" width="${Math.max(1,X(st.q3)-X(st.q1))}" height="${bh}" rx="2"/><line class="med" x1="${X(st.med)}" x2="${X(st.med)}" y1="${cy-bh/2}" y2="${cy+bh/2}"/></g>`;
    const lanes=[];[...arr].sort((a,b)=>a[k]-b[k]).forEach(m=>{const x=X(m[k]);let l=0;while(lanes[l]!=null&&x-lanes[l]<22)l++;lanes[l]=x;const y=cy+bh/2+16+l*17,out=m[k]<st.lo||m[k]>st.hi;
      s+=`<g class="a-dot" style="--i:${di++}"><circle class="d-${ORIG(m)}" cx="${x}" cy="${y}" r="4"${out?' stroke="var(--red)" stroke-width="2"':''}><title>Mola ${m.id}: ${fmt(m[k],f.d)} ${f.u}${out?' (fora do limite do boxplot)':''}</title></circle><text class="idl" x="${x}" y="${y-6}" text-anchor="middle">${m.id}</text></g>`})});
  $('box').innerHTML=s;if(again)replay($('box'));
  $('statT').innerHTML=`<thead><tr><th>${f.n} (${f.u})</th><th>n</th><th>Média</th><th>Mediana</th><th>Desvio</th><th>CV</th><th>IC 95% da média</th></tr></thead><tbody>`+
   SETS.map(([nm,arr])=>{const st=stats(arr.map(m=>m[k]));return`<tr><td>${nm}</td><td>${st.n}</td><td>${fmt(st.mean,f.d)}</td><td>${fmt(st.med,f.d)}</td><td>${fmt(st.sd,f.d)}</td><td>${fmt(st.cv,0)}%</td><td>${fmt(st.ici,f.d)} a ${fmt(st.ics,f.d)}</td></tr>`}).join('')+'</tbody>'}
seg($('boxSeg'),Object.entries(MET).map(([k,v])=>[k,v.n]),drawBox,'K');

/* ===== 06 correlação (Pearson) e modelos ===== */
const VARS={h:'Espessura do fio h',t:'Altura t',L:'Comprimento do braço L',n:'Espiras n',Ltot:'Largura total Ltot',C:'Comprimento C',m:'Massa m',idx:'Índice t·h³/(n·Ltot³)',esb:'Esbeltez Ltot/h'};
function drawInf(res,again){const rows=Object.entries(VARS),W=540,H=300,pl=170,pr=50,pt=6,pb=22,X=v=>pl+(v+1)/2*(W-pl-pr),bh=(H-pt-pb)/rows.length;
  let s=`<line class="ax" x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${H-pb}"/>`;
  [-.7,.7].forEach(v=>s+=`<line class="gr" x1="${X(v)}" x2="${X(v)}" y1="${pt}" y2="${H-pb}"/>`);
  [-1,-.5,0,.5,1].forEach(v=>s+=`<text x="${X(v)}" y="${H-5}" text-anchor="middle">${fmt(v,1)}</text>`);
  rows.forEach(([k,desc],i)=>{const r=pearson(M.map(m=>m[k]),M.map(m=>m[res])),forte=Math.abs(r)>=.7,y=pt+i*bh,x=Math.min(X(0),X(r)),w=Math.abs(X(r)-X(0));
    if(i===7)s+=`<line class="ax" x1="${pl-160}" x2="${W-pr}" y1="${y}" y2="${y}"/>`;
    s+=`<text x="${pl-8}" y="${y+bh/2+4}" text-anchor="end" style="fill:var(--ink${forte?'':'-2'});font-size:12px;${forte?'font-weight:650':''}">${desc}</text>`;
    s+=`<rect class="a-bar ${r<0?'neg bn':'bp'} ${forte?'':'ns'}" style="--i:${i}" x="${x}" y="${y+bh*.18}" width="${Math.max(w,1)}" height="${bh*.64}" rx="2"><title>r = ${fmt(r,3)}</title></rect>`;
    s+=`<text class="a-fade" style="--i:${i}" x="${W-pr+6}" y="${y+bh/2+4}">${r>0?'+':''}${fmt(r,2)}</text>`});
  $('inf').innerHTML=s;if(again)replay($('inf'))}
seg($('infSeg'),[['K','Rigidez K'],['duct','Dutilidade A']],drawInf,'K');

const M19=MODELOS.m19;
const fml=(md,u)=>`${fmt(md.c,md.c<1?md.c<.01?6:5:2)} · `+Object.entries(md.e).map(([k,e])=>`${k}<sup>${fmt(e,2)}</sup>`).join(' · ');
$('modT').innerHTML=`<thead><tr><th>Saída</th><th>Fórmula</th><th>R²</th><th>Erro</th></tr></thead><tbody>`+
  [['K (kgf/mm)','K'],['A (fração)','A'],['Força (kgf)','F'],['Massa (g)','m'],['C (mm)','C']].map(([l,k])=>`<tr><td>${l}</td><td>${fml(M19[k])}</td><td>${fmt(M19[k].r2,3)}</td><td>${fmt(M19[k].erro,1)}%</td></tr>`).join('')+'</tbody>';
$('cmpT').innerHTML=`<thead><tr><th>Forma de prever K</th><th>R²</th><th>Erro</th></tr></thead><tbody>`+
  [['Exemplo do professor (h, L e m)','0,83','50%'],['Reta K = a·t + b','0,10','177%'],['Reta K = a·índice + b','0,99','10,7%'],['Potência em h, t, n e Ltot (escolhido)','0,998','4,7%']]
  .map(([a,c,d],i)=>`<tr${i===3?' class="sel"':''}><td>${a}</td><td>${c}</td><td>${d}</td></tr>`).join('')+'</tbody>';
(function(){const T={t:1,h:3,n:-1,Ltot:-3},E=Object.entries(M19.K.e).map(([par,exp])=>({par,exp,teoria:T[par]})),W=540,H=170,pl=60,pr=20,pt=8,pb=20,X=v=>pl+(v+3.5)/7*(W-pl-pr),bh=(H-pt-pb)/E.length;
  let s=`<line class="ax" x1="${X(0)}" x2="${X(0)}" y1="${pt}" y2="${H-pb}"/>`;[-3,-2,-1,0,1,2,3].forEach(v=>s+=`<text x="${X(v)}" y="${H-4}" text-anchor="middle">${v}</text>`);
  E.forEach((e,i)=>{const y=pt+i*bh,x=Math.min(X(0),X(e.exp)),w=Math.abs(X(e.exp)-X(0)),cy=y+bh/2;
    s+=`<text x="${pl-10}" y="${cy+5}" text-anchor="end" style="font-style:italic;font-weight:700;font-size:14px;fill:var(--ink)">${e.par}</text>`;
    s+=`<rect class="a-bar ${e.exp<0?'neg bn':'bp'}" style="--i:${i}" x="${x}" y="${y+bh*.22}" width="${w}" height="${bh*.56}" rx="2"/>`;
    s+=`<line class="a-fade" style="--i:${i};stroke:var(--red);stroke-width:3" x1="${X(e.teoria)}" x2="${X(e.teoria)}" y1="${y+2}" y2="${y+bh-2}"/>`;
    s+=`<text class="a-fade" style="--i:${i}" x="${e.exp<0?X(0)+8:X(0)-8}" y="${cy+4}" text-anchor="${e.exp<0?'start':'end'}">${fmt(e.exp,2)} (teoria ${e.teoria})</text>`});
  $('elast').innerHTML=s})();

const XV={h:'Espessura do fio h (mm)',hnom:'h nominal (mm)',t:'Altura t (mm)',L:'Braço L (mm)',n:'Espiras n',Ltot:'Largura total Ltot (mm)',C:'Comprimento C (mm)',m:'Massa m (g)',idx:'Índice t·h³/(n·Ltot³)',esb:'Esbeltez Ltot/h',K:'Rigidez K (kgf/mm)'};
$('sx').innerHTML=Object.entries(XV).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('sy').innerHTML=Object.entries(MET).map(([k,v])=>`<option value="${k}">${v.n} (${v.u})</option>`).join('');
$('sx').value='idx';$('sy').value='K';
function drawSc(again){const kx=$('sx').value,ky=$('sy').value,f=MET[ky],W=420,H=320,pl=50,pr=14,pt=16,pb=34,xs=M.map(m=>m[kx]),ys=M.map(m=>m[ky]);
  const ax=Math.min(...xs),bx=Math.max(...xs),px=(bx-ax)*.08||1,by=Math.max(...ys)*1.1,X=v=>pl+(v-ax+px)/(bx-ax+2*px)*(W-pl-pr),Y=v=>H-pb-v/by*(H-pt-pb);let s='';
  const xd=kx==='idx'?6:kx==='n'?0:kx==='K'?3:1,xf=v=>kx==='idx'?(v*1e4).toLocaleString('pt-BR',{maximumFractionDigits:1}):fmt(v,xd);
  for(let i=0;i<=4;i++){const v=by*i/4;s+=`<line class="gr" x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl-6}" y="${Y(v)+4}" text-anchor="end">${fmt(v,f.d>2?3:f.d)}</text>`}
  for(let i=0;i<=4;i++){const v=ax-px+(bx-ax+2*px)*i/4;s+=`<text x="${X(v)}" y="${H-pb+16}" text-anchor="middle">${xf(v)}</text>`}
  const it=M.map(m=>({x:X(m[kx]),y:Y(m[ky]),t:String(m.id),m}));placeLabels([...it].sort((a,b)=>a.y-b.y),W);
  it.forEach((p,i)=>s+=`<g class="a-dot" style="--i:${i};cursor:pointer" data-id="${p.m.id}"><circle class="d-${ORIG(p.m)}" cx="${p.x}" cy="${p.y}" r="4.5"><title>Mola ${p.m.id}</title></circle><text class="idl" x="${p.lx}" y="${p.ly}" text-anchor="${p.anchor}">${p.t}</text></g>`);
  s+=`<line class="ax" x1="${pl}" x2="${W-pr}" y1="${H-pb}" y2="${H-pb}"/><text x="${W-pr}" y="${H-4}" text-anchor="end">${XV[kx]}${kx==='idx'?' × 10⁴':''}</text><text x="${pl}" y="${pt-4}">${f.n} (${f.u})</text>`;
  $('sc').innerHTML=s;$('sc').querySelectorAll('g[data-id]').forEach(g=>g.onclick=()=>{select(byId[g.dataset.id]);go('ensaio')});
  $('scNote').textContent=`Pearson r = ${fmt(pearson(xs,ys),2)}. Azul: dados do grupo. Cinza: dados do professor. Toque em um ponto para ver a mola.`;if(again)replay($('sc'))}
$('sx').onchange=()=>drawSc(true);$('sy').onchange=()=>drawSc(true);drawSc(false);

/* ===== 07 insights ===== */
function pairSVG(pairs){const ids=pairs.flatMap(q=>q.slice(0,2)),W=360,pl=118,pr=64,mx=Math.max(...ids.map(id=>byId[id].K)),X=v=>v/mx*(W-pl-pr);
  let s='',y=4;pairs.forEach(([a,b,p],pi)=>{[a,b].forEach((id,j)=>{const m=byId[id];s+=`<text x="${pl-8}" y="${y+15}" text-anchor="end" style="font-size:12px;fill:var(--ink-2)">Mola ${id} (${p} = ${fmt(m[p],p==='n'?0:2)})</text><rect class="a-bar ${j?'bp':'bn'}" style="--i:${pi*2+j}" x="${pl}" y="${y+3}" width="${X(m.K)}" height="17" rx="2"/><text class="a-fade" style="--i:${pi*2+j}" x="${pl+X(m.K)+6}" y="${y+16}">${fmt(m.K,4)}</text>`;y+=24});y+=6});
  return`<svg class="chart" viewBox="0 0 ${W} ${y}" role="img" aria-label="Comparação de K entre pares de molas">${s}</svg>`}
const ratio=(a,b,k)=>byId[b][k]/byId[a][k];
const col=(k)=>M.map(m=>m[k]);
const rKA=pearson(col('K'),col('duct')),rmK=pearson(col('m'),col('K')),rIdx=pearson(col('idx'),col('K'));
const maxSingle=Math.max(...['h','t','L','n','Ltot','C','m'].flatMap(k=>[Math.abs(pearson(col(k),col('K'))),Math.abs(pearson(col(k),col('duct')))]));
const minR2=Math.min(...M.filter(m=>m.pts.length>=3).map(m=>m.R2));
const INS=[
 {t:'Dobrar a altura t quase dobra a rigidez',p:`As molas 112 e 105 só diferem na altura: t passou de ${fmt(byId[112].t,2)} para ${fmt(byId[105].t,2)} mm (×${fmt(ratio(112,105,'t'),2)}) e K foi ×${fmt(ratio(112,105,'K'),2)}. Nas molas 101 e 107, t aumentou ×${fmt(ratio(101,107,'t'),2)} e K aumentou ×${fmt(ratio(101,107,'K'),2)}.`,v:pairSVG([[112,105,'t'],[101,107,'t']]),so:`A dutilidade quase não mudou (101: ${fmt(byId[101].duct,1)}%, 107: ${fmt(byId[107].duct,1)}%). Por isso t é a medida usada para acertar o K exato.`},
 {t:'As molas são lineares até plastificar',p:`Em todas as molas com 3 ou mais pontos, a reta carga × alongamento tem R² de ${fmt(Math.round(minR2*1000)/1000,3)} a 1,000. A rigidez K é uma propriedade bem definida de cada mola.`,v:`<div class="big n" data-count="${Math.round(minR2*1000)/1000}" data-dec="3" data-pre="R² ≥ ">0</div>`,so:'A mola 65 tem só 2 pontos porque estourou no 2º, então a rigidez dela é a menos confiável.'},
 {t:'Mais espiras, mola mais macia',p:`Mudando só o número de espiras: 111 → 82 (n de 3 para 4) a rigidez caiu ${fmt((1-ratio(111,82,'K'))*100,0)}%; 60 → 36 (n de 4 para 5) caiu ${fmt((1-ratio(60,36,'K'))*100,0)}%.`,v:pairSVG([[111,82,'n'],[60,36,'n']]),so:`Cada espira se comporta como uma mola em série. O expoente de n no modelo é ${fmt(M19.K.e.n,2)}, perto do −1 da teoria.`},
 {t:'Sozinha, nenhuma medida explica; juntas, sim',p:`A maior correlação de uma medida isolada é |r| = ${fmt(maxSingle,2)}, abaixo de 0,70. Combinando as medidas no índice t·h³/(n·Ltot³), a correlação com K vai a ${fmt(rIdx,2)}, e o modelo de potência chega a R² ${fmt(M19.K.r2,3)}, com erro de validação de ${fmt(M19.K.erro,1)}%.`,v:`<div class="big n" data-count="${rIdx}" data-dec="2" data-pre="r = ">0</div>`,so:'No modelo com todas as medidas juntas, +10% em h deixa a mola cerca de 29% mais rígida e +10% em Ltot cerca de 23% mais macia.'},
 {t:'Rígida ou dúctil, as duas é difícil',p:`Rigidez e dutilidade andam em sentidos opostos (r = ${fmt(rKA,2)}). A geometria que deixa a mola rígida é a mesma que limita o quanto ela estica.`,v:`<div class="big n" data-count="${rKA}" data-dec="2" data-pre="r = ">0</div>`,so:'É por isso que o alvo do grupo 2 (K alto e A de 10%) é difícil de atingir por completo.'},
 {t:'O peso não diz quão rígida a mola é',p:`A correlação entre massa e rigidez é r = ${fmt(rmK,2)}. A mola 36 (${fmt(byId[36].m,1)} g) é a mais pesada e não é a mais rígida; a 12 (${fmt(byId[12].m,1)} g) é mais rígida que várias com o triplo do peso.`,v:`<div class="big n" data-count="${rmK}" data-dec="2" data-pre="r = ">0</div>`,so:'A massa é resultado da geometria (o modelo de massa tem R² 0,996), então ela ficou fora das entradas dos modelos.'},
];
$('ins').innerHTML=INS.map(c=>`<article class="card"><h3>${c.t}</h3>${c.v}<p>${c.p}</p><p class="so">${c.so}</p></article>`).join('');

/* ===== 08 projeto da mola do grupo 2 ===== */
const UN={K:'kgf/mm'};let modelo='m19',opts=[],chosen=null,prop=null;
function predict(g){const Mk=MODELOS[modelo];return{K:ev(Mk.K,g),A:ev(Mk.A,g)*100,F:ev(M19.F,g),m:ev(M19.m,g),C:ev(M19.C,g)}}
function solve(Kt,At){const Mk=MODELOS[modelo].K,e=Mk.e,out=[];
  for(const n of [3,4,5]){let best=null;
    for(const h of [1.5,2.0,2.5,3.0]){const C=ev(M19.C,{h,n}),okC=C>=LIMITES.C[0]&&C<=LIMITES.C[1];
      for(let i=600;i<=4500;i++){const Ltot=i/100,L=Ltot-8*h;if(L<LIMITES.L[0]||L>LIMITES.L[1])continue;
        const t=Math.pow(Kt/(Mk.c*Math.pow(h,e.h)*Math.pow(n,e.n)*Math.pow(Ltot,e.Ltot)),1/e.t);if(t<LIMITES.t[0]||t>LIMITES.t[1])continue;
        const A=ev(MODELOS[modelo].A,{h,n,Ltot})*100,d=Math.abs(A-At);
        if(!best||(okC&&!best.okC)||(okC===best.okC&&d<best.d-1e-9))best={n,h,t,Ltot,L,C,okC,d}}}
    if(best){const g={h:best.h,t:Math.round(best.t*100)/100,n:best.n,Ltot:best.Ltot,L:Math.round(best.L*100)/100};out.push({...best,g,p:predict(g)})}}
  return out}
function propObj(g,p){const C=p.C;return{...g,prop:true,id:'Proposta',origem:'grupo',a:C/(4*g.n),b:(g.Ltot-g.L-g.h)/2,C,K:p.K,Ff:p.F,m:p.m,R2:null,pts:[[p.F,p.F/p.K]],dLf:p.F/p.K,duct:p.A,aviso:'valores previstos pelos modelos, não ensaiados'}}
const propV=new Viewer($('propStage'));propV.lm.color.set('#9fb3ff');propV.lm.opacity=.45;propV.theme=function(){this.draw()};
const pm=k=>modelo==='m17'&&(k==='K'||k==='A')?'':` ± ${fmt(M19[k].erro,1)}%`;
function showProp(g,p,src){prop=propObj(g,p);
  $('propTitle').textContent=`K ${fmt(p.K,4)} kgf/mm, A ${fmt(p.A,0)}%`;$('propSub').textContent=src;
  const rows=[['h','Espessura do fio (nominal)',fmt(g.h,1)+' mm'],['t','Altura',fmt(g.t,2)+' mm'],['n','Espiras',g.n],['L','Comprimento do braço',fmt(g.L,2)+' mm'],['Ltot','Largura total',fmt(g.Ltot,2)+' mm'],['C','Comprimento (modelo)',fmt(p.C,1)+' mm'],['','Bases das pontas',`${fmt(g.L,2)} × ${fmt(g.L,2)} mm`]];
  const prev=[['K','Rigidez prevista',fmt(p.K,4)+' kgf/mm'+pm('K')],['A','Dutilidade prevista',fmt(p.A,1)+'%'+pm('A')],['F','Carga limite prevista',fmt(p.F,2)+' kgf'+pm('F')],['m','Massa prevista',fmt(p.m,1)+' g'+pm('m')]];
  $('propT').innerHTML='<tbody>'+rows.map(([k,l,v])=>`<tr><td><b>${k}</b> ${l}</td><td class="n">${v}</td></tr>`).join('')+`<tr><td colspan="2" class="note" style="padding-top:12px">Previsões (± erro médio de validação do modelo)</td></tr>`+prev.map(([k,l,v])=>`<tr><td><b>${k}</b> ${l}</td><td class="n">${v}</td></tr>`).join('')+'</tbody>';
  propV.box=extent(prop,0);propV.show(prop,0,propV.box);concl()}
function optTable(){const Kt=+$('kAlvo').value,At=+$('aAlvo').value;
  $('optT').innerHTML=`<thead><tr><th>n</th><th>h</th><th>t</th><th>L</th><th>Ltot</th><th>C</th><th>K previsto</th><th>A prevista</th><th>Situação</th></tr></thead><tbody class="click">`+
   opts.map((o,i)=>`<tr data-i="${i}"${o===chosen?' class="sel"':''}><td>${o.n}</td><td>${fmt(o.g.h,1)}</td><td>${fmt(o.g.t,2)}</td><td>${fmt(o.g.L,2)}</td><td>${fmt(o.g.Ltot,2)}</td><td>${fmt(o.p.C,1)}</td><td>${fmt(o.p.K,4)}</td><td>${fmt(o.p.A,1)}%</td><td class="${o.okC?'ok':'bad'}">${o.okC?'dentro dos limites':'C passa de 200 mm'}</td></tr>`).join('')+'</tbody>';
  $('optT').querySelectorAll('tr[data-i]').forEach(tr=>tr.onclick=()=>{const o=opts[+tr.dataset.i];if(!o.okC)return;chosen=o;optTable();showProp(o.g,o.p,`Opção com ${o.n} espiras`);sliders(o.g)});
  const ok=opts.filter(o=>o.okC),As=ok.map(o=>o.p.A),gap=Math.max(...As)-Math.min(...As);
  $('optNote').textContent=ok.length?`A menor dutilidade possível dentro dos limites é ${fmt(Math.min(...As),1)}%${At<Math.min(...As)?`, então ${fmt(At,0)}% não é alcançável`:''}. Entre as opções viáveis, a diferença de A é de ${fmt(gap,1)} pontos, menor que o erro do modelo de dutilidade (${fmt(M19.A.erro,1)}%): o modelo não separa as opções.`:''}
function calc(){const Kt=+$('kAlvo').value,At=+$('aAlvo').value,w=$('propWarn');
  if(!(Kt>0)||!(At>=0)){w.hidden=false;w.textContent='Digite um K maior que zero e uma dutilidade alvo.';return}
  opts=solve(Kt,At);const ok=opts.filter(o=>o.okC);
  if(!ok.length){w.hidden=false;w.textContent='Nenhuma combinação dentro dos limites atinge esse K. Confira o valor.';$('optT').innerHTML='';return}
  w.hidden=true;chosen=ok.find(o=>o.n===3)||ok.sort((a,b)=>a.d-b.d)[0];optTable();showProp(chosen.g,chosen.p,`Opção com ${chosen.n} espiras`);sliders(chosen.g);near(Kt)}
function near(Kt){const rows=[...M].sort((a,b)=>Math.abs(Math.log(a.K/Kt))-Math.abs(Math.log(b.K/Kt))).slice(0,4);
  $('nearT').innerHTML=`<thead><tr><th>Mola</th><th>K medido</th><th>Diferença para o alvo</th><th>A medida</th><th>h nominal</th><th>t</th><th>L</th><th>n</th><th>Ltot</th></tr></thead><tbody class="click">`+
   rows.map(m=>`<tr data-id="${m.id}"><td>${m.id}</td><td>${fmt(m.K,4)}</td><td>${(m.K/Kt-1)>=0?'+':''}${fmt((m.K/Kt-1)*100,1)}%</td><td>${fmt(m.duct,1)}%</td><td>${fmt(m.hnom,1)}</td><td>${fmt(m.t,2)}</td><td>${fmt(m.L,2)}</td><td>${m.n}</td><td>${fmt(m.Ltot,2)}</td></tr>`).join('')+'</tbody>';
  $('nearT').querySelectorAll('tr[data-id]').forEach(tr=>tr.onclick=()=>{select(byId[tr.dataset.id]);go('ensaio')})}
const SL={h:[1.5,3.0,.5],t:[4,10,.01],n:[3,5,1],Ltot:[6,45,.05]};
function sliders(g){$('sliders').innerHTML=Object.entries(SL).map(([k,[a,b,s]])=>`<div class="sl"><label for="m_${k}"><i>${k}</i></label><input type="range" id="m_${k}" min="${a}" max="${b}" step="${s}" value="${g[k]}"><output id="mo_${k}">${fmt(g[k],k==='n'?0:2)}</output></div>`).join('');
  const upd=()=>{const G={};Object.keys(SL).forEach(k=>{G[k]=+$('m_'+k).value;$('mo_'+k).textContent=fmt(G[k],k==='n'?0:2)});G.L=Math.round((G.Ltot-8*G.h)*100)/100;
    const p=predict(G),av=[];if(G.L<LIMITES.L[0])av.push(`L = ${fmt(G.L,2)} mm fica abaixo de 6 mm`);if(p.C>LIMITES.C[1])av.push(`C = ${fmt(p.C,1)} mm passa de 200 mm`);
    $('manNote').textContent=`L = Ltot − 8·h = ${fmt(G.L,2)} mm.`+(av.length?' Fora dos limites: '+av.join('; ')+'.':' Dentro dos limites.');
    chosen=null;optTable();showProp(G,p,'Ajuste manual')};
  Object.keys(SL).forEach(k=>$('m_'+k).oninput=upd)}
seg($('modSeg'),[['m19','Modelo final (19 molas)'],['m17','Modelo de 17 molas']],k=>{modelo=k;if($('kAlvo').value)calc()},'m19');
$('kAlvo').value=ALVO.K;$('aAlvo').value=ALVO.A;
$('limTxt').textContent=`Limites: h de ${fmt(LIMITES.h[0],1)} a ${fmt(LIMITES.h[1],1)} mm; t de ${LIMITES.t[0]} a ${LIMITES.t[1]} mm; L e Ltot de ${LIMITES.L[0]} a ${LIMITES.L[1]} mm; C de ${LIMITES.C[0]} a ${LIMITES.C[1]} mm; n de ${LIMITES.n[0]} a ${LIMITES.n[1]}.`;
$('calc').onclick=calc;['kAlvo','aAlvo'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter')calc()}));
$('toRig').onclick=()=>{select(prop);go('ensaio');setTimeout(()=>$('play').click(),REDUCE?0:900)};
$('copy').onclick=async()=>{const g=prop,txt=`Mola do grupo 2 (alvo K = ${$('kAlvo').value} kgf/mm, A = ${$('aAlvo').value}%)\nh = ${fmt(g.h,1)} mm\nt = ${fmt(g.t,2)} mm\nn = ${g.n}\nL = ${fmt(g.L,2)} mm\nLtot = ${fmt(g.Ltot,2)} mm\nC ≈ ${fmt(g.C,1)} mm\nBases: ${fmt(g.L,2)} x ${fmt(g.L,2)} mm\nPrevisto: K ${fmt(g.K,4)} kgf/mm, A ${fmt(g.duct,1)}%, F ${fmt(g.Ff,2)} kgf, m ${fmt(g.m,1)} g`;
  try{await navigator.clipboard.writeText(txt);$('copy').textContent='Copiado'}catch(e){$('copy').textContent='Não foi possível copiar';prompt('Copie as dimensões:',txt)}setTimeout(()=>$('copy').textContent='Copiar dimensões',2000)};

/* ===== 09 outliers e limitações ===== */
$('outT').innerHTML=`<thead><tr><th>Mola</th><th>O que chamou atenção</th><th>Decisão</th></tr></thead><tbody>`+[
 ['107','Rigidez acima do limite do boxplot','Mantida: é a mais rígida por projeto'],
 ['56','Dutilidade de 146%','Mantida na etapa 1'],
 ['94','Massa não combina com a geometria','Mantida; massa fora do modelo de massa'],
 ['71 e 36','C = 260,1 nas duas (C ÷ n = 52, fora dos grupos 41, 27 e 21). A folha da 71 mostra 202,2','C fora das contas que usam C'],
 ['60','Uma leitura de h = 6,25 mm (as outras de 3,20 a 3,26)','Leitura eliminada: erro de digitação'],
].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')+'</tbody>';
$('resid').innerHTML=['A 65 sai da dutilidade, da força e do C.','A 82 sai da massa.','Nenhuma mola sai do modelo de K.'].map(t=>`<li>${t}</li>`).join('');
$('excl').innerHTML=['Dutilidade: sem 56, 71 e 36.','Força: sem 56.','Massa: sem 94.','C: sem 71 e 36.'].map(t=>`<li>${t}</li>`).join('');
$('notes').innerHTML=[
 'Só a mola 65 estourou (no 2º ponto). As outras pararam na plastificação, então a carga limite é a carga de plastificação, não de ruptura.',
 'São 17 molas nos gráficos e 19 nos modelos (com as 32 e 37 do grupo 1). Com poucas molas, uma ou duas peças já mexem nas correlações.',
 `O modelo de dutilidade tem erro de validação de ${fmt(M19.A.erro,1)}%. A dutilidade prevista é uma estimativa, não uma garantia.`,
 'Os h nominais foram deduzidos dos dados (C ÷ n ≈ 13,7·h e Ltot − L ≈ 8·h) e ainda precisam ser confirmados com o professor, incluindo o de 2,5 mm.',
 'Fora das faixas ensaiadas (por exemplo, 6 espiras) a previsão é extrapolação.',
 'Infill e orientação de impressão não foram registrados. Se a mola nova for impressa com outros parâmetros, o resultado pode mudar.',
].map(t=>`<li>${t}</li>`).join('');

/* ===== 10 conclusão ===== */
function concl(){if(!prop)return;const g=prop,ok=opts.filter(o=>o.okC),minA=ok.length?Math.min(...ok.map(o=>o.p.A)):g.duct;$('concl').innerHTML=[
  'As molas zigue-zague se comportam de forma linear até plastificar. Só a 65 estourou.',
  `Nenhuma medida sozinha explica a rigidez (|r| < 0,70). Combinadas, explicam: o índice t·h³/(n·Ltot³) tem r = ${fmt(rIdx,2)} e o modelo de potência tem R² ${fmt(M19.K.r2,3)}, com erro de validação de ${fmt(M19.K.erro,1)}%.`,
  'O grupo mediu o h em média 0,23 mm acima do valor de projeto. Os modelos usam o h nominal.',
  `Mola proposta para o grupo 2: h ${fmt(g.h,1)} mm, t ${fmt(g.t,2)} mm, n ${g.n}, L ${fmt(g.L,2)} mm e Ltot ${fmt(g.Ltot,2)} mm. Previsão: K ${fmt(g.K,4)} kgf/mm e dutilidade de cerca de ${fmt(g.duct,0)}%.`,
  `A dutilidade de 10% não é alcançável dentro dos limites: a menor prevista é de cerca de ${fmt(minA,0)}%. O professor confirmou que não precisa ser exata.`,
].map(t=>`<li>${t}</li>`).join('')}
calc();

/* ===== tema ===== */
const th=()=>[heroV,rig,propV].forEach(v=>v.theme());
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',th);
new MutationObserver(th).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
