'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
function icon(name) {
  return '<svg aria-hidden="true" class="icon" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">' + iconPaths[name] + '</svg>';
}
all('[data-icon]').forEach(el => { el.outerHTML = icon(el.dataset.icon); });

function segments(selector, choose) {
  const buttons = all(selector + ' button');
  buttons.forEach((b, i) => b.onclick = () => {
    buttons.forEach(btn => btn.setAttribute('aria-pressed', String(b === btn)));
    choose(i);
  });
}
function menu(open) {
  $('#menu').setAttribute('aria-expanded', String(open));
  $('#menu').innerHTML = icon(open ? 'X' : 'Menu');
  $('nav').classList.toggle('open',open);
}
$('#menu').onclick = () => menu(!$('nav').classList.contains('open'));
document.addEventListener('click', e => {
  if ($('nav').classList.contains('open') && !e.composedPath().includes($('#menu'))) menu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('nav').classList.contains('open')) {
    menu(false);
    $('#menu').focus();
  }
});
const links = all('nav a');
const sections = all('main > section');
function indicate() {
  let active = sections.filter(s => s.getBoundingClientRect().top <= 130).length - 1;
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) active = links.length - 1;
  links.forEach((a, i) => {
    if (i === active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', indicate, {passive:true});
indicate();

$('#abstract-open').onclick = () => $('#abstract').showModal();
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target === dialog) dialog.close();
  });
});
all('.diagram').forEach(button => button.onclick = () => {
  const image = button.querySelector('img');
  const large = $('#enlarge img');
  large.src = image.src;
  large.alt = image.alt;
  $('#enlarge').showModal();
  $('.diagram-scroll').scrollTo(0,0);
});
let resetCopy;
$('#copy').onclick = async () => {
  let ok = true;
  const citation = $('#bib');
  try {
    await navigator.clipboard.writeText(citation.textContent);
  } catch {
    const selection = getSelection();
    selection.selectAllChildren(citation);
    ok = document.execCommand('copy');
    if (ok) selection.removeAllRanges();
  }
  $('#copy').innerHTML = icon(ok ? 'Check' : 'Copy') + (ok ? 'Copied' : 'Selected');
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => { $('#copy').innerHTML = icon('Copy') + 'Copy'; }, 1900);
};

function surface(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2.5);
  const width = Math.round(w*ratio), height = Math.round(h*ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  ctx.setTransform(width / w,0,0,height / h,0,0);
  ctx.clearRect(0,0,w,h);
  return {ctx,w,h};
}

// A filmstrip gives each pose its own moment in the same 30-frame recording.
const sequence = $('#sequence');
const moves = [
  ['kick',[3,10,13,15,17,19,25]],
  ['squat',[7,11,14,16,20,23,29]],
  ['jack',[0,5,10,16,22]],
  ['punch',[0,5,10,15,19,24,29]]
];
let atlas, motion = 0, phase = 0;
const ribbon = document.createElement('canvas');
function drawRibbon(w,h) {
  ribbon.width = sequence.width;
  ribbon.height = sequence.height;
  const ctx = ribbon.getContext('2d');
  ctx.scale(ribbon.width/w,ribbon.height/h);
  const color = ctx.createLinearGradient(0,0,w,0);
  [[0,'#479dff'],[.33,'#2772ff'],[.52,'#7976ef'],[.71,'#ff7879'],[1,'#ff6031']].forEach(([stop,c]) => color.addColorStop(stop,c));
  ctx.strokeStyle = color;
  const simple = w < 650;
  const lines = simple ? 17 : 29;
  // Illustrative signal texture, separate from the measured traces below.
  for (let i=0;i<lines;i++) {
    const t = i/(lines-1)-.5;
    ctx.lineWidth = .85;
    ctx.globalAlpha = .19-.08*Math.abs(t);
    ctx.beginPath();
    for (let x=0; x<=w+4; x+=3) {
      const a = x/w;
      const wave = Math.sin(15*a+4*t-.5)*.12 + Math.sin(25*a+2*t+1)*.047;
      ctx.lineTo(x,h*(.51+wave+t*.15));
    }
    ctx.stroke();
  }
  for (let trace=0;trace<3;trace++) {
    ctx.globalAlpha = trace ? .21 : .52;
    ctx.lineWidth = trace ? .7 : 1;
    ctx.beginPath();
    for (let x=0; x<=w; x+=1.25) {
      const a = x/w;
      const amp = .036+.12*Math.pow(Math.cos(17*a+.4),8);
      const signal = Math.sin(2.7*x+trace)*Math.cos(.36*x+trace)+.5*Math.cos(.8*x+trace);
      ctx.lineTo(x,h*(.5+.045*Math.sin(22*a+trace)+signal*amp));
    }
    ctx.stroke();
  }
}
function showMotion() {
  const {ctx,w,h} = surface(sequence);
  if (ribbon.width!==sequence.width || ribbon.height!==sequence.height) drawRibbon(w,h);
  ctx.drawImage(ribbon,0,0,w,h);
  if (!atlas) return;
  let frames = moves[motion][1];
  const wide = motion===2;
  if (w<580 || (wide && w<760)) frames = [frames[0],frames[Math.floor(frames.length/2)],frames.at(-1)];
  else if (w<940 && frames.length>5) frames = [frames[0],frames[2],frames[3],frames[4],frames[6]];
  const n = frames.length;
  const pitch = Math.min(wide ? 238 : 169,w/(n+.15));
  const side = Math.min(h*(wide ? 1.14 : 1.225),pitch*(wide ? 1.34 : 2.04));
  const foot = .51*h+.35*side;
  frames.forEach((key,i) => {
    const f = (key+phase)%30;
    const distance = Math.abs(2*i/(n-1)-1);
    const x = w/2 + pitch*(i-(n-1)/2);
    const size = side*(1-.075*distance);
    ctx.globalAlpha = 1-.32*distance**2;
    ctx.save();
    ctx.translate(x,foot);
    ctx.scale(size*.23,size*.024);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,'#305dab3b');
    shadow.addColorStop(1,'#58729600');
    ctx.fillStyle = shadow;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
    ctx.drawImage(atlas,(f%6)*540,Math.floor(f/6)*540,540,540,x-size/2,foot-.946*size,size,size);
  });
  ctx.globalAlpha = 1;
}
function loadMotion(i) {
  const image = new Image();
  const name = all('#moves button')[i].textContent;
  motion = i;
  phase = 0;
  image.onload = () => {
    if (i!==motion) return;
    atlas = image;
    sequence.setAttribute('aria-label',name+' motion sequence with recorded muscle activity shown in warm colors');
    showMotion();
  };
  image.src = 'assets/'+moves[i][0]+'.webp';
}
function player(button, noun, tick, ms) {
  let timer;
  function play(on) {
    clearInterval(timer);
    timer = on ? setInterval(tick,ms()) : null;
    button.innerHTML = icon(on ? 'Pause' : 'Play');
    button.dataset.state = on ? 'playing' : 'paused';
    button.title = (on ? 'Pause ' : 'Play ')+noun;
    button.setAttribute('aria-label',button.title);
  }
  play(false);
  button.onclick = () => play(!timer);
  document.addEventListener('visibilitychange',() => { if (document.hidden) play(false); });
  return play;
}
const playMotion = player($('#motion-play'),'motion',() => {
  phase = (phase+1)%30;
  showMotion();
},() => 135);
segments('#moves',i => { playMotion(false); loadMotion(i); });
loadMotion(0);
new ResizeObserver(showMotion).observe(sequence);

// Paired prediction viewer. All three skeletons use one projection per clip.
const edges = [[0,1],[1,2],[2,3],[3,4],[1,5],[5,6],[6,7],[1,8],[8,9],[9,10],[10,11],[8,12],[12,13],[13,14],[0,15],[15,17],[0,16],[16,18],[14,19],[19,20],[14,21],[11,22],[22,23],[11,24]];
const palette = ['#26354e','#d45c20','#205bf4'];
const skeletons = all('#skeletons canvas');
const channelNames = ['Left quad','Left hamstring','Left lateral','Left biceps','Right quad','Right hamstring','Right lateral','Right biceps'];
const channel = $('#channel');
const scrub = $('#scrub');
const speed = $('#speed');
let sample, frame;
function pose(canvas, points, color) {
  const {ctx,w,h} = surface(canvas);
  ctx.scale(w/320,h/250);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  for (const [a,b] of edges) {
    ctx.moveTo(...points[a]);
    ctx.lineTo(...points[b]);
  }
  ctx.stroke();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = .95;
  points.forEach(([x,y],j) => {
    ctx.beginPath();
    ctx.arc(x,y,j<15 ? 4.2 : 2.7,0,Math.PI*2);
    ctx.fill();
    ctx.stroke();
  });
}
function graph() {
  const {ctx,w,h} = surface($('#signal'));
  const i = Number(channel.value);
  const [lo,hi] = sample.scale[i];
  const left = 49, end = w-16, top = 12, bottom = h-26;
  const x = t => left+(end-left)*t/29;
  const y = v => bottom-v*(bottom-top)/200;
  ctx.font = '12px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#526079';
  ctx.strokeStyle = '#e3e9f3';
  for (let j=0;j<=4;j++) {
    ctx.fillText(String(lo+(hi-lo)*j/4),left-8,y(j*50)+4);
    ctx.beginPath();
    ctx.moveTo(left,y(j*50));
    ctx.lineTo(end,y(j*50));
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  for (const f of (w>490 ? [1,5,10,15,20,25,30] : [1,10,20,30])) ctx.fillText('F'+f,x(f-1),h-5);
  ctx.beginPath();
  ctx.strokeStyle = '#95a4bf';
  ctx.moveTo(x(frame),top);
  ctx.lineTo(x(frame),bottom);
  ctx.stroke();
  sample.traces[i].forEach((path,j) => {
    ctx.strokeStyle = ctx.fillStyle = palette[j];
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.setLineDash(j===0 ? [6,4] : []);
    ctx.beginPath();
    path.forEach((v,t) => ctx.lineTo(x(t),y(v)));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x(frame),y(path[frame]),4,0,2*Math.PI);
    ctx.fill();
  });
}
function seek(f) {
  frame = (f+30)%30;
  scrub.value = frame+1;
  $('#frame').value = String(frame+1).padStart(2,'0')+' / 30';
  skeletons.forEach((canvas,i) => pose(canvas,sample.pose[i][frame],palette[i]));
  graph();
}
const playClip = player($('#demo-play'),'clip',() => seek(frame+1),() => 1000/Number(speed.value));
const observations = {
  'Squat':'The left quadriceps (C1) shows two bursts. GPDNet follows their timing more closely than the nearly flat baseline but still underestimates both peaks.',
  'Side lunge':'The largest change here is in pose: hip-centered joint error falls by more than half. The two models have similar EMG error.',
  'Jumping jack':'EMG error drops from 62.79 to 43.38 across the eight channels, but the left biceps prediction (C4) still misses much of the recorded variation.',
  'Front kick':'Both errors fall on this clip. The right hamstring (C6) illustrates a limitation: both traces are flatter than the recording.',
  'Elbow punch':'The two tasks disagree here. EMG error falls, but joint error rises from 55.67 to 62.20 mm.'
};
function selectClip() {
  playClip(false);
  sample = clips[Number($('#clip').value)];
  $('#reading').textContent = observations[sample.name];
  channel.value = sample.channel;
  $('#clip-info').textContent = 'MIA · Strict OOD · Subject 0 · Clip '+sample.clip;
  ['base','ours'].forEach((key,i) => {
    $('#pose-'+key).textContent = sample.mpjpe[i].toFixed(2)+' mm';
    $('#emg-'+key).textContent = 'RMSE '+sample.rmse[i].toFixed(2);
  });
  seek(14);
}
clips.forEach((s,i) => $('#clip').add(new Option(s.name,i)));
$('#clip').value = clips.findIndex(s => s.name === 'Squat');
channelNames.forEach((name,i) => channel.add(new Option('C'+(i+1)+' · '+name,i)));
$('#clip').onchange = selectClip;
channel.onchange = graph;
speed.onchange = () => playClip($('#demo-play').dataset.state === 'playing');
scrub.oninput = () => { playClip(false); seek(scrub.value-1); };
$('#prev').onclick = () => { playClip(false); seek(frame-1); };
$('#next').onclick = () => { playClip(false); seek(frame+1); };
selectClip();
new ResizeObserver(() => seek(frame)).observe($('#signal'));
document.fonts.ready.then(graph);

// Each entry in comparisons is [backbone, backbone + GPDNet] before rounding.
let dataset = 0, protocol = 0;
const protocols = [
  {splits:[3,4], note:'Strict out-of-distribution: both training stages and checkpoint selection exclude the held-out group.'},
  {splits:[1,2], note:'Shared pretraining: Stage 1 learns from all groups. Only the Stage 2 training split excludes the target group.'},
  {splits:[0], note:'In distribution: both stages see the same groups during training. Evaluation uses different clips.'}
];
function renderResults() {
  const {splits,note} = protocols[protocol];
  const tasks = dataset ? ['EMG → Angles · RMSE (°)','Angles → EMG · Standardized RMSE'] : ['EMG → Pose · MPJPE (mm)','Pose → EMG · Raw RMSE'];
  $('#protocol-note').textContent = note;
  const tables = tasks.map((task,i) => {
    const table = document.createElement('table');
    table.createCaption().textContent = task;
    table.createTHead().innerHTML = '<tr><th scope="col">Backbone</th><th scope="col">Alone</th><th scope="col">+ GPDNet</th><th scope="col">Reduction</th></tr>';
    const digits = dataset && i ? 4 : 2;
    for (const split of splits) {
      const group = table.createTBody();
      const title = split===0 ? 'Known groups' : split%2 ? 'Held-out people' : 'Held-out exercises';
      group.innerHTML = '<tr class="split"><th colspan="4" scope="rowgroup">'+title+'</th></tr>';
      ['ConvTrans','BiLSTM','FConv'].forEach((name,j) => {
        const row = group.insertRow();
        const [base,aug] = comparisons[dataset*6+i*3+j][split];
        const change = (base-aug)*100/base;
        row.innerHTML = '<th scope="row">'+name+'</th>';
        [base,aug].forEach(value => {
          const cell = row.insertCell();
          cell.textContent = value.toFixed(digits);
          if (value===Math.min(base,aug)) cell.style.fontWeight = '700';
        });
        const delta = row.insertCell();
        delta.className = change>0 ? 'gain' : 'loss';
        delta.textContent = change.toFixed(1).replace('-','−')+'%';
      });
    }
    return table;
  });
  $('#tables').replaceChildren(...tables);
}
segments('#datasets',i => { dataset = i; renderResults(); });
segments('#protocols',i => { protocol = i; renderResults(); });
renderResults();
