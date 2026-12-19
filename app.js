(async()=>{
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let D;
try{D=await (await fetch('content/data.json',{cache:'no-cache'})).json()}catch(e){$('#app').innerHTML='<div class="wrap"><h2>Conteúdo indisponível</h2><p>Abra o site por um servidor (veja o README) em vez de abrir o arquivo direto.</p></div>';return}
const S=D.site;
const paras=t=>String(t||'').split(/\n\s*\n/).map(p=>`<p>${esc(p)}</p>`).join('');
const ph=t=>{let h=0;for(const c of t||'x')h=(h*31+c.charCodeAt(0))%360;return `<div class="ph" style="--h:${h}"></div>`};
const img=(s,a='')=>s&&!s.startsWith('ph:')?`<img src="${esc(s)}" alt="${esc(a)}" loading="lazy" decoding="async">`:ph(s||a);
const embed=u=>{let m=u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);if(m)return 'https://www.youtube-nocookie.com/embed/'+m[1];m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/);return m?'https://player.vimeo.com/video/'+m[1]:u};
const link=l=>{const[a,b]=l.includes('|')?l.split('|').map(x=>x.trim()):[l.replace(/^https?:\/\/(www\.)?/,''),l];return `<a class="btn o" href="${esc(b)}" target="_blank" rel="noopener">${esc(a)}</a>`};
const grid=l=>l.length?`<div class="grid">${l.map(p=>`<a class="card" href="#/projeto/${esc(p.id)}"><div class="th">${img(p.cover,p.title)}<span class="yr">${esc(p.year)}</span></div><h3>${esc(p.title)}</h3><p>${esc(p.category)}</p></a>`).join('')}</div>`:'<p>Nenhum projeto nesta categoria ainda.</p>';
const contacts=()=>[
 S.whatsapp&&`<a class="btn" href="https://wa.me/${esc(S.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>`,
 S.email&&`<a class="btn o" href="mailto:${esc(S.email)}">E-mail</a>`,
 S.instagram&&link('Instagram | '+S.instagram),S.linkedin&&link('LinkedIn | '+S.linkedin),...(S.extra||[]).map(link)].filter(Boolean).join('');
let tcTimer;
const views={
 '':()=>[`<section class="hero"><p class="tc" aria-hidden="true"><i></i><span id="tc">00:00:00:00</span></p><h1>${esc(S.name)}</h1><p class="role">${esc(S.role)}</p><p class="lead">${esc(S.tagline)}</p><a class="btn" href="#/portfolio">Ver trabalhos</a></section>
  <section class="wrap"><h2>Trabalhos selecionados</h2>${grid(D.projects.filter(p=>p.featured))}<a class="more" href="#/portfolio">Ver todos os projetos</a></section>
  <section class="wrap"><p class="big">Vamos conversar sobre o seu projeto?</p><div class="links">${contacts()}</div></section>`,S.name+' | '+S.role,S.tagline],
 portfolio:()=>{const c=[...new Set(D.projects.map(p=>p.category))];
  return [`<section class="wrap"><h1 style="font-size:clamp(40px,7vw,96px);margin-bottom:40px">Portfólio</h1><div class="filters" role="group" aria-label="Filtrar por categoria">${['Todos',...c].map((x,i)=>`<button aria-pressed="${!i}" data-c="${esc(x)}">${esc(x)}</button>`).join('')}</div><div id="gl">${grid(D.projects)}</div></section>`,'Portfólio | '+S.name,'Projetos de '+S.role]},
 projeto:id=>{const p=D.projects.find(x=>x.id===id);if(!p)return['<div class="wrap"><h2>Projeto não encontrado</h2><a href="#/portfolio">Voltar ao portfólio</a></div>','Não encontrado'];
  return [`<article class="wrap pj"><a class="back" href="#/portfolio">Voltar ao portfólio</a><h1>${esc(p.title)}</h1><p class="m">${esc(p.category)}, ${esc(p.year)}</p>
  <div class="cols" style="grid-template-columns:1fr 1.4fr;margin-bottom:48px"><div class="txt">${paras(p.description)}<p class="info">${esc(p.info)}</p></div><div class="th">${img(p.cover,p.title)}</div></div>
  ${(p.videos||[]).map(v=>`<div class="vid"><iframe src="${esc(embed(v))}" loading="lazy" allowfullscreen title="Vídeo: ${esc(p.title)}"></iframe></div>`).join('')}
  ${p.images?.length?`<div class="gal">${p.images.map(i=>img(i,p.title)).join('')}</div>`:''}</article>`,p.title+' | '+S.name,String(p.description).slice(0,150)]},
 servicos:()=>[`<section class="wrap"><h1 style="font-size:clamp(40px,7vw,96px);margin-bottom:40px">Serviços</h1>${D.services.map(s=>`<div class="svc"><div><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div><div class="im">${img(s.image,s.title)}</div></div>`).join('')}<div class="links"><a class="btn" href="#/contato">Pedir orçamento</a></div></section>`,'Serviços | '+S.name,'Serviços de '+S.role],
 sobre:()=>[`<section class="wrap"><div class="cols"><div>${img(S.photo,S.name)}</div><div class="txt"><h1 style="font-size:clamp(40px,6vw,80px);margin-bottom:28px">Sobre</h1>${paras(S.about)}
  <h2 style="font-size:24px;margin:40px 0 0">Habilidades</h2><div class="tags">${D.skills.map(s=>`<span>${esc(s)}</span>`).join('')}</div>
  <h2 style="font-size:24px">Trajetória</h2><div class="tl">${D.experience.map(e=>`<div><span>${esc(e.period)}</span><div style="display:block;border:0;padding:0"><h3>${esc(e.title)}</h3><p>${esc(e.text)}</p></div></div>`).join('')}</div>
  <h2 style="font-size:24px;margin-top:40px">Formação</h2><div class="tl">${D.education.map(e=>`<div><span>${esc(e.text)}</span><h3>${esc(e.title)}</h3></div>`).join('')}</div></div></div></section>`,'Sobre | '+S.name,String(S.about).slice(0,150)],
 contato:()=>[`<section class="wrap"><h1 style="font-size:clamp(40px,7vw,96px);margin-bottom:32px">Contato</h1><p class="big">${esc(S.email)}</p><div class="links">${contacts()}</div></section>`,'Contato | '+S.name,'Fale com '+S.name]
};
const meta=d=>{let m=document.querySelector('meta[name=description]');m.content=d||''};
const route=()=>{
 const[pg='',id]=location.hash.replace(/^#\//,'').split('/');
 const[h,t,d]=(views[pg]||views[''])(id);
 $('#app').innerHTML=`<div class="vw">${h}</div>`;document.title=t||S.name;meta(d);window.scrollTo(0,0);
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#/'+pg));
 $('#nav').classList.remove('open');$('#burger').setAttribute('aria-expanded','false');
 clearInterval(tcTimer);const tc=$('#tc');
 if(tc){let f=0;tcTimer=setInterval(()=>{f++;const p=n=>String(n).padStart(2,'0');tc.textContent=`${p(Math.floor(f/1500)%100)}:${p(Math.floor(f/25/60)%60)}:${p(Math.floor(f/25)%60)}:${p(f%25)}`},40)}
};
$('#logo').textContent=S.name;
$('#foot').innerHTML=`<span>© ${new Date().getFullYear()} ${esc(S.name)}</span><span>${esc(S.role)}</span>`;
$('#burger').onclick=()=>{const o=$('#nav').classList.toggle('open');$('#burger').setAttribute('aria-expanded',o)};
document.addEventListener('click',e=>{
 const b=e.target.closest('.filters button');
 if(b){document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));const c=b.dataset.c;$('#gl').innerHTML=grid(c==='Todos'?D.projects:D.projects.filter(p=>p.category===c))}
 if(e.target.matches('.gal img,.th img')&&e.target.closest('.pj')){$('#lb').innerHTML=`<img src="${e.target.src}" alt="">`;$('#lb').hidden=false}
 else if(e.target.closest('#lb'))$('#lb').hidden=true;
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#lb').hidden=true});
addEventListener('hashchange',route);route();
})();
