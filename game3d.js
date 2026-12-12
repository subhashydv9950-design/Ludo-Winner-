import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const COLORS={red:0xe94c5c,green:0x24b889,yellow:0xf2c54b,blue:0x4d8ef0};
const START={red:0,green:13,yellow:26,blue:39};
const TRACK=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],[8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],[14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
const LANES={red:[[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],green:[[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],yellow:[[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],blue:[[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]};
const SAFE=[0,8,13,21,26,34,39,47];
const BASES={red:[0,0],green:[0,9],yellow:[9,9],blue:[9,0]};
const canvas=document.querySelector("#ludo3d");
if(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x182236);scene.fog=new THREE.Fog(0x182236,25,48);
 const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(11,17,19);camera.lookAt(0,0,0);
 let azimuth=Math.atan2(camera.position.x,camera.position.z),polar=Math.acos(camera.position.y/camera.position.length()),distance=camera.position.length();
 const placeCamera=()=>{camera.position.set(distance*Math.sin(polar)*Math.sin(azimuth),distance*Math.cos(polar),distance*Math.sin(polar)*Math.cos(azimuth));camera.lookAt(0,0,0);};
 const hemi=new THREE.HemisphereLight(0xdce9ff,0x4a382c,2.0);scene.add(hemi);
 const key=new THREE.DirectionalLight(0xfff0d8,3.3);key.position.set(-7,15,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-13;key.shadow.camera.right=13;key.shadow.camera.top=13;key.shadow.camera.bottom=-13;scene.add(key);
 const fill=new THREE.PointLight(0x6e8fff,30,35);fill.position.set(8,7,-7);scene.add(fill);
 const mat=(color,rough=.42,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
 const wood=mat(0x26344c,.34,.22),tile=mat(0xf1f3f7,.56),line=mat(0xb9c4d4,.6);
 const board=new THREE.Mesh(new THREE.BoxGeometry(15.2,.55,15.2),wood);board.position.y=-.34;board.receiveShadow=true;board.castShadow=true;scene.add(board);
 const tiles=new THREE.Group();scene.add(tiles);
 const addTile=(r,c,color,top=.02)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.94,.12,.94),mat(color,.48));m.position.set(c-7,top,7-r);m.receiveShadow=true;m.castShadow=true;tiles.add(m);return m;};
 for(let r=0;r<15;r++)for(let c=0;c<15;c++){
  const inTrack=TRACK.some(([rr,cc])=>rr===r&&cc===c),base=(r<6&&c<6)?"red":(r<6&&c>8)?"green":(r>8&&c>8)?"yellow":(r>8&&c<6)?"blue":null;
  if(base){const shade=COLORS[base];addTile(r,c,new THREE.Color(shade).lerp(new THREE.Color(0xffffff),.18),.03);}
  else if(inTrack)addTile(r,c,SAFE.includes(TRACK.findIndex(([rr,cc])=>rr===r&&cc===c))?0xffe7a0:0xffffff,.04);
  else if(LANES.red.concat(LANES.green,LANES.yellow,LANES.blue).some(([rr,cc])=>rr===r&&cc===c)){const col=Object.keys(LANES).find(k=>LANES[k].some(([rr,cc])=>rr===r&&cc===c));addTile(r,c,COLORS[col],.05);}
  else if(r>=6&&r<=8&&c>=6&&c<=8)addTile(r,c,0xf8f7f1,.05);
 }
 // Coloured raised yards and inset token docks.
 for(const [color,[r0,c0]] of Object.entries(BASES)){
  const base=new THREE.Mesh(new THREE.BoxGeometry(5.85,.22,5.85),mat(COLORS[color],.32,.08));base.position.set(c0+2.5,.12,7-(r0+2.5));base.receiveShadow=true;base.castShadow=true;scene.add(base);
  const inset=new THREE.Mesh(new THREE.BoxGeometry(4.6,.16,4.6),mat(0xf5f7fb,.28));inset.position.set(c0+2.5,.28,7-(r0+2.5));inset.receiveShadow=true;scene.add(inset);
 }
 // Center diamond.
 const diamond=new THREE.Mesh(new THREE.CylinderGeometry(0,2.0,.42,4,1),mat(0xf8f4e9,.32,.1));diamond.rotation.y=Math.PI/4;diamond.position.y=.32;diamond.castShadow=true;scene.add(diamond);
 const centerDisc=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.12,48),mat(0x293752,.3,.4));centerDisc.position.y=.52;scene.add(centerDisc);
 const labelCanvas=document.createElement("canvas");labelCanvas.width=256;labelCanvas.height=128;const ctx=labelCanvas.getContext("2d");ctx.fillStyle="#e8edff";ctx.font="bold 46px sans-serif";ctx.textAlign="center";ctx.fillText("LUDO",128,78);const tex=new THREE.CanvasTexture(labelCanvas);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));sprite.scale.set(2.1,1.05,1);sprite.position.y=1.15;scene.add(sprite);
 const tokenMeshes=[],tokenRoot=new THREE.Group();scene.add(tokenRoot);
 const createToken=(color,index)=>{const group=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(.34,.38,.16,32),mat(0xdce3ef,.25,.6));base.position.y=.1;base.castShadow=true;group.add(base);const body=new THREE.Mesh(new THREE.SphereGeometry(.29,32,24),mat(COLORS[color],.22,.12));body.scale.y=1.18;body.position.y=.39;body.castShadow=true;group.add(body);const cap=new THREE.Mesh(new THREE.SphereGeometry(.12,24,16),mat(0xffffff,.18,.1));cap.position.y=.68;cap.castShadow=true;group.add(cap);group.userData={color,index};tokenRoot.add(group);tokenMeshes.push(group);return group;};
 for(const color of Object.keys(COLORS))for(let i=0;i<4;i++)createToken(color,i);
 const mapPos=(r,c)=>new THREE.Vector3(c-7,.25,7-r);
 const yardPos=(color,i)=>{const [r,c]=BASES[color];const offsets=[[1.65,1.65],[3.35,1.65],[1.65,3.35],[3.35,3.35]][i];return new THREE.Vector3(c+offsets[0]-7,.28,7-(r+offsets[1]));};
 const posFor=(color,progress,i)=>{if(progress<0)return yardPos(color,i);if(progress>=57)return new THREE.Vector3((color==="red"?-1:color==="green"?1:color==="blue"?-1:1)*.42,.45,(color==="red"?-1:color==="green"?-1:color==="blue"?1:1)*.42);if(progress>=51)return mapPos(...LANES[color][progress-51]);const idx=(START[color]+progress)%52;return mapPos(...TRACK[idx]);};
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let game=null,lastPositions=[];
 function sync(){game=window.LudoGame?.getState?.();if(!game)return;let n=0;for(const pl of game.players)for(let i=0;i<4;i++){const mesh=tokenMeshes.find(x=>x.userData.color===pl.color&&x.userData.index===i);if(!mesh)continue;const p=posFor(pl.color,pl.tokens[i],i);mesh.position.lerp(p,.42);mesh.userData.legal=pl===game.players[game.current]&&game.legal.includes(i);mesh.scale.setScalar(mesh.userData.legal?1.13:1);mesh.traverse(o=>{if(o.isMesh){o.material.emissive=new THREE.Color(mesh.userData.legal?0x394a9c:0x000000);o.material.emissiveIntensity=mesh.userData.legal ? .32 : 0;}});n++;} }
 function resize(){const w=canvas.clientWidth||500,h=canvas.clientHeight||500;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 let drag=null,moved=false;
 canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY,azimuth};moved=false;canvas.setPointerCapture?.(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>5)moved=true;if(moved){azimuth=drag.azimuth-dx*.008;polar=Math.max(.42,Math.min(1.22,polar+dy*.006));placeCamera();canvas.classList.add("dragging");}});
 canvas.addEventListener("pointerup",e=>{if(!drag)return;const wasMoved=moved;drag=null;canvas.classList.remove("dragging");if(wasMoved||!game||!window.LudoGame)return;const rect=canvas.getBoundingClientRect();pointer.x=((e.clientX-rect.left)/rect.width)*2-1;pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(tokenRoot.children,true);for(const hit of hits){let obj=hit.object;while(obj.parent&&obj.parent!==tokenRoot)obj=obj.parent;if(obj.parent===tokenRoot&&obj.userData.legal){window.LudoGame.moveToken(obj.userData.index);return;}}});
 canvas.addEventListener("pointercancel",()=>{drag=null;canvas.classList.remove("dragging");});
 canvas.addEventListener("wheel",e=>{e.preventDefault();const d=Math.max(19,Math.min(31,camera.position.length()+e.deltaY*.018));camera.position.setLength(d);camera.lookAt(0,0,0);},{passive:false});
 document.querySelector("#cameraRotate")?.addEventListener("click",()=>{azimuth+=Math.PI/2;placeCamera();});
 document.querySelector("#cameraReset")?.addEventListener("click",()=>{azimuth=Math.PI/4;polar=.78;distance=25;placeCamera();});
 const qualityButton=document.querySelector("#qualityToggle");let ultra=true;
 qualityButton?.addEventListener("click",()=>{ultra=!ultra;renderer.setPixelRatio(Math.min(devicePixelRatio||1,ultra?2:1.25));renderer.shadowMap.enabled=ultra;qualityButton.textContent=ultra?"✦ Ultra":"◌ Balanced";qualityButton.setAttribute("aria-pressed",String(ultra));});
 window.addEventListener("ludo:render",sync);
 function animate(){requestAnimationFrame(animate);sync();renderer.render(scene,camera);}animate();
}
