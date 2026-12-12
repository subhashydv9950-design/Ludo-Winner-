import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const COLORS={red:0xd9363e,green:0x168653,yellow:0xefbd35,blue:0x2874bd};
const START={red:0,green:13,yellow:26,blue:39};
const TRACK=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const LANES={red:[[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],green:[[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],yellow:[[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],blue:[[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]};
const SAFE=[0,8,13,21,26,34,39,47];
const BASES={red:[0,0],green:[0,9],yellow:[9,9],blue:[9,0]};
const canvas=document.querySelector("#ludo3d");
if(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.8));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x174d37);scene.fog=new THREE.Fog(0x174d37,34,58);
 const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(10.5,19,20);camera.lookAt(0,0,0);
 let azimuth=Math.atan2(camera.position.x,camera.position.z),polar=Math.acos(camera.position.y/camera.position.length()),distance=camera.position.length();
 const placeCamera=()=>{camera.position.set(distance*Math.sin(polar)*Math.sin(azimuth),distance*Math.cos(polar),distance*Math.sin(polar)*Math.cos(azimuth));camera.lookAt(0,0,0);};
 scene.add(new THREE.HemisphereLight(0xfff7e6,0x31523e,2.15));
 const key=new THREE.DirectionalLight(0xfff1d1,3.1);key.position.set(-8,18,10);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-13;key.shadow.camera.right=13;key.shadow.camera.top=13;key.shadow.camera.bottom=-13;scene.add(key);
 const fill=new THREE.DirectionalLight(0xffffff,1.15);fill.position.set(9,11,-8);scene.add(fill);
 const mat=(color,rough=.48,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
 const wood=mat(0x754b27,.36,.12),woodLight=mat(0xb9823d,.4,.08),ivory=mat(0xfff8e8,.55),tileMat=mat(0xfffdf5,.6);
 const board=new THREE.Mesh(new THREE.BoxGeometry(15.35,.58,15.35),wood);board.position.y=-.36;board.receiveShadow=true;board.castShadow=true;scene.add(board);
 const trim=new THREE.Mesh(new THREE.BoxGeometry(15.55,.18,15.55),woodLight);trim.position.y=-.08;trim.receiveShadow=true;trim.castShadow=true;scene.add(trim);
 const tiles=new THREE.Group();scene.add(tiles);
 const addTile=(r,c,color,top=.045)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.94,.12,.94),mat(color,.58));m.position.set(c-7,top,7-r);m.receiveShadow=true;m.castShadow=true;tiles.add(m);return m;};
 const trackIndex=new Map(TRACK.map((p,i)=>[p.join(","),i]));
 const laneColors={};Object.entries(LANES).forEach(([color,coords])=>coords.forEach(([r,c])=>laneColors[r+","+c]=color));
 for(let r=0;r<15;r++)for(let c=0;c<15;c++){
  const key=r+","+c,idx=trackIndex.get(key),base=(r<6&&c<6)?"red":(r<6&&c>8)?"green":(r>8&&c>8)?"yellow":(r>8&&c<6)?"blue":null;
  if(base){addTile(r,c,COLORS[base],.055);}
  else if(idx!==undefined){const safe=SAFE.includes(idx);addTile(r,c,safe?0xffe6a3:0xfffdf7,.065);if(safe){const star=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.025,8),mat(0xc49a48,.5));star.position.set(c-7,.145,7-r);star.rotation.y=Math.PI/8;tiles.add(star);}}
  else if(laneColors[key])addTile(r,c,COLORS[laneColors[key]],.07);
  else if(r>=6&&r<=8&&c>=6&&c<=8)addTile(r,c,0xfff8e8,.07);
 }
 // Four classic yards with raised ivory token pads.
 for(const [color,[r0,c0]] of Object.entries(BASES)){
  const base=new THREE.Mesh(new THREE.BoxGeometry(5.88,.24,5.88),mat(COLORS[color],.38,.02));base.position.set(c0+2.5,.14,7-(r0+2.5));base.receiveShadow=true;base.castShadow=true;scene.add(base);
  const inset=new THREE.Mesh(new THREE.BoxGeometry(4.62,.17,4.62),ivory);inset.position.set(c0+2.5,.34,7-(r0+2.5));inset.receiveShadow=true;scene.add(inset);
  const offsets=[[1.65,1.65],[3.35,1.65],[1.65,3.35],[3.35,3.35]];
  offsets.forEach(([ox,oz])=>{const ring=new THREE.Mesh(new THREE.CylinderGeometry(.57,.57,.07,40),mat(0xd9c9a8,.72));ring.position.set(c0+ox-7,.46,7-(r0+oz));ring.receiveShadow=true;scene.add(ring);const pad=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.055,40),mat(0xffffff,.5));pad.position.set(c0+ox-7,.51,7-(r0+oz));scene.add(pad);});
 }
 // Four coloured finish wedges in the traditional centre.
 const centerBase=new THREE.Mesh(new THREE.BoxGeometry(2.95,.12,2.95),ivory);centerBase.position.y=.13;centerBase.receiveShadow=true;scene.add(centerBase);
 const addWedge=(points,color)=>{const shape=new THREE.Shape();shape.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)shape.lineTo(points[i][0],points[i][1]);shape.closePath();const geo=new THREE.ShapeGeometry(shape);const mesh=new THREE.Mesh(geo,mat(COLORS[color],.42));mesh.rotation.x=-Math.PI/2;mesh.position.y=.205;mesh.receiveShadow=true;scene.add(mesh);};
 addWedge([[-1.4,1.4],[1.4,1.4],[0,0]],"green");addWedge([[1.4,1.4],[1.4,-1.4],[0,0]],"yellow");addWedge([[1.4,-1.4],[-1.4,-1.4],[0,0]],"blue");addWedge([[-1.4,-1.4],[-1.4,1.4],[0,0]],"red");
 const centerRing=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.1,48),mat(0xfff4d6,.35,.18));centerRing.position.y=.29;scene.add(centerRing);
 // 3D player tokens: weighted metallic base, glossy body and crown.
 const tokenRoot=new THREE.Group();scene.add(tokenRoot);const tokenMeshes=[];
 const createToken=(color,index)=>{const group=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(.34,.39,.16,32),mat(0xe8d9b8,.25,.55));base.position.y=.1;base.castShadow=true;group.add(base);const body=new THREE.Mesh(new THREE.SphereGeometry(.29,32,24),mat(COLORS[color],.2,.12));body.scale.y=1.18;body.position.y=.39;body.castShadow=true;group.add(body);const cap=new THREE.Mesh(new THREE.SphereGeometry(.12,24,16),mat(0xfff7df,.2,.25));cap.position.y=.69;cap.castShadow=true;group.add(cap);group.userData={color,index};tokenRoot.add(group);tokenMeshes.push(group);};
 for(const color of Object.keys(COLORS))for(let i=0;i<4;i++)createToken(color,i);
 const mapPos=(r,c)=>new THREE.Vector3(c-7,.25,7-r);
 const yardPos=(color,i)=>{const [r,c]=BASES[color],o=[[1.65,1.65],[3.35,1.65],[1.65,3.35],[3.35,3.35]][i];return new THREE.Vector3(c+o[0]-7,.56,7-(r+o[1]));};
 const posFor=(color,progress,i)=>{if(progress<0)return yardPos(color,i);if(progress>=57)return new THREE.Vector3((color==="red"||color==="blue"?-.42:.42),.58,(color==="red"||color==="green"?-.42:.42));if(progress>=51)return mapPos(...LANES[color][progress-51]);return mapPos(...TRACK[(START[color]+progress)%52]);};
 // A real 3D die with six textured faces.
 const pipTexture=(value)=>{const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");x.fillStyle="#fffdf6";x.fillRect(0,0,256,256);x.strokeStyle="#d8c7a5";x.lineWidth=8;x.strokeRect(4,4,248,248);const spots={1:[[128,128]],2:[[72,72],[184,184]],3:[[72,72],[128,128],[184,184]],4:[[72,72],[184,72],[72,184],[184,184]],5:[[72,72],[184,72],[128,128],[72,184],[184,184]],6:[[72,55],[184,55],[72,128],[184,128],[72,201],[184,201]]};x.fillStyle="#244b38";for(const [px,py] of spots[value]){x.beginPath();x.arc(px,py,19,0,Math.PI*2);x.fill();}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
 const diceMaterials=[1,2,3,4,5,6].map(v=>new THREE.MeshStandardMaterial({map:pipTexture(v),roughness:.28}));
 const die=new THREE.Mesh(new THREE.BoxGeometry(1.12,1.12,1.12),diceMaterials);die.position.set(0,1.18,0);die.castShadow=true;die.receiveShadow=true;scene.add(die);
 const diceShadow=new THREE.Mesh(new THREE.CircleGeometry(.72,40),new THREE.MeshBasicMaterial({color:0x173a2b,transparent:true,opacity:.22}));diceShadow.rotation.x=-Math.PI/2;diceShadow.position.set(0,.17,0);scene.add(diceShadow);
 const diceRot={1:[0,0,0],2:[0,0,0],3:[0,0,0],4:[0,0,0],5:[0,0,0],6:[0,0,0]};
 let game=null,lastDice=null,rollStart=0,rollFrom=new THREE.Euler(),rollTo=new THREE.Euler(),rollActive=false;
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 function sync(){game=window.LudoGame?.getState?.();if(!game)return;for(const pl of game.players)for(let i=0;i<4;i++){const mesh=tokenMeshes.find(x=>x.userData.color===pl.color&&x.userData.index===i);if(!mesh)continue;const p=posFor(pl.color,pl.tokens[i],i);mesh.position.lerp(p,.38);const legal=pl===game.players[game.current]&&game.legal.includes(i);mesh.scale.setScalar(legal?1.14:1);mesh.traverse(o=>{if(o.isMesh){if(!o.material.emissive)o.material.emissive=new THREE.Color(0x000000);o.material.emissive.setHex(legal?0x244c26:0x000000);o.material.emissiveIntensity=legal?.32:0;}});}
  if(game.dice!==null&&game.dice!==lastDice){lastDice=game.dice;diceMaterials[2].map?.dispose();diceMaterials[2].map=pipTexture(game.dice);diceMaterials[2].needsUpdate=true;rollStart=performance.now();rollFrom.copy(die.rotation);rollTo.set(Math.PI*4,Math.PI*4,Math.PI*4);rollActive=true;}
  if(game.dice===null)lastDice=null;
 }
 function resize(){const w=canvas.clientWidth||500,h=canvas.clientHeight||500;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 let drag=null,moved=false;
 canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,azimuth,polar};moved=false;canvas.setPointerCapture?.(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;if(moved){azimuth=drag.azimuth-dx*.008;polar=Math.max(.42,Math.min(1.18,drag.polar+dy*.006));placeCamera();canvas.classList.add("dragging");}});
 canvas.addEventListener("pointerup",e=>{if(!drag)return;const wasMoved=moved;drag=null;canvas.classList.remove("dragging");if(wasMoved||!game||!window.LudoGame)return;const rect=canvas.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(tokenRoot.children,true);for(const hit of hits){let obj=hit.object;while(obj.parent&&obj.parent!==tokenRoot)obj=obj.parent;if(obj.parent===tokenRoot&&obj.userData.legal){window.LudoGame.moveToken(obj.userData.index);return;}}});
 canvas.addEventListener("pointercancel",()=>{drag=null;canvas.classList.remove("dragging");});
 canvas.addEventListener("wheel",e=>{e.preventDefault();distance=Math.max(20,Math.min(31,distance+e.deltaY*.018));placeCamera();},{passive:false});
 document.querySelector("#cameraRotate")?.addEventListener("click",()=>{azimuth+=Math.PI/2;placeCamera();});
 document.querySelector("#cameraReset")?.addEventListener("click",()=>{azimuth=Math.PI/4;polar=.78;distance=26;placeCamera();});
 const qualityButton=document.querySelector("#qualityToggle");let ultra=true;
 qualityButton?.addEventListener("click",()=>{ultra=!ultra;renderer.setPixelRatio(Math.min(devicePixelRatio||1,ultra?1.8:1));renderer.shadowMap.enabled=ultra;qualityButton.textContent=ultra?"✦ Ultra":"◌ Balanced";qualityButton.setAttribute("aria-pressed",String(ultra));});
 window.addEventListener("ludo:render",sync);
 function animate(now){requestAnimationFrame(animate);sync();if(rollActive){const t=Math.min(1,(now-rollStart)/650),ease=1-Math.pow(1-t,3);die.rotation.set(rollFrom.x+(rollTo.x-rollFrom.x)*ease,rollFrom.y+(rollTo.y-rollFrom.y)*ease,rollFrom.z+(rollTo.z-rollFrom.z)*ease);die.position.y=1.18+Math.sin(t*Math.PI)*1.15;if(t>=1){rollActive=false;die.rotation.copy(rollTo);die.position.y=1.18;}}else{die.position.y=1.18+Math.sin(now*.0018)*.045;}renderer.render(scene,camera);}
 requestAnimationFrame(animate);
}
