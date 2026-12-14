const crypto = require("crypto");
const COOKIE = "mocypg_admin_session";
const SESSION_SECONDS = 60 * 60 * 12;
function safeEqual(a,b){const x=Buffer.from(String(a||""));const y=Buffer.from(String(b||""));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
function sign(value){return crypto.createHmac("sha256",process.env.SESSION_SECRET).update(value).digest("base64url");}
function createSession(){const payload=Buffer.from(JSON.stringify({role:"admin",exp:Math.floor(Date.now()/1000)+SESSION_SECONDS})).toString("base64url");return payload+"."+sign(payload);}
function getSession(req){if(!process.env.SESSION_SECRET)return null;const raw=(req.headers.cookie||"").split(";").map(v=>v.trim()).find(v=>v.startsWith(COOKIE+"="));if(!raw)return null;const parts=raw.slice(COOKIE.length+1).split(".");if(parts.length!==2||!safeEqual(sign(parts[0]),parts[1]))return null;try{const data=JSON.parse(Buffer.from(parts[0],"base64url").toString("utf8"));return Number(data.exp)>Math.floor(Date.now()/1000)?data:null;}catch(_){return null;}}
function setSession(res){res.setHeader("Set-Cookie",COOKIE+"="+createSession()+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age="+SESSION_SECONDS);}
function clearSession(res){res.setHeader("Set-Cookie",COOKIE+"=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");}
function sameOrigin(req){const origin=req.headers.origin,host=req.headers.host;if(!origin||!host)return false;try{return new URL(origin).host===host;}catch(_){return false;}}
module.exports={safeEqual,getSession,setSession,clearSession,sameOrigin};
