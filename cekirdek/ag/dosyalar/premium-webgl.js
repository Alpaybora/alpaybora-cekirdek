/* Alpaybora 3B • Yerel GLB geometrisi ve doku. Uzak istek veya ek çalışma zamanı yok. */
(function(root){
  'use strict';
  const VS=`attribute vec3 p,n;
    attribute vec2 uv;
    uniform vec4 view,cam,pose;
    uniform float spin;
    varying vec3 normal,pos;
    varying vec2 st;
    vec2 rotate2(vec2 q,float a){float c=cos(a),s=sin(a);return vec2(q.x*c-q.y*s,q.x*s+q.y*c);}
    void main(){
      vec3 q=p*pose.w;
      q.xz=rotate2(q.xz,spin);
      q+=pose.xyz;
      pos=q;
      vec2 a=rotate2(q.xz-cam.xy,cam.z);
      float h=q.y-cam.w;
      float depth=a.y*view.z+h*view.w;
      gl_Position=vec4(a.x*view.x,(h*view.z-a.y*view.w)*view.y,-depth*0.26,1.);
      normal=vec3(rotate2(n.xz,spin).x,n.y,rotate2(n.xz,spin).y);
      st=uv*8.;
    }`;
  const FS=`precision highp float;
    varying vec3 normal,pos;
    varying vec2 st;
    uniform sampler2D tex;
    uniform vec4 tone,mat;
    uniform vec3 eye;
    void main(){
      vec3 N=normalize(normal);
      vec3 V=normalize(eye);
      if(dot(N,V)<0.)N=-N;
      vec3 L=normalize(vec3(-.48,.88,-.54));
      vec3 H=normalize(V+L);
      float nl=max(0.,dot(N,L));
      float rim=pow(clamp(1.-dot(N,V),0.,1.),3.);
      vec3 albedo=mat.x>.5?pow(max(texture2D(tex,st).rgb,vec3(.001)),vec3(2.2)):vec3(1.);
      albedo=albedo*tone.rgb;
      float metallic=mat.y;
      float gloss=clamp(1.-mat.z,.1,.9);
      float spec=pow(max(dot(N,H),0.),14.+105.*gloss);
      vec3 key=vec3(1.,.925,.80)*nl*.90+vec3(.32,.37,.46);
      vec3 k=albedo*key+vec3(.08,.12,.19)*rim;
      k+=mix(vec3(.12),albedo,metallic)*spec*gloss*1.6;
      k+=vec3(.86,.69,.37)*metallic*rim*.4;
      if(mat.w>.5&&mat.w<1.5)k*=.945+.055*sin(pos.x*120.+sin(pos.z*8.)*1.8);
      if(mat.w>1.5&&mat.w<2.5){
        float lane=(abs(pos.x+.0465)-.044)/.138;
        float border=abs(fract(lane)-.5);
        float taper=clamp((abs(pos.z)-.106)*.84,0.,.472);
        vec3 fill=mix(vec3(.036,.085,.11),vec3(.43,.067,.055),mod(floor(lane)+step(0.,pos.x)+step(0.,pos.z),2.));
        if(lane>0.&&lane<6.&&border<taper){
          k=border>taper-.026?vec3(.87,.53,.16):k*fill;
        }
      }
      if(mat.w>2.5){
        vec2 g=pos.xz/vec2(.315,.403);
        vec2 d=fract(g+.5)-.5;
        float line=min(abs(d.x),abs(d.y));
        float edge=max(abs(d.x),abs(d.y));
        float radius=length(pos.xz-.315*vec2(floor(g.x+.5),floor(g.y+.5)*1.28));
        float grid=1.-smoothstep(.01,.025,line);
        if(mat.w==3.)grid=max(grid,1.-smoothstep(.018,.036,abs(abs(d.x)-abs(d.y))));
        if(mat.w==4.){grid=smoothstep(.47,.5,edge);k*=.68+.68*mod(floor(g.x+.5)+floor(g.y+.5),2.);}
        if(mat.w==5.){grid=1.-smoothstep(.003,.01,abs(radius-.146));if(radius<.14)k*=.35;}
        if(mat.w==6.||mat.w==7.){grid=smoothstep(.47,.5,edge);if(mat.w==7.)grid=max(grid,1.-smoothstep(.002,.008,abs(radius-.11)));}
        if(mat.w==8.)grid=1.-smoothstep(.003,.008,abs(radius-.14));
        if(mat.w==10.)grid=max(grid,1.-smoothstep(.01,.025,abs(d.x-d.y)));
        if(mat.w==11.)grid=(1.-smoothstep(.014,.029,abs(d.y)))*step(.35,fract(g.x*5.));
        if(mat.w==12.){
          vec2 u=vec2(pos.x-pos.z*.55,pos.z)/vec2(.395,.36);
          float a=abs(fract(u.x+.5)-.5),b=abs(fract(u.y+.5)-.5);
          grid=1.-smoothstep(.01,.026,min(min(a,b),abs(fract(u.x+u.y+.5)-.5)));
        }
        k=mix(k,vec3(.89,.59,.25),.56*grid);
      }
      gl_FragColor=vec4(pow(clamp(k,0.,1.),vec3(.45455)),tone.a);
    }`;
  const decode=(s,Ty)=>{
    const bin=root.atob(s),bytes=new Uint8Array(bin.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=bin.charCodeAt(i);
    return new Ty(bytes.buffer);
  };
  function create(data) {
    const canvas=document.createElement('canvas');
    canvas.width=1032;canvas.height=696;
    const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:false});
    if(!gl)return null;
    let closed=false,paused=false,frame=0,start=0,scene=null,wide=false,animating=false;
    const reduced=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
    gl.viewport(0,0,canvas.width,canvas.height);
    const attrs=['p','n','uv'].map(a=>gl.getAttribLocation(program,a));
    attrs.forEach(a=>gl.enableVertexAttribArray(a));
    const uni={};
    for(const k of ['view','cam','pose','tone','mat','spin','eye'])uni[k]=gl.getUniformLocation(program,k);
    const buffers=[],images=[];
    function buffer(type,arr){
      const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(type,b);gl.bufferData(type,arr,gl.STATIC_DRAW);return b;
    }
    function texture(raw){
      const t=gl.createTexture();images.push(t);gl.bindTexture(gl.TEXTURE_2D,t);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([165,136,96,255]));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      if(raw){
        const img=new Image();
        img.onload=()=>{if(!closed){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);redraw();}};
        img.onerror=()=>fallback();img.src='data:image/webp;base64,'+raw;
      }
      return t;
    }
    const plain=texture();
    function model(src){
      const tex=src.textures.map(texture);
      return src.parts.map(part=>{
        const idx=decode(part.i,Uint16Array);
        return {v:buffer(gl.ARRAY_BUFFER,decode(part.v,Int16Array)),i:buffer(gl.ELEMENT_ARRAY_BUFFER,idx),
          count:idx.length,color:part.c,t:tex[part.t],m:part.m,r:part.r,pattern:part.pattern};
      });
    }
    const surface=model(data.board),piece=model(data.piece),prop=data.prop&&model(data.prop);
    const base=data.board.size[1]*.5, ratio=canvas.width/canvas.height;
    function draw(mesh,x,y,z,scale,tint,angle=0){
      gl.uniform4f(uni.pose,x,y,z,scale);gl.uniform1f(uni.spin,angle);
      for(const a of mesh){
        const c=tint||a.color;
        gl.uniform4f(uni.tone,c[0],c[1],c[2],1);
        gl.uniform4f(uni.mat,a.t?1:0,a.m,a.r,a.pattern||(a.t||tint?0:1));
        gl.bindTexture(gl.TEXTURE_2D,a.t||plain);
        gl.bindBuffer(gl.ARRAY_BUFFER,a.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,a.i);
        for(let k=0;k<3;k++)gl.vertexAttribPointer(attrs[k],k===2?2:3,gl.SHORT,true,16,k*6);
        gl.drawElements(gl.TRIANGLES,a.count,gl.UNSIGNED_SHORT,0);
      }
    }
    function paint(t=1){
      if(!scene||closed||paused)return;
      const {board,x,view,win,labels,nums}=scene;
      const [w,,d]=data.board.size,home=x.kind==='line',tile=x.kind==='tile',ring=x.kind==='ring',triangle=x.kind==='triangle';
      const a=wide?.83:.48,cs=Math.cos(a),sn=Math.sin(a);
      const yaw=(wide?-.31:0)+(1-t)*(win?.045:-.145);
      const grid=data.spacing,detail=!wide&&grid;
      const cx=home&&!wide?.46:detail?grid[2]:0,cz=home&&!wide?.39:detail?grid[3]:data.pockets&&!wide?-.34:0;
      const zoom=wide?.78:(home?1.84:ring?.79:data.pockets?1.39:detail?Math.min(2, .301/grid[0]):Math.min(1.03,1.48/(d*cs)))*(1-.075*(1-t));
      const px=zoom,py=zoom*ratio;
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform4f(uni.view,px,py,sn,cs);gl.uniform4f(uni.cam,cx,cz,yaw,base);
      gl.uniform3f(uni.eye,Math.sin(yaw)*sn,cs,Math.cos(yaw)*sn);
      draw(surface,0,0,0,1);
      function anchor(el,u,v,y=base){
        if(!el)return;
        const xx=u-cx,zz=v-cz,dx=xx*Math.cos(yaw)-zz*Math.sin(yaw),dz=xx*Math.sin(yaw)+zz*Math.cos(yaw);
        el.style.left=(50+50*dx*px)+'%';el.style.top=(50+50*(dz*cs-(y-base)*sn)*py)+'%';
      }
      if(tile){
        draw(prop||piece,0,base+.094,0,.585,null,Math.PI+(t-1)*.45);
        const pieces=board.querySelectorAll('.tile.big b');
        for(let i=0;i<3;i++)anchor(pieces[i],[-.34,.34,0][i],[-.25,-.25,.31][i],base+.13);
        return;
      }
      for(let i=0;i<view.length;i++){
        const c=view[i],el=labels[i];
        let u=0,v=0,r=.108;
        if(home){
          u=.069+.138*i;v=.555;r=.064;
          anchor(nums[i],u,.157);
        }else if(ring){
          u=i===8?0:.73*Math.sin(i*Math.PI/4);v=i===8?0:-.73*Math.cos(i*Math.PI/4);r=.162;
        }else if(triangle){
          const row=Math.floor((Math.sqrt(8*i+1)-1)/2);
          const [dx,dz,z0]=data.pockets||[.315,.279,-.4185];
          u=(i-row*(row+1)/2-row*.5)*dx;v=z0+row*dz;r=dx*.373;
        }else if(x.kind==='hex'){
          const row=Math.floor(i/3);
          u=(i%3-1)*.395+(row-1)*.198;v=(row-1)*.36;r=.175;
        }else{
          const col=i%5,row=Math.floor(i/5);
          const [dx,dz,x0,z0]=grid||[.315*w/2,.286*d,0,0];
          u=(col-2)*dx+x0;v=x.kind==='row'?0:(row-1)*dz+z0;r=Math.min(.13,dx*.405,dz*.405);
        }
        const color={R:[1.7,.062,.048],B:[.075,.37,1.7],P:[2.45,1.53,.19],H:[1.7,.062,.048]}[c];
        anchor(el,u,v,base+r*.21);
        if(el){
          const size=Math.max(wide?10:29,Math.min(49,350*r*zoom));
          el.style.width=el.style.height=size+'px';el.style.fontSize=Math.min(18,size*.49)+'px';
        }
        if(!color)continue;
        const moving=win&&x.cells[i]!==c,loft=moving?.17*Math.sin(Math.PI*t):0;
        const actual=piece;
        if(c==='H')draw(piece,u,base+r*.23,v,r,[.1,.49,2.2]);
        const height=base+(c==='H'?.67:.24)*r+loft;
        draw(actual,u,height,v,r,color,moving?(t-1)*2:0);
        if(data.layout==='machine'&&c==='P')draw(prop,u,base+.04,v,r*1.28,null,t*2.5);
        if(data.layout==='bizingo'&&c==='R')draw(prop,u,base+.07,v,r*1.09,null);
        if(el&&moving)anchor(el,u,v,height);
      }
    }
    function fallback(){
      if(scene){scene.reset.forEach(([el,style])=>{el.style.cssText=style;});scene.board.removeAttribute('data-3b');scene.board.removeAttribute('data-wide');}
      if(canvas.parentNode)canvas.remove();
      dispose();
    }
    function redraw(){
      if(closed||paused||!scene)return;
      if(frame)root.cancelAnimationFrame(frame);
      frame=root.requestAnimationFrame(now=>{
        frame=0;
        try{
          const f=animating&&!reduced?Math.min(1,Math.max(0,(now-start)/570)):1;
          paint(1-(1-f)**3);
          if(f<1)redraw();else animating=false;
        }catch(_){fallback();}
      });
    }
    function animate(){start=root.performance.now();animating=true;redraw();}
    function dispose(){
      if(closed)return;closed=true;
      if(frame)root.cancelAnimationFrame(frame);
      buffers.forEach(b=>gl.deleteBuffer(b));images.forEach(i=>gl.deleteTexture(i));gl.deleteProgram(program);
      const lose=gl.getExtension('WEBGL_lose_context');if(lose)lose.loseContext();
    }
    canvas.addEventListener('webglcontextlost',()=>{if(!closed)fallback();});
    return {
      bind(board,x,win,labels,nums,lang){
        if(closed)return;
        const reset=[...labels,...nums,...board.querySelectorAll('.tile.big b')].filter(Boolean).map(el=>[el,el.style.cssText]);
        scene={board,x,win,labels,nums,reset,view:win&&x.result?x.result:x.cells};
        wide=false;
        board.setAttribute('data-3b','1');board.appendChild(canvas);
        const b=document.createElement('button');
        b.className='angle';b.type='button';b.textContent='3D ↻';
        b.setAttribute('aria-label',lang?'Switch camera':'Kamera açısını değiştir');
        b.onclick=()=>{wide=!wide;board.setAttribute('data-wide',wide?'1':'0');b.textContent=wide?(lang?'Back':'Geri'):'3D ↻';animate();};
        board.appendChild(b);animate();
      },
      pause(value){paused=value;if(!value)redraw();},dispose
    };
  }
  root.AlpayboraWebGL={create};
})(typeof window==='undefined'?globalThis:window);
