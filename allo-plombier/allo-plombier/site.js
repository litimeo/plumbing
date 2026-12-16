'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const money = value => value.toLocaleString('fr-FR') + ' DH';
const icon = id => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>';
const asset = id => './assets/' + id + '.webp';
const play = (el, frames, duration = 430) => {
  if (!reducedMotion.matches) el.animate(frames, {duration, easing:'cubic-bezier(.19,1,.22,1)'});
};

const menu = $('#menu');
const headerLinks = $$('.wide-nav a');
for(const nav of [$('#menu nav'),$('.foot-links')]) {
  headerLinks.forEach((link,i)=>{
    const copy = link.cloneNode(true);
    copy.style.setProperty('--order', i);
    nav.append(copy);
  });
}
$('header .menu-toggle').onclick=()=>menu.showModal();
$('#menu .menu-toggle').onclick=()=>menu.close();
$$('#menu a').forEach(link=>link.addEventListener('click',()=>menu.close()));
const desktop=matchMedia('(min-width: 820px)');
desktop.addEventListener('change',()=>{ if(desktop.matches) menu.close(); });

$$('.stars').forEach(row => row.innerHTML = icon('star').repeat(5));
for (let i=0; i<3; i++) {
  const copy = $('.belt div').cloneNode(true);
  copy.setAttribute('aria-hidden','true');
  $('.belt').append(copy);
}

const postcodes = [[10000,99999]];
const covers = code => postcodes.some(([low,high]) => +code>=low && +code<=high);
function visitDate() {
  const date = new Date(Date.now() + (48 + 1)*3600000);
  if (date.getUTCDay() === 0) date.setUTCDate(date.getUTCDate()+1);
  return date.toLocaleDateString('fr-FR',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
}
const area = $('#postcode');
const localCode = $('#local-code');
const fields = $('#request').elements;
const validCode = code => /^\d{5}$/.test(code);
function markError(input, label, message) {
  input.setAttribute('aria-invalid','true');
  label.hidden = false;
  label.textContent = message;
  input.focus();
}
const suburbs = [
  ['Casablanca','20000'],['Rabat','10000'],['Marrakech','40000'],['Fès','30000'],
  ['Tanger','90000'],['Agadir','80000'],['Meknès','50000'],['Oujda','60000']
];
for (const [name, code] of suburbs) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.dataset.code = code;
  button.setAttribute('aria-pressed', 'false');
  button.onclick = () => {
    localCode.value = code;
    $('#local-check').requestSubmit();
  };
  $('.suburbs').append(button);
}
let checkedCode='';
function showCoverage(code) {
  const inArea = covers(code);
  checkedCode = inArea ? code : '';
  fields.area.value = checkedCode;
  fields.area.removeAttribute('aria-invalid');
  formError.hidden=true;
  $$('.suburbs button').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.code===code));
  $('#area-result').hidden = $('#local-result').hidden = !inArea;
  if(!inArea) return;
  const suburb = suburbs.find(([,region])=>region===code);
  const detail = 'Visite proposée le ' + visitDate().replace(/\.$/,'') + '. Prévoyez environ 20 minutes.';
  $('#area-title').textContent = 'Oui ! Nous venons au ' + code + '.';
  $('#area-detail').textContent = detail;
  $('#local-result p').textContent = 'Nous desservons ' + (suburb ? suburb[0]+' ('+code+')' : code) + '. ' + detail;
}
[area,localCode,fields.area].forEach(input => input.addEventListener('input', () => {
  input.value = input.value.replace(/\D/g,'').slice(0,5);
}));
for(const [input,error] of [[area,$('#postcode-error')],[localCode,$('#local-error')]]) {
  input.addEventListener('input', () => {
    error.hidden = true;
    input.removeAttribute('aria-invalid');
    if (checkedCode) showCoverage('');
  });
  input.form.addEventListener('submit', event => {
    event.preventDefault();
    const code=input.value;
    if (!validCode(code)) return markError(input,error,'Entrez votre code postal à 5 chiffres.');
    for(const field of [area,localCode]) {
      field.value = code;
      field.removeAttribute('aria-invalid');
    }
    $('#postcode-error').hidden = $('#local-error').hidden = true;
    showCoverage(code);
    if (!checkedCode) return markError(input,error,'Le code ' + code + ' n’est pas valide.');
    input.blur();
    requestAnimationFrame(() => {
      if (input.form.getBoundingClientRect().bottom > innerHeight-16) input.form.scrollIntoView({block:'center'});
    });
  });
}

const jobs = [
  {id:'leaks',title:'Réparation de fuites',short:'Fuites',badge:'Fini le goutte-à-goutte',copy:'On localise la fuite, on répare et on teste.',label:'Nombre de fuites',unit:'fuite',start:2,base:200,extra:100,detail:'Tuyaux apparents'},
  {id:'drains',title:'Débouchage',short:'Débouchage',badge:'Ça s’écoule',copy:'Éviers lents, douches et évacuations bouchées.',label:'Canalisations bouchées',unit:'canalisation',base:250,extra:150,detail:'Accès standard'},
  {id:'hot-water',title:'Chauffe-eau',short:'Chauffe-eau',badge:'Eau chaude',copy:'Remplacement de chauffe-eau électrique, à gaz ou solaire.',label:'Capacité',sizes:[80,125,160,250,315,400],prices:[1800,2200,2800,3600,4500,5500],start:3,detail:'Électrique à cuve'},
  {id:'taps',title:'Robinetterie',short:'Robinets',badge:'Neuf',copy:'Mitigeur de cuisine ou robinets de salle de bain.',label:'Nombre de robinets',unit:'robinet',base:150,extra:80,detail:'Robinets fournis par vous'},
  {id:'toilets',title:'Toilettes',short:'Toilettes',badge:'Silence',copy:'Chasse qui coule, fixation ou joint défectueux.',label:'Nombre de toilettes',unit:'toilettes',base:200,extra:120,detail:'Réparation de chasse'},
  {id:'bathrooms',title:'Salle de bain',short:'Salle de bain',badge:'Renouveau',copy:'Tuyauterie et équipements pour votre rénovation.',label:'Équipements à poser',unit:'équipement',start:3,base:800,extra:500,detail:'Plomberie seule'}
];
const priceFor = (job,n) => job.prices ? job.prices[n-1] : job.base + (n-1)*job.extra;
$('.rail').innerHTML = jobs.map((job,i) => `
  <button type="button" class="service panel" data-job="${i}" aria-label="Estimer : ${job.title}">
    <span class="photo"><img src="${asset(job.id)}" loading="lazy" width="502" height="502" alt=""></span>
    <span class="tag">${job.badge}</span>
    <strong>${job.title}</strong>
    <span class="blurb">${job.copy}</span>
    <span class="cost">Dès ${money(priceFor(job,1))}</span>
  </button>`).join('');
// Each marker opens a job-specific explanation before changing the estimator.
const spots = [
  {x:244,y:199,job:1,place:'Douche',title:'Les pieds dans l’eau ?',advice:'Si la douche se remplit, dites-nous si le lavabo s’écoule lentement aussi.',link:'Prix d’un débouchage'},
  {x:522,y:202,job:4,place:'Toilettes',title:'La chasse coule encore ?',advice:'Un joint ou une vanne suffit souvent. On vérifie avant de proposer un remplacement.',link:'Prix d’une réparation'},
  {x:238,y:383,job:3,place:'Cuisine',title:'Ça goutte sans arrêt ?',advice:'Bec ou base du robinet : la réparation diffère. Nous posons aussi votre nouveau mitigeur.',link:'Prix d’un robinet'},
  {x:463,y:364,job:0,place:'Buanderie',title:'De l’eau sous le lavoir ?',advice:'Après une lessive ou toute la journée ? Cet indice aide à trouver la fuite.',link:'Prix d’une fuite'},
  {x:704,y:293,job:2,place:'Chauffe-eau',title:'Douche froide en plein milieu ?',advice:'Dites-nous combien de douches avant l’eau froide. Comparez les prix par capacité.',link:'Prix d’un chauffe-eau'}
];
function showSpot(spot) {
  $$('.spot').forEach((button,i)=>button.setAttribute('aria-pressed',spots[i]===spot));
  $('#problem').textContent=spot.title;
  $('#advice').textContent=spot.advice;
  $('#estimate-link').textContent=spot.link;
  $('#estimate-link').onclick=()=>selectJob(spot.job,false);
}
spots.forEach(spot=>{
  const button=document.createElement('button');
  button.className='spot';
  button.setAttribute('aria-label',spot.place);
  button.setAttribute('aria-controls','problem advice');
  button.style.left=spot.x/800*100+'%';
  button.style.top=spot.y/560*100+'%';
  button.innerHTML=icon('plus')+icon('tick');
  button.onclick=()=>{
    showSpot(spot);
    play($('.finding > div'),[{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}]);
  };
  $('.house').append(button);
});
showSpot(spots[2]);

let activeJob = 0;
const quantities = jobs.map(job => job.start || 1);
const slider = $('#size');
$('.choice-list').innerHTML = jobs.map(job => '<button type="button">'+job.short+'</button>').join('');
function renderPrice() {
  const job = jobs[activeJob];
  const n = quantities[activeJob] = +slider.value;
  $('#size-value').textContent = job.sizes ? job.sizes[n-1]+' L' : n+' '+job.unit+(n>1&&!job.unit.endsWith('s')?'s':'');
  slider.setAttribute('aria-valuetext',$('#size-value').textContent);
  $('#total').textContent = money(priceFor(job,n));
  $('#bill-title').textContent = job.title;
  const first = job.sizes ? 'Chauffe-eau '+job.sizes[n-1]+' L posé' : 'Premier point';
  const lines = [['Visite', 'Gratuite'], [first, money(job.prices ? priceFor(job,n) : job.base)]];
  if (!job.prices && n>1) lines.push([(n-1)+' de plus × '+money(job.extra),money((n-1)*job.extra)]);
  $('.bill').innerHTML=lines.map(([label,cost])=>`<div><dt>${label}</dt><dd>${cost}</dd></div>`).join('');
  slider.style.setProperty('--fill',((n-1)/(+slider.max-1)*100)+'%');
}
function selectJob(index,animate=true) {
  activeJob = index;
  const job = jobs[index];
  $$('.choice-list button').forEach((btn,i) => btn.setAttribute('aria-pressed',i===index));
  $('#size-label').textContent = job.label;
  $('#size-detail').textContent = job.detail;
  slider.value = quantities[index];
  renderPrice();
  if(animate) {
    play($('#total'),[{transform:'scale(.88)',opacity:.4},{transform:'scale(1)',opacity:1}]);
    play($('.clipboard'),[{transform:'rotate(8deg)'},{transform:'rotate(0)'}]);
  }
}
slider.addEventListener('input',renderPrice);
$$('.choice-list button').forEach((btn,i) => btn.onclick = () => selectJob(i));
$$('.service').forEach((btn,i) => btn.onclick = () => {
  selectJob(i);
  $('.choice-list button[aria-pressed=true]').focus({preventScroll:true});
  $('.calculator').scrollIntoView({block:'center'});
});
selectJob(0,false);

const reviews = [
  ['Salma B.','Casablanca','il y a 2 semaines','#0d5fbf','Le robinet me réveillait la nuit. Réparé en une visite, et tout a été rangé sous l’évier.'],
  ['Youssef E.','Marrakech','il y a 3 semaines','#138449','La douche débordait. Ils ont débouché et montré ce qui bloquait.'],
  ['Khadija A.','Fès','il y a un mois','#c53341','Le devis détaillait le chauffe-eau, la pose et l’enlèvement. C’est exactement ce qu’on a payé.'],
  ['Mehdi et Imane','Rabat','il y a un mois','#6337c7','On voulait garder l’ancien évier. Ils ont trouvé un mitigeur adapté et laissé la cuisine impeccable.'],
  ['Rachid O.','Tanger','il y a 2 mois','#096573','Après des semaines de chasse qui coulait, enfin une nuit au calme.']
];
let current = 0;
function renderReview(delta) {
  current = (current+delta+reviews.length)%reviews.length;
  const [author,suburb,when,colour,quote] = reviews[current];
  $('blockquote').textContent = '“'+quote+'”';
  $('.initial').textContent = author[0];
  $('.initial').style.backgroundColor = colour;
  $('.byline strong').textContent = author;
  $('.byline p').textContent = suburb+' · '+when;
  $('#position').textContent = (current+1)+' / '+reviews.length;
  if (delta) play($('.review'),[{transform:'translateX('+(delta*35)+'px) rotate('+(delta*3)+'deg)',opacity:.35},{transform:'none',opacity:1}]);
}
renderReview(0);
$$('[data-slide]').forEach(btn => btn.onclick = () => renderReview(+btn.dataset.slide));
let origin;
$('.stack').addEventListener('pointerdown',e => origin=[e.clientX,e.clientY]);
$('.stack').addEventListener('pointercancel',() => origin=null);
$('.stack').addEventListener('pointerup',e => {
  if(!origin) return;
  const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
  if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5) renderReview(dx<0?1:-1);
  origin=null;
});
// Quote form stays entirely in this tab. There is no submission endpoint.
const pages = $$('.page');
const timing = ['Au plus vite','Ce mois-ci','Sous 3 mois','Juste un prix'];
const selection = [null,null];
let step = 0;
let transition;
const formError = $('.quote-form .error');
function goToPage(n, focus=true) {
  clearTimeout(transition);
  transition = null;
  step = n;
  pages.forEach((page,i)=>page.hidden = i!==n);
  const value=Math.min(3,n+1);
  $('.track span').style.transform = 'scaleX('+value/3+')';
  $('.track').setAttribute('aria-valuenow',value);
  if (n===1 || n===2) {
    const title=jobs[selection[0]].title;
    pages[n].querySelector('.job-recap').textContent=n===1?title:title+' · '+timing[selection[1]];
  }
  if(n<2) [...pages[n].querySelectorAll('.options button')].forEach((btn,i)=>btn.classList.toggle('chosen',selection[n]===i));
  if(focus) pages[n].querySelector('h3').focus({preventScroll:true});
  updateDock();
}
[jobs.map(job => job.title),timing].forEach((items,n) => {
  const group = pages[n].querySelector('.options');
  items.forEach((title,i) => {
    const btn=document.createElement('button');
    btn.type='button';
    btn.textContent = title;
    btn.onclick=()=>{
      if(transition || n!==step) return;
      selection[n] = i;
      if(n===0) selectJob(i,false);
      for(const b of group.children) b.classList.toggle('chosen',b===btn);
      transition=setTimeout(()=>goToPage(n+1),reducedMotion.matches?0:275);
    };
    group.append(btn);
  });
});
$$('.return').forEach(btn => btn.onclick = () => goToPage(step-1));
$('#exact').addEventListener('click',() => preselect(activeJob));
function preselect(i) {
  if (i!==activeJob) selectJob(i,false);
  selection[0] = i;
  selection[1] = null;
  goToPage(1,false);
}
function clearForm() {
  $('#request').reset();
  selection.fill(null);
  fields.area.value = checkedCode;
  formError.hidden=true;
  $$('#request [aria-invalid]').forEach(input=>input.removeAttribute('aria-invalid'));
  goToPage(0,false);
}
$('#restart').onclick = clearForm;
$$('a[href="#quote"]').forEach(a => a.addEventListener('click', () => {
  if(step===3) clearForm();
}));
$('#request').addEventListener('input',event=>{
  event.target.removeAttribute('aria-invalid');
  formError.hidden=true;
});
$('#request').addEventListener('submit',event=>{
  event.preventDefault();
  if(step!==2) return;
  const name=fields.customer.value.trim();
  const phone=fields.phone.value.replace(/[\s()-]/g,'');
  const code=fields.area.value;
  if(!/\p{L}/u.test(name)) return markError(fields.customer,formError,'Entrez votre nom.');
  if(!/^(?:0|\+?212)[5-7]\d{8}$/.test(phone)) return markError(fields.phone,formError,'Entrez un numéro marocain, ex. 06 12 34 56 78.');
  if(!validCode(code)) return markError(fields.area,formError,'Entrez un code postal à 5 chiffres.');
  if(!covers(code)) return markError(fields.area,formError,'Ce code postal n’est pas valide.');
  formError.hidden=true;
  $('#recap').textContent = jobs[selection[0]].title+' · '+timing[selection[1]]+' · '+code;
  $('#request').reset();
  goToPage(3);
  play($('.tap'),[{transform:'translateY(0)'},{transform:'translateY(-14px) rotate(6deg)'},{transform:'translateY(0)'}],500);
});

const projects = [
  {headline:'Place à la baignoire',alt:'Baignoire près d’une fenêtre et meuble en bois',place:'Casablanca',name:'Salle de bain',image:'cottesloe',service:5,scope:'Baignoire, lavabo, douche',story:'Nouvel agencement pour une baignoire près de la fenêtre : évacuation déplacée, nouvelles arrivées d’eau et robinets muraux en laiton.'},
  {headline:'Un évier plus profond',alt:'Mitigeur en laiton sur un évier blanc',place:'Rabat',name:'Cuisine',image:'subiaco',service:3,scope:'Évier et mitigeur',story:'L’évier profond laissait peu de place. Évacuation repositionnée, mitigeur haut posé et placard dégagé.'},
  {headline:'Se rincer au jardin',alt:'Douche extérieure dans une cour arborée',place:'Agadir',name:'Douche extérieure',image:'trigg',service:5,scope:'Eau chaude et évacuation',story:'Eau chaude et froide jusqu’à la cour, tuyaux cachés derrière le bois et douche de tête.'}
];
const dialog = $('#detail');
function showDialog(label,title,copy,photo,job) {
  $('#dialog-label').textContent=label;
  $('#dialog-title').textContent=title;
  $('#dialog-text').textContent=copy;
  const img=$('#dialog-image');
  img.hidden=!photo;
  if(photo) { img.src=asset(photo); img.alt=title; }
  const action=$('#dialog-action');
  action.hidden=job===undefined;
  action.textContent=photo?'Mon devis gratuit':'Préparer ma demande';
  action.onclick=e=>{
    e.preventDefault();
    dialog.close();
    if(typeof job==='number') preselect(job);
    $('#quote').scrollIntoView();
  };
  dialog.showModal();
}
$('.close').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{
  if(event.target!==dialog) return;
  const rect=dialog.getBoundingClientRect();
  if(event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
});
projects.forEach(project=>{
  const story=document.createElement('article');
  story.className='story';
  story.innerHTML=`
    <button class="project panel" aria-label="Voir : ${project.name} à ${project.place}" aria-haspopup="dialog">
      <img src="${asset(project.image)}" loading="lazy" width="1024" height="504" alt="${project.alt}">
      <i>${icon('plus')}</i>
    </button>
    <div class="story-copy">
      <span class="eyebrow">${project.place} · ${project.name}</span>
      <h3>${project.headline}</h3>
      <p>${project.story}</p>
      <a href="#quote" class="button">Devis pour un projet similaire</a>
    </div>`;
  story.querySelector('.project').onclick=()=>showDialog(project.scope,project.name+' à '+project.place,project.story,project.image,project.service);
  story.querySelector('a').onclick=()=>preselect(project.service);
  $('.projects').append(story);
});
$$('[data-call]').forEach(btn=>btn.onclick=()=>showDialog('Allo Plombier','Appeler','Numéro à ajouter. Vous pouvez préparer votre demande en ligne.',null,null));
$('[data-info="privacy"]').onclick=()=>showDialog('Allo Plombier','Confidentialité','La vérification et le formulaire restent dans votre navigateur. Rien n’est enregistré ni envoyé.');
$('[data-info="terms"]').onclick=()=>showDialog('Allo Plombier','Conditions','Les tarifs sont indicatifs. Un plombier confirme le prix final et l’horaire. Le formulaire ne réserve pas de visite.');
$$('details').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open) $$('details').forEach(other=>{ if(other!==d) other.open=false; });
}));

// Animate the promise once, in reading order. Static content stays visible without motion.
if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const heading=$('#steps-title');
  const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
  const words=[];
  while (walker.nextNode()) words.push(walker.currentNode);
  words.forEach(node=>node.replaceWith(...node.textContent.split(/(\s+)/).map(word=>{
    if(!word.trim()) return word;
    const span=document.createElement('span');
    span.textContent=word;
    return span;
  })));
  const appear=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) {
      if(!isIntersecting) continue;
      appear.unobserve(target);
      if(target===heading) {
        heading.querySelectorAll('span').forEach((word,i)=>word.animate([{opacity:.32},{opacity:1}],{
          duration:430,delay:65*i,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'
        }));
      }else{
        play(target,[{transform:'translateY(24px)',opacity:.15},{transform:'none',opacity:1}],680);
      }
    }
  },{rootMargin:'0px 0px -4% 0px'});
  [heading,...$$('.section-head, .house, .story, .steps li, .van, .districts, .quote-form')].forEach(el=>appear.observe(el));
}
const dock = $('.dock');
const navTargets=headerLinks.map(link=>$(link.hash));
const masthead=$('.masthead');
let activeSection;
function updateNavigation(){
  if(!desktop.matches) return;
  masthead.classList.toggle('scrolled',scrollY>24);
  const line=innerHeight*.36;
  const section=navTargets.findIndex(el=>{
    const rect=el.getBoundingClientRect();
    return rect.top<=line && rect.bottom>line;
  });
  if(activeSection===section) return;
  activeSection=section;
  headerLinks.forEach((link,i)=>{
    if(i===section) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
function updateDock(){
  if(desktop.matches) return;
  const form=$('#request').getBoundingClientRect();
  const pastHero=$('.hero').getBoundingClientRect().bottom<innerHeight*.4;
  const nearQuote=form.top<innerHeight-32 && form.bottom>0;
  const dockHeight=dock.offsetHeight+32;
  const overlapsControls=[$('.estimate'),$('.review-controls'),$('.finding'),$('#local-check')].some(element=>{
    const bounds=element.getBoundingClientRect();
    return bounds.top < innerHeight && bounds.bottom > innerHeight-dockHeight;
  });
  const show=pastHero && !nearQuote && !overlapsControls && $('footer').getBoundingClientRect().top>innerHeight-dockHeight;
  dock.classList.toggle('show',show);
  dock.inert=!show;
}
let ticking=false;
function onScroll(){
  if(ticking) return;
  ticking=true;
  requestAnimationFrame(()=>{ticking=false;updateNavigation();updateDock()});
}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
new ResizeObserver(onScroll).observe(document.body);
updateNavigation();
updateDock();
