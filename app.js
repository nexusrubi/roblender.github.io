import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TransformControls } from "three/addons/controls/TransformControls.js";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

const $ = id => document.getElementById(id);
const viewport = $("viewport");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#151c27");
scene.fog = new THREE.Fog("#151c27", 18, 60);
const camera = new THREE.PerspectiveCamera(48, 1, .1, 500);
camera.position.set(7, 6, 9);
const renderer = new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
viewport.prepend(renderer.domElement);
const orbit = new OrbitControls(camera,renderer.domElement);
orbit.enableDamping = true;
orbit.dampingFactor = .07;
orbit.target.set(0,1,0);
const transform = new TransformControls(camera,renderer.domElement);
transform.setSize(.8);
scene.add(transform.getHelper());
transform.addEventListener("dragging-changed",e=>orbit.enabled=!e.value);
transform.addEventListener("objectChange",()=>{renderProperties();markDirty();});
const hemi = new THREE.HemisphereLight(0xb8d2ff,0x34303c,2.1);scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff,3.2);key.position.set(5,10,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);scene.add(key);
const fill = new THREE.DirectionalLight(0x8b7bff,1.1);fill.position.set(-7,4,-5);scene.add(fill);
const grid = new THREE.GridHelper(40,40,0x485568,0x2c3747);grid.position.y=-.01;scene.add(grid);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.17}));ground.rotation.x=-Math.PI/2;ground.position.y=-.025;ground.receiveShadow=true;scene.add(ground);

let objects=[],selected=null,objectId=0,gridVisible=true,dirty=false,playing=false,playStart=0,playFrame=0;
let tracks=new Map(),history=[],historyIndex=-1;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
new ResizeObserver(resize).observe(viewport);resize();
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2400);}
function markDirty(){dirty=true;$("saveState").textContent="Unsaved";localStorage.setItem("roblender:lastProject",JSON.stringify(serializeScene()));if(bridgeBaseUrl)queueBridgeSnapshot();}
function serializeScene(){return objects.map(o=>({id:o.userData.bridgeId||o.uuid,name:o.name,kind:o.userData.kind||"mesh",geometry:o.geometry?.type||"BoxGeometry",position:o.position.toArray(),rotation:o.rotation.toArray(),scale:o.scale.toArray(),color:o.material?.color?.getHexString()||"8b6cff"}));}
function addObject(kind){
 let geometry;
 if(kind==="Sphere")geometry=new THREE.SphereGeometry(.8,32,24);
 else if(kind==="Cylinder")geometry=new THREE.CylinderGeometry(.65,.65,1.5,32);
 else geometry=new THREE.BoxGeometry(1.5,1.5,1.5);
 const mat=new THREE.MeshStandardMaterial({color:kind==="Sphere"?"#62cfc6":"#8b6cff",roughness:.48,metalness:.08});
 const mesh=new THREE.Mesh(geometry,mat);mesh.name=kind+"_"+(++objectId);mesh.userData.kind=kind;mesh.userData.bridgeId=crypto.randomUUID();mesh.position.set((objects.length%3-1)*1.9,.8,Math.floor(objects.length/3)*1.8);mesh.castShadow=true;mesh.receiveShadow=true;
 scene.add(mesh);objects.push(mesh);select(mesh);refreshOutliner();markDirty();$("viewportHint").style.display="none";pushHistory();toast(kind+" added");return mesh;
}
function select(obj){selected=obj;transform.detach();if(obj)transform.attach(obj);refreshOutliner();renderProperties();}
function refreshOutliner(){
 $("objectCount").textContent=objects.length+" object"+(objects.length===1?"":"s");$("rootCount").textContent=objects.length;
 const list=$("objectList");list.innerHTML="";
 if(!objects.length){list.innerHTML='<div class="empty-list">Your scene is empty.</div>';$("viewportHint").style.display="flex";return;}
 for(const obj of objects){const row=document.createElement("div");row.className="object-row"+(obj===selected?" selected":"");row.innerHTML='<span class="obj-glyph">◇</span><span></span><span class="obj-kind"></span>';row.children[1].textContent=obj.name;row.children[2].textContent=obj.userData.kind||"Mesh";row.addEventListener("click",()=>select(obj));list.append(row);}
}
function field(label,value,step="0.1"){const row=document.createElement("div");row.className="field-row";const l=document.createElement("label");l.textContent=label;const input=document.createElement("input");input.type="number";input.step=step;input.value=Number(value.toFixed(3));row.append(l,input);return {row,input};}
function renderProperties(){
 const host=$("propertyFields");host.innerHTML="";
 $("selectedName").textContent=selected?selected.name:"Nothing selected";
 if(!selected){host.innerHTML='<div class="empty-list">Select an object to edit its properties.</div>';return;}
 const nameRow=document.createElement("div");nameRow.className="field-row";const nameLabel=document.createElement("label");nameLabel.textContent="Name";const nameInput=document.createElement("input");nameInput.type="text";nameInput.value=selected.name;nameInput.addEventListener("change",()=>{selected.name=nameInput.value||"Object";$("selectedName").textContent=selected.name;refreshOutliner();markDirty();});nameRow.append(nameLabel,nameInput);host.append(nameRow);
 const colorGroup=document.createElement("div");colorGroup.className="field-group";colorGroup.innerHTML='<div class="field-title">Appearance</div>';const colorRow=document.createElement("div");colorRow.className="field-row";const colorLabel=document.createElement("label");colorLabel.textContent="Color";const color=document.createElement("input");color.type="color";color.value="#"+selected.material.color.getHexString();color.addEventListener("input",()=>{selected.material.color.set(color.value);markDirty();});colorRow.append(colorLabel,color);colorGroup.append(colorRow);host.append(colorGroup);
 for(const [title,prop,keys] of [["Position","position",["X","Y","Z"]],["Rotation","rotation",["X","Y","Z"]],["Scale","scale",["X","Y","Z"]]]){
  const group=document.createElement("div");group.className="field-group";const heading=document.createElement("div");heading.className="field-title";heading.textContent=title;group.append(heading);
  keys.forEach((axis,i)=>{const val=selected[prop][axis.toLowerCase()];const {row,input}=field(axis,val,prop==="rotation"?"0.05":"0.1");input.addEventListener("change",()=>{selected[prop][axis.toLowerCase()]=Number(input.value)||0;selected.updateMatrixWorld();markDirty();});group.append(row);});host.append(group);
 }
 const del=document.createElement("button");del.className="delete-button";del.textContent="Delete selected object";del.addEventListener("click",deleteSelected);host.append(del);
}
function deleteSelected(){if(!selected)return;scene.remove(selected);objects=objects.filter(o=>o!==selected);tracks.delete(selected.uuid);select(null);refreshOutliner();markDirty();pushHistory();toast("Object deleted");}
function setTool(mode){const activeMode=mode==="translate"?"move":mode;if(activeMode==="select"){transform.detach();}else transform.setMode(activeMode==="move"?"translate":activeMode);document.querySelectorAll(".tool[data-tool]").forEach(b=>b.classList.toggle("active",b.dataset.tool===activeMode));}
document.querySelectorAll(".tool[data-tool]").forEach(b=>b.addEventListener("click",()=>setTool(b.dataset.tool)));
$("mobilePanelBtn").onclick=()=>document.querySelector(".inspector").classList.toggle("mobile-open");
$("addCube").onclick=()=>addObject("Cube");$("addSphere").onclick=()=>addObject("Sphere");$("addCylinder").onclick=()=>addObject("Cylinder");
$("quickAdd").onclick=()=>addObject("Cube");
$("gridBtn").onclick=()=>{gridVisible=!gridVisible;grid.visible=gridVisible;$("gridBtn").style.color=gridVisible?"#cbd4df":"#778395";};
$("resetViewBtn").onclick=()=>{camera.position.set(7,6,9);orbit.target.set(0,1,0);orbit.update();};
$("frameAll").onclick=()=>{if(!objects.length)return;const box=new THREE.Box3();objects.forEach(o=>box.expandByObject(o));const center=box.getCenter(new THREE.Vector3());const size=box.getSize(new THREE.Vector3()).length();orbit.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(size*.65,size*.5,size*.75));camera.updateProjectionMatrix();};
$("optimizeBtn").onclick=()=>toast(objects.length?objects.length+" meshes · "+objects.reduce((n,o)=>n+(o.geometry?.attributes.position?.count||0),0)+" vertices. Review polygon counts before Roblox upload.":"Add some objects before running a mesh check.");
$("rigBtn").onclick=()=>toast("R6 / R15 character rigging is planned for a future build.");
document.querySelectorAll(".panel-tab").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".panel-tab").forEach(b=>b.classList.toggle("active",b===btn));$("outlinerPanel").classList.toggle("hidden",btn.dataset.panel!=="outliner");$("propertiesPanel").classList.toggle("hidden",btn.dataset.panel!=="properties");});
function pushHistory(){const state=serializeScene();history=history.slice(0,historyIndex+1);history.push(JSON.stringify(state));if(history.length>40)history.shift();historyIndex=history.length-1;}
function restoreHistory(state){objects.forEach(o=>scene.remove(o));objects=[];select(null);for(const item of JSON.parse(state)){let o=addObject(item.kind||"Cube");o.name=item.name;if(item.id)o.userData.bridgeId=item.id;o.position.fromArray(item.position);o.rotation.fromArray(item.rotation);o.scale.fromArray(item.scale);o.material.color.set("#"+item.color);}refreshOutliner();markDirty();}
$("undoBtn").onclick=()=>{if(historyIndex>0){historyIndex--;restoreHistory(history[historyIndex]);toast("Undo");}};
$("redoBtn").onclick=()=>{if(historyIndex<history.length-1){historyIndex++;restoreHistory(history[historyIndex]);toast("Redo");}};
renderer.domElement.addEventListener("pointerdown",e=>{if(e.button!==0||transform.dragging)return;});
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
renderer.domElement.addEventListener("dblclick",e=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hit=raycaster.intersectObjects(objects,false)[0];if(hit)select(hit.object);});
function snapshot(o){return {p:o.position.toArray(),r:o.rotation.toArray(),s:o.scale.toArray()};}
function addKeyframe(){if(!selected){toast("Select an object first");return;}const frames=tracks.get(selected.uuid)||[];const frame=Number($("frameSlider").value);const snap=snapshot(selected);const existing=frames.findIndex(k=>k.frame===frame);if(existing>=0)frames[existing]={frame,...snap};else frames.push({frame,...snap});frames.sort((a,b)=>a.frame-b.frame);tracks.set(selected.uuid,frames);$("trackCaption").textContent=selected.name+" · "+frames.length+" keyframe"+(frames.length===1?"":"s");toast("Keyframe added at frame "+frame);markDirty();}
$("keyframeBtn").onclick=addKeyframe;
function applyFrame(frame){for(const obj of objects){const frames=tracks.get(obj.uuid);if(!frames?.length)continue;let before=frames[0],after=frames[frames.length-1];for(let i=0;i<frames.length-1;i++){if(frame>=frames[i].frame&&frame<=frames[i+1].frame){before=frames[i];after=frames[i+1];break;}}let t=before===after?0:clamp((frame-before.frame)/(after.frame-before.frame),0,1);obj.position.fromArray(before.p).lerp(new THREE.Vector3(...after.p),t);obj.rotation.set(...before.r);obj.rotation.x=THREE.MathUtils.lerp(before.r[0],after.r[0],t);obj.rotation.y=THREE.MathUtils.lerp(before.r[1],after.r[1],t);obj.rotation.z=THREE.MathUtils.lerp(before.r[2],after.r[2],t);obj.scale.fromArray(before.s).lerp(new THREE.Vector3(...after.s),t);}if(selected)renderProperties();}
function setFrame(v){playFrame=Number(v);$("frameSlider").value=playFrame;$("timeReadout").textContent=(playFrame/30).toFixed(2)+"s";applyFrame(playFrame);}
$("frameSlider").oninput=e=>{playing=false;$("playBtn").textContent="▶";setFrame(e.target.value);};
$("toStart").onclick=()=>setFrame(0);$("toEnd").onclick=()=>setFrame(60);
$("playBtn").onclick=()=>{playing=!playing;if(playing){playStart=performance.now()-playFrame/30*1000;$("playBtn").textContent="Ⅱ";}else $("playBtn").textContent="▶";};
function animate(now){requestAnimationFrame(animate);if(playing){let f=((now-playStart)/1000*30)%61;setFrame(Math.floor(f));}orbit.update();renderer.render(scene,camera);}
requestAnimationFrame(animate);
$("exportBtn").onclick=async()=>{if(!objects.length){toast("Add objects before exporting");return;}const exporter=new GLTFExporter();try{const result=await exporter.parseAsync(scene,{binary:true,onlyVisible:true,trs:true});const blob=new Blob([result],{type:"model/gltf-binary"});download(blob,"roblender-scene.glb");toast("GLB exported · ready for your 3D workflow");}catch(err){console.error(err);toast("Export failed: "+err.message);}};
function download(blob,name){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);}
$("fileInput").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{let root;if(file.name.toLowerCase().endsWith(".obj"))root=new OBJLoader().parse(await file.text());else root=(await new GLTFLoader().loadAsync(URL.createObjectURL(file))).scene;root.name=file.name.replace(/\.[^.]+$/,"");root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;objects.push(o);}});scene.add(root);select(root.isMesh?root:(root.children.find(o=>o.isMesh)||root));refreshOutliner();markDirty();toast("Imported "+file.name);}catch(err){toast("Could not import that file");console.error(err);}e.target.value="";});
const importBtn=document.createElement("button");importBtn.className="soft-button";importBtn.textContent="Import";importBtn.onclick=()=>$("fileInput").click();document.querySelector(".viewport-actions").prepend(importBtn);
window.addEventListener("keydown",e=>{if(["INPUT","TEXTAREA"].includes(document.activeElement.tagName))return;const k=e.key.toLowerCase();if(k==="q")setTool("select");if(k==="w")setTool("translate");if(k==="e")setTool("rotate");if(k==="r")setTool("scale");if(k==="delete"||k==="backspace")deleteSelected();if(k==="f")$("frameAll").click();});
window.addEventListener("beforeunload",()=>{if(dirty)localStorage.setItem("roblender:lastProject",JSON.stringify(serializeScene()));});
refreshOutliner();
try{const saved=JSON.parse(localStorage.getItem("roblender:lastProject")||"null");if(Array.isArray(saved)&&saved.length){for(const item of saved){const o=addObject(item.kind||"Cube");o.name=item.name||o.name;if(item.id)o.userData.bridgeId=item.id;if(item.position)o.position.fromArray(item.position);if(item.rotation)o.rotation.fromArray(item.rotation);if(item.scale)o.scale.fromArray(item.scale);if(item.color)o.material.color.set("#"+item.color);}localStorage.setItem("roblender:lastProject",JSON.stringify(serializeScene()));dirty=false;$("saveState").textContent="Saved locally";toast("Restored your last local scene");}}catch(err){console.warn("Could not restore local project",err);}pushHistory();

/* Roblender hosted MCP plugin bridge */
const SHARED_MCP_WORKER_URL="https://312ab967-roblender-mcpz.roblenderstudio.workers.dev";
let bridgeBaseUrl=SHARED_MCP_WORKER_URL;
localStorage.setItem("roblender:mcpWorkerUrl",SHARED_MCP_WORKER_URL);
let bridgeRoom=localStorage.getItem("roblender:mcpRoom")||crypto.randomUUID().replaceAll("-","");
let bridgeRevision=0,bridgePollTimer=null,bridgePushTimer=null,bridgeApplying=false;
function pluginMcpUrl(){return bridgeBaseUrl.replace(/\/$/,"")+"/mcp/"+bridgeRoom;}
function refreshPluginEndpoint(){if($("mcpPluginEndpoint"))$("mcpPluginEndpoint").value=bridgeBaseUrl?pluginMcpUrl():"Set your deployed Worker URL above";if($("mcpRoomCode"))$("mcpRoomCode").value=bridgeRoom;}
async function bridgeRequest(path,options={}){const url=bridgeBaseUrl.replace(/\/$/,"")+path;const response=await fetch(url,{...options,headers:{"Content-Type":"application/json",...(options.headers||{})}});if(!response.ok)throw new Error("Bridge HTTP "+response.status);return response.json();}
function queueBridgeSnapshot(){if(!bridgeBaseUrl||bridgeApplying)return;clearTimeout(bridgePushTimer);bridgePushTimer=setTimeout(async()=>{try{const result=await bridgeRequest("/bridge/snapshot?room="+encodeURIComponent(bridgeRoom),{method:"POST",body:JSON.stringify({scene:serializeScene()})});bridgeRevision=result.revision||bridgeRevision;}catch(err){console.warn("Roblender bridge sync failed",err);}},250);}
function applyBridgeScene(items){bridgeApplying=true;try{objects.forEach(o=>scene.remove(o));objects=[];select(null);for(const item of items){let geometry;if(item.kind==="Sphere")geometry=new THREE.SphereGeometry(.8,32,24);else if(item.kind==="Cylinder")geometry=new THREE.CylinderGeometry(.65,.65,1.5,32);else geometry=new THREE.BoxGeometry(1.5,1.5,1.5);const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:"#"+String(item.color||"8b6cff").replace(/^#/,""),roughness:.48,metalness:.08}));mesh.name=item.name||item.kind||"Object";mesh.userData.kind=item.kind||"Cube";mesh.userData.bridgeId=item.id||crypto.randomUUID();mesh.position.fromArray(item.position||[0,.8,0]);mesh.rotation.fromArray(item.rotation||[0,0,0]);mesh.scale.fromArray(item.scale||[1,1,1]);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);objects.push(mesh);}refreshOutliner();renderProperties();localStorage.setItem("roblender:lastProject",JSON.stringify(serializeScene()));dirty=false;$("saveState").textContent="Synced";}finally{bridgeApplying=false;}}
async function pollBridge(){if(!bridgeBaseUrl)return;try{const state=await bridgeRequest("/bridge/state?room="+encodeURIComponent(bridgeRoom));if(state.revision>bridgeRevision){bridgeRevision=state.revision;applyBridgeScene(state.scene||[]);toast("AI changes synced into your scene");}}catch(err){console.warn("MCP bridge poll failed",err);}}
async function enableBridge(){const button=$("mcpEnableBridgeBtn");if(button){button.disabled=true;button.textContent="Connecting…";}localStorage.setItem("roblender:mcpWorkerUrl",bridgeBaseUrl);localStorage.setItem("roblender:mcpRoom",bridgeRoom);refreshPluginEndpoint();const status=$("mcpBridgeStatus");if(status){status.textContent="Connecting to Roblender…";status.dataset.state="";}try{const state=await bridgeRequest("/bridge/state?room="+encodeURIComponent(bridgeRoom));if((state.scene||[]).length){bridgeRevision=state.revision||0;applyBridgeScene(state.scene);}else{const saved=await bridgeRequest("/bridge/snapshot?room="+encodeURIComponent(bridgeRoom),{method:"POST",body:JSON.stringify({scene:serializeScene()})});bridgeRevision=saved.revision||0;}clearInterval(bridgePollTimer);bridgePollTimer=setInterval(pollBridge,1200);if(status){status.textContent="Connected · your scene is syncing";status.dataset.state="ok";}setMcpStatus("Roblender plugin bridge is live · room synced","ok");toast("Roblender scene bridge connected");}catch(err){console.warn("Roblender bridge connection failed",err);if(status){status.textContent="Could not connect: "+err.message;status.dataset.state="error";}setMcpStatus("Bridge unavailable: "+err.message,"error");toast("Bridge connection failed");}finally{if(button){button.disabled=false;button.textContent="Reconnect scene bridge";}}}
if($("mcpWorkerUrl"))$("mcpWorkerUrl").value=bridgeBaseUrl;
localStorage.setItem("roblender:mcpRoom",bridgeRoom);
refreshPluginEndpoint();
$("mcpEnableBridgeBtn")?.addEventListener("click",enableBridge);
$("mcpCopyEndpointBtn")?.addEventListener("click",async()=>{const field=$("mcpPluginEndpoint");const value=pluginMcpUrl();try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);}else{field.focus();field.select();field.setSelectionRange(0,value.length);if(!document.execCommand("copy"))throw new Error("Copy was blocked by the browser");}setMcpStatus("Plugin URL copied. Paste it into Claude's custom connector.","ok");toast("Plugin URL copied");}catch(err){field.focus();field.select();field.setSelectionRange(0,value.length);setMcpStatus("Tap and hold the selected URL, then choose Copy.","error");toast("Select the URL and copy it manually");}});
if(bridgeBaseUrl){if($("mcpWorkerUrl"))$("mcpWorkerUrl").value=bridgeBaseUrl;enableBridge();}
/* MCP Streamable HTTP connector */
const mcpOverlay=$("mcpOverlay"),mcpStatus=$("mcpStatus"),mcpTools=$("mcpTools");
let mcpSession=null,mcpRequestCounter=10;
function setMcpStatus(message,state=""){mcpStatus.textContent=message;mcpStatus.dataset.state=state;}
function showMcp(){mcpOverlay.classList.add("open");mcpOverlay.setAttribute("aria-hidden","false");$("mcpEndpoint").value=localStorage.getItem("roblender:mcpEndpoint")||"";}
function hideMcp(){mcpOverlay.classList.remove("open");mcpOverlay.setAttribute("aria-hidden","true");}
$("mcpOpenBtn").onclick=showMcp;$("mcpCloseBtn").onclick=hideMcp;
mcpOverlay.addEventListener("click",e=>{if(e.target===mcpOverlay)hideMcp();});
$("mcpDisconnectBtn").onclick=()=>{mcpSession=null;localStorage.removeItem("roblender:mcpEndpoint");$("mcpEndpoint").value="";mcpTools.innerHTML='<div class="mcp-empty">Disconnected. No server tools are loaded.</div>';setMcpStatus("Disconnected");};
function parseMcpResponse(raw){const t=raw.trim();if(t.startsWith("data:")){const line=t.split("\n").filter(x=>x.startsWith("data:")).map(x=>x.slice(5).trim()).filter(Boolean).pop();return line?JSON.parse(line):{};}try{return JSON.parse(t);}catch{return {};}}
async function mcpPost(payload){
 const endpoint=$("mcpEndpoint").value.trim(),headers={"Content-Type":"application/json","Accept":"application/json, text/event-stream"};
 if(mcpSession)headers["Mcp-Session-Id"]=mcpSession;
 const response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify(payload)});
 const sid=response.headers.get("Mcp-Session-Id");if(sid)mcpSession=sid;
 const body=await response.text();
 if(!response.ok)throw new Error("HTTP "+response.status+(body?": "+body.slice(0,160):""));
 return body?parseMcpResponse(body):{};
}
$("mcpConnectBtn").onclick=async()=>{
 const endpoint=$("mcpEndpoint").value.trim();
 if(!endpoint.startsWith("https://")){setMcpStatus("Enter a valid HTTPS MCP endpoint.","error");return;}
 $("mcpConnectBtn").disabled=true;setMcpStatus("Connecting…");
 try{
  localStorage.setItem("roblender:mcpEndpoint",endpoint);
  const init=await mcpPost({jsonrpc:"2.0",id:1,method:"initialize",params:{protocolVersion:"2024-11-05",capabilities:{},clientInfo:{name:"Roblender",version:"1.0.0"}}});
  if(init.error)throw new Error(init.error.message||"Initialization failed");
  await mcpPost({jsonrpc:"2.0",method:"notifications/initialized",params:{}});
  const listed=await mcpPost({jsonrpc:"2.0",id:2,method:"tools/list",params:{}});
  const tools=listed.result?.tools||[];setMcpStatus("Connected · "+tools.length+" tools available","ok");mcpTools.innerHTML="";
  if(!tools.length)mcpTools.innerHTML='<div class="mcp-empty">Connected, but this server published no tools.</div>';
  for(const tool of tools){
   const card=document.createElement("article");card.className="mcp-tool";
   const title=document.createElement("b");title.textContent=tool.name||"Unnamed tool";
   const desc=document.createElement("p");desc.textContent=tool.description||"No description provided.";
   const args=document.createElement("textarea");args.className="mcp-args";args.setAttribute("aria-label","Arguments JSON for "+tool.name);args.value=JSON.stringify(tool.inputSchema?.properties?Object.fromEntries(Object.keys(tool.inputSchema.properties).map(k=>[k,""])):{},null,2);
   const run=document.createElement("button");run.className="soft-button mcp-run";run.textContent="Run tool";
   const output=document.createElement("pre");output.className="mcp-output";output.textContent="Ready";
   run.onclick=async()=>{let parsed;try{parsed=JSON.parse(args.value||"{}");}catch{output.textContent="Arguments must be valid JSON.";return;}run.disabled=true;output.textContent="Running…";try{const result=await mcpPost({jsonrpc:"2.0",id:++mcpRequestCounter,method:"tools/call",params:{name:tool.name,arguments:parsed}});output.textContent=JSON.stringify(result.result??result.error??result,null,2);}catch(err){output.textContent="Tool call failed: "+err.message;}finally{run.disabled=false;}};
   card.append(title,desc,args,run,output);mcpTools.append(card);
  }
 }catch(err){mcpSession=null;setMcpStatus("Could not connect: "+err.message,"error");mcpTools.innerHTML='<div class="mcp-empty">Check the endpoint, server logs and CORS settings. Roblender requires an MCP Streamable HTTP endpoint.</div>';console.error(err);}
 finally{$("mcpConnectBtn").disabled=false;}
};
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(err=>console.warn("PWA worker registration failed",err)));
