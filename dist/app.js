const themes=[['Nossa Senhora','mary'],['Cruz florida','cross'],['Anjo da guarda','angel'],['Sagrado Coração','heart'],['Marcadores de fé','bookmark'],['Flores de devoção','flowers']];
const sampleHTML=themes.map(([title,file],i)=>`<div class="sample"><div class="photo-sample panel-${i}" data-lazy-bg role="img" aria-label="Imagem ilustrativa de ${title} bordado em papel"></div><span class="sample-title">${title}</span></div>`).join('');
document.querySelector('#samples').innerHTML=`<div class="carousel-group">${sampleHTML}</div><div class="carousel-group" aria-hidden="true">${sampleHTML}</div>`;
document.querySelector('#gallery').innerHTML=themes.map(([title,file],i)=>`<figure class="piece"><div class="photo-sample panel-${i}" data-lazy-bg role="img" aria-label="Exemplo ilustrativo: ${title}"></div><figcaption>${title}</figcaption></figure>`).join('');
const bonuses=[['Envelopes para imprimir','Um acabamento delicado para acompanhar seus cartões.','envelopes'],['Etiquetas para presentes','O detalhe final para sua embalagem.','tags'],['Cartões de acompanhamento','Espaço para escrever uma mensagem especial.','cards'],['Guia de acabamento','Orientações para montar e apresentar suas peças.','guide']];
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
