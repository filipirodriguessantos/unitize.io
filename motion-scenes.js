/* Cenas explicativas: SVG decorativo criado aqui; sem este arquivo a página fica igual. */
(function initUnitizeScenes(){
  const NS='http://www.w3.org/2000/svg';
  const reduced=window.matchMedia('(prefers-reduced-motion:reduce)');
  if(!('IntersectionObserver' in window)||typeof Element.prototype.animate!=='function')return;
  const scenes=new Set(),buttons=[];
  let userPaused=false;

  function el(parent,tag,attrs){
    const node=document.createElementNS(NS,tag);
    for(const key in attrs)node.setAttribute(key,attrs[key]);
    parent.appendChild(node);return node;
  }
  const g=(p,attrs={})=>el(p,'g',attrs);
  const circle=(p,cx,cy,r,cls)=>el(p,'circle',{cx,cy,r,class:cls});
  const rect=(p,x,y,width,height,cls,rx=4)=>el(p,'rect',{x,y,width,height,rx,class:cls});
  const path=(p,d,cls,extra={})=>el(p,'path',{d,class:cls,...extra});
  /* Sinais: o grupo interno "glyph" desfaz o espelhamento usado em árabe e hebraico. */
  function mark(p,x,y,kind){
    const outer=g(p),inner=g(outer,{class:'glyph'});
    path(inner,kind==='ok'?`M${x-4} ${y}l3 3 5-6`:`M${x-3.5} ${y-3.5}l7 7M${x+3.5} ${y-3.5}l-7 7`,kind==='ok'?'s-ok':'s-bad');
    return outer;
  }

  /* Quadro = [segundo, {propriedades}]. O atributo do elemento é o quadro parado. */
  function animate(scene,node,frames){
    const full=frames.slice();
    if(full[0][0]>0)full.unshift([0,full[0][1]]);
    if(full[full.length-1][0]<scene.seconds)full.push([scene.seconds,full[full.length-1][1]]);
    scene.tracks.push([node,full.map(([t,props])=>({offset:t/scene.seconds,...props}))]);
  }
  const off=(x=0,y=0,s=1)=>`translate(${x}px,${y}px) scale(${s})`;
  /* Aparece em "from", some em "to". */
  function show(scene,node,from,to,rest=1){
    animate(scene,node,[[Math.max(0,from-.3),{opacity:0}],[from,{opacity:rest}],[to,{opacity:rest}],[Math.min(scene.seconds,to+.3),{opacity:0}]]);
  }

  function sync(scene){
    if(reduced.matches){scene.animations.forEach(a=>a.cancel());scene.animations=[];return;}
    const run=scene.visible&&!userPaused&&!document.hidden&&!scene.entering&&!scene.waiting;
    if(!scene.animations.length){
      if(!run&&!scene.entering&&!scene.waiting)return;
      scene.animations=scene.tracks.map(([node,frames])=>node.animate(frames,{duration:scene.seconds*1000,iterations:Infinity,easing:'linear'}));
    }
    scene.animations.forEach(a=>run?a.play():a.pause());
    /* Durante a entrada, o percurso espera no começo. */
    if(scene.entering||scene.waiting)scene.animations.forEach(a=>{a.currentTime=0;});
    scene.host.dataset.running=String(run);
  }
  const syncAll=()=>{scenes.forEach(sync);paintButtons();};

  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    for(const scene of scenes)if(scene.host===entry.target){scene.visible=entry.isIntersecting;sync(scene);}
  }),{threshold:.2});

  function create(name,width,height,seconds){
    const host=document.createElement('div');
    host.className=`motion-scene motion-${name}`;host.setAttribute('aria-hidden','true');host.dataset.running='false';
    const svg=el(host,'svg',{viewBox:`0 0 ${width} ${height}`,focusable:'false'});
    const scene={host,svg,seconds,tracks:[],animations:[],visible:false};
    scenes.add(scene);observer.observe(host);
    return scene;
  }

  /* Evolution Engine: detecta, propõe, mede, aprova; na segunda volta, a versão piora e é desfeita. */
  function evolution(){
    const S=create('evolution',400,116,14),s=S.svg;
    const xs=[50,150,250,350],line=66;
    path(s,`M50 ${line}H350`,'s-line');
    path(s,`M350 ${line+13}C330 118 70 118 50 ${line+13}`,'s-dash');
    path(s,'M45 89l5-10 8 8','s-dash-head');
    const undo=path(s,`M350 ${line+13}C330 118 70 118 50 ${line+13}`,'s-undo',{pathLength:100,'stroke-dasharray':'14 200',opacity:0});
    const alarm=circle(s,50,line,17,'s-alarm');
    animate(S,alarm,[[0,{opacity:0,transform:off(0,0,.6)}],[.5,{opacity:1,transform:off()}],[1.5,{opacity:0,transform:off(0,0,1.35)}],[7,{opacity:0,transform:off(0,0,.6)}],[7.5,{opacity:1,transform:off()}],[8.5,{opacity:0,transform:off(0,0,1.35)}]]);
    xs.forEach((x,i)=>{
      circle(s,x,line,11,'s-node');
      el(g(s,{class:'glyph'}),'text',{x,y:line+4,class:'s-digit'}).textContent=i+1;
    });
    const dot=circle(s,50,line-17,4.5,'s-dot');dot.setAttribute('transform','translate(300 0)');
    const walk=[];
    [0,7].forEach(base=>walk.push([base,{transform:off(0),opacity:1}],[base+1,{transform:off(0),opacity:1}],[base+1.7,{transform:off(100),opacity:1}],[base+2.8,{transform:off(100),opacity:1}],[base+3.4,{transform:off(200),opacity:1}],[base+4.8,{transform:off(200),opacity:1}],[base+5.4,{transform:off(300),opacity:1}],[base+6.6,{transform:off(300),opacity:1}],[base+6.95,{transform:off(300),opacity:0}]));
    animate(S,dot,walk);
    /* Três versões propostas e a medida de cada uma. */
    [128,150,172].forEach((x,i)=>{
      const v=g(s,{opacity:1});
      rect(v,x-8,16,16,20,'s-card');
      path(v,`M${x-4} 22h8M${x-4} 26h8M${x-4} 30h${3+i*2}`,'s-ink');
      const t=2+i*.25,t2=t+7;
      animate(S,v,[[t-.4,{opacity:0,transform:off(150-x,24)}],[t,{opacity:1,transform:off()}],[6.2,{opacity:1,transform:off()}],[6.7,{opacity:0,transform:off()}],[t2-.4,{opacity:0,transform:off(150-x,24)}],[t2,{opacity:1,transform:off()}],[13.2,{opacity:1,transform:off()}],[13.7,{opacity:0,transform:off()}]]);
    });
    /* Volta 1 vence a do meio; volta 2, a da direita. */
    [[.45,.9,.6],[.35,.55,.85]].forEach((heights,round)=>{
      const base=round*7,best=heights.indexOf(Math.max(...heights));
      heights.forEach((h,i)=>{
        const bar=rect(s,230+i*16,44-30*h,9,30*h,i===best?'s-bar-win':'s-bar',2);
        bar.style.transformOrigin='50% 100%';
        if(round)bar.setAttribute('opacity',0);
        animate(S,bar,[[base+3.2,{opacity:0,transform:'scaleY(.05)'}],[base+4.1,{opacity:1,transform:'scaleY(1)'}],[base+4.6,{opacity:i===best?1:.3,transform:'scaleY(1)'}],[base+6.2,{opacity:i===best?1:.3,transform:'scaleY(1)'}],[base+6.6,{opacity:0,transform:'scaleY(1)'}]]);
      });
    });
    const winner=g(s);
    rect(winner,342,16,16,20,'s-card s-card-win');
    animate(S,winner,[[4.7,{opacity:0,transform:off(-100)}],[4.9,{opacity:1,transform:off(-100)}],[5.5,{opacity:1,transform:off()}],[6.5,{opacity:1,transform:off()}],[6.9,{opacity:0,transform:off()}],[11.7,{opacity:0,transform:off(-100)}],[11.9,{opacity:1,transform:off(-100)}],[12.5,{opacity:1,transform:off()}],[13.4,{opacity:1,transform:off()}],[13.8,{opacity:0,transform:off()}]]);
    const approved=mark(s,369,19,'ok');
    show(S,approved,5.7,6.5);
    const worse=mark(s,369,19,'bad');worse.setAttribute('opacity',0);
    show(S,worse,12.7,13.5);
    animate(S,undo,[[12.6,{opacity:0,strokeDashoffset:0}],[12.7,{opacity:1,strokeDashoffset:0}],[13.6,{opacity:1,strokeDashoffset:-86}],[13.9,{opacity:0,strokeDashoffset:-86}]]);
    return S;
  }

  /* Guaranteed: valida por critérios, corrige a falha e só então simula a cobrança (tracejada). */
  function guaranteed(){
    const S=create('guaranteed',240,72,8),s=S.svg;
    path(s,'M40 36H94M150 36H188','s-line');
    const doc=g(s);
    rect(doc,14,20,26,32,'s-card');path(doc,'M20 29h14M20 36h14M20 43h9','s-ink');
    animate(S,doc,[[0,{transform:off()}],[.8,{transform:off(48)}],[1.2,{transform:off()}],[3.3,{transform:off()}],[4.1,{transform:off(48)}],[4.5,{transform:off()}]]);
    rect(s,96,8,54,56,'s-node',8);
    [20,36,52].forEach((y,i)=>{
      path(s,`M118 ${y}h24`,'s-ink');
      circle(s,108,y,6,'s-slot');
      const ok=mark(s,108,y,'ok');
      if(i<2)animate(S,ok,[[.9+i*.35,{opacity:0}],[1.1+i*.35,{opacity:1}],[7.4,{opacity:1}],[7.8,{opacity:0}]]);
      else{
        show(S,ok,4.9,7.4);
        const bad=mark(s,108,y,'bad');bad.setAttribute('opacity',0);show(S,bad,1.8,3.5);
      }
    });
    const retry=path(s,'M96 66C70 74 40 72 28 58M28 58l1 8M28 58l8 2','s-warn',{opacity:0});
    show(S,retry,2.3,3.5);
    const charge=g(s);
    circle(charge,204,36,15,'s-sim');
    path(charge,'M204 28v16M209 31c-7-4-13 3-5 5s2 9-5 5','s-ink-hi');
    animate(S,charge,[[5.2,{opacity:0,transform:off(-18)}],[5.8,{opacity:1,transform:off()}],[7.4,{opacity:1,transform:off()}],[7.8,{opacity:0,transform:off()}]]);
    return S;
  }

  /* Maestro (planejado, por isso tracejado): sugere etapas e marca onde uma pessoa aprova. */
  function maestro(){
    const S=create('maestro',240,72,7),s=S.svg;
    const steps=[28,90,212];
    steps.forEach((x,i)=>{
      const node=g(s);
      rect(node,x-17,28,34,24,'s-sim',7);
      path(node,`M${x-8} 37h16M${x-8} 43h10`,'s-ink');
      const t=.5+i*.7;
      animate(S,node,[[t-.4,{opacity:0,transform:off(0,8)}],[t,{opacity:1,transform:off()}],[6.3,{opacity:1,transform:off()}],[6.8,{opacity:0,transform:off()}]]);
    });
    [['M45 40H73',1.2],['M107 40H133',2.4],['M167 40H195',2.6]].forEach(([d,t])=>show(S,path(s,d,'s-dash'),t,6.3));
    const gate=g(s);
    path(gate,'M150 22l18 18-18 18-18-18z','s-gate');
    circle(gate,150,35,4,'s-ink-hi');path(gate,'M142 49c1-10 15-10 16 0','s-ink-hi');
    show(S,gate,2.2,6.3);
    const ring=circle(s,150,40,24,'s-alarm');
    animate(S,ring,[[2.8,{opacity:0,transform:off(0,0,.75)}],[3.3,{opacity:1,transform:off()}],[4.2,{opacity:0,transform:off(0,0,1.25)}],[4.4,{opacity:0,transform:off(0,0,.75)}],[4.9,{opacity:1,transform:off()}],[5.8,{opacity:0,transform:off(0,0,1.25)}]]);
    return S;
  }

  /* Auditoria: checkpoints encadeados e exportáveis; o escudo tracejado é a prova ZK em laboratório. */
  function audit(){
    const S=create('zk',240,72,7),s=S.svg;
    [8,58,108].forEach((x,i)=>{
      if(i)show(S,path(s,`M${x-18} 40h18`,'s-ok'),.5+i*.9,6.3);
      rect(s,x,24,32,32,'s-node',6);
      const hash=path(s,`M${x+7} 33h${6+i*3}M${x+19+i*3} 33h${6-i*2}M${x+7} 40h${14-i*2}M${x+7} 47h${8+i*4}`,'s-ok');
      animate(S,hash,[[.3+i*.9,{opacity:0}],[.8+i*.9,{opacity:1}],[6.3,{opacity:1}],[6.7,{opacity:0}]]);
    });
    const file=g(s);
    rect(file,166,26,24,30,'s-card');path(file,'M172 35h12M172 41h12M172 47h8','s-ink');
    animate(S,file,[[3,{opacity:0,transform:off(-30)}],[3.7,{opacity:1,transform:off()}],[6.3,{opacity:1,transform:off()}],[6.7,{opacity:0,transform:off()}]]);
    const shield=g(s);
    path(shield,'M218 22l14 5v11c0 10-7 16-14 19-7-3-14-9-14-19V27z','s-sim');
    animate(S,shield,[[4,{opacity:.35}],[4.8,{opacity:1}],[6,{opacity:1}],[6.8,{opacity:.35}]]);
    return S;
  }

  /* Web3: o pedido passa pelo controle de acesso e lê só blocos finalizados; o pendente fica de fora. */
  function web3(){
    const S=create('web3',240,72,6),s=S.svg;
    path(s,'M30 36H112','s-line');
    circle(s,18,36,11,'s-node');path(s,'M13 36h10M18 31v10','s-ink');
    rect(s,56,30,22,18,'s-card');path(s,'M61 30v-4a6 6 0 0 1 12 0v4','s-ink-hi');
    [114,150,186].forEach((x,i)=>{
      rect(s,x,24,24,24,'s-block',5);mark(s,x+12,36,'ok');
      if(i<2)path(s,`M${x+24} 36h12`,'s-ok');
    });
    path(s,'M210 36h8','s-dash');
    animate(S,rect(s,218,27,18,18,'s-sim',5),[[0,{opacity:.4}],[3,{opacity:.8}],[6,{opacity:.4}]]);
    const ask=circle(s,30,36,4.5,'s-dot');
    animate(S,ask,[[0,{opacity:0,transform:off()}],[.3,{opacity:1,transform:off()}],[2.2,{opacity:1,transform:off(84)}],[2.5,{opacity:0,transform:off(84)}]]);
    const lit=rect(s,186,24,24,24,'s-pulse',5);
    show(S,lit,2.6,3.6);
    const reply=rect(s,108,56,10,10,'s-bar-win',2);reply.setAttribute('opacity',0);
    animate(S,reply,[[3.2,{opacity:0,transform:off(84)}],[3.5,{opacity:1,transform:off(84)}],[5.3,{opacity:1,transform:off(-95)}],[5.7,{opacity:0,transform:off(-95)}]]);
    return S;
  }

  /* TensorDiff: poucos pesos mudam dentro do limite; a comparação aceita ou recusa, e tudo fica registrado. */
  function tensordiff(){
    const S=create('tensordiff',240,72,12),s=S.svg;
    for(let r=0;r<3;r++)for(let c=0;c<6;c++)rect(s,10+c*14,10+r*14,11,11,'s-cell',2);
    rect(s,36,21,45,31,'s-limit',4);
    const changed=(cells,from,to,rest)=>cells.forEach(([c,r])=>{
      const cell=rect(s,10+c*14,10+r*14,11,11,'s-bar-win',2);cell.setAttribute('opacity',rest);show(S,cell,from,to);
    });
    changed([[2,1],[3,2],[4,1]],.8,5.2,1);
    changed([[3,1],[2,2],[4,2]],6.8,10.4,0);
    path(s,'M112 56h50','s-line');
    rect(s,118,28,14,28,'s-bar',2);
    [[36,'s-bar-win',1.8,5.2,1,'ok',.0],[18,'s-bar',7.8,10.4,0,'bad',6]].forEach(([h,cls,from,to,rest,kind])=>{
      const bar=rect(s,142,56-h,14,h,cls,2);bar.style.transformOrigin='50% 100%';bar.setAttribute('opacity',rest);
      animate(S,bar,[[from,{opacity:0,transform:'scaleY(.05)'}],[from+.9,{opacity:1,transform:'scaleY(1)'}],[to,{opacity:1,transform:'scaleY(1)'}],[to+.4,{opacity:0,transform:'scaleY(1)'}]]);
      const verdict=mark(s,149,12,kind);verdict.setAttribute('opacity',rest);show(S,verdict,from+1.2,to);
    });
    path(s,'M196 14v44','s-line');
    circle(s,196,18,5,'s-node');
    const kept=circle(s,196,36,5,'s-dot');show(S,kept,3.6,11.4);
    const refused=circle(s,196,54,5,'s-refused');show(S,refused,9.6,11.4);
    return S;
  }

  /* Neuralese: modo ligado por escolha; vetores ilegíveis entre agentes e etapas registradas. */
  function neuralese(){
    const S=create('neuralese',240,72,6),s=S.svg;
    [20,220].forEach(x=>{circle(s,x,30,14,'s-node');circle(s,x,30,4,'s-dot');});
    path(s,'M36 30H204','s-dash');
    rect(s,108,4,24,12,'s-card',6);circle(s,126,10,4,'s-dot');
    [0,2,4].forEach((start,i)=>{
      const pack=g(s,{opacity:i===1?1:0});
      [9,15,6,12].forEach((h,k)=>rect(pack,46+k*6,30-(i===1?[12,5,14,8][k]:h)/2,3,i===1?[12,5,14,8][k]:h,'s-bar-win',1));
      const from=i===1?off(130):off(),to=i===1?off():off(130);
      animate(S,pack,[[start,{opacity:0,transform:from}],[start+.3,{opacity:1,transform:from}],[start+1.6,{opacity:1,transform:to}],[start+1.9,{opacity:0,transform:to}]]);
      const step=g(s);
      circle(step,96+i*24,60,6,'s-slot');mark(step,96+i*24,60,'ok');
      animate(S,step,[[start+1.2,{opacity:.2}],[start+1.6,{opacity:1}],[5.7,{opacity:1}],[5.9,{opacity:.2}]]);
    });
    path(s,'M102 60h12M126 60h12','s-line');
    return S;
  }

  const cards={guaranteed,maestro,zk:audit,web3,tensordiff,neuralese};
  document.querySelectorAll('.platform-feature[data-feature]').forEach(card=>{
    const name=card.dataset.feature;
    if(name==='evolution'){
      const list=card.querySelector('ol');
      if(list){card.classList.add('has-scene');card.insertBefore(evolution().host,list);}
    }else if(cards[name]){card.classList.add('has-scene');card.appendChild(cards[name]().host);}
  });

  /* Como funciona: a entrega percorre as seis etapas e volta ao começo como próxima versão. */
  const list=document.querySelector('.how-it-works .steps');
  let journey=null;
  function buildJourney(){
    const items=[...list.querySelectorAll(':scope > li')],height=list.offsetHeight;
    if(items.length<2||!height)return;
    const origin=list.getBoundingClientRect().top;
    const ys=items.map(item=>Math.round(item.getBoundingClientRect().top-origin)+11);
    const signature=ys.join(',');
    if(journey&&journey.signature===signature)return;
    let visible=false;
    if(journey){visible=journey.visible;journey.animations.forEach(a=>a.cancel());observer.unobserve(journey.host);journey.host.remove();scenes.delete(journey);}
    const S=journey=create('journey',20,height,ys.length+2),s=S.svg;
    S.signature=signature;S.visible=visible;
    const top=ys[0],bottom=ys[ys.length-1];
    const back=`M13 ${bottom}C-1 ${bottom} 2 ${bottom-30} 2 ${bottom-50}V${top+50}C2 ${top+30} -1 ${top} 13 ${top}`;
    S.back=path(s,back,'s-dash');
    const comet=path(s,back,'s-undo s-back',{pathLength:100,'stroke-dasharray':'10 200',opacity:0});
    const walk=[],n=ys.length;
    /* Cada etapa leva a própria bolinha e o trecho que a liga à anterior. */
    S.stops=ys.map((y,i)=>{const stop=g(s);if(i)path(stop,`M13 ${ys[i-1]+5}V${y-5}`,'s-line');circle(stop,13,y,5,'s-node');return stop;});
    ys.forEach((y,i)=>{
      const halo=circle(s,13,y,7,'s-halo');halo.setAttribute('opacity',0);show(S,halo,i+.4,i+1);
      walk.push([i+.35,{transform:off(0,y-top),opacity:1}],[i+.9,{transform:off(0,y-top),opacity:1}]);
    });
    walk.unshift([0,{transform:off(),opacity:0}]);
    walk.push([n+.1,{transform:off(0,bottom-top),opacity:0}]);
    animate(S,circle(s,13,top,4,'s-dot'),walk);
    animate(S,comet,[[n,{opacity:0,strokeDashoffset:0}],[n+.15,{opacity:1,strokeDashoffset:0}],[n+1.7,{opacity:1,strokeDashoffset:-90}],[n+1.95,{opacity:0,strokeDashoffset:-90}]]);
    list.classList.add('has-scene');list.appendChild(S.host);
    matchPending();
  }

  const labels={
    'pt-BR':['Pausar animações','Retomar animações'],en:['Pause animations','Resume animations'],
    'zh-CN':['暂停动画','继续播放动画'],ja:['アニメーションを一時停止','アニメーションを再開'],
    de:['Animationen anhalten','Animationen fortsetzen'],it:['Metti in pausa le animazioni','Riprendi le animazioni'],
    es:['Pausar animaciones','Reanudar animaciones'],fr:['Mettre les animations en pause','Reprendre les animations'],
    nl:['Animaties pauzeren','Animaties hervatten'],ar:['إيقاف الحركة مؤقتًا','استئناف الحركة'],
    he:['השהיית ההנפשות','חידוש ההנפשות'],ru:['Приостановить анимацию','Возобновить анимацию'],
    tr:['Animasyonları duraklat','Animasyonları sürdür'],ko:['애니메이션 일시 정지','애니메이션 다시 재생'],
    pl:['Wstrzymaj animacje','Wznów animacje']
  };
  function paintButtons(){
    const text=(labels[document.documentElement.lang]||labels.en)[userPaused?1:0];
    for(const button of buttons){
      button.hidden=reduced.matches;
      button.firstChild.className=`fa-solid ${userPaused?'fa-play':'fa-pause'}`;
      button.lastChild.textContent=text;
    }
  }
  function addButton(insert){
    const button=document.createElement('button');
    button.type='button';button.className='motion-toggle';
    const icon=document.createElement('i');icon.setAttribute('aria-hidden','true');
    button.append(icon,document.createElement('span'));
    button.addEventListener('click',()=>{userPaused=!userPaused;syncAll();});
    buttons.push(button);insert(button);
  }
  const grid=document.querySelector('.platform-features');
  if(grid)addButton(button=>grid.before(button));
  const heading=document.querySelector('.how-it-works .section-heading');
  if(heading&&list)addButton(button=>heading.append(button));

  /* Enquanto o texto de uma etapa ainda não entrou, a bolinha dela também não aparece. */
  function matchPending(){
    if(!journey)return;
    const waiting=[...list.querySelectorAll(':scope > li')].map(item=>item.classList.contains('unitize-reveal-pending'));
    journey.stops.forEach((stop,i)=>{stop.style.visibility=waiting[i]?'hidden':'';});
    journey.back.style.visibility=waiting.every(Boolean)?'hidden':'';
    journey.waiting=waiting.some(Boolean);sync(journey);
  }
  /* A linha vem da borda com o texto de cada etapa e só então começa a andar. No árabe e no hebraico, o desenho já é espelhado. */
  function enterWith(event){
    const S=journey,index=S?[...list.querySelectorAll(':scope > li')].indexOf(event.target):-1;
    if(index<0||!S.stops[index]||reduced.matches)return;
    const {animation,distance,timing}=event.detail;
    const parts=[S.stops[index].animate([{transform:`translateX(${-distance}px)`},{transform:'translateX(0)'}],timing)];
    if(!S.entering&&!S.entered)parts.push(S.back.animate([{opacity:0},{opacity:0,offset:.7},{opacity:1}],{duration:2660,fill:'backwards'}));
    S.entering=(S.entering||0)+1;S.entered=true;sync(S);
    let ended=false;
    const end=()=>{if(ended)return;ended=true;S.entering--;if(scenes.has(S))sync(S);};
    animation.addEventListener('finish',end);
    animation.addEventListener('cancel',()=>{parts.forEach(part=>part.cancel());end();});
  }

  if(list){
    list.addEventListener('unitize:reveal',enterWith);
    buildJourney();
    new MutationObserver(matchPending).observe(list,{subtree:true,attributes:true,attributeFilter:['class']});
    if('ResizeObserver' in window)new ResizeObserver(buildJourney).observe(list);
  }
  paintButtons();
  new MutationObserver(paintButtons).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.addEventListener('visibilitychange',syncAll);
  reduced.addEventListener?.('change',syncAll);
})();
