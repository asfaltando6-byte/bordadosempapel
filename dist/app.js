const themes=[['Nossa Senhora','mary'],['Cruz florida','cross'],['Anjo da guarda','angel'],['Sagrado Coração','heart'],['Marcadores de fé','bookmark'],['Flores de devoção','flowers']];
const sampleHTML=themes.map(([title,file],i)=>`<div class="sample"><div class="photo-sample panel-${i}" data-lazy-bg role="img" aria-label="Imagem ilustrativa de ${title} bordado em papel"></div><span class="sample-title">${title}</span></div>`).join('');
document.querySelector('#samples').innerHTML=`<div class="carousel-group">${sampleHTML}</div><div class="carousel-group" aria-hidden="true">${sampleHTML}</div>`;
const bonuses=[['Envelopes para imprimir','Monte um envelope para acompanhar seu cartão bordado.','envelopes'],['Etiquetas para presentes','Acrescente um detalhe de carinho à apresentação da sua peça.','tags'],['Cartões de acompanhamento','Escreva uma mensagem para quem vai receber seu presente.','cards'],['Guia de acabamento e montagem','Consulte as orientações para montar e finalizar suas peças.','guide']];
document.querySelector('#bonuses').innerHTML=bonuses.map(([title,desc,file],i)=>`<article class="bonus"><div class="bonus-photo bonus-${i}" data-lazy-bg role="img" aria-label="Imagem ilustrativa de ${title}"><span class="bonus-badge">BÔNUS ${String(i+1).padStart(2,'0')}</span></div><div class="bonus-content"><span class="eyebrow">PRESENTE PARA VOCÊ · PDF</span><h3>${title}</h3><p>${desc}</p><div class="bonus-value"><small>Valor de referência sugerido</small><s>R$ ${[14.90,9.90,9.90,14.90][i].toFixed(2).replace('.',',')}</s><strong>GRÁTIS NO KIT COMPLETO</strong></div></div></article>`).join('');
document.querySelector('#year').textContent=new Date().getFullYear();


// Keep the mobile CTA available after the hero, without covering the plan choices.
(()=>{
 const sticky=document.getElementById('mobile-cta');
 const heroButton=document.querySelector('.hero .button');
 const offers=document.getElementById('ofertas');
 if(!sticky||!heroButton||!offers)return;
 let heroPassed=false,offersVisible=false;
 const update=()=>{sticky.hidden=!heroPassed||offersVisible;};
 if('IntersectionObserver' in window){
  const heroObserver=new IntersectionObserver(([entry])=>{
   heroPassed=entry.boundingClientRect.bottom<=0;
   update();
  });
  const offersObserver=new IntersectionObserver(([entry])=>{
   offersVisible=entry.isIntersecting;
   update();
  });
  heroObserver.observe(heroButton);
  offersObserver.observe(offers);
 }else{
  let scheduled=false;
  const measure=()=>{
   scheduled=false;
   heroPassed=heroButton.getBoundingClientRect().bottom<=0;
   const rect=offers.getBoundingClientRect();
   offersVisible=rect.top<window.innerHeight&&rect.bottom>0;
   update();
  };
  const schedule=()=>{
   if(!scheduled){scheduled=true;window.requestAnimationFrame(measure);}
  };
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule,{passive:true});
  measure();
 }
})();

// Fetch photo sheets as their sections approach the viewport.
(()=>{
 const photos=document.querySelectorAll('[data-lazy-bg]');
 if(!('IntersectionObserver' in window)){photos.forEach(el=>el.removeAttribute('data-lazy-bg'));return;}
 const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.removeAttribute('data-lazy-bg');observer.unobserve(entry.target);}});},{rootMargin:'300px 0px'});
 photos.forEach(el=>observer.observe(el));
})();



// Keep the automatic gallery running while its section is visible.
(()=>{const section=document.querySelector('.results');if(!section)return;if('IntersectionObserver' in window){const observer=new IntersectionObserver(([entry])=>section.classList.toggle('is-offscreen',!entry.isIntersecting),{rootMargin:'150px'});observer.observe(section);}})();

// Load silent clips only as their cards enter the viewport; pause offscreen playback.
(()=>{
 const videos=[...document.querySelectorAll('.result-video')];
 if(!videos.length)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const states=new Map();
 const hydrate=video=>{if(!video.getAttribute('src')){video.src=video.dataset.videoSrc;video.load();}};
 const sync=video=>{
  const state=states.get(video);
  const button=video.parentElement.querySelector('.video-toggle');
  const shouldPlay=state.visible&&!document.hidden&&!state.paused&&(!reduced.matches||state.requested);
  video.muted=true;video.defaultMuted=true;video.volume=0;
  if(shouldPlay){hydrate(video);const promise=video.play();if(promise)promise.catch(()=>{button?.setAttribute('aria-label','Reproduzir vídeo');if(button)button.firstElementChild.textContent='▶';});}
  else video.pause();
  if(button){button.setAttribute('aria-pressed',String(state.paused));button.setAttribute('aria-label',shouldPlay?'Pausar vídeo':'Reproduzir vídeo');button.firstElementChild.textContent=shouldPlay?'Ⅱ':'▶';}
 };
 videos.forEach(video=>{
  states.set(video,{visible:false,paused:false,requested:false});
  video.muted=true;video.defaultMuted=true;video.volume=0;video.autoplay=false;
  video.parentElement.querySelector('.video-toggle')?.addEventListener('click',()=>{const state=states.get(video);state.paused=!video.paused;state.requested=true;sync(video);});
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{states.get(entry.target).visible=entry.isIntersecting;sync(entry.target);}),{threshold:0.12});
  videos.forEach(video=>observer.observe(video));
 }else{
  let scheduled=false;
  const measure=()=>{scheduled=false;videos.forEach(video=>{const r=video.getBoundingClientRect();states.get(video).visible=r.top<window.innerHeight&&r.bottom>0&&r.left<window.innerWidth&&r.right>0;sync(video);});};
  const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(measure);}};
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});measure();
 }
 document.addEventListener('visibilitychange',()=>videos.forEach(sync));
 reduced.addEventListener?.('change',()=>videos.forEach(sync));
})();
