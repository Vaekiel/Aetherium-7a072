/* AETHERIUM — universal revealed card front. Rendering only. */
const ICONS = Object.freeze({
  eclat: './assets/icons/stat-eclat-hd.webp',
  garde: './assets/icons/stat-garde-hd.webp',
  flux: './assets/icons/stat-flux-hd.webp'
});
const element=(tag,cls='',text='')=>{
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text)node.textContent=text;
  return node;
};
function fitTitle(title){
  const zone=title.parentElement;
  if(!zone?.isConnected||!zone.clientWidth)return;
  const width=zone.closest('.recto-lab-card')?.clientWidth||320;
  const max=width>365?25:width>300?21:Math.max(11,Math.floor(width*.06));
  const min=7;
  title.style.fontSize=max+'px';
  while(parseFloat(title.style.fontSize)>min &&
    (title.scrollWidth>zone.clientWidth-12||title.scrollHeight>zone.clientHeight-4)){
    title.style.fontSize=(parseFloat(title.style.fontSize)-.5)+'px';
  }
}
function cardLabel(card){
  // Rarity comes directly from the actual card's metadata, not an illustration.
  const names={common:'Commune',uncommon:'Inhabituelle',rare:'Rare',epic:'Épique',legendary:'Légendaire'};
  return names[card.rarity]||card.rarity;
}

export function createCardFront({card,finish='normal',artwork}){
  const front=element('article','recto-lab-card recto-lab-'+finish);
  front.dataset.rarity=card.rarity;
  front.dataset.cardId=String(card.id);
  front.style.setProperty('--recto-rarity',({
    common:'#f9fbff',uncommon:'#62dfa8',rare:'#64b9ff',epic:'#cc82ff',
    legendary:'#ffd27b'})[card.rarity]||'#f9fbff');
  front.setAttribute('aria-label',card.name+', '+cardLabel(card)+
    ', Éclat '+card.attack+', Garde '+card.health);

  // Authentic universal card back under independent, readable HTML zones.
  const back=element('img','recto-lab-original-back');
  back.src='./assets/cards/aetherium-back-original-v3.webp';
  back.alt='';back.setAttribute('aria-hidden','true');
  back.decoding='async';front.append(back);

  const titleZone=element('header','recto-lab-title-plaque');
  const title=element('strong','recto-lab-name',card.name);
  titleZone.append(title);front.append(titleZone);

  const art=element('div','recto-lab-art');
  // Reuse the image node, including its original load/error fallback.
  const image=artwork.querySelector('img');
  image.classList.add('recto-lab-illustration');
  if(!image.alt)image.alt='Illustration de '+card.name;
  // Narrow 2:3 artworks must fill the same aperture as the wider Origines art.
  // Never stretch the source; retain the complete original for inspection.
  const fitArt=()=>{
    if(!image.naturalWidth||!image.naturalHeight)return;
    art.classList.toggle('recto-art-portrait',image.naturalWidth/image.naturalHeight<.75);
  };
  image.addEventListener('load',fitArt);
  fitArt();
  art.append(image);front.append(art);
  decorateArt(front,art,card,finish);

  const footer=element('div','recto-lab-footer');
  const rarity=element('div','recto-lab-rarity');
  rarity.append(
    element('span','recto-lab-rarity-label',cardLabel(card)),
    element('span','recto-lab-divider','✦'),
    element('span','recto-lab-type',card.type)
  );
  const stats=element('div','recto-lab-stats');
  const flux=Math.max(1,Math.round((card.attack+card.health)/4));
  for(const [key,label,num] of [
    ['eclat','Éclat',card.attack],['garde','Garde',card.health],['flux','Flux',flux]
  ]){
    const stat=element('div','recto-lab-stat');
    const icon=element('img','recto-lab-stat-icon');
    icon.src=ICONS[key];icon.alt='';icon.setAttribute('aria-hidden','true');
    const statCopy=element('span','recto-lab-stat-copy');
    statCopy.append(element('small','',label),element('strong','',String(num)));
    stat.append(icon,statCopy);stats.append(stat);
  }
  footer.append(rarity,stats);front.append(footer);
  requestAnimationFrame(()=>fitTitle(title));
  if(typeof ResizeObserver==='function'){
    // Observe only while mounted; release detached cards after resizing.
    const observer=new ResizeObserver(()=>{
      if(!front.isConnected){observer.disconnect();return;}
      fitTitle(title);
    });
    observer.observe(front);
  }
  return front;
}
export function attachRectoLabInspector({panel,card,finish,artwork}){
  const front=createCardFront({card,finish,artwork});
  artwork.replaceWith(front);
  // A full-size illustration stays available outside the card when cropped.
  const image=front.querySelector('.recto-lab-illustration');
  const copy=panel.querySelector('.inspector-copy');
  if(copy&&image){
    const link=element('a','recto-full-art-link','Voir l’illustration entière');
    link.target='_blank';link.rel='noopener noreferrer';
    const syncLink=()=>{
      const src=image.currentSrc||image.src;
      const isPortrait=image.naturalWidth>0&&image.naturalHeight>0&&image.naturalWidth/image.naturalHeight<.75;
      link.hidden=!(isPortrait&&/\/assets\/cards\//.test(src));
      if(!link.hidden)link.href=src;
    };
    image.addEventListener('load',syncLink);
    syncLink();
    copy.append(link);
  }
  panel.classList.add('recto-lab-mode-new');
  return front;
}

// Decorative only. No inventory mutations or replacement image nodes.
function decorateArt(front,art,card,finish){
  if(!['calligraphic','chromatic','holographic','aetheric'].includes(finish))return;
  const astra=String(card.id)==='22';
  const layer=element('div','ae-optics');
  layer.setAttribute('aria-hidden','true');
  layer.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:3';
  const shadow=layer.attachShadow({mode:'closed'});
  const styles=document.createElement('style');
  styles.textContent=`
    svg,.light{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
    .light{background:radial-gradient(ellipse at var(--fx,50%) var(--fy,55%),#97efff69,transparent 58%)}
    .prism{background:repeating-linear-gradient(117deg,#f65cbd,#a8afff 7%,#41ffe6 13%,#fffca4 19%,#f65cbd 26%);
      background-size:230% 160%;background-position:var(--fx,var(--holo-x,50%)) 50%;
      mask:repeating-conic-gradient(from 13deg at 54% 57%,black,transparent 10deg,black 17deg)}

    @media(prefers-reduced-motion:no-preference){
      svg{translate:var(--dx,0%) var(--dy,0%);transition:translate .13s ease-out}
    }`;
  shadow.append(styles);
  const image=art.querySelector('img');
  if(finish==='calligraphic'){
    const id='aeInk'+(++impression);
    // Keep the filter in the same document tree as the source image.
    const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
    defs.setAttribute('aria-hidden','true');
    defs.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
    defs.innerHTML=`<defs><filter id="${id}" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">
      <feColorMatrix type="saturate" values="0"/>
      <feConvolveMatrix order="3" kernelMatrix="0 -0.35 0 -0.35 2.4 -0.35 0 -0.35 0" preserveAlpha="true"/>
      <feComponentTransfer>
        <feFuncR type="table" tableValues=".025 .085 .17 .39 .68 .86 .97 1 1"/>
        <feFuncG type="table" tableValues=".035 .085 .17 .25 .38 .59 .78 .89 .98"/>
        <feFuncB type="table" tableValues=".11 .19 .29 .29 .25 .34 .53 .69 .86"/>
      </feComponentTransfer>
    </filter></defs>`.replace(/>\s+</g,'><');
    art.append(defs);
    image.style.setProperty('filter','url(#'+id+')','important');
    shadow.innerHTML+=encre(astra);
    const seal=shadow.querySelector('text');
    seal.textContent=card.name.replace(/^(?:L[’']|La |Le |Les )/i,'').slice(0,1).toUpperCase();
    art.append(layer);
    return;
  }
  if(finish==='aetheric'){
    image.style.setProperty('filter','hue-rotate(-38deg) contrast(1.15) brightness(.88)','important');
    shadow.innerHTML+=astra?cristal():`<svg viewBox="0 0 400 486" fill="none" stroke="#a8faff">
      <style>@media(prefers-reduced-motion:no-preference){g{transform-origin:200px 243px;animation:orbit 32s linear infinite}}@keyframes orbit{to{transform:rotate(360deg)}}</style>
      <g><circle cx="200" cy="243" r="177" stroke-dasharray="3 9"/>
      ${Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+' 200 243)" d="M200 37l9 28-9 22-9-22Z M200 37V87" fill="#70ddff55"/>').join('')}</g></svg>`;
    layer.style.filter='drop-shadow(0 0 3px #4cdfff)';
  }else{
    if(finish==='chromatic')image.style.setProperty('filter','hue-rotate(-103deg) saturate(1.12)','important');
    layer.style.mixBlendMode='screen';
    if(astra&&finish==='holographic')layer.style.maskImage='radial-gradient(ellipse 16% 17% at 51% 24%,transparent 40%,black)';
    layer.style.opacity=finish==='holographic'?'.44':'.42';
    shadow.append(element('div',finish==='holographic'?'light prism':'light'));
  }
  art.append(layer);
  const reset=()=>['--fx','--fy','--dx','--dy'].forEach(k=>layer.style.removeProperty(k));
  front.addEventListener('pointermove',event=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    // In the inspector the existing controller handles tilt and sensors.
    if(finish==='holographic'&&front.closest('#page-collection'))return;
    const rect=art.getBoundingClientRect();
    const clamp=n=>Math.min(1,Math.max(0,n));
    const x=clamp((event.clientX-rect.left)/rect.width);
    const y=clamp((event.clientY-rect.top)/rect.height);
    layer.style.setProperty('--fx',x*100+'%');
    layer.style.setProperty('--fy',y*100+'%');
    layer.style.setProperty('--dx',(x-.5)*4+'%');
    layer.style.setProperty('--dy',(y-.5)*4+'%');
  },{passive:true});
  front.addEventListener('pointerleave',reset);
  front.addEventListener('pointercancel',reset);
}
// Géométrie calée sur l'illustration Origines d'Astra (1138 × 1382).
function cristal() {
  const ring = (radius, angle, ratio, speed, color) => `
    <g transform="rotate(${angle}) scale(1 ${ratio})" stroke="${color}">
      <circle r="${radius}" opacity=".56" stroke-width="1.2"/>
      <g class="ast-orbit" style="animation-duration:${Math.abs(speed)}s;animation-direction:${speed<0?'reverse':'normal'}">
        <circle r="${radius}" stroke-dasharray="31 7 3 6 1 800" stroke-width="2.4"/>
        <circle r="${radius-4}" stroke-dasharray="1 9" opacity=".8" stroke-width="3"/>
        <g transform="translate(${radius}) scale(1 ${1/ratio})" fill="white" stroke="none">
          <circle r="6" fill="${color}" opacity=".3"/>
          <path d="M0 -7L1 -1L8 0L1 1L0 7L-1 1L-8 0L-1 -1Z"/>
        </g>
      </g>
    </g>`;
  const shards = [[92,137,-36,1.1],[305,187,35,1],[113,243,-25,.6],[272,340,36,.68],
    [316,371,-10,1.3],[81,344,39,.85],[274,78,25,.58],[153,110,-12,.35],
    [335,222,10,.39],[53,218,-32,.63],[153,391,-28,.54],[235,418,21,.81]];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="ast-crystal" viewBox="0 0 400 486" fill="none" aria-hidden="true" style="pointer-events:none">
    <style>
      @keyframes ast-precession {to {transform:rotate(360deg)}}
      @keyframes ast-float {to {transform:translateY(-10px) rotate(13deg)}}
      @keyframes ast-gleam {to {opacity:.25}}
      @keyframes ast-trace {to {stroke-dashoffset:-164}}
      @media (prefers-reduced-motion:no-preference) {
        .ast-crystal .ast-orbit {animation:ast-precession linear infinite}
        .ast-crystal .ast-shard {animation:ast-float 3s ease-in-out infinite alternate}
        .ast-crystal .ast-shine {animation:ast-gleam 1.7s ease-in-out infinite alternate}
        .ast-crystal .ast-wire {animation:ast-trace 4s linear infinite}
      }
    </style>
    <g transform="translate(216 277)">
      ${ring(86,-16,.28,7,'#8effff')}
      ${ring(72,34,.43,-10,'#ffc7f3')}
      <g stroke="#bfffff" stroke-linejoin="round">
        <path d="M0 -51L42 -19L41 20L0 47L-45 19L-45 -19Z M-45 -19L0 0L42 -19M0 0V47" stroke-width="1.1"/>
        <path class="ast-wire" stroke="white" stroke-width="1.7" stroke-dasharray="36 5 2 121" d="M0 -51L42 -19L41 20L0 47L-45 19L-45 -19Z"/>
        <g class="ast-shine" stroke-width=".6">
          <path fill="#65ffff" fill-opacity=".29" d="M0 -51L42 -19L0 -29L-45 -19Z M0 47L41 20L32 -13Z"/>
          <path fill="#fe99ff" fill-opacity=".34" d="M-45 19L0 0V47Z M0 -51L-45 19L0 0Z"/>
          <path d="M0 -51V0L41 20L0 -51L-45 19L41 20M-45 -19L0 47L42 -19Z"/>
        </g>
      </g>
      <g fill="#fff" class="ast-shine" style="filter:drop-shadow(0 0 4px cyan)">
        <path d="M0 -33L2 -3L30 0L2 2L0 35L-2 2L-30 0L-2 -3Z"/>
        <circle r="8" opacity=".55"/>
      </g>
    </g>
    ${shards.map(([x,y,a,s],i)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
      <g class="ast-shard" style="animation-delay:-${i*.67}s" stroke="white" stroke-width=".65">
        <path fill="#601acc" fill-opacity=".7" d="M0 -15L6 -3L0 12L-6 2Z"/>
        <path fill="#81ffff" d="M0 -15L-6 2L1 0Z"/>
        <path fill="#fa92ff" d="M1 0L6 -3L0 12Z"/>
        <path class="ast-shine" fill="white" stroke="none" d="M0 -23L1 -16L8 -15L1 -14L0 -7L-1 -14L-8 -15L-1 -16Z"/>
      </g></g>`).join('')}
  </svg>`;
}
// Hand-lettered for the Origines illustration. Separate IDs for duplicate cards.
let impression = 0;
function encre(astra) {
  const id = 'astraInk' + impression;
  const alphabet = [
    'M-3 -4L3 0L-3 4ZM0 -6V6',
    'M-3 3L0 -5L3 3L0 1ZM0 1V6',
    'M-3 -2L0 -5L3 -2L-3 2L0 5L3 2',
    'M-3 -4L0 1L3 -4M0 1V5M-2 3H2',
    'M-3 0L0 -5L3 0L0 5ZM-4 0H4'
  ];
  const margin = [0,1].map(side => `
    <g transform="translate(${side ? 400 : 0} 0) scale(${side ? -1 : 1} 1)">
      <path d="M7 36Q8 87 28 103C47 119 50 99 40 102C29 105 13 131 13 174M7 454Q7 414 29 394C43 381 52 401 39 400Q13 394 13 311M13 182V199M13 293V302"/>
      <path fill="currentColor" d="M13 164Q15 111 53 89Q18 119 13 164M13 325Q18 381 55 404Q23 381 13 325M13 171L15 177L13 183L11 177ZM13 301L15 307L13 313L11 307Z"/>
      ${alphabet.map((d,i)=>`<path transform="translate(13 ${211+i*17})" d="${alphabet[side?4-i:i]}"/>`).join('')}
    </g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 400 486" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <linearGradient id="${id}" x2="0.18" y2="1">
        <stop stop-color="#f8ac52"/><stop offset=".32" stop-color="#ffebb0"/>
        <stop offset=".54" stop-color="#fffadf"/><stop offset=".73" stop-color="#ffbf51"/>
        <stop offset=".92" stop-color="#fff3ba"/>
      </linearGradient>
      <radialGradient id="${id}wash">
        <stop stop-color="#160627" stop-opacity=".95"/><stop offset=".65" stop-color="#22082f" stop-opacity=".75"/><stop offset="1" stop-color="#22082f" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g stroke="currentColor" color="#ffdf91" stroke-width=".92" style="filter:drop-shadow(0 1px 1px #23072a)">${margin}</g>
    <style>
      @media(prefers-reduced-motion:no-preference){
        .pen{stroke-dasharray:1;animation:inscribe 1.65s ease-out both}
        .gilt{animation:illuminate .55s 1.25s both}
        @keyframes inscribe{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
        @keyframes illuminate{from{opacity:0}to{opacity:1}}
      }
    </style>
    <defs>
      <radialGradient id="wax" cx=".35" cy=".2" r=".8">
        <stop stop-color="#f26338"/><stop offset=".44" stop-color="#b21d21"/><stop offset=".86" stop-color="#640820"/><stop offset="1" stop-color="#bc3b2a"/>
      </radialGradient>
    </defs>
    <g transform="translate(62 401) rotate(-12)" style="filter:drop-shadow(1px 3px 2px #170e1b99)">
      <path d="M-19 8L-26 56L-11 45L-2 57L7 9M6 17L11 55L20 42L34 47L22 7" fill="#821225" stroke="#e9a546"/>
      <path d="M-34 -6Q-37 -25 -21 -28Q-12 -39 1 -34Q14 -39 24 -28Q39 -22 34 -5Q41 9 31 19Q28 33 12 33Q2 41 -12 34Q-28 35 -32 18Q-42 9 -34 -6Z" fill="url(#wax)" stroke="#640820"/>
      <circle r="29" stroke="#ff9763" stroke-width="2"/><circle r="26" stroke="#610421" stroke-width="3"/>
      <circle r="23" stroke="#ffd789" stroke-dasharray="1 4"/>
      <text y="12" text-anchor="middle" fill="#ffe2a3" style="font:italic bold 36px Georgia,serif"></text>
    </g>
    <g transform="translate(157 353) rotate(-11 100 48)">
      <ellipse cx="104" cy="50" rx="136" ry="56" fill="url(#${id}wash)"/>
      <g stroke="url(#${id})" stroke-width="1.45" style="filter:drop-shadow(0 1px 1px #210624) drop-shadow(0 0 2px #351032)">
        ${astra?`<path class="pen" pathLength="1" d="M17 56C-11 60 5 87 32 59C51 39 69 -1 79 4C86 8 50 63 63 66Q68 68 84 47C106 20 86 37 89 47C93 58 86 65 78 62C70 59 83 54 88 58Q100 63 121 18Q94 77 115 59Q122 53 128 43C134 32 123 35 128 41Q132 45 140 39Q122 72 149 49C162 32 172 37 167 44C147 77 139 59 155 45Q163 37 172 39C146 78 189 54 196 40C202 25 176 35 194 51"/>
        <path class="gilt" fill="url(#${id})" stroke-width=".5" d="M79 4C78 14 39 73 66 66C52 65 86 11 79 4ZM89 42C84 49 95 56 81 63C98 61 88 47 89 42ZM124 15C119 20 90 74 111 62Q101 65 124 15ZM142 38Q119 68 140 56Q130 59 142 38ZM162 39Q138 53 149 62Q144 54 162 39ZM174 37Q153 61 170 58Q161 57 174 37Z"/>
        `:`<path class="pen" pathLength="1" stroke-width="2.2" d="M4 57C0 77 19 75 39 44S86 -6 76 9L46 66C36 86 77 51 84 39C95 21 65 34 71 52Q81 70 111 19Q79 80 114 47C168 -18 131 -17 104 64Q138 23 125 48T152 43Q164 30 157 35C128 64 163 66 174 38Q166 64 180 43Q188 31 182 38Q182 46 198 38Q207 32 210 42"/>
        <path d="M39 44Q72 37 120 33M54 12Q33 1 24 24T54 12M162 68Q209 50 215 26"/>`}
        <path class="gilt" d="M22 44C-9 40 30 25 68 41Q82 47 88 34M78 14C54 -7 33 33 55 27M89 34C122 28 148 34 162 19M31 87C80 52 184 96 205 54C190 83 93 55 85 81C80 100 133 74 146 66" stroke-width="1.1"/>
        <path fill="currentColor" color="#fff4b0" stroke="none" d="M105 32Q149 32 166 15Q153 33 105 32M31 87Q60 64 132 73Q62 69 31 87M171 6Q172 17 181 18Q172 19 171 30Q170 19 161 18Q170 17 171 6M22 48L24 54L22 60L20 54ZM66 77L69 81L66 85L63 81Z"/>
      </g>
    </g>
  </svg>`;
}
