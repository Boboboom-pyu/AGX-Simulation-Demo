'use strict';
const $=s=>document.getElementById(s), {pose,paint,add,sub,mul,mv,transpose,world,axial,home}=mech;
let component=0,servoDetail=0;const links=['balance','drill','slope','learning'];
let en=new URLSearchParams(location.search).get('lang')==='en',no=3,variant='cl',tab=6,cam=0,time=0,playing=false,zoom=false,plots=[],last=0;
const L=(zh,eng)=>en?eng:zh,C=()=>db.cases[no],A=()=>variant==='record'?db.record:C().runs[variant],pal=['#00777a','#c5632d','#6d54ad','#3173ae','#8b5362'];
function buttons(id,names,chosen,cb){
 $(id).replaceChildren(...names.map((s,i)=>{let el=document.createElement('button');el.textContent=s;el.className=i===chosen?'on':'';el.onclick=()=>{cb(i);init()};return el}))
}
function init(){
 document.documentElement.lang=en?'en':'zh-CN';
 $('homeLink').href=en?'../index.html?lang=en':'../index.html';
 $('mini').textContent=L('短片与曲线','Video charts');
 $('mini').href='clips.html'+(en?'?lang=en':'')+'#'+links[no];
 const m=C().scene,u=C().runs.cl.meta,v=C().runs.off.meta;
 $('title').textContent=L('机电液复合学习','Composite learning')+'  /  1.0';
 $('lang').textContent=L('English','中文');
 const free=no===3,record=variant==='record';
 const order=[3,0,1,2];
 buttons('cases',L(['00  自由空间','01  基础墙面','02  地面钻孔','03  土堆刷坡'],['00  Free space','01  Wall','02  Auger drill','03  Grading bucket']),order.indexOf(no),j=>{no=order[j];history.replaceState(null,'','#'+links[no]);variant='cl';time=0;zoom=false;cam=0;tab=no===3?6:no?5:0;playing=false});
 const modes=Object.keys(C().runs).sort((a,b)=>['cl','off','bias','contrast'].indexOf(a)-['cl','off','bias','contrast'].indexOf(b));
 if(free){
  const ids=['record','cl','off'];
  buttons('modes',L(['无载采集','复合学习','关闭历史项'],['Record','Composite','No history']),ids.indexOf(variant),i=>{if(record||i===0){time=0;zoom=false;playing=false;tab=6;cam=0}variant=ids[i]});
 }else buttons('modes',modes.map(k=>({cl:no?'CL · '+u.Kn/1000:L('复合学习','Composite'),contrast:'CL · '+(m.contrast_Kn/1000),off:no?'α = 0':L('关闭历史项','No history'),bias:L('记录偏差 +2%','Bias +2%')})[k]),modes.indexOf(variant),i=>{variant=modes[i];if(variant==="off"&&tab===5)tab=0;if(variant==="contrast")tab=5;if(zoom)time=no===1?A().meta.peak_s:A().meta.contact_s});
 $('track').max=duration();
 buttons('view',L(['机械臂','工具','整车'],['Arm','Tool','Vehicle']),cam,i=>cam=i);
 if(free){
  const ids=record?[6]:[6,7,1,4,0];
  buttons('tabs',record?[L('积分记录','Integrated data')]:L(['学习过程','更新项','参数学习','位置跟踪','接触'],['Learning','Updates','Parameters','Tracking','Contact']),ids.indexOf(tab),i=>{tab=ids[i];zoom=false})
 } else buttons('tabs',L(['阻抗响应','参数学习','执行器','残差分解','轨迹'],['Impedance','Learning','Actuation','Residual','Path']).concat(no?[L('刚度对照','Stiffness')]:[]),tab,i=>{tab=i;if(i===5&&variant==="off")variant="cl"});
 $('zoom').textContent=zoom?L('全时段','Full time'):L('接触特写','Contact');
 $('conclusion').textContent=L('稳态平衡误差 RMS  ·  关闭历史项 → 复合学习','Hold RMS  ·  No history → Composite')+'    '+v.hold_balance_N.toFixed(3)+' → '+u.hold_balance_N.toFixed(3)+' N';
 $('note').textContent=L(['共用无载记录更新 17 个基参数，缩放总误差可能掩盖弱方向的偏差。给记录中的力积分增加 2% 偏差后，末值参数误差升至 1.99%。','先水平定位再向下钻进，压入 0.25 mm 后局部退让 24 mm。旋转仅作示意，不计切削扭矩。','以中间斗齿为接触点，沿土堆坡面下行 460 mm。法向接触柔顺，未模拟土体迁移。'],['The scaled norm can mask errors in weak directions. A 2% bias on the force integrals leaves 1.99% final parameter error.','The drill feeds normally after positioning. At 0.25 mm a 24 mm layer yields. Spin is visual only, without cutting torque.','The center tooth follows a 460 mm grading pass with compliant normal contact. Soil transport is excluded.'])[no];
 $('source').textContent=L('AGX 求解回放  ·  0.5 ms 步长  ·  曲线可拖动定位','AGX trace  ·  0.5 ms step  ·  Drag charts to seek');
 $('svg').href='viewer/figures/'+C().name+'.svg';$('svg').textContent=L('矢量图','SVG curves');
 $('film').textContent=L('本段短片','Case clip');$('all').textContent=L('完整短片','Full reel');
 const pair=[[L('位置偏差','Position error'),'free_mm','mm'],[L('缩放参数误差','Base error'),'theta_pct','%'],[L('验证集误差','Validation'),'validation','N·m']];
 let comp=k=>modes.filter(x=>x!=='contrast'||variant==='contrast').map(x=>[k,x==='off'?'α = 0':x==='bias'?'+2%':no===3?'CL':no?'CL '+C().runs[x].meta.Kn/1000:'CL',x]);
 const compareK=k=>['cl','contrast'].sort((a,b)=>C().runs[b].meta.Kn-C().runs[a].meta.Kn).map(x=>[k,C().runs[x].meta.Kn/1000+' kN/m',x]);
 if(no&&tab===5){
  const hi=C().runs[no===1?'cl':'contrast'].meta,lo=C().runs[no===1?'contrast':'cl'].meta;
  $('conclusion').textContent=no===1?L('钻孔 · 提高法向刚度，破层提前 ','Drilling · Earlier release by ')+(lo.release_s-hi.release_s).toFixed(3)+' s':L('刷坡 · 降低法向刚度，保持力下降 ','Grading · Holding load reduced by ')+(100*(1-lo.hold_N/hi.hold_N)).toFixed(1)+'%';
  $('note').textContent=no===1?L('水平硬地面，钻尖竖直进给。Kₙ 从 3.2 提至 5.2 kN/m，保持力从 338 增至 549 N，冲击峰值也随之上升。旋转仅作示意。','Vertical feed into a horizontal slab. Raising Kₙ from 3.2 to 5.2 kN/m increases hold force from 338 to 549 N and raises the peak. Spin is illustrative.'):L('沿梯形土堆的 35° 坡面刷坡 460 mm。Kₙ 从 5.2 降至 3.2 kN/m，保持力从 472 降至 328 N。切向刚度固定为 5.2 kN/m。','A 460 mm pass on a 35° trapezoidal bank. Reducing Kₙ from 5.2 to 3.2 kN/m lowers hold force from 472 to 328 N. Tangential stiffness remains 5.2 kN/m.');
 }

 if(free){
  $('zoom').textContent=record?L('查看闭环','Closed loop'):zoom?L('全时段','Full time'):L('停驻特写','Dwell');
  $('source').textContent=record?L('独立无载记录 · 1 kHz 采样 · 每窗 100 ms','Separate record · 1 kHz · 100 ms windows'):L('浅绿区为无载停驻 · 橙线为首次接触 · 点图定位','Shading = dwell · Orange line = contact · Drag to seek');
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
 if(free&&tab===4)definitions=[[L('自由段位置误差','Free position error'),'mm',comp('free_mm')],[L('水平位移','Horizontal travel'),'mm',[['pdn','−Δx d'],['pn','−Δx']]],[L('竖直位移','Vertical travel'),'mm',[['pdt','−Δz d'],['pt','−Δz']]]];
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
 const peak=A().meta.peak_s,t0=free?(zoom?2.4:0):zoom?(no===1?peak-.07:2.9):0,t1=free?(record?12:zoom||tab===4?4:9):zoom?(no===1?peak+.09:3.65):db.cfg.T;
 plots=definitions.map(([title,unit,lines,log])=>{
  let a=document.createElement('article'),cn=document.createElement('canvas'),head=document.createElement('div');
  head.innerHTML='<b>'+title+'  /  '+unit+'</b><span>'+lines.map((l,i)=>'<span style="color:'+pal[i]+'">━ '+l[1]+'</span>').join('　')+'</span>';
  a.append(head,cn);
  const seek=e=>{let r=cn.getBoundingClientRect();playing=false;time=t0+(t1-t0)*Math.min(1,Math.max(0,(e.clientX-r.left-53)/(r.width-65)));draw()};
  cn.onpointerdown=e=>{cn.setPointerCapture(e.pointerId);seek(e)};cn.onpointermove=e=>{if(cn.hasPointerCapture(e.pointerId))seek(e)};
  let curves=lines.map(([k,_,mode])=>{let data=mode?C().runs[mode]:A();return data.t.flatMap((t,i)=>t<t0||t>t1?[]:[[t,log?Math.log10(Math.max(record?1e-10:1e-9,data[k][i])):data[k][i]]])});
  let vals=curves.flat().map(p=>p[1]),lo=Math.min(...vals),hi=Math.max(...vals),margin=Math.max(1e-7,(hi-lo)*.08);
  if(record&&!log)return {a,cn,t0,t1,curves,lo:0,hi,log,lines};
  if(hi===lo&&!log&&hi===0)return {a,cn,t0,t1,curves,lo:0,hi:1,log,lines};
  return {a,cn,t0,t1,curves,lo:lo-margin,hi:hi+margin,log,lines}
 });
 $('plots').replaceChildren(...plots.map(p=>p.a));draw()
}
function ctx(el){
 const w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio,1.5);
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=w*d;el.height=h*d}
 const g=el.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return [g,w,h,d]
}
function chart({cn,t0,t1,curves,lo,hi,log,lines}){
 const [g,w,h]=ctx(cn),X=x=>53+(x-t0)/(t1-t0)*(w-65),Y=y=>h-22-(y-lo)/(hi-lo)*(h-34);
 if(no===3&&variant!=='record'&&t1>4){
  g.fillStyle='#def5ef';g.fillRect(X(2.4),9,X(4)-X(2.4),h-31);
  g.fillStyle='#c9884d';g.fillRect(X(A().meta.contact_s),9,1,h-31);
 }
 g.font='11px Segoe UI';g.fillStyle='#60788b';g.textAlign='right';
 for(let i=0;i<=2;i++){
  let y=lo+(hi-lo)*i/2;g.fillText(log?(10**y).toExponential(0):(Math.abs(y)<.001&&y!==0?y.toExponential(1):(+y.toPrecision(4)).toString()),48,Y(y)+4);
  g.fillStyle='#e4ebee';g.fillRect(53,Y(y),w-65,1);g.fillStyle='#60788b'
 }
 g.textAlign='center';for(let i=0;i<=4;i++){let x=t0+i*(t1-t0)/4;g.fillText(+x.toFixed(3)+(i===4?' s':''),X(x),h-4)}
 curves.forEach((points,i)=>{g.beginPath();g.strokeStyle=pal[i];g.lineWidth=lines[i][2]===variant?2.4:1.45;g.setLineDash(i===1?[5,3]:i===2?[2,3]:[]);for(let [x,y] of points)g.lineTo(X(x),Y(y));g.stroke()});
 g.setLineDash([]);if(time>=t0&&time<=t1){g.fillStyle='#455e76';g.fillRect(X(time),6,1,h-26);
 curves.forEach((points,i)=>{let p=points.find(x=>x[0]>=time)||points.at(-1);if(!p)return;g.beginPath();g.fillStyle=pal[i];g.arc(X(time),Y(p[1]),3.4,0,7);g.fill()})}
}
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
 const yaw=cam===2?.23:cam===1&&no===2?.54:cam===1?.24:.135,psi=cam===1?.19:.105,s=Math.sin(yaw),c=Math.cos(yaw),u=Math.sin(psi),v=Math.cos(psi),V=[[c,s,0],[s*u,-c*u,-v],[s*v,-c*v,u]];
 const aim=[no===2?[-4.05,0,1.55]:no===1?[-3.0,0,1.08]:[-2.63,0,1.78],(no===2?[-3.44,0,1.32]:no===1?[-4.24,0,.46]:[-3.87,0,1.66]),no===2?[-1.1,0,1.6]:[.15,0,1.64]][cam],k=Math.min(w/[no===2?7.45:5.4,1.64,no===2?14.65:11.15][cam],h/[no===1?3.3:4.05,no===2?1.66:1.58,5.15][cam]);
 const proj=p=>add([w/2,h/2,0],mul(mv(V,sub(p,aim)),k)),line=(pts,color,width=1,fill=false)=>{g.beginPath();for(let p of pts){let [x,y]=proj(p);g.lineTo(x,y)}g.lineWidth=width;g.strokeStyle=color;g.stroke();if(fill){g.fillStyle=color;g.fill()}};
 const bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#0a1c2c');bg.addColorStop(1,'#244155');g.fillStyle=bg;g.fillRect(0,0,w,h);
 for(let j=-12;j<12;j++){line([[j,-7,0],[j,7,0]],'#375469');line([[-10,j,0],[10,j,0]],'#375469')}
 const a=m.angle*Math.PI/180,n=[Math.cos(a),0,Math.sin(a)],t=[n[2],0,-n[0]],initial=pose(d.q[0]),P=d.tip3?d.tip3[0]:initial.tip;
 const surface=(z,y,dep=0)=>add(add(add(P,mul(n,-db.cfg.clearance-m.radius-d.depth[i]-dep)),mul(t,z)),[0,y,0]);
 if(no===1){
  const x=P[0]+db.cfg.sweep*.32,y=P[1],ring=(r,z)=>Array.from({length:61},(_,j)=>[x+r*Math.cos(j*Math.PI/30),y+r*Math.sin(j*Math.PI/30),z]);
  line([[x-1.25,-1.3,0],[x+1.25,-1.3,0],[x+1.25,-1.3,-.12],[x-1.25,-1.3,-.12]],'#586b76',1,true);
  line([[x-1.25,-1.3,0],[x+1.25,-1.3,0],[x+1.25,1.3,0],[x-1.25,1.3,0]],'#8999a1',1,true);
  for(let j of [-1,1]){line([[x+j*1.18,-1.3,0],[x+j*1.18,1.3,0]],'#efb34a',3);line([[x+j*.14,y,0],[x+j*.52,y,0]],'#76efdc',2)}
  line(ring(m.hole_radius,0),'#223746',1,true);line(ring(m.hole_radius,-d.depth[i]),d.depth[i]?'#384a59':'#a9b5b9',1,true);line(ring(.145,0),'#67e6d6',1.2);
 }else if(no===2){
  const foot=surface(P[2]/n[0]-db.cfg.clearance*n[2]/n[0],0)[0],run=m.height*n[2]/n[0],x=foot-2*run-m.crest,front=-m.width/2,back=-front;
  const R=(f,y)=>[foot-run*f,y,m.height*f],B=(f,y)=>[x+run*f,y,m.height*f];
  line([B(1,front),B(1,back),R(1,back),R(1,front)],'#d9ab6a',1,true);
  for(let j=0;j<5;j++){let u=j/5,v=(j+1)/5;
   line([B(u,front),R(u,front),R(v,front),B(v,front)],['#775036','#87593a','#986840','#a87a49','#bb8a56'][j],1,true);
   line([R(u,front),R(u,back),R(v,back),R(v,front)],['#946446','#ac794c','#bb8a52','#c89760','#d7a671'][j],1,true);
  }
  line([surface(0,-.41),surface(m.sweep,-.41)],'#6ce6cc',2);
 }else if(variant!=='record'){
 line([surface(-1.85,-.9,.12),surface(1.9,-.9,.12),surface(1.9,-.9),surface(-1.85,-.9)],'#3a5768',1,true);
 line([surface(-1.85,-.9),surface(1.9,-.9),surface(1.9,.9),surface(-1.85,.9)],no===1?'#7b8286':'#467286',1,true);
 for(let j=-17;j<20;j++)line([surface(j/10,-.9),surface(j/10,j%5?-.7:.6)],'#a3b9c1');
 if(no)line([surface(-1.85,0),surface(1.9,0)],"#65c7b6",1.25);
 line([surface(-1.85,-.9),surface(1.9,-.9)],'#62dfc7',2);
 }
 if(no===3&&variant!=='record'){
  const trail=(key,key2,j)=>d.t.slice(0,j).map((_,l)=>[P[0]-d[key][l]/1000,-.68,P[2]-d[key2][l]/1000]);
  g.setLineDash([4,3]);line(trail('pdn','pdt',d.t.length),'#94e0ec',1.8);g.setLineDash([]);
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
}
function duration(){return variant==='record'?12:db.cfg.T}
function draw(){
 const d=A();let i=d.t.findIndex(x=>x>=time);if(i<0)i=d.t.length-1;if(i>0&&time-d.t[i-1]<d.t[i]-time)i--;
 $('track').value=time;$('clock').textContent=time.toFixed(3)+' s';$('play').textContent=playing?'Ⅱ':'▶';
 if(no===3){
  let rec=variant==='record',idx=rec?0:time<2.4?1:time<4?2:!d.fn[i]?3:time<7?4:5;
  $('phase').textContent=L(['无载采集','自由运动','无载停驻','接近墙面','接触运动','静置保持'],['ACQUISITION','FREE MOTION','DWELL','APPROACH','CONTACT','HOLD'])[idx];
  $('label').textContent=rec?'AGX   /   Φ · 120 × 100 ms':L('青色 参考轨迹     黄色 实际轨迹','CYAN  Reference     GOLD  Actual');
  let titles=rec?L(['完整窗口','数值秩','最小奇异值','窗内力矩 RMS'],['Windows','Rank','Min singular value','Torque RMS']):L(['接触力','缩放参数误差','验证力矩 RMS','位置误差'],['Contact','Scaled error','Validation RMS','Position error']);
  let values=rec?[d.windows[i],d.rank[i],d.rank[i]<17?'0':d.sigma[i].toExponential(2),d.torque[i].toFixed(2)]:[d.fn[i].toFixed(1),d.theta_pct[i].toFixed(4),d.validation[i].toPrecision(3),d.free_mm[i].toFixed(3)];
  let units=rec?['/120','/17','','N·m']:['N','%','N·m','mm'];
  $('stats').innerHTML=titles.map((s,j)=>'<div>'+s+'<b>'+values[j]+' <small>'+units[j]+'</small></b></div>').join('');
  machine(d,i);plots.forEach(chart);return;
 }
 const num=time<2?0:!d.fn[i]?(d.depth[i]?2:1):time<(no===1?5:7)?3:4;
 $('phase').textContent=L(['自由运动','接近表面','破层卸载',no===1?'钻进':no===2?'铲斗刷坡':'接触作业','静置保持'],['FREE MOTION','APPROACH','RELEASE',no===1?'DRILL FEED':no===2?'GRADING':'CONTACT','HOLD'])[num];
 $('label').textContent='AGX  /  '+variant.toUpperCase()+'    Kₙ '+d.meta.Kn/1000+'   Kₑ '+C().scene.k/1000+' kN/m'+(no===2?'   35°':'');
 $('stats').innerHTML=L(['法向力','缩放参数误差','切向偏差','端口残差'],['Normal load','Scaled error','Tangent error','Port residual']).map((s,j)=>'<div>'+s+'<b>'+[d.fn[i],d.theta_pct[i],d.tangent_mm[i],d.Delta_norm[i]][j].toFixed([1,3,3,2][j])+' <small>'+['N','%','mm','N'][j]+'</small></b></div>').join('');
 machine(d,i);plots.forEach(chart)
}
$('lang').onclick=()=>{en=!en;init()};$('play').onclick=()=>{if(time>=duration())time=0;playing=!playing;last=performance.now();draw()};
$('track').max=db.cfg.T;$('track').oninput=e=>{time=+e.target.value;playing=false;draw()};
$('zoom').onclick=()=>{if(no===3){playing=false;if(variant==='record'){variant='cl';time=0;zoom=false}else{zoom=!zoom;time=zoom?2.4:0;cam=zoom?1:0}init();return}zoom=!zoom;if(zoom){time=no===1?A().meta.peak_s:A().meta.contact_s;cam=1;playing=false}else cam=0;init()};
function film(name){playing=false;draw();let video=document.querySelector('video');video.src=name==='Composite_learning'?'media/Composite_learning.mp4':links[no]+'.mp4';document.querySelector('dialog').showModal();video.play()}
$('film').onclick=()=>film(C().name);$('all').onclick=()=>film('Composite_learning');$('close').onclick=()=>document.querySelector('dialog').close();document.querySelector('dialog').onclose=()=>document.querySelector('video').pause();
window.onresize=draw;function loop(now){if(playing){time=Math.min(duration(),time+(now-last)*.001*parseFloat($('speed').value));if(time>=duration())playing=false;draw()}last=now;requestAnimationFrame(loop)}
window.frameAt=(index,t,focus,panel,close,mode='cl')=>{let change=variant!==mode||no!==index||cam!==focus||tab!==panel||zoom!==close;variant=mode;no=index;time=t;cam=focus;tab=panel;zoom=close;if(change)init();else draw();if(close&&index!==3)$("phase").textContent+="   ·   0.04×"};
function openCase(){
 const i=links.indexOf(location.hash.slice(1));
 no=i<0?3:i; variant='cl';time=0;zoom=false;cam=0;tab=no===3?6:no?5:0;playing=false;
 init();
}
window.addEventListener('hashchange',openCase);
openCase();requestAnimationFrame(loop);
