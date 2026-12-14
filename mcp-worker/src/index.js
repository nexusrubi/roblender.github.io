const cors = {
  "Access-Control-Allow-Origin": "https://syh4x0rx.github.io",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id",
  "Access-Control-Expose-Headers": "Mcp-Session-Id",
  "Vary": "Origin"
};

function json(data, status=200, extra={}) {
  return new Response(JSON.stringify(data), {status, headers: {...cors, "Content-Type":"application/json", ...extra}});
}
function textResult(value, isError=false) {
  return {content:[{type:"text",text:typeof value==="string"?value:JSON.stringify(value,null,2)}], isError};
}
const tools = [
  {name:"roblender_get_scene",description:"Read all objects in the active Roblender scene.",inputSchema:{type:"object",properties:{},additionalProperties:false}},
  {name:"roblender_add_object",description:"Add a cube, sphere, or cylinder to the active Roblender scene.",inputSchema:{type:"object",properties:{type:{type:"string",enum:["Cube","Sphere","Cylinder"]},name:{type:"string"},position:{type:"array",items:{type:"number"},minItems:3,maxItems:3},color:{type:"string",description:"Hex color such as #8b6cff"}},required:["type"],additionalProperties:false}},
  {name:"roblender_update_object",description:"Update an existing object's name, position, rotation, scale, or color. Position/rotation/scale are three-number arrays.",inputSchema:{type:"object",properties:{object_id:{type:"string"},name:{type:"string"},position:{type:"array",items:{type:"number"},minItems:3,maxItems:3},rotation:{type:"array",items:{type:"number"},minItems:3,maxItems:3},scale:{type:"array",items:{type:"number"},minItems:3,maxItems:3},color:{type:"string"}},required:["object_id"],additionalProperties:false}},
  {name:"roblender_delete_object",description:"Delete one object from the active Roblender scene.",inputSchema:{type:"object",properties:{object_id:{type:"string"}},required:["object_id"],additionalProperties:false}},
  {name:"roblender_clear_scene",description:"Remove every object from the active Roblender scene.",inputSchema:{type:"object",properties:{},additionalProperties:false}}
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null,{status:204,headers:cors});
    if (url.pathname === "/") return new Response("Roblender MCP bridge is online. Use /mcp/{room-code}.",{headers:{"Content-Type":"text/plain"}});
    const mcpMatch = url.pathname.match(/^\/mcp\/([A-Za-z0-9_-]{20,64})\/?$/);
    const bridgeMatch = url.pathname.match(/^\/bridge\/(state|snapshot)$/);
    const room = mcpMatch?.[1] || url.searchParams.get("room");
    if ((!mcpMatch && !bridgeMatch) || !room || !/^[A-Za-z0-9_-]{20,64}$/.test(room)) return json({error:"Invalid endpoint or room code."},404);
    const id = env.ROOMS.idFromName(room);
    const stub = env.ROOMS.get(id);
    if (bridgeMatch) {
      if (request.method === "GET" && bridgeMatch[1] === "state") return stub.fetch("https://room/state");
      if (request.method === "POST" && bridgeMatch[1] === "snapshot") return stub.fetch(new Request("https://room/snapshot",{method:"POST",headers:{"Content-Type":"application/json"},body:await request.text()}));
      return json({error:"Method not allowed"},405);
    }
    if (request.method !== "POST") return json({error:"MCP Streamable HTTP requires POST"},405);
    let rpc;
    try { rpc = await request.json(); } catch { return json({jsonrpc:"2.0",id:null,error:{code:-32700,message:"Parse error"}},400); }
    if (rpc.method === "notifications/initialized" || rpc.method === "notifications/cancelled") return new Response(null,{status:202,headers:cors});
    if (rpc.method === "initialize") return json({jsonrpc:"2.0",id:rpc.id,result:{protocolVersion:rpc.params?.protocolVersion || "2025-03-26",capabilities:{tools:{listChanged:false}},serverInfo:{name:"Roblender MCP",version:"1.0.0"}}});
    if (rpc.method === "ping") return json({jsonrpc:"2.0",id:rpc.id,result:{}});
    if (rpc.method === "tools/list") return json({jsonrpc:"2.0",id:rpc.id,result:{tools}});
    if (rpc.method === "tools/call") {
      const name = rpc.params?.name;
      if (!tools.some(t=>t.name===name)) return json({jsonrpc:"2.0",id:rpc.id,error:{code:-32602,message:"Unknown tool"}});
      const result = await stub.fetch(new Request("https://room/tool",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,arguments:rpc.params?.arguments||{}})}));
      const payload = await result.json();
      return json({jsonrpc:"2.0",id:rpc.id,result:textResult(payload.value ?? payload.error ?? payload,!!payload.error)});
    }
    if (rpc.id === undefined) return new Response(null,{status:202,headers:cors});
    return json({jsonrpc:"2.0",id:rpc.id,error:{code:-32601,message:"Method not found"}},400);
  }
};

export class Room {
  constructor(state) { this.state=state; this.data=null; this.ready=this.state.blockConcurrencyWhile(async()=>{this.data=await this.state.storage.get("scene")||[];this.revision=await this.state.storage.get("revision")||0;}); }
  async fetch(request) {
    await this.ready;
    const url=new URL(request.url);
    if(url.pathname==="/state") return json({scene:this.data,revision:this.revision});
    if(url.pathname==="/snapshot"&&request.method==="POST") {
      const body=await request.json();
      if(Array.isArray(body.scene)){this.data=body.scene;this.revision++;await this.state.storage.put("scene",this.data);await this.state.storage.put("revision",this.revision);}
      return json({ok:true,revision:this.revision});
    }
    if(url.pathname==="/tool"&&request.method==="POST") {
      const {name,arguments:args={}}=await request.json();
      let value;
      if(name==="roblender_get_scene") value=this.data;
      else if(name==="roblender_add_object") {
        const type=["Cube","Sphere","Cylinder"].includes(args.type)?args.type:"Cube";
        const index=this.data.length;
        const item={id:crypto.randomUUID(),name:args.name||type+"_"+(index+1),kind:type,position:args.position||[(index%3-1)*1.9,.8,Math.floor(index/3)*1.8],rotation:[0,0,0],scale:[1,1,1],color:(args.color|| (type==="Sphere"?"#62cfc6":"#8b6cff")).replace(/^#/,"")};
        this.data.push(item);value=item;
      } else if(name==="roblender_update_object") {
        const item=this.data.find(x=>x.id===args.object_id);
        if(!item)return json({error:"Object not found"});
        for(const key of ["name","position","rotation","scale","color"])if(args[key]!==undefined)item[key]=key==="color"?String(args[key]).replace(/^#/,""):args[key];
        value=item;
      } else if(name==="roblender_delete_object") {
        const before=this.data.length;this.data=this.data.filter(x=>x.id!==args.object_id);
        if(before===this.data.length)return json({error:"Object not found"});
        value={deleted:args.object_id};
      } else if(name==="roblender_clear_scene") {this.data=[];value={cleared:true};}
      else return json({error:"Unsupported tool"});
      this.revision++;await this.state.storage.put("scene",this.data);await this.state.storage.put("revision",this.revision);
      return json({value,revision:this.revision});
    }
    return json({error:"Not found"},404);
  }
}
