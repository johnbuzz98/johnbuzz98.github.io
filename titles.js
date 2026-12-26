// Illustrations of the methods, not model outputs. Use the original text for
// wrapping and accessibility. The animated layer never participates in layout.
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ink = 'var(--ink)', blue = 'var(--blue)', clear = 'transparent';
const move = (x, y) => 'translate(' + x + 'px,' + y + 'px)';
const still = {transform: move(0, 0), color: ink, background: clear, opacity: 1};

// Draw in title coordinates, including the space occupied by the topic badges.
function drawMethod(mode, layer, words, samples, mean, sigma, run) {
  if (!['detect','segment','recall','normalize','synth','transfer'].includes(mode)) return;
  function shape(parent, tag, attrs, label) {
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    if (label) node.textContent = label;
    parent.append(node);
    return node;
  }
  const svg = shape(layer,'svg',{class:'method',width:'100%',height:'100%',fill:'none',stroke:'currentColor','stroke-width':1.6,'stroke-linecap':'round','stroke-linejoin':'round'});
  const path = (d, attrs={}) => shape(svg,'path',{d,...attrs});
  const label = (x,text) => shape(svg,'text',{x,y:-14,fill:'currentColor',stroke:'none'},text);
  const center = w => w.offsetLeft + w.offsetWidth/2;
  const fault = 'var(--fault)';
  const fade = [{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.88},{opacity:0}];
  if (mode === 'transfer') {
    run(svg,[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.91},{opacity:0}],0,3500,'linear');
  } else run(svg,fade,0,2450);
  function travel(node,dx,dy,start,end) {
    run(node,[{transform:move(0,0),opacity:0},{opacity:1,offset:.15},
      {transform:move(dx,dy),opacity:1,offset:.88},{transform:move(dx,dy),opacity:0}],start,end-start);
  }
  if (mode === 'transfer') {
    // Use the badge row for the visual projection edit and the robot action.
    const strip = shape(svg,'g',{transform:'scale(' + Math.min(1,layer.clientWidth/318) + ')'});
    const line = (d,attrs={}) => shape(strip,'path',{d,...attrs});
    const text = (x,value) => shape(strip,'text',{x,y:-14,fill:ink,stroke:'none'},value);
    const teal = 'var(--policy)';
    line('M8 -24l-6 6 6 6m14 -12 6 6-6 6m-5 -15-5 18',{stroke:teal});
    text(36,'W += ΔW');
    line('M110 -29h-4v22h4m21 0h4v-22h-4');
    for (let i=0;i<9;i++) {
      const cell = shape(strip,'rect',{x:111+i%3*7,y:-27+Math.floor(i/3)*7,width:5,height:5,rx:1,stroke:'none',fill:blue});
      const alpha = [0.25,0.8,0.4,0.65,0.25,0.5,0.9,0.4,0.25][i];
      run(cell,[{opacity:alpha},{opacity:1,fill:'#f6a41d'},{opacity:1.2-alpha,fill:teal}],270+i%3*165,490);
    }
    const signal = line('M142 -18h17m-5 -5 5 5-5 5',{pathLength:1,'stroke-dasharray':1});
    run(signal,[{strokeDashoffset:1},{strokeDashoffset:0}],850,320);
    const command = shape(strip,'g',{});
    shape(command,'path',{d:'M173 -30h74q5 0 5 5v13q0 5-5 5h-74q-5 0-5-5v-13q0-5 5-5Z',fill:'var(--chip)',stroke:'none'});
    command.append(text(174,'Pick up cube'));
    run(command,[{opacity:0},{opacity:1}],950,300);
    const target = line('M263 -20v-4h5m10 0h5v4m0 11v4h-5m-10 0h-5v-4',{stroke:teal});
    run(target,[{opacity:0},{opacity:1},{opacity:1},{opacity:0}],1120,720);
    const block = shape(strip,'rect',{x:267,y:-20,width:12,height:12,rx:2,fill:'#ffbd49',stroke:'#bd7411','stroke-width':1});
    const grip = shape(strip,'g',{stroke:teal,'stroke-width':2.3});
    shape(grip,'path',{d:'M273 -39v11m-11 0h22'});
    for(const side of [-1,1]) {
      const jaw = shape(grip,'path',{d:'M'+(273+side*11)+' -28v9l'+(-side*2)+' 2'});
      run(jaw,[{transform:move(0,0)},{transform:move(-side*2,0)}],1920,220);
    }
    run(grip,[{transform:move(31,0)},{transform:move(0,0)},{transform:move(0,6)}],1320,600);
    // The payload follows the closed gripper on the lift and transfer.
    const carry = [{transform:move(0,0)},{transform:move(0,-7)},{transform:move(30,-7)}];
    const carriage = shape(strip,'g',{});
    carriage.append(grip,block);
    run(carriage,carry,2160,840);
  } else if (mode === 'synth') {
    // The same two regions acquire a texture patch and a change in depth.
    label(30,'RGB');
    label(147,'Depth');
    const teal = 'var(--surface)';
    for (let i=0;i<8;i++) {
      const tile = shape(svg,'rect',{x:68+i*8,y:-25,width:7,height:14,rx:1,fill:teal,stroke:'none',opacity:.3});
      if ([2,3,6].includes(i)) run(tile,[{opacity:.3},{fill:'#ff8653',opacity:1},{fill:'#ff8653',opacity:1}],240,1600);
    }
    const curve = path('M194 -18h9c7 0 5 -10 12 -10s5 10 12 10h7c6 0 5 8 11 8s5 -8 11 -8h6',{stroke:teal,pathLength:1,'stroke-dasharray':'1'});
    run(curve,[{strokeDashoffset:1},{strokeDashoffset:0}],300,1000);
    words.filter(w=>w.textContent==='Anomaly').forEach((word,i)=>{
      const x=center(word), y=word.offsetTop+11;
      const spot=shape(svg,'ellipse',{cx:x,cy:y,rx:15,ry:10,fill:'#ff8653',stroke:'none'});
      run(spot,[{transform:move(88-x,-18-y),opacity:0},{opacity:.9,offset:.2},
        {transform:move(0,0),opacity:.22,offset:.8},{opacity:0}],260+i*200,1050);
    });
  } else if (mode === 'detect') {
    const letter = layer.querySelector('b');
    const x = letter.parentNode.offsetLeft + center(letter), y = letter.parentNode.offsetTop + 11;
    const left = Math.max(12,Math.min(x-80,layer.offsetWidth-180));
    const lens = shape(svg,'circle',{cx:x,cy:y,r:13,stroke:fault});
    run(lens,[{transform:move(44-x,11-y)},{transform:move(0,0)}],0,760);
    const link = path('M'+(left+74)+' -10 L'+x+' '+(y-14),{stroke:fault,'stroke-dasharray':'2 3'});
    run(link,[{opacity:0},{opacity:1}],600,200);
    for (const [i,text] of ['Defect?   ✓  Yes','Normal?   ×  No'].entries()) {
      run(label(left+24,text),fade,i*1225,1225);
    }
  } else if (mode === 'segment') {
    path('M31 -29h135v21H49l-7 6v-6H31Z',{fill:'var(--highlight)'});
    label(39,'“chipped strokes”');
    for (const word of words.filter(w=>['Anomaly','Text'].includes(w.textContent))) {
      const x = word.offsetLeft + word.offsetWidth*.43, y = word.offsetTop + 11;
      for (const [n,[dx,dy]] of [[-5,-5],[0,-5],[0,0],[5,0],[0,5]].entries()) {
        const tile = shape(svg,'rect',{x:172+n*6,y:-21,width:4,height:4,rx:.6,stroke:'none',fill:fault});
        travel(tile,x+dx-174-n*6,y+dy+19,300+n*65,1200+n*65);
      }
    }
  } else if (mode === 'recall') {
    // Retrieve a normal feature vector, then guide one denoising step.
    const patterns = [[4,10,5,8],[8,4,9,5],[5,12,9,4],[9,6,5,10]];
    patterns.forEach((bars,i)=>{
      const x = 10 + i*26;
      const card = shape(svg,'g',{opacity:.45});
      shape(card,'rect',{x,y:-30,width:22,height:22,rx:4,fill:'var(--highlight)'});
      bars.forEach((height,k)=>shape(card,'rect',{x:x+4+k*4,y:-13-height,width:2.5,height,rx:1,stroke:'none',fill:'currentColor'}));
      const picked = {opacity:1,transform:move(0,-3)};
      run(card,[{opacity:.45},picked,picked,{opacity:i===2?1:.35}],120+i*140,i===2?900:330);
      if (i===2) {
        const guide = svg.appendChild(card.cloneNode(true));
        const target = words.find(w=>w.textContent==='Diffusion') || words[2];
        const destination = move(center(target)-73,target.offsetTop+30);
        run(guide,[{transform:move(0,0),opacity:0},
          {transform:move(0,28),opacity:1,offset:.3},
          {transform:destination,opacity:1,offset:.88},
          {transform:destination,opacity:0}],735,585);
      }
    });
    run(label(120,'Memory bank'),fade,0,760);
    run(label(120,'Nearest match'),fade,760,620);
    run(label(120,'1-step denoising'),fade,1380,1070);
    // Draw sparse noise in each line of the title, including wrapped words.
    words.forEach((word,i)=>{
      const grain = shape(svg,'g',{stroke:'none',fill:'currentColor'});
      for (let k=0;k<word.offsetWidth*.66;k++) {
        const seed = k*97+i*31;
        shape(grain,'circle',{cx:word.offsetLeft+k*1.5,
          cy:word.offsetTop+11+Math.sin(seed*seed*1.7)*10,r:.6+(seed%7)*.12});
      }
      run(grain,[{opacity:0,transform:move(0,4)},{opacity:.65,offset:.32},
        {opacity:.7,transform:move(0,0),offset:.68},{opacity:0,transform:move(0,-4)}],i*22,1650-i*22);
    });
  } else {
    const width = Math.min(layer.offsetWidth-130,440);
    path('M30 -14h'+width,{'stroke-dasharray':'2 4',opacity:.6});
    const end = width+38;
    run(label(end,'μ, σ  ·  normal'),fade,0,1225);
    run(label(end,'(x − μ) / σ'),fade,1225,1225);
    samples.forEach((v,i) => {
      const x = 35 + i*(width-10)/(samples.length-1);
      const dot = shape(svg,'circle',{cx:x,cy:-14,r:3.5,fill:v>3?fault:'currentColor',stroke:'none'});
      const raw = {transform:move(0,-v*1.5)};
      const z = {transform:move(0,-(v-mean)/sigma*2)};
      run(dot,[{transform:move(center(words[i])-x,words[i].offsetTop+14)},raw,
        {...raw,opacity:v > 3 ? .28 : 1},z,z],0,2080);
    });
  }
}

function illustrate(title) {
  if (reduceMotion.matches || title.querySelector('.motion')) return;
  const source = title.querySelector('.title-text');
  const bounds = title.getBoundingClientRect();
  const layer = document.createElement('span');
  layer.className = 'motion';
  layer.setAttribute('aria-hidden', 'true');
  const range = document.createRange();
  const words = [];
  for (const match of source.textContent.matchAll(/\S+/g)) {
    range.setStart(source.firstChild, match.index);
    range.setEnd(source.firstChild, match.index + match[0].length);
    // A hyphenated word can span two lines. Measure each visible part separately.
    const parts = range.getClientRects().length > 1 ? match[0].split(/(?<=-)/) : [match[0]];
    let start = match.index;
    for (const part of parts) {
      range.setStart(source.firstChild, start);
      start += part.length;
      range.setEnd(source.firstChild, start);
      const rect = range.getBoundingClientRect();
      const node = document.createElement('span');
      node.textContent = part;
      node.style.left = rect.left - bounds.left + 'px';
      node.style.top = rect.top - bounds.top + 'px';
      layer.append(node);
      words.push(node);
    }
  }
  title.append(layer);
  const animations = [];
  function run(node, frames, delay = 0, duration = 1250, easing = 'ease-in-out') {
    animations.push(node.animate(frames, {duration, delay, fill: 'both', easing}));
  }
  const copy = node => layer.appendChild(node.cloneNode(true));
  const mode = title.classList[1];
  const fault = 'var(--fault)';
  const samples = words.map((_,i) => [1,3,0,2,10][i%5]);
  const defectIndex = words.findIndex(node => node.textContent === 'Detection');
  const normal = samples.filter(x => x <= 3);
  const mean = normal.reduce((a,b) => a+b,0) / normal.length;
  const sigma = Math.sqrt(normal.reduce((s,x) => s + (x-mean)**2,0) / normal.length);
  words.forEach((word, i) => {
    const p = i / Math.max(1, words.length - 1);
    const sign = i % 2 ? -1 : 1;
    switch (mode) {
      case 'transfer': {
        if (['in','for','Models'].includes(word.textContent)) break;
        const action = /Vision|Language|Action/.test(word.textContent);
        const edit = /Weight|Space|Programming/.test(word.textContent);
        const start = edit ? 240 : action ? 1280 : 2050;
        run(word,[still,{color:edit ? blue : 'var(--policy)',background:'var(--highlight)',
          transform:move(0,action ? -2 : 0)},still],start+p*420,960);
        break;
      }
      case 'diffuse': {
        // Two correlated oscillations decay at different rates along the title.
        const frames = Array.from({length: 31}, (_, n) => {
          const t = n / 30;
          const envelope = Math.sin(Math.PI * t) * Math.exp(-2 * t);
          const y = envelope * (16 * Math.sin(14*t - 5*p) + 5 * Math.sin(26*t - 9*p));
          return {transform: move(0, y), color: n > 2 && n < 23 ? blue : ink,
            textShadow: '0 ' + (-y * 1.6) + 'px 2px rgba(90,145,255,' + envelope + ')'};
        });
        run(word, frames, 0, 1650);
        break;
      }
      case 'synth': {
        if (word.textContent !== 'Anomaly') {
          run(word,[still,{color:'var(--surface)'},still],p*650,1450);
          break;
        }
        const bump = word === words.find(w=>w.textContent==='Anomaly');
        const letters = Array.from(word.textContent);
        word.replaceChildren();
        letters.forEach((char,j)=>{
          const glyph = document.createElement('b');
          glyph.textContent = char;
          word.append(glyph);
          const strength = Math.exp(-((j-3)**2)/3);
          const bent = {transform:move(0,(bump?-1:1)*5*strength),color:strength>.2?fault:ink,
            backgroundColor:'rgba(255,134,83,'+strength*.32+')'};
          run(glyph,[still,bent,bent,still],bump?650:850,1550);
        });
        break;
      }
      case 'detect': {
        // A flipped glyph is the defect. Both questions reuse its evidence map.
        const distance = Math.abs(i - defectIndex);
        const evidence = {color:blue, backgroundColor:'rgba(38,168,166,' + (.21 / (distance || 1)) + ')'};
        if (distance) {
          run(word, [still, evidence, evidence, still], p*280, 2150);
        } else {
          const center = 1;
          const letter = document.createElement('b');
          letter.style.cssText = 'display:inline-block;font-weight:inherit';
          letter.textContent = word.textContent[center];
          word.replaceChildren(word.textContent.slice(0,center), letter, word.textContent.slice(center+1));
          const hot = {transform:'rotate(180deg)',color:fault,backgroundColor:'var(--mask)',
            boxShadow:'0 0 12px #ff702988'};
          run(letter, [{transform:'rotate(0deg)'}, hot, hot, hot, hot, {transform:'rotate(0deg)'}],0,2450);
        }
        break;
      }
      case 'segment': {
        // The prompt selects chipped strokes, leaving the rest of each word intact.
        const chip = ['Anomaly','Text'].includes(word.textContent);
        const scan = {color:blue,backgroundColor:'var(--highlight)'};
        run(word,[still,scan,{color:ink},still],p*480,1600);
        if (chip) {
          const mask = copy(word);
          mask.style.clipPath = 'polygon(28% 23%,43% 23%,43% 43%,58% 43%,58% 74%,47% 74%,47% 88%,33% 88%,33% 61%,28% 61%)';
          const missing = {backgroundColor:'var(--bg)',color:'var(--bg)',opacity:1};
          const segmented = {backgroundColor:'#ffac62',color:'#852d09',opacity:1};
          run(mask,[{opacity:0},missing,missing,segmented,segmented,segmented,{opacity:0}],0,2450);
        }
        break;
      }
      case 'recall': {
        const noisy = {color:blue,filter:'blur(.55px)',opacity:.8};
        const clean = {color:blue,filter:'blur(0)',opacity:1};
        run(word,[still,{...noisy,offset:.28},{...noisy,offset:.52},
          {...clean,offset:.65},clean,still],0,2450);
        if (word.textContent === 'Detection') {
          const residual = copy(word);
          residual.style.clipPath = 'inset(25% 24% 20% 42% round 3px)';
          residual.style.backgroundColor = 'var(--mask)';
          residual.style.color = fault;
          run(residual,[{opacity:0},{opacity:1},{opacity:1},{opacity:0}],1450,940);
        }
        break;
      }
      case 'normalize': {
        // Word heights encode samples. Exclude the two outliers from the fit only.
        const value = samples[i];
        const outlier = value > 3;
        const raw = {transform:move(0,-value*.32),color:outlier ? fault : blue};
        const fit = {...raw,opacity:outlier ? .55 : 1,backgroundColor:outlier ? clear : 'var(--highlight)'};
        const z = (value - mean) / sigma;
        const normalized = {...raw,transform:move(0,-z*.52),backgroundColor:outlier ? 'var(--mask)' : clear};
        run(word,[still,raw,fit,fit,normalized,normalized,still],0,2450);
        break;
      }
      case 'rank': {
        // Reorder adjacent candidates within a line, then restore reading order.
        const other = words[i + sign];
        const sameLine = other && other.offsetTop === word.offsetTop;
        const dx = sameLine ? other.offsetLeft - word.offsetLeft + (sign > 0 ? other.offsetWidth - word.offsetWidth : 0) : 0;
        run(word,[still,{transform:move(0,sign*9),color:blue},
          {transform:move(dx,sign*9),color:blue},{transform:move(dx,0)},still],0,1550);
        break;
      }
      case 'mix': {
        // Cut complementary strips from two streams and join them again.
        const lower = copy(word);
        word.style.clipPath = 'inset(0 0 45% 0)';
        lower.style.clipPath = 'inset(55% 0 0 0)';
        for (const [node, side] of [[word,1],[lower,-1]]) {
          const tint = sign === side ? '#dd659d' : blue;
          run(node,[still,{transform:move(side*5,-side*1.5),color:tint},
            {transform:move(-side*3,0),color:tint},still],p*310);
        }
        break;
      }
    }
  });
  drawMethod(mode, layer, words, samples, mean, sigma, run);
  source.style.opacity = '0';
  const cancel = () => animations.forEach(animation => animation.cancel());
  window.addEventListener('resize', cancel);
  reduceMotion.addEventListener('change', cancel);
  Promise.allSettled(animations.map(a => a.finished)).then(() => {
    window.removeEventListener('resize', cancel);
    reduceMotion.removeEventListener('change', cancel);
    source.style.opacity = '';
    layer.remove();
  });
}

for (const title of document.querySelectorAll('.paper-title')) {
  title.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') illustrate(title); });
  title.addEventListener('click', () => illustrate(title));
  title.closest('article').addEventListener('focusin', event => {
    if (!event.target.closest('.cite')) illustrate(title);
  });
}
