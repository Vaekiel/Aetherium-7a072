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
    .prism,.facets,.stars{
      position:absolute;inset:-12%;pointer-events:none;
      transition:background-position .1s linear,translate .12s ease-out;
    }
    .prism{
      background:repeating-linear-gradient(124deg,#ff3180, #7136ff 4%,#00cfff 7%,#50ffc2 10%,#ffeb69 13%,#ff3180 16%);
      background-size:245% 180%;background-position:var(--x) var(--y);
      mask:repeating-conic-gradient(from 6deg at 53% 55%,#0001,#000 5deg,#0002 8deg,#000b 11deg,#0001 15deg);
      opacity:.8;
    }
    .facets{
      background:linear-gradient(112deg,transparent 30%,#48e2ff88 42%,white 47%,#fb6bff 50%,transparent 56%,#74fff7 61%,transparent 72%);
      background-size:215% 155%;background-position:calc(100% - var(--x)) var(--y);
      mask:conic-gradient(from 45deg,#0003 25%,#000d 0 50%,#0005 0 75%,#000 0) 0 0/6cqw 6cqw;
      translate:calc((var(--x) - 50%)*.09) calc((var(--y) - 50%)*.09);
    }
    .stars{
      mask:radial-gradient(ellipse at var(--x) var(--y),#fff 0%,#d0feff 17%,#fff2 45%,transparent 70%);
      translate:calc((50% - var(--x))*.13) calc((50% - var(--y))*.13);
    }
    .stars i{position:absolute;background:white;
      clip-path:polygon(50% 0,58% 40%,100% 50%,58% 59%,50% 100%,42% 59%,0 50%,42% 40%)}
    @media(prefers-reduced-motion:reduce){
      :host{--x:50%!important;--y:50%!important}
    }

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
    styles.textContent+=`
      .gold{
        position:absolute;inset:0;
        background:linear-gradient(116deg,transparent 28%,#db760414 37%,#ffc12974 45%,
          #ffec9066 47%,#fff5b440 48%,#ffb90039 51%,transparent 55%,#ffd55330 58%,transparent 65%);
        background-size:240% 100%;
        mask-image:radial-gradient(ellipse 32% 24% at 50% 23%,#0006 15%,#000 100%);
        background-position:calc(100% - var(--fx,52%)) 50%;
        transition:background-position .15s ease-out;
      }
      @media(prefers-reduced-motion:no-preference){
        :host(:not([style*="--fx"])) .gold{animation:leaf 7s ease-in-out infinite alternate}
        @keyframes leaf{from{background-position:92% 50%}to{background-position:8% 50%}}
      }
      @media(prefers-reduced-motion:reduce){.gold{transition:none}}
    `;
    layer.style.mixBlendMode='color-dodge';
    shadow.innerHTML+=inkMargins();
    shadow.append(element('div','gold'));
  }else if(finish==='aetheric'){
    mountRegalia(front,layer,shadow,image,astra);
  }else if(finish==='chromatic'){
    image.style.setProperty('filter','hue-rotate(-103deg) saturate(1.12)','important');
    mountOilFilm(front,layer,shadow);
  }else{
    layer.style.mixBlendMode='screen';
    layer.style.cssText+=';--x:var(--holo-x,50%);--y:var(--holo-y,50%);opacity:.84';
    layer.style.maskImage='radial-gradient(ellipse 23% 22% at 51% 24%,#0002 18%,black)';
    const stars=element('div','stars');
    for(let i=1;i<=88;i++){
      const point=element('i');
      point.style.cssText='left:'+((i*137.51)%100)+'%;top:'+((i*i*13.91)%100)+'%;width:'+(1+i%6*.77)+'cqw;aspect-ratio:1';
      stars.append(point);
    }
    shadow.append(element('div','prism'),element('div','facets'),stars);
  }
  art.append(layer);
  if(finish==='chromatic')return;
  const reset=()=>{
    if((finish==='holographic'||finish==='aetheric')&&!front.hasAttribute('data-tilt-control')){
      for(const k of ['x','y','rx','ry'])front.style.removeProperty('--holo-'+k);
    }
    for(const k of ['--fx','--fy','--dx','--dy'])layer.style.removeProperty(k);
  };
  front.addEventListener('pointermove',event=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    // In the inspector the existing controller handles tilt and sensors.
    if(finish==='holographic'||finish==='aetheric'){
      if(front.hasAttribute('data-tilt-control'))return;
      const r=front.getBoundingClientRect();
      const x=(event.clientX-r.left)/r.width,y=(event.clientY-r.top)/r.height;
      front.style.setProperty('--holo-x',x*100+'%');
      front.style.setProperty('--holo-y',y*100+'%');
      front.style.setProperty('--holo-rx',(0.5-y)*19+'deg');
      front.style.setProperty('--holo-ry',(x-0.5)*26+'deg');
      return;
    }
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
let impression = 0;
function inkMargins() {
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
    <g stroke="currentColor" color="#c28c42" stroke-width=".92">${margin}</g>
  </svg>`;
}

// Optical thickness and local surface slopes, shared by every Chromatique.
let oilMap;
function buildOilMap(w,h){
  const thickness=new Float32Array(w*h),sx=new Float32Array(w*h),sy=new Float32Array(w*h);
  const {sin,cos}=Math;
  for(let i=0;i<w*h;i++){
    const x=(i%w)/w*6,y=Math.floor(i/w)/h*7.3;
    const u=x+.67*sin(1.6*y+.6*cos(x))+.23*cos(3*y+x);
    const v=y+.7*cos(1.4*x+.5*sin(y))+.18*sin(3*x-y);
    thickness[i]=2.4*sin(u+v*.8)+1.85*cos(v*1.6-u*.55)+.65*sin(3*u+v)+.15*cos(6*v+u);
    sx[i]=.8*sin(u)+.45*cos(v*1.8);
    sy[i]=.9*cos(v)+.42*sin(u*1.7);
  }
  return {thickness,sx,sy};
}
function mountOilFilm(front,layer,shadow){
  const canvas=document.createElement('canvas'),w=canvas.width=220,h=canvas.height=268;
  canvas.style.cssText='width:100%;height:100%;display:block';
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  shadow.append(canvas);
  layer.style.mixBlendMode='screen';
  layer.style.maskImage='radial-gradient(ellipse 29% 24% at 50% 24%,#0004,black)';
  const {thickness,sx,sy}=oilMap??=buildOilMap(w,h);
  const frame=ctx.createImageData(w,h),pixels=frame.data;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let raf=0,tx=0,ty=0;
  function paint(){
    raf=0;
    for(let i=0,j=0;i<w*h;i++,j+=4){
      const a=sx[i],b=sy[i];
      const phase=1.65*thickness[i]+tx*(2.6+a*1.45)+ty*(2.2+b*1.7);
      const glint=Math.max(0,1-.6*((a-tx)**2+(b-ty)**2));
      const crest=.5+.5*Math.cos(phase);
      pixels[j]=255*(.5+.5*Math.cos(phase+.8))**2;
      pixels[j+1]=255*(.5+.5*Math.cos(phase-1.3))**2;
      pixels[j+2]=255*(.5+.5*Math.cos(phase-3.4))**2;
      pixels[j+3]=14+glint*114+crest**10*82;
    }
    ctx.putImageData(frame,0,0);
  }
  function tilt(x,y){
    tx=motion.matches?0:x;ty=motion.matches?0:y;
    if(!raf)raf=requestAnimationFrame(paint);
  }
  paint();
  // The Codex controller also supplies calibrated device orientation.
  const sync=()=>{
    const x=parseFloat(front.style.getPropertyValue('--holo-x'));
    const y=parseFloat(front.style.getPropertyValue('--holo-y'));
    if(Number.isFinite(x+y))tilt(x/50-1,y/50-1);
  };
  new MutationObserver(sync).observe(front,{attributes:true,attributeFilter:['style']});
  const move=e=>{
    if(front.style.getPropertyValue('--holo-x'))return;
    const r=front.getBoundingClientRect();
    if(r.width&&r.height)tilt(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1);
  };
  const reset=()=>{if(!front.style.getPropertyValue('--holo-x'))tilt(0,0)};
  front.addEventListener('pointermove',move,{passive:true});
  front.addEventListener('pointerdown',move,{passive:true});
  front.addEventListener('pointerleave',reset);
  front.addEventListener('pointercancel',reset);
}

// Æthérique — independent metalwork and stone facets, scoped to this card.
function mountRegalia(front,layer,shadow,image,astra){
  const mount=element('div','ae-regalia');
  mount.setAttribute('aria-hidden','true');
  mount.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:5';
  front.append(mount);
  const jewel=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" stroke-width="1">
    <path d="M0 -26L16 -4 0 26 -16 -4Z" fill="#130d2d" stroke="url(#metal)" stroke-width="2"/>
    <path d="M0 -21L12 -4 0 20 -12 -4Z" fill="url(#stone)" stroke="#ffeda4"/>
    <path d="M-12 -4L0 -21 0 -7Z" fill="#fff"/><path d="M0 -7L12 -4 0 20Z" fill="#5a11d6"/>
    <path d="M-12 -4L0 -7 0 20Z" fill="#13cdec"/><path d="M-7 0L0 -10 7 0 0 12Z" fill="url(#stone)"/>
    <path d="M-8 -18L-6 -9 3 -8 -6 -6 -8 3 -9 -6 -18 -8 -9 -9Z" fill="white"/>
  </g>`;
  const half=`<g stroke="url(#metal)" stroke-width="1.25" fill="none">
    <path fill="#090820" d="M0 0H147Q57 11 33 51Q12 82 0 172Z M0 302Q13 425 79 447L200 456V470H31L0 449Z"/>
    <path fill="url(#bevel)" d="M2 3H114L58 17 20 57 4 131 15 37Z M4 346Q28 448 140 455L44 462 5 432Z"/>
    ${[0,1,2,3,4].map(i=>`<path transform="translate(${i*4} ${i*4})" d="M7 111Q6 28 110 6Q43 30 7 111Z" fill="url(#bevel)" stroke-width=".95"/>`).join('')}
    <path d="M12 254Q13 45 147 17Q76 21 66 64C62 83 92 62 77 54Q26 48 13 191 M11 255Q7 465 200 458 M9 308Q28 440 115 442C146 443 148 418 132 420C108 423 149 460 200 443"/>
    <path fill="url(#bevel)" d="M2 183L23 244 6 308 13 243Z M3 595L47 589 19 577 5 539Z M5 427L62 457 170 461 91 468 31 463Z"/>
    <path d="M5 513L26 531 6 554 M10 583L34 588 57 580 109 589 200 589 M13 534H170L200 539 " />
    <path fill="#120b28" d="M105 457Q175 460 200 425V467Z"/>
    ${[0,1,2].map(i=>`<path transform="translate(0 ${i*5})" fill="url(#bevel)" d="M200 435Q171 457 126 435Q158 462 200 449Z"/>`).join('')}
    <path d="M12 152V338 M42 47Q80 13 166 10 M22 371Q45 418 81 431" stroke="#fff7d4" stroke-dasharray="1 5" stroke-width="2.8"/>
    ${jewel(32,34,.86)}${jewel(13,244,.66)}${jewel(26,436,.7)}${jewel(14,532,.48)}
  </g>`;
  mount.attachShadow({mode:'closed'}).innerHTML=`<style>
    svg{width:100%;height:100%;display:block}
    .metal{filter:drop-shadow(0 1px 2px #030118)}
    .gloss{background:linear-gradient(112deg,transparent 36%,#fffffaaa 47%,#ffe8a5 49%,transparent 55%);
      background-size:240% 160%;background-position:var(--holo-x,50%) var(--holo-y,50%);
      position:absolute;inset:0;mix-blend-mode:color-dodge;transition:background-position .15s;
      opacity:.65;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,0 0,4% 2%,4% 98%,96% 98%,96% 2%,4% 2%)}
    @media(prefers-reduced-motion:no-preference){
      .heart{animation:breath 3s ease-in-out infinite alternate}
      @keyframes breath{to{filter:drop-shadow(0 0 5px #63ffff)}}
    }
    </style>
    <svg viewBox="0 0 400 600" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="metal" x2=".95" y2=".38">
        <stop stop-color="#aa622e"/><stop offset=".14" stop-color="#fffad0"/><stop offset=".27" stop-color="#c07936"/>
        <stop offset=".43" stop-color="#fff7b4"/><stop offset=".58" stop-color="#e4a449"/><stop offset=".7" stop-color="#fff"/>
        <stop offset=".88" stop-color="#ad6736"/><stop offset="1" stop-color="#fff8b6"/>
      </linearGradient>
      <linearGradient id="bevel" x2=".85" y2=".6">
        <stop stop-color="#130e35"/><stop offset=".28" stop-color="#664898"/><stop offset=".42" stop-color="#160e39"/>
        <stop offset=".55" stop-color="#ffd993"/><stop offset=".64" stop-color="#9f5516"/><stop offset=".72" stop-color="#fff4b8"/>
        <stop offset=".8" stop-color="#28154a"/><stop offset="1" stop-color="#06041a"/>
      </linearGradient>
      <linearGradient id="stone" x2=".55" y2="1"><stop stop-color="white"/><stop offset=".31" stop-color="#57ffff"/>
      <stop offset=".54" stop-color="#3866fb"/><stop offset=".73" stop-color="#560f99"/><stop offset="1" stop-color="#ff88ff"/></linearGradient>
    </defs>
    <g class="metal">
      <rect x="4" y="4" width="392" height="592" rx="14" stroke="url(#bevel)" stroke-width="8" fill="none"/>
      <rect x="8" y="8" width="384" height="584" rx="11" stroke="url(#metal)" stroke-width="2" fill="none"/>
      ${half}<g transform="translate(400 0) scale(-1 1)">${half}</g>
      <g stroke="url(#metal)" fill="none">
        <path d="M56 34Q200 -15 344 34M44 46Q200 -10 356 46" opacity=".8"/>
        <path d="M64 37Q200 -8 336 37" stroke-dasharray="1 5" stroke-width="4"/>
        <path d="M95 443Q200 470 305 443" stroke-dasharray="1 5" stroke-width="3"/>
        <path d="M111 12Q151 42 200 11Q249 42 289 12Q245 51 200 20Q155 51 111 12Z" fill="url(#bevel)"/>
      </g>
      ${jewel(200,20,.61)}
      <g class="heart">${jewel(200,448,1.08)}</g>${jewel(200,589,.4)}
    </g></svg><div class="gloss"></div>`;
  layer.style.mixBlendMode='screen';
  shadow.innerHTML+=`<style>
    .mist{position:absolute;inset:-8%;background:conic-gradient(from 25deg at 52% 56%,transparent,#7afcff42,transparent 22%,#ffb54544,transparent 41%,#835cff77,transparent 70%,#22ebed42,transparent);
      mask:radial-gradient(ellipse,transparent 41%,black 74%)}
    .dust{position:absolute;inset:0;translate:calc((var(--holo-x,50%) - 50%)*.14) calc((var(--holo-y,50%) - 50%)*.14);transition:translate .2s}
    .dust i{position:absolute;aspect-ratio:1;background:#fffbd2;clip-path:polygon(50% 0,58% 41%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 41%)}
    @media(prefers-reduced-motion:no-preference){
      .dust i{animation:rise 5s ease-in-out infinite alternate}
      @keyframes rise{to{transform:translateY(-7cqw) scale(.38);opacity:.2}}
      .mist{animation:turn 18s linear infinite}
      @keyframes turn{to{rotate:1turn}}
    }
    </style><div class="mist"></div><div class="dust">${Array.from({length:42},(_,i)=>`<i style="left:${(i*37)%95}%;top:${(i*i*11.7)%100}%;width:${i%5+.6}cqw;animation-delay:-${i*.71}s"></i>`).join('')}</div>`;
  if(astra)shadow.innerHTML+=cristal();
  illuminateRelief(front,shadow,image);
}

// Derive a shallow relief from the actual artwork, once per decoded source.
function illuminateRelief(front,shadow,image){
  const film=document.createElement('canvas'),w=film.width=300,h=film.height=365;
  film.style.cssText='mask-image:radial-gradient(ellipse 21% 19% at 51% 24%,#0001 20%,black);position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  const ctx=film.getContext('2d',{willReadFrequently:true});
  if(!ctx)return;
  shadow.prepend(film);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let normals=null,raf=0;
  const output=ctx.createImageData(w,h);
  function paint(){
    raf=0;
    if(!normals)return;
    const axis=k=>reduced.matches?0:(parseFloat(front.style.getPropertyValue('--holo-'+k))-50)/50;
    const x=front.style.getPropertyValue('--holo-x')?axis('x'):0;
    const y=front.style.getPropertyValue('--holo-y')?axis('y'):0;
    const pixels=output.data;
    for(let i=w;i<w*(h-1);i++){
      const a=normals[i+1]-normals[i-1],b=normals[i+w]-normals[i-w];
      const edge=Math.min(1,(a*a+b*b)*9);
      const u=i%w/w-.5,v=i/(w*h)-.5;
      const d=u+v*.45-x*.58-y*.26+a*.36+b*.24;
      const luster=edge*(.16+.84/(1+100*d*d));
      const gold=.5+.5*Math.sin(9*d+4*a+2*y);
      pixels[4*i]=73+182*gold;
      pixels[4*i+1]=232;
      pixels[4*i+2]=255-149*gold;
      pixels[4*i+3]=222*luster;
    }
    ctx.putImageData(output,0,0);
  }
  function prepare(){
    if(!image.naturalWidth)return;
    const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight);
    const iw=image.naturalWidth*scale,ih=image.naturalHeight*scale;
    ctx.drawImage(image,(w-iw)/2,(h-ih)*(iw/ih < .75 ? .25 : .5),iw,ih);
    let data;
    try{data=ctx.getImageData(0,0,w,h).data}
    catch{film.remove();return}
    normals=new Float32Array(w*h);
    for(let i=0;i<normals.length;i++)normals[i]=(data[i*4]+2*data[i*4+1]+data[i*4+2])/1020;
    paint();
  }
  image.addEventListener('load',prepare);
  if(image.complete)prepare();
  new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(paint)}).observe(front,{attributes:true,attributeFilter:['style']});
}
