'use strict';
const $=s=>document.getElementById(s), {pose,paint,add,sub,mul,mv,transpose,world,axial,home}=mech;
let component=0,servoDetail=0;const links=['balance','drill','slope','learning'];
let en=new URLSearchParams(location.search).get('lang')==='en',no=3,variant='cl',tab=6,cam=0,time=0,playing=false,zoom=false,plots=[],last=0;
const L=(zh,eng)=>en?eng:zh,C=()=>db.cases[no],A=()=>variant==='record'?db.record:C().runs[variant],pal=['#60efd3','#ffbb56','#b4a1ff','#7cbfff','#ef8caf'];
const published = document.body.dataset.local !== 'true';
let orbitX=0,orbitY=0,magnify=1,stats=[],eventPoints=[];
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
function resetCamera(){orbitX=orbitY=0;magnify=1}
function nearest(ts,t) {
 let low=0,high=ts.length-1;
 while(low<high){const mid=(low+high)>>1;if(ts[mid]<t)low=mid+1;else high=mid}
 return low>0 && t-ts[low-1]<ts[low]-t ? low-1 : low;
}
function camera(c){cam=c;resetCamera()}
function hint(id,text){$(id).title=text;$(id).setAttribute('aria-label',text)}

function buttons(id,names,chosen,cb){
 $(id).replaceChildren(...names.map((s,i)=>{let el=document.createElement('button');if(id==='cases')el.innerHTML='<i>0'+i+'</i>'+s.slice(4);else el.textContent=s;
 el.className=i===chosen?'on':'';el.setAttribute('aria-pressed',i===chosen);
 el.onclick=()=>{cb(i);init()};return el}))
}
function init(){
 setSpeed();
 document.documentElement.lang=en?'en':'zh-CN';
 if(published){
 $('homeLink').href=en?'../index.html?lang=en':'../index.html';
 $('mini').textContent=L('短片与曲线','Video charts');
 $('mini').href='clips.html'+(en?'?lang=en':'')+'#'+links[no];
 }
 document.title=L(['基础墙面','地面钻孔','土堆刷坡','自由空间'],['Wall contact','Drilling','Slope grading','Free space'])[no]+' · AGX Composite Learning';
 $('play').disabled=false;
 $('gesture').textContent=L('拖动旋转视角　·　滚轮缩放　·　双击复位','Drag to orbit  ·  Scroll to zoom  ·  Double-click to reset');
 hint('track',L('仿真时间','Simulation time'));hint('speed',L('播放速度','Playback speed'));
 hint('machine',$('gesture').textContent);hint('resetView',L('复位视角','Reset view'));
 hint('expand',L('全屏回放','Full screen'));hint('close',L('关闭影片','Close film'));
 const m=C().scene,u=C().runs.cl.meta,v=C().runs.off.meta;
 $('title').textContent=L('机电液复合学习','Composite learning');
 $('lang').textContent=L('EN','中文');
 const free=no===3,record=variant==='record';
 const order=[3,0,1,2];
 buttons('cases',L(['00  自由空间','01  基础墙面','02  地面钻孔','03  土堆刷坡'],['00  Free space','01  Wall','02  Drilling','03  Grading']),order.indexOf(no),j=>{no=order[j];history.replaceState(null,'','#'+links[no]);resetCamera();variant='cl';time=0;zoom=false;cam=0;tab=no===3?6:no?5:0;playing=false});
 const modes=Object.keys(C().runs).sort((a,b)=>['cl','off','bias','contrast'].indexOf(a)-['cl','off','bias','contrast'].indexOf(b));
 if(free){
  const ids=['record','cl','off'];
  buttons('modes',L(['无载采集','复合学习','关闭历史项'],['Record','Composite','No history']),ids.indexOf(variant),i=>{if(record||i===0){time=0;zoom=false;playing=false;tab=6;cam=0}variant=ids[i]});
 }else buttons('modes',modes.map(k=>({cl:no?'CL · '+u.Kn/1000:L('复合学习','Composite'),contrast:'CL · '+(m.contrast_Kn/1000),off:no?'α = 0':L('关闭历史项','No history'),bias:L('记录偏差 +2%','Bias +2%')})[k]),modes.indexOf(variant),i=>{variant=modes[i];if(variant==="off"&&tab===5)tab=0;if(variant==="contrast")tab=5;if(zoom)time=no===1?A().meta.peak_s:A().meta.contact_s});
 $('track').max=duration();
 buttons('view',L(['机械臂','工具','整车'],['Arm','Tool','Vehicle']),cam,i=>camera(i));
 if(free){
  const ids=record?[6,8]:[6,7,1,4,0,8];
  buttons('tabs',record?[L('积分记录','Records'),L('关节角','Joints')]:L(['学习过程','更新项','参数学习','位置跟踪','接触','关节角'],['Learning','Updates','Parameters','Tracking','Contact','Joints']),ids.indexOf(tab),i=>{tab=ids[i]})
 } else buttons('tabs',L(['阻抗响应','参数学习','执行器','残差','轨迹'],['Impedance','Learning','Actuation','Residual','Path']).concat(no?[L('刚度','Stiffness')]:[]).concat(L('关节角','Joints')),tab===8?(no?6:5):tab,i=>{tab=i===(no?6:5)?8:i;if(tab===5&&variant==="off"){variant="cl";if(zoom)time=no===1?A().meta.peak_s:A().meta.contact_s}});
 $('zoom').textContent=zoom?L('全时段','Full span'):no===1?L('冲击特写','Impact'):L('接触特写','Contact');
 $('conclusion').textContent=L('稳态平衡误差 RMS  ·  关闭历史项 → 复合学习','Hold RMS  ·  No history → Composite')+'    '+v.hold_balance_N.toFixed(3)+' → '+u.hold_balance_N.toFixed(3)+' N';
 $('note').textContent=L(['共用无载记录更新 17 个基参数，缩放总误差可能掩盖弱方向的偏差。给记录中的力积分增加 2% 偏差后，末值参数误差升至 1.99%。','先水平定位再向下钻进，压入 0.25 mm 后局部退让 24 mm。旋转仅作示意，不计切削扭矩。','以中间斗齿为接触点，沿土堆坡面下行 460 mm。法向接触柔顺，未模拟土体迁移。'],['The scaled norm can mask errors in weak directions. A 2% bias on the force integrals leaves 1.99% final parameter error.','The drill feeds normally after positioning. At 0.25 mm a 24 mm layer yields. Spin is visual only, without cutting torque.','The center tooth follows a 460 mm grading pass with compliant normal contact. Soil transport is excluded.'])[no];
 $('source').textContent=L('AGX 求解回放  ·  0.5 ms 步长  ·  曲线可拖动定位','AGX trace  ·  0.5 ms step  ·  Drag charts to seek');
 $('svg').href=published?'viewer/figures/'+C().name+'.svg':'cases/'+C().name+'/plots/curves.svg';$('svg').textContent=L('矢量图','SVG curves');
 $('film').textContent=L('本段短片','Case clip');$('all').textContent=L('完整影片','Full reel');
 const pair=[[L('位置偏差','Position error'),'free_mm','mm'],[L('缩放参数误差','Base error'),'theta_pct','%'],[L('验证集误差','Validation'),'validation','N·m']];
 let comp=k=>modes.filter(x=>!(no===3&&x==='bias')&&(x!=='contrast'||variant==='contrast')).map(x=>[k,x==='off'?'α = 0':x==='bias'?'+2%':no===3?'CL':no?'CL '+C().runs[x].meta.Kn/1000:'CL',x]);
 const compareK=k=>['cl','contrast'].sort((a,b)=>C().runs[b].meta.Kn-C().runs[a].meta.Kn).map(x=>[k,C().runs[x].meta.Kn/1000+' kN/m',x]);
 if(no&&tab===5){
  const hi=C().runs[no===1?'cl':'contrast'].meta,lo=C().runs[no===1?'contrast':'cl'].meta;
  $('conclusion').textContent=no===1?L('钻孔 · 提高法向刚度，破层提前 ','Drilling · Earlier release by ')+(lo.release_s-hi.release_s).toFixed(3)+' s':L('刷坡 · 降低法向刚度，保持力下降 ','Grading · Holding load reduced by ')+(100*(1-lo.hold_N/hi.hold_N)).toFixed(1)+'%';
  $('note').textContent=no===1?L('水平硬地面，钻尖竖直进给。Kₙ 从 3.2 提至 5.2 kN/m，保持力从 338 增至 549 N，冲击峰值也随之上升。旋转仅作示意。','Vertical feed into a horizontal slab. Raising Kₙ from 3.2 to 5.2 kN/m increases hold force from 338 to 549 N and raises the peak. Spin is illustrative.'):L('沿梯形土堆的 35° 坡面刷坡 460 mm。Kₙ 从 5.2 降至 3.2 kN/m，保持力从 472 降至 328 N。切向刚度固定为 5.2 kN/m。','A 460 mm pass on a 35° trapezoidal bank. Reducing Kₙ from 5.2 to 3.2 kN/m lowers hold force from 472 to 328 N. Tangential stiffness remains 5.2 kN/m.');
 }

 if(free){
  $('zoom').textContent=record?L('查看闭环','Closed loop'):zoom?L('全时段','Full time'):L('停驻特写','Dwell');
  $('source').textContent=record?L('独立无载记录 · 每窗 100 ms · 曲线可拖动定位','Separate record · 100 ms windows · Drag plots to seek'):L('青色区间为停驻 · 金线为首次接触 · 拖动曲线定位','Shading marks dwell · Gold marks contact · Drag plots to seek');
  $('conclusion').textContent=record?L('120 个无载窗口  /  17 个基坐标','120 unloaded windows  /  17 base coordinates'):L('停驻期间 · 缩放参数误差  0.2003% → 0.0736%','Dwell · Scaled error  0.2003% → 0.0736%');
  $('note').textContent=record?L('先从原始关节和缸力记录构建 Φ、y。0.6 s 时数值满秩，但最小奇异值仅 2.45×10⁻⁹。闭环使用完整 12 s 记录，从标称参数独立起步。','Numerical rank reaches 17 at 0.6 s while the smallest singular value is only 2.45e−9. The separate closed loop starts from nominal parameters with all 120 windows.'):L('2.4–4.0 s 参考停驻且无接触，复合学习仍在改善预测。关闭历史项后误差约为 7.60%。随后接触墙面，控制器沿用固定记录。','The reference stops without contact at 2.4–4.0 s. Learning continues with memory, while error stays near 7.60% without it. Contact uses the same fixed record.');
  if(variant==='off')$('conclusion').textContent=L('关闭历史项 · 参数误差保持在 7.60% 附近','No history · Parameter error stays near 7.60%');
 }
 let definitions=[
 [[L('法向力','Normal force'),'N',comp('fn')],[L('法向柔顺位移','Normal compliance'),'mm',[['normal_mm','eₙ'],['expected','Fₙ / K']]],[L('切向误差','Tangential error'),'mm',comp('tangent_mm')]],
 [[pair[1][0],'%',comp('theta_pct'),1],[pair[2][0],'N·m',comp('validation'),1],[L('历史预测误差','Prediction error'),'‖rθ‖',comp('hist'),1]],
 [[L('缸力误差','Force errors'),'N',[['xi_norm','‖ξ‖'],['z_norm','‖z‖']]],[L('滤波时间常数','Filter constant'),'ms',[['Tf','T𝒇']]],[L('力矩误差能量','Torque error energy'),'N²m²s',[['E_w','∫ ‖w‖²'],['bound',L('样本上界','Sample bound')]]]],
 [[L('端口残差','Port residual'),'N',comp('Delta_norm')],[L('法向分量','Normal components'),'N',[['modelN',L('模型','Model')],['filterN',L('滤波','Filter')],['servoN',L('伺服','Servo')],['nullN',L('零空间','Null')]]],[L('平衡误差','Balance error'),'N',comp('balance_norm')]],
 [[L('法向进给','Normal advance'),'mm',[['pdn',L('规划','Planned')],['pn',L('实际','Actual')]]],[L('沿面行程','Travel'),'mm',[['pdt',L('规划','Planned')],['pt',L('实际','Actual')]]],[L('切向误差','Tangential error'),'mm',comp('tangent_mm')]]
 ][tab];
 if(free&&tab===6)definitions=record?[
 [L('完成窗口','Completed windows'),'120',[['windows','N']]],
 [L('积分矩阵秩','Record rank'),'17',[['rank','rank Φ']]],
 [L('最小奇异值','Smallest singular value'),'log',[['sigma','σ min'] ],true]
 ]:[[L('缩放参数误差','Scaled base error'),'%',comp('theta_pct'),1],[L('独立验证力矩 RMS','Held-out torque RMS'),'N·m',comp('validation'),1],[L('法向接触力','Contact force'),'N',comp('fn')]];
 if(free&&tab===7)definitions=[[L('更新项范数','Update norms'),'1/s',variant==='off'?[['instant_rate','ΓYᵀs']]:[['instant_rate','ΓYᵀs'],['memory_rate','αΓrθ']],1],[L('速度误差','Velocity error'),'rad/s',comp('s_norm'),1],[L('参考速度','Reference speed'),'m/s',[['ref_speed','‖ṗd‖']]]];
 if(free&&tab===4)definitions=[[L('参考位置偏差','Position deviation'),'mm',comp('free_mm')],[L('水平位移','Horizontal travel'),'mm',[['pdn','−Δx d'],['pn','−Δx']]],[L('竖直位移','Vertical travel'),'mm',[['pdt','−Δz d'],['pt','−Δz']]]];
 if(tab===5)definitions=[[L('法向力','Normal load'),'N',compareK('fn')],[L('法向让位','Normal deflection'),'mm',compareK('normal_mm')],[L('切向误差','Tangential error'),'mm',compareK('tangent_mm')]];

 if(tab===1||tab===2){
  const select=document.createElement('select');select.className='detail';
  const choices=tab===1?[L('总览','Overview'),...Array.from({length:17},(_,j)=>'θ'+(j+1))]:[L('误差','Errors'),L('增益','Gain')];
  choices.forEach((text,k)=>select.add(new Option(text,k)));select.value=tab===1?component:servoDetail;
  select.onchange=()=>{if(tab===1)component=+select.value;else servoDetail=+select.value;init()};
  $('tabs').append(select);
  if(tab===1&&component) definitions[0]=[L('基参数偏差','Base coordinate error'),'θ̂ − θ  ['+component+']',comp('err'+component)];
  if(tab===2&&servoDetail) definitions=[[L('液压自适应增益','Adaptive gain'),'10⁻⁶',[['ah','âₕ']]],[L('阀电压最大绝对值','Peak absolute voltage'),'V',[['volts','max |u|']]],[L('力矩传递误差','Transmitted torque error'),'N·m',[['w_norm','‖w‖']]]];
 }

 if(tab===8){
  const joints=L(['动臂','斗杆','末端连杆'],['Boom','Arm','Linkage']);
  definitions=joints.map((label,j)=>['J'+(j+1)+'  '+label,'°',[['joint'+j,'q'+(j+1)]]]);
 }
 const [t0,t1]=extent();
 plots=definitions.map(([title,unit,lines,log])=>{
  const a=document.createElement('article'),cn=document.createElement('canvas'),head=document.createElement('div');
  head.className='plotTitle';
  head.innerHTML='<div><b>'+title+'</b><small>'+unit+(log&&unit!=='log'?' · log':'')+'</small></div>';
  const labels=document.createElement('div');
  labels.className='values';
  a.append(head,labels,cn);
  cn.tabIndex=0;cn.setAttribute('role','slider');cn.setAttribute('aria-label',title);
  cn.setAttribute('aria-valuemin',t0);cn.setAttribute('aria-valuemax',t1);
  const seek=e=>{
   const r=cn.getBoundingClientRect();
   jump(t0+(t1-t0)*clamp((e.clientX-r.left-53)/(r.width-76),0,1));
  };
  cn.onpointerdown=e=>{cn.setPointerCapture(e.pointerId);seek(e)};
  cn.onpointermove=e=>{if(cn.hasPointerCapture(e.pointerId))seek(e)};
  cn.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();jump(clamp(time+(e.key==='ArrowLeft'?-1:1)*(zoom&&no===1?.0005:.01),t0,t1));
   }
  };
  const series=lines.map(([key,name,mode],i)=>{
   const data=mode?C().runs[mode]:A();
   const values=key.startsWith('joint')?data.q.map(q=>q[+key.slice(-1)]*180/Math.PI):data[key];
   const points=[];
   for(let j=0;j<data.t.length;j++){
    const t=data.t[j];
    if(t>=t0&&t<=t1)points.push([t,log?Math.log10(Math.max(record?1e-10:1e-9,values[j])):values[j]]);
   }
   const label=document.createElement('span');
   const color=pal[key.startsWith('joint')?+key.slice(-1):i];
   label.style.color=color;label.innerHTML='<i style="border-top-style:'+['solid','dashed','dotted'][i%3]+'"></i>'+name+'<code></code>';
   labels.append(label);
   return {points,ts:data.t,values,mode,color,read:label.querySelector('code')};
  });
  const ys=series.flatMap(s=>s.points.map(p=>p[1]));
  const min=Math.min(...ys),max=Math.max(...ys),pad=Math.max(1e-7,(max-min)*.075);
  let lo=min-pad,hi=max+pad;
  if(!log&&min===0)lo=0;
  if(!log&&max===0)hi=0;
  if(!log&&min===0&&max===0)hi=1;
  return {a,cn,t0,t1,series,lo,hi,log};
 });
 $('plots').replaceChildren(...plots.map(p=>p.a));
 setEvents();
 setStats();
 draw();
}
function extent(){
 if(!zoom||variant==='record')return [0,duration()];
 const data=A().meta;
 return no===3?[2.4,4]:no===1?[data.peak_s-.07,data.peak_s+.09]:[data.contact_s-.23,data.contact_s+.52];
}
function ctx(el){
 const w=el.clientWidth,h=el.clientHeight;
 const d=el.id==='machine'?Math.min(2,Math.max(1,Math.sqrt(1180000/Math.max(w*h,1)))):Math.min(2,devicePixelRatio);
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
 const g=el.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return [g,w,h,d]
}
function number(n,precision=4){
 if(!n)return '0';
 if(Math.abs(n)<.001||Math.abs(n)>=1e5)return n.toExponential(precision-2);
 return String(+n.toPrecision(precision));
}
// The bright interval is the elapsed part of the same recorded signal.
function strokeTrace(g,points,X,Y,limit,width,color,dash,bold){
 if(!points.length)return;
 g.beginPath();
 for(const [t,v] of points)g.lineTo(X(t),Y(v));
 g.setLineDash(dash);
 g.strokeStyle=color;
 g.lineWidth=bold?2:1.45;
 g.globalAlpha=.58;
 g.stroke();
 g.globalAlpha=1;
 g.save();
 g.beginPath();g.rect(0,0,clamp(limit,0,width),g.canvas.height);g.clip();
 g.beginPath();for(const [t,v] of points){g.lineTo(X(t),Y(v));if(X(t)>limit)break}
 g.stroke();g.restore();g.setLineDash([]);
}
function chart({cn,t0,t1,series,lo,hi,log}){
 const [g,w,h]=ctx(cn);
 const X=t=>53+(t-t0)/(t1-t0)*(w-76),Y=v=>h-21-(v-lo)/(hi-lo)*(h-29);
 const record=variant==='record';
 const t=clamp(time,t0,t1);
 cn.setAttribute('aria-valuenow',t.toFixed(4));
 if(no===3&&!record){
  g.fillStyle='#4bf0d314';g.fillRect(X(2.4),7,X(4)-X(2.4),h-28);
 }
 if(!record){
  const mark=no===1?A().meta.release_s:A().meta.contact_s;
  if(mark>=t0&&mark<=t1){g.fillStyle='#ffb84894';g.fillRect(X(mark),7,1,h-28)}
 }
 g.font='11px Segoe UI, sans-serif';g.textAlign='right';
 for(let j=0;j<=2;j++){
  let y=lo+(hi-lo)*j/2;
  g.fillStyle='#90acbe';g.fillText(number(log?10**y:y,3),46,Y(y)+3,44);
  g.fillStyle='#294356';g.fillRect(53,Y(y),w-76,1)
 }
 g.textAlign='center';
 const cuts=w<370?3:4;
 for(let i=0;i<=cuts;i++){
  const tick=t0+i*(t1-t0)/cuts;
  g.fillStyle='#90acbe';g.fillText(+tick.toFixed(zoom&&no===1?4:3)+(i===cuts?' s':''),X(tick),h-4,46)
 }
 series.forEach(({points,mode,color},j)=>{
  strokeTrace(g,points,X,Y,X(t),w,color,[[],[6,4],[2,3],[8,3,2,3]][j],mode?mode===variant:j===0);
 });
 g.fillStyle='#96b8ceaa';g.fillRect(X(t),5,1,h-22);
 series.forEach(({ts,values,read,color})=>{
  const v=values[nearest(ts,t)];
  read.textContent=number(v,5);
  const y=log?Math.log10(Math.max(record?1e-10:1e-9,v)):v;
  g.beginPath();g.fillStyle=color;g.arc(X(t),Y(y),3.7,0,Math.PI*2);
  g.fill();g.lineWidth=1.3;g.strokeStyle='#061421';g.stroke();
 });
}
function setEvents(){
 const meta=A().meta;
 const entries=variant==='record'?
  [[0,'无载采集','Record'],[.6,'满秩','Full rank'],[6,'中点','Midpoint'],[12,'采集结束','Complete']]:
  no===3?[[0,'自由运动','Motion'],[2.4,'停驻','Dwell'],[4,'接近','Approach'],[meta.contact_s,'接触','Contact'],[7,'保持','Hold']]:
  no===1?[[0,'定位','Align'],[meta.contact_s,'接触','Contact'],[meta.release_s,'破层','Release'],[meta.peak_s,'冲击峰值','Peak'],[5,'保持','Hold']]:
  [[0,'自由运动','Motion'],[2,'接近','Approach'],[meta.contact_s,'接触','Contact'],[meta.peak_s,'峰值','Peak'],[7,'保持','Hold']];
 $('end').textContent=duration()+' s';
 $('events').replaceChildren();$('ticks').replaceChildren();
 eventPoints=entries.map(([t,zh,eng])=>{
  const btn=document.createElement('button');
  btn.innerHTML=L(zh,eng)+'<i>'+t+' s</i>';
  btn.onclick=()=>jump(t);$('events').append(btn);
  const tick=document.createElement('i');tick.style.left=100*t/duration()+'%';$('ticks').append(tick);
  return {t,btn};
 });
}
function setStats(){
 const rec=variant==='record',free=no===3;
 const fields=rec?[
  ['windows','完成窗口','Windows','/ 120',6],['rank','数值秩','Rank','/ 17',6],
  ['sigma','最小奇异值','Min. singular value','',6],['torque','窗内力矩 RMS','Torque RMS','N·m',6]
 ]:free?[
  ['theta_pct','缩放参数误差','Scaled error','%',1],['validation','验证力矩 RMS','Validation RMS','N·m',1],
  ['free_mm','位置偏差','Position error','mm',4],['fn','法向力','Normal load','N',0]
 ]:[
  ['fn','法向力','Normal load','N',0],
  no===2?['pt','沿坡行程','Travel','mm',4]:no===1?['pn','法向进给','Advance','mm',4]:['balance_norm','力平衡残差','Balance residual','N',3],
  ['tangent_mm','切向偏差','Tangent error','mm',4],['Delta_norm','端口残差','Port residual','N',3]
 ];
 const data=A();
 $('stats').replaceChildren();
 stats=fields.map(([key,zh,eng,unit,panel],index)=>{
  const el=document.createElement('button');
  el.innerHTML='<span>'+L(zh,eng)+'</span><div class="readout"><b></b><small>'+unit+'</small></div><canvas aria-hidden="true"></canvas>';
  el.onclick=()=>{tab=panel;if(panel===1)component=0;init()};
  el.title=L('查看对应曲线','Open related plots');
  $('stats').append(el);
  const values=data[key],log=['sigma','theta_pct','validation'].includes(key);
  const points=data.t.map((t,j)=>[t,log?Math.log10(Math.max(values[j],1e-10)):values[j]]);
  const ys=points.map(p=>p[1]),lo=Math.min(...ys),hi=Math.max(...ys);
  return {key,values,points,lo,hi,el:el.querySelector('b'),cn:el.querySelector('canvas'),color:pal[[0,1,3,0][index]]}
 });
}
function updateStats(i){
 for(const {key,values,points,lo,hi,el,cn,color} of stats){
  el.textContent=key==='fn'?values[i].toFixed(1):number(values[i],4);
 const [g,w,h]=ctx(cn),X=t=>3+(w-6)*t/duration(),Y=v=>h-4-(h-8)*(v-lo)/(hi-lo||1);
  strokeTrace(g,points,X,Y,X(time),w,color,[],false);
  g.fillStyle=color;g.beginPath();g.arc(X(time),Y(points[i][1]),2.6,0,7);g.fill();
 }
}

const recordPath=db.record.q.map(q=>pose(q).tip);
const tools={};
for(let [name,pieces] of Object.entries(db.tools)){
 tools[name]=[false,true].map(flag=>pieces.filter(p=>p[3]===flag).map(p=>p.slice(0,3)))
}
function wrist([x,y,z,w]){
 return [[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],
 [2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],
 [2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]
}
function machine(d,i){
 const el=$('machine'),[g,w,h,ratio]=ctx(el),q=d.q[i],body=pose(q),m=C().scene;
 if(d.mount){
  const R=wrist(d.rot[i]),t=d.mount[i],parts=tools[m.tool];
  body.parts[3]=[parts[0],{R,t}];body.tip=d.tip3[i];
  if(parts[1].length){
   const a=d.t[i]*Math.PI*m.rpm/30,c=Math.cos(a),s=Math.sin(a);
   body.parts.push([parts[1],{t,R:R.map(([x,y,z])=>[x*c+y*s,y*c-x*s,z])}])
  }
 }
 const yaw=(cam===2?.23:cam===1&&no===2?.54:cam===1?.24:.135)+orbitX,psi=clamp((cam===1?.19:.105)+orbitY,.035,.68),s=Math.sin(yaw),c=Math.cos(yaw),u=Math.sin(psi),v=Math.cos(psi),V=[[c,s,0],[s*u,-c*u,-v],[s*v,-c*v,u]];
 const aim=[no===2?[-4.05,0,1.55]:no===1?[-3.0,0,1.08]:[-2.63,0,1.78],(no===2?[-3.44,0,1.32]:no===1?[-4.24,0,.46]:[-3.87,0,1.66]),no===2?[-1.1,0,1.6]:[.15,0,1.64]][cam],k=magnify*Math.min(w/[no===2?7.45:5.4,1.64,no===2?14.65:11.15][cam],h/[no===1?3.3:4.05,no===2?1.66:1.58,5.15][cam]);
 const proj=p=>add([w/2,h/2,0],mul(mv(V,sub(p,aim)),k)),line=(pts,color,width=1,fill=false)=>{g.beginPath();for(let p of pts){let [x,y]=proj(p);g.lineTo(x,y)}g.lineWidth=width;g.strokeStyle=color;g.stroke();if(fill){g.fillStyle=color;g.fill()}};
 const bg=g.createRadialGradient(w*.44,h*.44,0,w*.45,h*.44,w*.72);
 bg.addColorStop(0,'#28495e');bg.addColorStop(.6,'#152d41');bg.addColorStop(1,'#081827');g.fillStyle=bg;g.fillRect(0,0,w,h);
 function shadow(p,rx,ry,alpha){
  const [x,y]=proj(p);
  g.save();g.translate(x,y);g.scale(rx*k,ry*k);
  const gradient=g.createRadialGradient(0,0,0,0,0,1);gradient.addColorStop(0,'rgba(1,9,18,'+alpha+')');gradient.addColorStop(1,'rgba(1,9,18,0)');
  g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore();
 }
 const floor=proj([0,0,0])[1];
 const fog=g.createLinearGradient(0,floor-h*.22,0,floor+h*.32);
 fog.addColorStop(0,'#07192a00');fog.addColorStop(1,'#051426ce');g.fillStyle=fog;g.fillRect(0,0,w,h);
 for(let j=-13;j<13;j++){
  line([[j,-7,0],[j,6,0]],'#96c6dd24',.75);
  line([[-11,j,0],[9,j,0]],'#96c6dd24',.75)
 }
 shadow([.65,0,0],3.5,.4,.95);shadow([-.1,0,0],1.7,.15,.75);
 const a=m.angle*Math.PI/180,n=[Math.cos(a),0,Math.sin(a)],t=[n[2],0,-n[0]],initial=pose(d.q[0]),P=d.tip3?d.tip3[0]:initial.tip;
 const surface=(z,y,dep=0)=>add(add(add(P,mul(n,-db.cfg.clearance-m.radius-d.depth[i]-dep)),mul(t,z)),[0,y,0]);
 if(no===1){
  const x=P[0]+db.cfg.sweep*.32,y=P[1],ring=(r,z)=>Array.from({length:61},(_,j)=>[x+r*Math.cos(j*Math.PI/30),y+r*Math.sin(j*Math.PI/30),z]);
  line([[x-1.25,-1.3,0],[x+1.25,-1.3,0],[x+1.25,-1.3,-.12],[x-1.25,-1.3,-.12]],'#475969',1,true);
  const slab=g.createLinearGradient(0,proj([x,1.3,0])[1],0,proj([x,-1.3,0])[1]);
  slab.addColorStop(0,'#738795');slab.addColorStop(.75,'#8b9ca6');slab.addColorStop(1,'#bcc7c9');
  line([[x-1.25,-1.3,0],[x+1.25,-1.3,0],[x+1.25,1.3,0],[x-1.25,1.3,0]],slab,1,true);
  shadow([body.tip[0],y,0],.59,.09,.78);
  for(let j of [-1,1]){line([[x+j*1.18,-1.3,0],[x+j*1.18,1.3,0]],'#efb34a',3);line([[x+j*.14,y,0],[x+j*.52,y,0]],'#76efdc',2)}
  line(ring(m.hole_radius,0),'#223746',1,true);line(ring(m.hole_radius,-d.depth[i]),d.depth[i]?'#384a59':'#a9b5b9',1,true);line(ring(.145,0),'#67e6d6',1.2);
 }else if(no===2){
  const foot=surface(P[2]/n[0]-db.cfg.clearance*n[2]/n[0],0)[0],run=m.height*n[2]/n[0],x=foot-2*run-m.crest,front=-m.width/2,back=-front;
  const R=(f,y)=>[foot-run*f,y,m.height*f],B=(f,y)=>[x+run*f,y,m.height*f];
  shadow([x+run+.55,0,0],3.5,.41,.72);
  line([B(1,front),B(1,back),R(1,back),R(1,front)],'#d9ab6a',1,true);
  for(let j=0;j<5;j++){let u=j/5,v=(j+1)/5;
   line([B(u,front),R(u,front),R(v,front),B(v,front)],['#775036','#87593a','#986840','#a87a49','#bb8a56'][j],1,true);
   line([R(u,front),R(u,back),R(v,back),R(v,front)],['#946446','#ac794c','#bb8a52','#c89760','#d7a671'][j],1,true);
  }
  line([R(1,front),R(0,front)],'#e4af77',1.3);
  line([surface(0,-.41),surface(m.sweep,-.41)],'#6ce6cc',2);
  for(let j=0;j<=10;j++)line([surface(m.sweep*j/10,-.41),surface(m.sweep*j/10,j%5?-.46:-.55)],'#d9f9ed',1.2);
  shadow(body.tip,.28,.065,.4);
 }else if(variant!=='record'){
 line([surface(-1.85,-.9,.12),surface(1.9,-.9,.12),surface(1.9,-.9),surface(-1.85,-.9)],'#193142',1,true);
 line([surface(-1.85,-.9),surface(1.9,-.9),surface(1.9,.9),surface(-1.85,.9)],'#31586d',1,true);
 for(let j=-17;j<20;j++){
  line([surface(j/10,-.9,.12),surface(j/10,-.9)],'#102634',.8);
  line([surface(j/10,-.9),surface(j/10,.9)],'#0a1d2f88',.8);
  line([surface(j/10,-.9),surface(j/10,j%5?-.76:-.45)],'#83b3c7',1);
 }
 for(let y=-.6;y<.85;y+=.3)line([surface(-1.85,y),surface(1.9,y)],'#0a253673',.7);
 if(no)line([surface(-1.85,0),surface(1.9,0)],"#65c7b6",1.25);
 line([surface(-1.85,-.9),surface(1.9,-.9)],'#62dfc7',2);
 }
 if(no===3&&variant!=='record'){
  const trail=(key,key2,j)=>d.t.slice(0,j).map((_,l)=>[P[0]-d[key][l]/1000,-.68,P[2]-d[key2][l]/1000]);
  g.setLineDash([4,3]);line(trail('pdn','pdt',d.t.length),'#94e0ec',1.8);g.setLineDash([]);
 }
 if(variant==='record'){
  const path=recordPath.slice(0,i+1);line(recordPath,'#8fc7dd70',1);line(path,pal[0],2);
 }
 g.save();g.setTransform(1,0,0,1,0,0);paint(g,el.width,el.height,k*ratio,V,aim,body.parts,body.tip);g.restore();
 if(no===3&&variant!=='record'){
  const p=(j,key,k)=>[P[0]-d[key][j]/1000,-.68,P[2]-d[k][j]/1000];
  line(d.t.slice(0,i+1).map((_,j)=>p(j,'pn','pt')),'#ffbf55',2.3);
  for(let [k,j,color,size] of [['pdn','pdt','#68e7cf',5],['pn','pt','#ffbf55',3]]){
   let [x,y]=proj(p(i,k,j));g.beginPath();g.arc(x,y,size,0,7);g.strokeStyle=color;g.lineWidth=2;g.stroke();
  }
 }
 if(variant!=='record'&&d.fn[i]>0){let p=add(body.tip,mul(n,-m.radius)),b=add(p,mul(n,.09+Math.min(no===1?.18:.5,d.fn[i]/1700)));if(!d.tip3)p[1]=b[1]=-.68;else{const [x,y]=proj(p);g.fillStyle="#63f9dc";g.beginPath();g.arc(x,y,4,0,7);g.fill()}line([p,b],'#67f8d9',3);for(let j of [-1,1])line([b,add(add(b,mul(n,-.065)),mul(t,.035*j))],'#67f8d9',2)}

 // Registered annotations follow the same projection as the attachment.
 const annotations=[];
 function callout(point,text,color,side,top){
  const [x,y]=proj(point);
  if(x<6||x>w-6||y<10||y>h-6)return;
  g.font='600 11px Segoe UI, Microsoft YaHei, sans-serif';
  const size=g.measureText(text).width+17;
  const tx=clamp(x+(side>0?35:-35-size),8,w-size-8);
  const candidates=[top?-48:45,top?45:-48,-78,78,0].map(dy=>clamp(y+dy,66,h-55));
  const ty=candidates.find(cy=>annotations.every(([x0,x1,y0])=>Math.abs(cy-y0)>27||tx>x1+5||tx+size<x0-5));
  if(ty===undefined)return;
  annotations.push([tx,tx+size,ty]);
  const anchor=clamp(x,tx+8,tx+size-8);
  g.beginPath();g.moveTo(x,y);g.lineTo(anchor,ty);g.lineWidth=1;g.strokeStyle=color;g.stroke();
  g.beginPath();g.arc(x,y,3,0,7);g.fillStyle=color;g.fill();
  g.fillStyle='#071928ee';g.beginPath();g.roundRect(tx,ty-11,size,22,4);g.fill();
  g.textAlign='left';g.fillStyle=color;g.fillText(text,tx+8,ty+4);
 }
 if(tab===8&&cam!==1){
  body.nodes.forEach((node,j)=>callout(node.O,'J'+(j+1)+'   '+(q[j]*180/Math.PI).toFixed(1)+'°',pal[j],j===1?-1:1,j!==2));
 } else if(variant!=='record'&&d.fn[i]>0) {
  const anchor=add(body.tip,mul(n,-m.radius));if(!d.tip3)anchor[1]=-.68;
  callout(anchor,'Fₙ   '+d.fn[i].toFixed(1)+' N',pal[0],1,true);
 } else if(cam!==2&&w>450) {
  const label=no===3?variant==='record'?L('无载采集','RECORD'):L('滚刷中心','ROLLER'):no===1?L('钻尖','DRILL TIP'):no===2?L('斗齿','BUCKET TOOTH'):L('滚刷','ROLLER');
  callout(body.tip,label,pal[1],1,no===1);
 }
}

function duration(){return variant==='record'?12:db.cfg.T}
function draw(){
 const d=A(),i=nearest(d.t,time),rec=variant==='record';
 $('track').value=time;
 $('track').style.setProperty('--progress',time/duration()*100+'%');
 $('clock').textContent=time.toFixed(4).replace(/0$/,'')+' s';
 $('play').textContent=playing?'Ⅱ':'▶';
 hint('play',playing?L('暂停','Pause'):L('播放','Play'));
 eventPoints.forEach(({t,btn},j)=>btn.classList.toggle('on',time>=t&&(!eventPoints[j+1]||time<eventPoints[j+1].t)));
 if(no===3){
  const idx=rec?0:time<2.4?1:time<4?2:!d.fn[i]?3:time<7?4:5;
  $('phase').textContent=L(['无载采集','自由运动','无载停驻','接近墙面','接触运动','静置保持'],['Acquisition','Free motion','Dwell','Approach','Contact','Hold'])[idx];
  $('label').innerHTML=rec?'Φ  /  120 × 100 ms':'<i></i>'+L('参考轨迹','Reference')+'<i></i>'+L('实际轨迹','Actual');
 }else{
  const idx=time<2?0:!d.fn[i]?(d.depth[i]?2:1):time<(no===1?5:7)?3:4;
  $('phase').textContent=L(['自由运动','接近表面','破层卸载',no===1?'钻进':no===2?'铲斗刷坡':'接触作业','静置保持'],['Free motion','Approach','Release',no===1?'Drilling':no===2?'Grading':'Contact','Hold'])[idx];
  $('label').textContent='Kₙ '+d.meta.Kn/1000+'   Kₑ '+C().scene.k/1000+' kN/m'+(no===2?'   35°':'');
 }
 updateStats(i);
 machine(d,i);plots.forEach(chart);
}
function jump(t){
 playing=false;
 time=clamp(t,0,duration());
 const [low,high]=extent();
 if(time<low||time>high){zoom=false;init()}else draw();
}
$('lang').onclick=()=>{en=!en;init()};
$('play').onclick=()=>{
 const [start,end]=extent();
 if(time>=end)time=start;
 playing=!playing;last=performance.now();draw();
};
$('track').oninput=e=>jump(+e.target.value);
let savedSpeed=null;
function setSpeed(){
 if(zoom&&no===1){
  if(savedSpeed===null){savedSpeed=$('speed').selectedIndex;$('speed').selectedIndex=0}
 }else if(savedSpeed!==null){$('speed').selectedIndex=savedSpeed;savedSpeed=null}
}
$('zoom').onclick=()=>{
 playing=false;
 if(variant==='record'){variant='cl';time=0;zoom=false;tab=6;camera(0)}
 else {
  zoom=!zoom;
  if(zoom){time=no===3?2.4:no===1?A().meta.peak_s:A().meta.contact_s;camera(1)}
  else camera(0);
 }
 init();
};
function film(name){
 playing=false;draw();
 const video=document.querySelector('video');
 video.src=!published||name==='Composite_learning'?'media/'+name+'.mp4':links[no]+'.mp4';
 document.querySelector('dialog').showModal();
 video.play().catch(()=>{});
}
$('film').onclick=()=>film(C().name);
$('all').onclick=()=>film('Composite_learning');
$('close').onclick=()=>document.querySelector('dialog').close();
document.querySelector('dialog').onclose=()=>document.querySelector('video').pause();
const surfaceCanvas=$('machine');
let drag=null;
surfaceCanvas.onpointerdown=e=>{
 surfaceCanvas.setPointerCapture(e.pointerId);
 drag=[e.clientX,e.clientY,orbitX,orbitY];
};
surfaceCanvas.onpointermove=e=>{
 if(!drag||!surfaceCanvas.hasPointerCapture(e.pointerId))return;
 orbitX=clamp(drag[2]+(e.clientX-drag[0])*.004,-.58,.67);
 orbitY=clamp(drag[3]+(e.clientY-drag[1])*.004,-.11,.54);
 if(!playing)draw();
};
surfaceCanvas.onlostpointercapture=()=>drag=null;
surfaceCanvas.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();
 magnify=clamp(magnify*Math.exp(-.001*e.deltaY),.6,2.8);
 if(!playing)draw();
},{passive:false});
surfaceCanvas.ondblclick=$('resetView').onclick=()=>{resetCamera();draw()};
surfaceCanvas.onkeydown=e=>{
 if(e.key==='Home') resetCamera();
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight') orbitX=clamp(orbitX+(e.key==='ArrowLeft'?-.05:.05),-.58,.67);
 else if(e.key==='+'||e.key==='-') magnify=clamp(magnify*(e.key==='+'?1.15:1/1.15),.6,2.8);
 else return;
 e.preventDefault();draw();
};
if(!document.fullscreenEnabled)$('expand').hidden=true;
$('expand').onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen();
 else await document.querySelector('.viewer').requestFullscreen();
};
window.addEventListener('keydown',e=>{
 if(e.code!=='Space'||e.target.closest('button,select,input,dialog,a')||document.querySelector('dialog').open)return;
 e.preventDefault();$('play').click();
});
window.onresize=draw;
function loop(now){
 if(playing){
  const end=extent()[1];
  time=Math.min(end,time+(now-last)*.001*parseFloat($('speed').value));
  if(time>=end)playing=false;
  draw();
 }
 last=now;
 requestAnimationFrame(loop);
}
window.frameAt=(index,t,focus,panel,close,mode='cl')=>{
 playing=false;variant=mode;no=index;time=t;camera(focus);tab=panel;zoom=close;init();
};
function openCase(){
 const i=links.indexOf(location.hash.slice(1));
 no=i<0?3:i;variant='cl';time=0;zoom=false;camera(0);tab=no===3?6:no?5:0;playing=false;
 init();
}
window.addEventListener('hashchange',openCase);
openCase();
new ResizeObserver(()=>draw()).observe($('plots'));
requestAnimationFrame(loop);
