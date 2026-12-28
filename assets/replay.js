'use strict';
const el = id => document.getElementById(id);
const video = el('movie'), canvas = el('chart'), ctx = canvas.getContext('2d');
let english = new URLSearchParams(location.search).get('lang') === 'en';
let key, scene, metric, colors, reading, frame;
const L = (zh, en) => english ? en : zh;

function interpolate(pairs, value, from = 0) {
  const to = 1 - from;
  const i = pairs.findIndex(p => p[from] >= value);
  if (i < 0) return pairs.at(-1)[to];
  if (!i) return pairs[0][to];
  const a = pairs[i-1], b = pairs[i];
  return a[to] + (b[to]-a[to]) * (value-a[from]) / (b[from]-a[from]);
}
function link(id, label, active) {
  return '<a href="#'+id+'"'+(active ? ' aria-current="page"' : '')+'>'+label+'</a>';
}
function show(reset) {
  const info = study(L);
  const catalog = cases(L);
  const id = location.hash.slice(1);
  key = Object.hasOwn(catalog, id) ? id : defaultCase;
  scene = catalog[key];
  if (reset) {
    metric = 0;
    video.pause();
    video.src = key + '.mp4';
    video.load();
  }
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  document.title = scene.name + ' · ' + info.title + ' · AGX';
  colors = [getComputedStyle(document.body).getPropertyValue('--accent').trim(),document.body.classList.contains('composite')?'#ffbb56':'#c05c17','#4374bf'];
  el('language').textContent = L('EN','中文');
  el('access').textContent = L('申请资料 ↗','Request access ↗');
  el('back').textContent = L('← 三维交互','← 3D replay');
  el('back').href = 'index.html' + (english ? '?lang=en' : '') + '#' + key;
  document.querySelector('.brand').href = '../index.html' + (english ? '?lang=en' : '');
  el('topic').textContent = info.topic;
  el('cases').ariaLabel = L('实验场景','Scenario');
  document.querySelector('h1').textContent = info.title;
  el('question').textContent = info.question;
  el('cases').innerHTML = Object.keys(catalog).map(k=>link(k,catalog[k].name,k===key)).join('');
  el('scene').textContent = scene.name;
  video.setAttribute('aria-label',scene.name);
  el('events').innerHTML = '<span>'+L('定位到','Jump to')+'</span>';
  for (const [t,label] of scene.events) {
    const button = document.createElement('button');
    button.innerHTML = label+'<b>'+t+' s</b>';
    button.onclick = () => seek(t);
    el('events').append(button);
  }
  el('label').textContent = info.observation;
  el('finding').textContent = scene.result;
  el('note').textContent = scene.note;
  el('scope').textContent = L('仿真回放 · 曲线为抽样值，统计结果来自完整记录。短片保留原始标注。','Replay · Sampled traces, statistics from full logs. Clips retain their original labels.');
  setupPlot();
}
function setupPlot() {
  const p = scene.plots[metric];
  const many = scene.plots.length > 1;
  el('plotTitle').textContent = (many ? L('响应曲线','Response') : p.title) + ' (' + p.unit + ')';
  el('metrics').replaceChildren();
  if (many) scene.plots.forEach((q,i) => {
    const b = document.createElement('button');
    b.textContent = q.title;
    b.setAttribute('aria-pressed', i===metric);
    b.onclick = () => {
      metric=i;
      if (q.zoom && interpolate(scene.map, video.currentTime) < 3.5) seek(3.5);
      setupPlot();
      el('metrics').children[i].focus({preventScroll:true});
    };
    el('metrics').append(b);
  });
  el('legend').innerHTML = p.labels.map((s,i) =>
    '<div><span><i style="border-color:'+colors[i]+';border-top-style:'+(i===1?'dashed':'solid')+'"></i>'+s+'</span><b style="color:'+colors[i]+'"></b></div>').join('');
  reading = el('legend').querySelectorAll('b');
  canvas.setAttribute('aria-label',p.title+' · '+L('左右键定位仿真时间','Arrow keys to seek simulation time'));
  canvas.setAttribute('aria-valuemax',scene.map.at(-1)[1]);
  draw();
}

const left = 49, right = 12;
let eventSeek = null;
function chartTime() {
  if (eventSeek && video.paused && key===eventSeek.key && Math.abs(video.currentTime-eventSeek.frame)<0.00001) return eventSeek.time;
  return Math.round(interpolate(scene.map,video.currentTime)*1e5)/1e5;
}
function draw() {
  if (!scene) return;
  const p = scene.plots[metric], cols = window.traces[key], ts = cols[0], end = ts.at(-1);
  // Media seeks can round the video clock to microseconds at a sharp load drop.
  const t = chartTime(), timeLabel=t.toFixed(key==='drill'?4:3);
  const pre = video.currentTime < scene.map[0][0];
  el('clock').textContent = pre ? L('独立采集 ','Separate run ') + (video.currentTime*3).toFixed(2)+' / 12 s'
    : L('仿真时间 ','Sim time ')+ timeLabel+' / '+end+' s';
  el('hint').textContent = pre ? L('无载采集中 · 点击曲线进入闭环回放','Unloaded run · Select the chart for the closed loop')
    : (p.log ? L('对数轴 · ','Log scale · ') : '')+L('横轴为仿真时间 (s) · 拖动曲线定位','Simulation time (s) · Drag to seek');
  canvas.setAttribute('aria-valuenow',timeLabel);
  canvas.setAttribute('aria-valuetext',el('clock').textContent);
  const w=canvas.clientWidth, h=canvas.clientHeight, dpr=window.devicePixelRatio || 1;
  if (canvas.width!==Math.round(w*dpr) || canvas.height!==Math.round(h*dpr)) {
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,w,h);
  const x = a => left + (w-left-right)*a/end;
  const scale = p.log ? Math.log10 : v=>v;
  const lo=scale(p.ticks[0]), hi=scale(p.ticks.at(-1));
  const y = a => 12+(h-40)*(hi-scale(a))/(hi-lo);
  const dark = document.body.classList.contains('composite');
  ctx.font = '12px Segoe UI, sans-serif';
  ctx.textAlign='right';
  if (scene.band) {
    ctx.fillStyle=getComputedStyle(document.body).getPropertyValue('--tint').trim();
    ctx.fillRect(x(scene.band[0]),12,x(scene.band[1])-x(scene.band[0]),h-40);
  }
  for (const a of p.ticks) {
    ctx.fillStyle=dark?'#a8c1d2':'#526678';
    ctx.fillText(a,left-8,y(a)+4);
    ctx.fillStyle=dark?'#2b4558':'#dae3e9';
    ctx.fillRect(left,y(a),w-left-right,1);
  }
  ctx.textAlign='center';
  ctx.fillStyle=dark?'#a8c1d2':'#526678';
  for (let a=0; a<=end; a+=(end===19?4:end===9?1.5:2)) {
    if (end-a>=1) ctx.fillText(a,x(a),h-7);
  }
  ctx.fillText(end,x(end),h-7);
  if (!pre) {
    ctx.fillStyle='#6d7f8f';
    ctx.fillRect(x(t),12,1.3,h-40);
  }
  let j=1;
  while(j<ts.length-1 && ts[j]<t) j++;
  ctx.save();
  ctx.beginPath();
  ctx.rect(left-6,6,w-left-right+12,h-28);
  ctx.clip();
  reading.forEach((node,i)=>{
    const series = cols[(p.first || 1)+i];
    const ratio = (t-ts[j-1])/(ts[j]-ts[j-1]);
    const v = series[j-1]+(series[j]-series[j-1])*(p.step?Math.floor(ratio):ratio);
    node.textContent = pre ? '—' : p.step ? v : p.log ? v.toPrecision(3) : v.toFixed(2);
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = 2.2;
    ctx.setLineDash(i===1?[6,4]:[]);
    ctx.beginPath();
    series.forEach((s,k)=>{
      if (p.step && k) ctx.lineTo(x(ts[k]),y(series[k-1]));
      ctx.lineTo(x(ts[k]),y(s));
    });
    ctx.stroke();
    ctx.setLineDash([]);
    if (!pre && scale(v)>=lo && scale(v)<=hi) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(x(t),y(v),4.6,0,2*Math.PI);
      ctx.fill();
      ctx.strokeStyle='white';
      ctx.lineWidth=1.5;
      ctx.stroke();
    }
  });
  ctx.restore();
}
function seek(t) {
  video.pause();
  const seconds = interpolate(scene.map,t,1);
  // Preserve the exact chart sample at an event. The 32 fps reel can only show a whole frame.
  const atEvent = document.body.classList.contains('composite') && scene.events.some(([event])=>event===t);
  eventSeek = atEvent ? {key,time:t,frame:Math.ceil(seconds*32-1e-7)/32} : null;
  video.currentTime = eventSeek ? eventSeek.frame : seconds;
  draw();
}
function pointer(event) {
  const box=canvas.getBoundingClientRect();
  seek(scene.map.at(-1)[1]*(event.clientX-box.left-left)/(box.width-left-right));
}
canvas.onpointerdown = e=>{canvas.setPointerCapture(e.pointerId); pointer(e);};
canvas.onpointermove = e=>{if(canvas.hasPointerCapture(e.pointerId)) pointer(e);};
canvas.onkeydown = e=>{
  const t = chartTime();
  const times={ArrowLeft:t-0.1,ArrowRight:t+0.1,Home:0,End:scene.map.at(-1)[1]};
  if(Object.hasOwn(times,e.key)){e.preventDefault();seek(times[e.key]);}
};
el('language').onclick = ()=>{english=!english;show(false);};
window.onhashchange = ()=>show(true);
function tick(){
  draw();
  if(!video.paused) frame=requestAnimationFrame(tick);
}
video.onplay = ()=>{eventSeek=null;cancelAnimationFrame(frame);tick();};
video.onpause = ()=>{cancelAnimationFrame(frame);draw();};
video.onseeked = video.onloadedmetadata = draw;
video.onerror = ()=>{el('clock').textContent=L('请检查视频文件','Check the video file');};
show(true);
new ResizeObserver(draw).observe(canvas);
