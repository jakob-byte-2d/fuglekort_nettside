// fuglekort.no: tegner kortstokkene fra kortstokker.json, blar i raden,
// og lar folk få beskjed når en kortstokk kommer (Supabase, tabellen kortstokk_varsler).
const SUPA={url:'https://qfustbltxgbpwsntcrpd.supabase.co',key:'sb_publishable_tQmgTjIyvYtMLJRL3o2Vaw_o2sYYpYt'};
const CONTACT='post.fuglekort@gmail.com';

const rail=document.querySelector('#rail');
const dialog=document.querySelector('#deck');
const form=document.querySelector('#notify');
const errorEl=document.querySelector('#notify-error');
const doneEl=document.querySelector('#notify-done');
let decks=[],current=null;

const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function render(){
  rail.innerHTML=decks.map(d=>{
    const ute=d.status==='ute';
    const inner=`<div class="box"><img src="${esc(d.eske)}" alt="Esken ${esc(d.navn)}" loading="lazy" width="740" height="1024"><span class="badge">${ute?'UTE NÅ':'KOMMER'}</span></div>
      <h3>${esc(d.navn)}</h3><p>${esc(d.kort)}${ute?` <span class="go">Se ${esc(new URL(d.url).host)} ↗</span>`:''}</p>`;
    return ute
      ?`<a class="deck ute" href="${esc(d.url)}">${inner}</a>`
      :`<button type="button" class="deck kommer" data-slug="${esc(d.slug)}" aria-haspopup="dialog">${inner}</button>`;
  }).join('');
  rail.querySelectorAll('button.deck').forEach(b=>b.addEventListener('click',()=>open(b.dataset.slug)));
  updateArrows();
}

// Piler: én eske om gangen
const step=()=>{const d=rail.querySelector('.deck');return d?d.getBoundingClientRect().width+22:240};
document.querySelectorAll('.arrow').forEach(a=>a.addEventListener('click',()=>rail.scrollBy({left:step()*Number(a.dataset.dir),behavior:'smooth'})));
function updateArrows(){
  const [prev,next]=document.querySelectorAll('.arrow');
  prev.disabled=rail.scrollLeft<4;
  next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-4;
}
rail.addEventListener('scroll',()=>requestAnimationFrame(updateArrows),{passive:true});
addEventListener('resize',updateArrows);

// Dialogen for en kortstokk som kommer
function open(slug){
  const d=decks.find(x=>x.slug===slug);if(!d||d.status==='ute')return;
  current=d;
  document.querySelector('#deck-img').src=d.eske;
  document.querySelector('#deck-img').alt=`Esken ${d.navn}`;
  document.querySelector('#deck-name').textContent=d.navn;
  document.querySelector('#deck-om').textContent=d.om||d.kort;
  const eks=document.querySelector('#deck-eks');
  eks.textContent=d.eksempler?`For eksempel ${d.eksempler}.`:'';eks.hidden=!d.eksempler;
  form.reset();form.hidden=false;doneEl.hidden=true;clearError();
  setButton(false);
  if(history.replaceState)history.replaceState(null,'',`#${slug}`);
  dialog.showModal();
}
dialog.addEventListener('close',()=>{if(location.hash&&history.replaceState)history.replaceState(null,'',location.pathname)});
dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('[data-close]'))dialog.close()});

function clearError(){errorEl.hidden=true;errorEl.textContent=''}
function showError(msg,field){errorEl.textContent=msg;errorEl.hidden=false;if(field)form.elements[field].focus()}
function setButton(busy){const b=form.querySelector('button');b.disabled=busy;b.textContent=busy?'Sender …':'Gi meg beskjed'}
function done(){form.hidden=true;doneEl.hidden=false;doneEl.textContent=`Takk! Vi sender én e-post når ${current.navn} kommer.`}

form.addEventListener('submit',async e=>{
  e.preventDefault();clearError();
  const epost=form.elements.epost.value.trim().toLowerCase();
  if(form.elements.nettside.value){done();return}                      // fylt ut av en robot
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(epost)){showError('Skriv inn en gyldig e-postadresse.','epost');return}
  if(!form.elements.samtykke.checked){showError('Kryss av for at vi kan sende deg én e-post.','samtykke');return}
  setButton(true);
  try{
    const r=await fetch(`${SUPA.url}/rest/v1/kortstokk_varsler?columns=epost,kortstokk,samtykke`,{method:'POST',
      headers:{apikey:SUPA.key,Authorization:`Bearer ${SUPA.key}`,'Content-Type':'application/json',Prefer:'return=minimal'},
      body:JSON.stringify({epost,kortstokk:current.slug,samtykke:true})});
    if(r.ok){done();return}
    let j={};try{j=await r.json()}catch(x){}
    if(r.status===409||j.code==='23505'){done();return}                // står allerede på lista
    showError(j.code==='P0001'&&j.message?j.message:`Det gikk ikke å lagre. Prøv igjen, eller skriv til ${CONTACT}.`);
  }catch(x){showError(`Fikk ikke kontakt. Sjekk nettet og prøv igjen, eller skriv til ${CONTACT}.`)}
  finally{setButton(false)}
});

addEventListener('hashchange',()=>{const s=location.hash.slice(1);if(decks.some(d=>d.slug===s))open(s)});
fetch('kortstokker.json').then(r=>r.json()).then(list=>{
  decks=list;render();
  const slug=location.hash.slice(1);if(slug)open(slug);
}).catch(()=>{rail.innerHTML='<p class="hint">Kortstokkene kunne ikke lastes. Last siden på nytt.</p>'});
