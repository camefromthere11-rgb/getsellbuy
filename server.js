
const express=require("express");const fs=require("fs");const path=require("path");
const app=express();app.use(express.json({limit:"2mb"}));app.use(express.static(path.join(__dirname,"public")));
const DB=path.join(__dirname,"data.json");
let db=fs.existsSync(DB)?JSON.parse(fs.readFileSync(DB)):{orders:[],sellers:[],products:[]};
const save=()=>fs.writeFileSync(DB,JSON.stringify(db,null,2));
const ADMIN_PASSWORD=process.env.ADMIN_PASSWORD||"1234";
function auth(req,res,next){if(req.headers["x-admin-password"]!==ADMIN_PASSWORD)return res.status(401).json({error:"Wrong password"});next()}
app.post("/api/orders",(req,res)=>{const o={id:"GSB-ORD-"+(1001+db.orders.length),...req.body,date:new Date().toISOString(),status:"New"};db.orders.unshift(o);save();res.json(o)});
app.post("/api/sellers",(req,res)=>{const s={id:"GSB-SELLER-"+(101+db.sellers.length),...req.body,date:new Date().toISOString(),status:"New"};db.sellers.unshift(s);save();res.json(s)});
app.get("/api/admin/data",auth,(req,res)=>res.json(db));
app.get("/api/admin/export",auth,(req,res)=>{res.setHeader("Content-Disposition","attachment; filename=getsellbuy-all-data.json");res.json(db)});
app.post("/api/admin/status",auth,(req,res)=>{let list=req.body.type==="orders"?db.orders:db.sellers;let x=list.find(i=>i.id===req.body.id);if(x)x.status=req.body.status;save();res.json({ok:true})});
app.get("/admin",(req,res)=>res.send(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>GETSELLBUY Owner</title>
<body style="background:#0a0a0a;color:#fff;font-family:sans-serif;padding:20px"><h1>GETSELLBUY <span style="color:#D4AF37">Owner Data</span></h1>
<input id=p type=password placeholder="Admin Password" style="padding:12px;border-radius:99px"><button onclick="load()" style="padding:12px 20px;border-radius:99px;background:#D4AF37;font-weight:bold">View All Data</button>
<button onclick="exp()" style="padding:12px 20px;border-radius:99px">Download All Data</button><pre id=out style="white-space:pre-wrap;background:#181818;padding:16px;border-radius:16px"></pre>
<script>async function load(){let r=await fetch('/api/admin/data',{headers:{'x-admin-password':p.value}});out.textContent=JSON.stringify(await r.json(),null,2)}
async function exp(){let r=await fetch('/api/admin/export',{headers:{'x-admin-password':p.value}});let b=await r.blob();let a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='getsellbuy-all-data.json';a.click()}</script></body>`));
app.listen(process.env.PORT||3000,()=>console.log("GETSELLBUY server running"));
