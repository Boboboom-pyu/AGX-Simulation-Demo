// Offline orthographic renderer. All rigid bodies share the three URDF axes.
// No network, WebGL driver or working-directory assumptions are required.
const mech=(()=>{
 const filmPass=!!document.querySelector('canvas#film');
 const rig=db.rig,add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),unit=a=>mul(a,1/len(a)),mv=(M,v)=>M.map(r=>dot(r,v)),transpose=M=>M[0].map((_,k)=>M.map(r=>r[k])),mm=(A,B)=>transpose(transpose(B).map(b=>mv(A,b))),world=(T,p)=>add(mv(T.R,p),T.t);
 function spin([x,y,z],a){const c=Math.cos(a),d=1-c,s=Math.sin(a);return [[c+d*x*x,d*x*y-s*z,d*x*z+s*y],[d*y*x+s*z,c+d*y*y,d*y*z-s*x],[d*z*x-s*y,d*z*y+s*x,c+d*z*z]]}
 function axial(a,b){const z=unit(sub(b,a)),x=unit(cross([0,1,0],z)),y=cross(z,x);return {R:transpose([x,y,z]),t:a}}
 const home=()=>({R:[[1,0,0],[0,1,0],[0,0,1]],t:[0,0,0]});
 function pose(q){
   let T=home();const parts=[[rig.parts[0],T]],nodes=[],drives=[];
   for(let i=0;i<3;i++){
     const [o,u,a,b]=rig.joints[i],O=world(T,o),A=world(T,a),R=mm(T.R,spin(u,q[i]));
     T={R,t:sub(O,mv(R,o))};const B=world(T,b);
     nodes.push({O,A,B,angle:q[i],length:len(sub(B,A)),lever:dot(mv(R,u),cross(sub(B,O),unit(sub(B,A))))});
     parts.push([rig.parts[i+1],T]);drives.push([rig.ram[i][0],axial(A,B)],[rig.ram[i][1],axial(B,A)]);
   }
   return {parts:parts.concat(drives),nodes,tip:world(T,rig.tip)};
 }
 function bytes(text){
   const s=atob(text),buf=new Uint8Array(s.length);
   for(let i=0;i<s.length;i++)buf[i]=s.charCodeAt(i);
   return buf.buffer
 }
 // Expand indexed vehicle meshes only when they first enter the camera's view.
 function triangles(piece){
   if(typeof piece[1]==='string'){
     const xyz=new Float32Array(bytes(piece[1]));
     if(piece[2]){
       const ids=new Uint16Array(bytes(piece[2])),v=new Float32Array(ids.length*3);
       for(let i=0;i<ids.length;i++){
         const j=3*ids[i];v[3*i]=xyz[j];v[3*i+1]=xyz[j+1];v[3*i+2]=xyz[j+2]
       }
       piece[1]=v;piece[2]=null
     }else piece[1]=xyz
   }
   return piece[1]
 }
 let pixels,depth,layer,layerCtx,RGBA,fixedDepth,fixedColor,fixedView;
 function raster(W,H,scale,V,aim,parts){
   for(const [pieces,T] of parts){
    const [a,b,c]=mm(V,T.R).map(x=>mul(x,scale)),off=add(mul(mv(V,sub(T.t,aim)),scale),[W*.5,H*.5,0]),ox=off[0],oy=off[1],oz=off[2];
    for(const piece of pieces){
     if(piece[3]){
       const center=piece[3],extent=piece[4];
       if(Math.abs(ox+dot(a,center)-W*.5)>W*.5+dot(a.map(Math.abs),extent)+1||
          Math.abs(oy+dot(b,center)-H*.5)>H*.5+dot(b.map(Math.abs),extent)+1)continue;
     }
     const v=triangles(piece),[red,green,blue,spec]=piece[0];
     for(let j=0;j<v.length;j+=9){
       let x=v[j],y=v[j+1],z=v[j+2],ax=ox+a[0]*x+a[1]*y+a[2]*z,ay=oy+b[0]*x+b[1]*y+b[2]*z,az=oz+c[0]*x+c[1]*y+c[2]*z;
       x=v[j+3];y=v[j+4];z=v[j+5];let bx=ox+a[0]*x+a[1]*y+a[2]*z,by=oy+b[0]*x+b[1]*y+b[2]*z,bz=oz+c[0]*x+c[1]*y+c[2]*z;
       x=v[j+6];y=v[j+7];z=v[j+8];let cx=ox+a[0]*x+a[1]*y+a[2]*z,cy=oy+b[0]*x+b[1]*y+b[2]*z,cz=oz+c[0]*x+c[1]*y+c[2]*z;
       const l=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),r=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),t=Math.max(0,Math.ceil(Math.min(ay,by,cy))),d=Math.min(H-1,Math.floor(Math.max(ay,by,cy)));
       if(r<l||d<t)continue;
       bx-=ax;by-=ay;bz-=az;cx-=ax;cy-=ay;cz-=az;
       const det=bx*cy-by*cx;if(Math.abs(det)<1e-7)continue;
       let nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=det,inv=Math.sign(det)/Math.sqrt(nx*nx+ny*ny+nz*nz);
       nx*=inv;ny*=inv;nz*=inv;
       // Soft key, sky reflection and a grazing highlight on the hydraulic rods.
       const k=Math.max(0,-.43*nx-.67*ny+.60*nz),rim=(1-nz)**3;
       const metal=spec>48;
       const sheen=Math.max(0,.65*nx-.54*ny+.53*nz);
       const specular=Math.min(1,Math.max(0,2*nz*k-.6))**18;
       const shine=filmPass?spec*specular:spec*(.84*specular+.42*sheen**12);
       const sky=Math.max(0,-ny),fill=Math.max(0,.8*nx-.35*ny-.13*nz);
       const f=filmPass?.45+.67*k+.23*fill:.39+.73*k+.23*fill+.08*sky;
       const edge=rim*(metal?1.2:1);
       const col=filmPass?
        0xff000000|(Math.min(255,blue*f+shine+rim*52+9)<<16)|(Math.min(255,green*f+shine+rim*31+4)<<8)|Math.min(255,red*f+shine+rim*8):
        0xff000000|(Math.min(255,blue*f+shine+edge*62+sky*16+10)<<16)|(Math.min(255,green*f+shine+edge*43+sky*9+5)<<8)|Math.min(255,red*f+shine+edge*19+sky*6);
       const up=cy/det,vp=-by/det;
       for(let iy=t;iy<=d;iy++){
         let u=((l-ax)*cy-(iy-ay)*cx)/det,w=((iy-ay)*bx-(l-ax)*by)/det,idx=iy*W+l;
         for(let ix=l;ix<=r;ix++,u+=up,w+=vp,idx++){
           if(u< -1e-6||w< -1e-6||u+w>1.000001)continue;
           const zz=az+bz*u+cz*w;if(zz>depth[idx]){depth[idx]=zz;RGBA[idx]=col}
         }
       }
     }
    }
   }
 }
function finishLight(c,z,w,h,k){
 const r=Math.max(4,Math.min(Math.round(.017*k),18)),shift=r*w,dr=1/(1.8*r);
 for(let y=r;y<h-r;y++){
  for(let i=y*w+r;i<y*w+w-r;i++){
   let v=z[i];if(v<-1e4)continue;
   let o=0;
   for(let m=0;m<4;m++){
    const j=m===0?i+r:m===1?i-r:m===2?i+shift:i-shift;
    const q=(z[j]-v)*dr;
    if(q>.25&&q<8)o+=Math.min(1,q)*(1-q/8)
   }
   const b=1-o*.105,a=i*4;
   c[a]*=b;c[a+1]*=b;c[a+2]*=b;
  }
 }
}
 function paint(ctx,W,H,scale,V,aim,parts,tip){
   if(!pixels||pixels.width!==W||pixels.height!==H){
     layer=document.createElement('canvas');layer.width=W;layer.height=H;layerCtx=layer.getContext('2d');
     pixels=layerCtx.createImageData(W,H);depth=new Float32Array(W*H);RGBA=new Uint32Array(pixels.data.buffer);
     fixedDepth=new Float32Array(W*H);fixedColor=new Uint32Array(W*H);fixedView=null
   }
   // Cache the parked machine in the arm camera, including depth for correct occlusion.
   // No vehicle bounds enter the framing calculation, including in the joint close-ups.
   const view=[scale,...V.flat(),...aim].join(',');
   if(view!==fixedView){
     depth.fill(-1e6);RGBA.fill(0);
     raster(W,H,scale,V,aim,[[rig.vehicle,home()],parts[0]]);
     fixedDepth.set(depth);fixedColor.set(RGBA);fixedView=view
   }else{
     depth.set(fixedDepth);RGBA.set(fixedColor)
   }
   raster(W,H,scale,V,aim,parts.slice(1));

   finishLight(pixels.data,depth,W,H,scale);
   layerCtx.putImageData(pixels,0,0);ctx.drawImage(layer,0,0);
 }
 return {pose,paint,add,sub,mul,mv,transpose,world,axial,home};})();
