// ============================================================================
// GARAGE CAR FILE TEMPLATE — "Template Coupe"
//
// A car file is plain JavaScript. The game / garage runs   new Function('THREE', code)(THREE)
// and the file must `return` an object like this:
//
//   name    : string shown in the garage
//   paints  : (optional) list of colours  { name, hex:'#rrggbb', color:0xrrggbb, finish, metalness, roughness, clearcoat, clearcoatRoughness }
//   seat    : (optional) [x,y,z] driver's eye position   (x<0 = right-hand drive, y up, z forward)
//   wheel   : (optional) { pos:[x,y,z], rx:tilt }  steering-wheel position (driver's hands follow it)
//   make(o) : builds ONE car. o = { color: 0xrrggbb | null, renderer }  (null = your default colour)
//             must return:
//               group        THREE.Group — forward is +Z, the car stands on y = 0, wheel centres at y = tyre radius
//               setColor(c,p)  (optional) repaint the body.  c = 0xrrggbb or null for the default; p = a paints[] entry or null
//               animate(steer, spin, steerWheelZ)  (optional) steer = front-wheel angle (rad), spin = wheel roll angle (rad)
//               headlights(on) (optional)
//
// Size it like the game's car: wheelbase about 2.7 m, width about 1.9 m, length about 4.5 m.
// Only upload car files you trust: they run as code in your browser.
// ============================================================================
const T=THREE;
const PAINTS=[
 {name:'Red',hex:'#c8202a',color:0xc8202a,finish:'Gloss',metalness:.5,roughness:.25},
 {name:'Blue',hex:'#2b6fd6',color:0x2b6fd6,finish:'Gloss',metalness:.5,roughness:.25},
 {name:'Green',hex:'#2f9e44',color:0x2f9e44,finish:'Gloss',metalness:.5,roughness:.25},
 {name:'Yellow',hex:'#f5c71a',color:0xf5c71a,finish:'Gloss',metalness:.5,roughness:.25},
 {name:'Black',hex:'#15171a',color:0x15171a,finish:'Gloss',metalness:.6,roughness:.2}];
function make(o){
 const root=new T.Group(),paint=new T.MeshStandardMaterial({color:o.color==null?PAINTS[0].color:o.color,metalness:.5,roughness:.25}),
  dark=new T.MeshStandardMaterial({color:0x14161a,roughness:.7,metalness:.2}),glass=new T.MeshStandardMaterial({color:0x1d2a33,transparent:true,opacity:.4,metalness:.9,roughness:.05}),
  lamp=new T.MeshStandardMaterial({color:0xffffff,emissive:0xffffee,emissiveIntensity:1}),tire=new T.MeshStandardMaterial({color:0x111111,roughness:.9}),rim=new T.MeshStandardMaterial({color:0xcccccc,metalness:.9,roughness:.3});
 const box=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);root.add(q);return q};
 box(1.85,.5,4.4,0,.62,0,paint);box(1.6,.5,2.1,0,1.1,-.25,glass);box(1.5,.07,1.9,0,1.37,-.25,paint);box(1.2,.05,.8,0,.9,1.45,paint);
 [-.65,.65].forEach(x=>{box(.4,.16,.06,x,.75,2.2,lamp);box(.4,.14,.06,x,.78,-2.2,new T.MeshStandardMaterial({color:0xd01018,emissive:0xff0000,emissiveIntensity:.6}))});
 const wheels=[],wg=new T.CylinderGeometry(.33,.33,.24,22).rotateZ(Math.PI/2);
 [[.88,1.35],[-.88,1.35],[.88,-1.3],[-.88,-1.3]].forEach(([x,z])=>{const p=new T.Group();p.position.set(x,.33,z);root.add(p);const w=new T.Mesh(wg,tire);
  w.add(new T.Mesh(new T.CylinderGeometry(.2,.2,.26,12).rotateZ(Math.PI/2),rim));p.add(w);wheels.push({steerPivot:p,spinGroup:w,isFront:z>0})});
 return{group:root,wheels,
  setColor(c,p){paint.color.setHex(c==null?PAINTS[0].color:c);if(p&&p.metalness!=null){paint.metalness=p.metalness;paint.roughness=p.roughness}},
  animate(steer,spin){wheels.forEach(w=>{if(w.isFront)w.steerPivot.rotation.y=steer;w.spinGroup.rotation.x=spin})},
  headlights(on){lamp.emissiveIntensity=on?2.2:1}}}
return{name:'Template Coupe',paints:PAINTS,seat:[-.4,1.1,-.2],wheel:{pos:[-.4,.85,.35],rx:-.4},make};
