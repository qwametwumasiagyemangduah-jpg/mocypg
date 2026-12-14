import crypto from "node:crypto";
const COOKIE="mocypg_admin_session", SESSION_SECONDS=43200;
export function safeEqual(a,b){const x=Buffer.from(String(a||"")),y=Buffer.from(String(b||""));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
function sign(value){return crypto.createHmac("sha256",process.env.SESSION_SECRET||"").update(value).digest("base64url");}
function createSession(){const payload=Buffer.from(JSON.stringify({role:"admin",exp:Math.floor(Date.now()/1000)+SESSION_SECONDS})).toString("base64url");return payload+"."+sign(payload);}
export function getSession(req){if(!process.env.SESSION_SECRET)return null;const raw=(req.headers.cookie||"").split(";").map(v=>v.trim()).find(v=>v.startsWith(COOKIE+"="));if(!raw)return null;const parts=raw.slice(COOKIE.length+1).split(".");if(parts.length!==2||!safeEqual(sign(parts[0]),parts[1]))return null;try{const data=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8"));return Number(data.exp)>Math.floor(Date.now()/1000)?data:null;}catch{return null;}}
export function setSession(res){res.setHeader("Set-Cookie",COOKIE+"="+createSession()+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age="+SESSION_SECONDS);}
export function clearSession(res){res.setHeader("Set-Cookie",COOKIE+"=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");}
export function sameOrigin(req){const origin=req.headers.origin,host=req.headers.host;if(!origin||!host)return false;try{return new URL(origin).host===host;}catch{return false;}}
export function requireAdmin(req,res){if(!getSession(req)){res.status(401).json({error:"Please sign in again."});return false;}return true;}
export function requireSameOrigin(req,res){if(!sameOrigin(req)){res.status(403).json({error:"Request origin could not be verified."});return false;}return true;}
