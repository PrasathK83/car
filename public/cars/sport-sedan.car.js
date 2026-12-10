// ============================================================================
// GARAGE CAR FILE — Sport Sedan (the game's own car). In the game the sedan uses the full built-in cockpit;
// this file is what the garage shows in its preview (body, wheels, lights).
// ============================================================================
const T=THREE,M=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.35,metalness:.55},o));
const DEF=0xf4f5f7;
function make(o){
 const root=new T.Group(),body=new T.Group();root.add(body);
 const white=M(DEF,{roughness:.22,metalness:.6}),chrome=M(0xd4d8dd,{roughness:.2,metalness:1}),blk=M(0x0b0c0e,{roughness:.6,metalness:.2}),gls=M(0x1d2a33,{transparent:true,opacity:.28,metalness:.9,roughness:.05}),leath=M(0x1b1b1e,{roughness:.7,metalness:0}),trim=M(0x3d4046,{roughness:.55,metalness:.3}),lens=M(0xffffff,{emissive:0xdfe9ff,emissiveIntensity:1.3}),tail=M(0xd01018,{emissive:0xff0000,emissiveIntensity:.9}),tire=M(0x111111,{roughness:.9,metalness:0}),rimM=M(0xbbbbbb);
 const bx=(w,h,d,x,y,z,m,p=body)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);p.add(q);return q};
 function ext(pts,w,mat,b){const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2});g.rotateY(-Math.PI/2);g.translate((w-2*b)/2,0,0);const m=new T.Mesh(g,mat);body.add(m);return m}
 function bar(a,b,t,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),g=new T.Mesh(new T.BoxGeometry(t,t,A.distanceTo(B)),m);g.position.copy(A).add(B).multiplyScalar(.5);body.add(g);g.lookAt(B)}
 const P=[[-2.3,.3],[-2.38,.62],[-2.28,.96],[-1.5,1],[.85,1],[1.9,.9],[2.3,.74],[2.38,.5],[2.3,.3]];
 [-1,1].forEach(s=>{ext(P,.1,white,.03).position.x=s*.87});
 ext([[.85,.3],[.85,1],[1.9,.9],[2.3,.74],[2.38,.5],[2.3,.3]],1.74,white,.05);
 ext([[-2.3,.3],[-2.38,.62],[-2.28,.96],[-1.5,1],[-1.5,.3]],1.74,white,.05);
 ext([[-1.55,1],[-.95,1.43],[.2,1.44],[.95,1]],1.56,gls,.03);
 bx(1.45,.05,1.2,0,1.45,-.38,white);
 [-1,1].forEach(s=>{bar([s*.76,1,.95],[s*.7,1.43,.22],.07,white);bar([s*.76,1,-1.55],[s*.7,1.43,-.95],.09,white);bar([s*.78,1,-.3],[s*.74,1.43,-.3],.07,blk);bar([s*.7,1.44,.22],[s*.7,1.44,-.95],.05,chrome);bar([s*.9,1.0,.9],[s*.9,1.0,-1.5],.025,chrome);
  bx(.1,.12,.2,s*1.0,1.05,.65,white);bx(.02,.09,.16,s*1.04,1.05,.65,gls);bx(.02,.025,.16,s*.93,.92,-.05,chrome);bx(.02,.025,.16,s*.93,.92,-1.0,chrome);
  bx(.2,.17,.04,s*.12,.6,2.4,blk);bx(.22,.012,.05,s*.12,.69,2.4,chrome);bx(.22,.012,.05,s*.12,.51,2.4,chrome);
  const h=bx(.5,.09,.07,s*.68,.8,2.33,lens);h.rotation.y=-s*.35;const h2=bx(.5,.02,.07,s*.68,.87,2.33,chrome);h2.rotation.y=-s*.35;bx(.25,.08,.04,s*.72,.42,2.36,blk);
  const t=bx(.5,.1,.05,s*.7,.86,-2.39,tail);t.rotation.y=s*.3;bx(.4,.02,.05,s*.5,.62,-2.4,tail);
  const ex=new T.Mesh(new T.CylinderGeometry(.045,.045,.1,12).rotateX(Math.PI/2),chrome);ex.position.set(s*.5,.34,-2.4);body.add(ex)});
 bx(1.0,.1,.04,0,.38,2.4,blk);bx(.5,.12,.01,0,.6,-2.41,M(0xeeeeee));bx(.5,.12,.01,0,.34,2.41,M(0xeeeeee));
 bx(1.7,.05,2.4,0,.33,-.35,trim);bx(1.64,.26,.45,0,.9,.68,leath);
 [-.4,.4].forEach(x=>{bx(.52,.14,.5,x,.5,-.15,leath);const k=bx(.5,.62,.13,x,.88,-.48,leath);k.rotation.x=-.15});bx(1.5,.14,.5,0,.5,-1.0,leath);
 const wg=new T.CylinderGeometry(.33,.33,.22,22).rotateZ(Math.PI/2),rg=new T.CylinderGeometry(.21,.21,.24,10).rotateZ(Math.PI/2),wheels=[];
 [[.82,1.45],[-.82,1.45],[.82,-1.42],[-.82,-1.42]].forEach(([x,z],i)=>{const p=new T.Group();p.position.set(x,.34,z);root.add(p);const w=new T.Mesh(wg,tire);w.add(new T.Mesh(rg,rimM));const sd=i%2?-1:1;
  for(let k=0;k<5;k++){const sp=new T.Mesh(new T.BoxGeometry(.03,.05,.36),chrome);sp.position.x=sd*.115;sp.rotation.x=k*Math.PI/5;w.add(sp)}
  const d=new T.Mesh(new T.CylinderGeometry(.24,.24,.02,20).rotateZ(Math.PI/2),M(0x777777,{metalness:.9}));d.position.x=sd*.04;w.add(d);p.add(w);wheels.push({steerPivot:p,spinGroup:w,isFront:z>0})});
 if(o.color!=null)white.color.setHex(o.color);
 return{group:root,wheels,
  setColor(h){white.color.setHex(h==null?DEF:h)},
  animate(steer,spin){wheels.forEach(w=>{if(w.isFront)w.steerPivot.rotation.y=steer;w.spinGroup.rotation.x=spin})},
  headlights(on){lens.emissiveIntensity=on?2.4:1.3}}}
return{name:'Sport Sedan',stock:true,seat:[-.4,1.26,-.2],wheel:{pos:[-.4,.9,.3],rx:-.5},make};
