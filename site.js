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

// One projection and one scale per clip across all three skeletons.
const edges = [[0,1],[1,2],[2,3],[3,4],[1,5],[5,6],[6,7],[1,8],[8,9],[9,10],[10,11],[8,12],[12,13],[13,14],[0,15],[15,17],[0,16],[16,18],[14,19],[19,20],[14,21],[11,22],[22,23],[11,24]];
const palette = ['#26354e','#d45c20','#205bf4'];
const skeletons = all('#skeletons canvas');
const channelNames = ['Left quad','Left hamstring','Left lateral','Left biceps','Right quad','Right hamstring','Right lateral','Right biceps'];
const channel = $('#channel');
const scrub = $('#scrub');
const speed = $('#speed');
const clip = $('#clip');
const overlay = $('#overlay');
let jointMode = true;
let sample, frame;
function skeleton(ctx, points, color) {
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
function pose(canvas, index) {
  const {ctx,w,h} = surface(canvas);
  const scale = Math.min(w/200,h/250);
  ctx.translate(w/2,h/2);
  ctx.scale(scale,scale);
  ctx.translate(-160,-125);
  const color = palette[index];
  const recorded = sample.pose[0][frame];
  const sequence = sample.pose[index];
  const points = sequence[frame];
  const joint = points[sample.joint];
  if (index && overlay.checked) {
    skeleton(ctx, recorded, '#c0cada');
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.7;
    ctx.setLineDash([3,4]);
    ctx.beginPath();
    ctx.moveTo(...recorded[sample.joint]);
    ctx.lineTo(...joint);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Use actual projected samples; never join the end of the clip to its start.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = color;
  for (let t=Math.max(1,frame-7); t<=frame; t++) {
    const recency = 1-(frame-t)/8;
    ctx.globalAlpha = .6*recency;
    ctx.lineWidth = 1.6+2.4*recency;
    ctx.beginPath();
    ctx.moveTo(...sequence[t-1][sample.joint]);
    ctx.lineTo(...sequence[t][sample.joint]);
    ctx.stroke();
  }
  ctx.restore();
  skeleton(ctx,points,color);
  ctx.beginPath();
  ctx.arc(...joint,10,0,2*Math.PI);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}
function graph() {
  const {ctx,w,h} = surface($('#signal'));
  const i = Number(channel.value);
  const lines = jointMode ? sample.coord : sample.traces[i];
  const [lo,hi] = jointMode
    ? [Math.floor(Math.min(...lines.flat())/40)*40,Math.ceil(Math.max(...lines.flat())/40)*40]
    : sample.scale[i];
  const left = 49, end = w-16, top = 12, bottom = h-26;
  const x = t => left+(end-left)*t/29;
  const y = v => bottom-(v-lo)*(bottom-top)/(hi-lo);
  ctx.font = '12px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#526079';
  ctx.strokeStyle = '#e3e9f3';
  ctx.lineWidth = 1;
  for (let j=0;j<=4;j++) {
    const tick = lo+(hi-lo)*j/4;
    ctx.fillText(String(tick),left-8,y(tick)+4);
    ctx.beginPath();
    ctx.moveTo(left,y(tick));
    ctx.lineTo(end,y(tick));
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  for (const f of (w>490 ? [1,5,10,15,20,25,30] : [1,10,20,30])) ctx.fillText('F'+f,x(f-1),h-5);
  ctx.beginPath();
  ctx.strokeStyle = '#95a4bf';
  ctx.moveTo(x(frame),top);
  ctx.lineTo(x(frame),bottom);
  ctx.stroke();
  lines.forEach((path,j) => {
    const value = t => jointMode ? path[t] : lo+path[t]*(hi-lo)/200;
    ctx.strokeStyle = ctx.fillStyle = palette[j];
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.setLineDash(j===0 ? [6,4] : []);
    ctx.beginPath();
    path.forEach((_,t) => ctx.lineTo(x(t),y(value(t))));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(x(frame),y(value(frame)),4,0,2*Math.PI);
    ctx.fill();
  });
}
function seek(f) {
  frame = (f+30)%30;
  scrub.value = frame+1;
  $('#frame').value = String(frame+1).padStart(2,'0')+' / 30';
  $('#joint').textContent = sample.jointName+' · F'+(frame+1);
  $('#joint-base').textContent = sample.jointError[0][frame]+' mm';
  $('#joint-ours').textContent = sample.jointError[1][frame]+' mm';
  skeletons.forEach(pose);
  graph();
}
const playClip = player($('#demo-play'),'clip',() => seek(frame+1),() => 1000/Number(speed.value));
const sharedObservations = {
  'Jumping jack':'At frame 11, FConv misses the raised left wrist by 624 mm. With GPDNet, the error is 82 mm. Across the entire clip, vertical tracking RMSE drops from 394 to 95 mm.',
  'Side lunge':'ConvTrans moves the right foot outward too early. With GPDNet the lateral tracking error falls from 108 to 55 mm, although the predicted step is narrower than recorded.',
  'Squat':'At frame 15, BiLSTM’s right wrist error falls from 214 to 67 mm with GPDNet. The full depth trace shows a smaller improvement and an overshoot near the end.',
  'Hook punch':'The left wrist sweeps across the body. FConv predicts a lateral range of 179 mm, compared with 467 mm with GPDNet. Both fall short of the recorded 750 mm.',
  'Knee kick':'Both models catch the lift at frame 14. With GPDNet the left ankle’s vertical range increases from 314 to 512 mm, closer to the recorded 665 mm.',
  'Kickback':'The right ankle reaches its highest point at frame 17. Both models peak one frame early, but GPDNet reduces vertical tracking error from 110 to 63 mm.'
};
const idObservations = {
  'Jumping jack':'Both predictions cover nearly the same vertical range as the recording. At frame 29, however, the left wrist is 491 mm from the recorded position with FConv and 59 mm with GPDNet.',
  'Side lunge':'The recorded right ankle travels through a lateral range of 655 mm. ConvTrans predicts just 231 mm. With GPDNet, the range reaches 590 mm.',
  'Squat':'The right wrist moves in depth as the participant squats. BiLSTM overestimates the range, while GPDNet reduces depth tracking RMSE from 83 to 31 mm.',
  'Hook punch':'Both models capture the wrist’s vertical range. GPDNet reduces the vertical tracking error from 89 to 40 mm across the clip.',
  'Knee kick':'At the start of the kick the left ankle is 831 mm from the recording with FConv and 46 mm with GPDNet. Depth tracking RMSE falls from 177 to 61 mm across the clip.',
  'Kickback':'At frame 15 the right ankle error drops from 494 to 34 mm. Across the clip, GPDNet tracks the foot’s rise and fall more closely.'
};
const demoButtons = all('#demo-protocol button');
const params = new URLSearchParams(location.search);
let demoClips;
function traceLabels() {
  $('#emg-channel').hidden = jointMode;
  $('#axis').hidden = !jointMode;
  $('#axis').textContent = sample.jointName+' · '+sample.axis+' (mm)';
  $('#signal').setAttribute('aria-label',jointMode ? $('#axis').textContent+' by frame' : 'Raw EMG by frame');
  ['base','ours'].forEach((key,j) => {
    $('#error-'+key).textContent = 'RMSE '+(jointMode ? sample.coordRmse[j]+' mm' : sample.rmse[j].toFixed(2));
  });
}
segments('#traces',i => { jointMode = i===0; traceLabels(); graph(); });
function selectClip() {
  sample = demoClips[clip.selectedIndex];
  const id = sample.protocol === 'id';
  const name = sample.backbone;
  $('#bare-title').textContent = name;
  $('#bare-signal').textContent = name;
  skeletons[1].setAttribute('aria-label',name+' pose');
  skeletons[2].setAttribute('aria-label',name+' with GPDNet pose');
  $('#pose-base').textContent = sample.mpjpe[0].toFixed(2)+' mm';
  $('#pose-ours').textContent = sample.mpjpe[1].toFixed(2)+' mm';
  $('#reading').textContent = (id ? idObservations : sharedObservations)[sample.name];
  channel.value = sample.channel;
  $('#clip-index').textContent = (clip.selectedIndex+1)+' / '+demoClips.length;
  $('#clip-info').textContent = 'MIA · '+(id ? 'ID' : 'Shared-pretraining person-OOD')+' · Subject '+sample.subject+' · Clip '+sample.clip;
  $('#demo-split').textContent = id
    ? 'ID: both stages train on the same participant groups, with separate validation clips.'
    : 'Shared OOD: Stage 1 includes the participant; Stage 2 holds them out of training.';
  traceLabels();
  seek(sample.frame-1);
}
function selectProtocol(protocol) {
  demoButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.protocol===protocol)));
  demoClips = clips.filter(s => s.protocol===protocol);
  clip.replaceChildren(...demoClips.map((s,i) => new Option(s.name+' · '+s.backbone,i)));
  const selected = demoClips.findIndex(s => sample
    ? s.name===sample.name && s.backbone===sample.backbone
    : String(s.clip)===params.get('clip'));
  clip.selectedIndex = Math.max(0,selected);
  selectClip();
}
channelNames.forEach((name,i) => channel.add(new Option('C'+(i+1)+' · '+name,i)));
clip.onchange = selectClip;
for (const [id,step] of [['#clip-prev',-1],['#clip-next',1]]) {
  $(id).onclick = () => {
    clip.selectedIndex = (clip.selectedIndex+step+demoClips.length)%demoClips.length;
    selectClip();
  };
}
function updateExampleLink() {
  if (!/^https?:$/.test(location.protocol)) return;
  const url = new URL(location.href);
  url.searchParams.set('protocol',sample.protocol);
  url.searchParams.set('clip',sample.clip);
  url.searchParams.set('backbone',sample.backbone);
  url.hash = 'comparison';
  history.replaceState(null,'',url);
}
clip.addEventListener('change',updateExampleLink);
for (const button of all('.picker button')) button.addEventListener('click',updateExampleLink);
overlay.onchange = () => seek(frame);
channel.onchange = graph;
speed.onchange = () => playClip($('#demo-play').dataset.state === 'playing');
scrub.oninput = () => { playClip(false); seek(scrub.value-1); };
$('#prev').onclick = () => { playClip(false); seek(frame-1); };
$('#next').onclick = () => { playClip(false); seek(frame+1); };
demoButtons.forEach(button => button.onclick = () => {
  if (button.dataset.protocol === sample.protocol) return;
  selectProtocol(button.dataset.protocol);
  updateExampleLink();
});
selectProtocol(params.get('protocol')==='id' ? 'id' : 'shared-person');
// Start once on first view. Shared links open paused at the cited frame.
if (!params.has('clip') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const visible = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio >= .6) {
      visible.disconnect();
      playClip(true);
    }
  }, {threshold:.6});
  visible.observe($('#skeletons'));
  $('#comparison').addEventListener('focusin', () => visible.disconnect(), {once:true});
}
new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) playClip(false);
}).observe($('#comparison'));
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
