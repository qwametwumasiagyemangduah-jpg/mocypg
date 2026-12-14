const {safeEqual,setSession,sameOrigin}=require("../lib/auth");
module.exports=function handler(req,res){
 res.setHeader("Cache-Control","no-store");
 if(req.method!=="POST")return res.status(405).json({error:"Method not allowed."});
 if(!sameOrigin(req))return res.status(403).json({error:"Request origin could not be verified."});
 const expected=process.env.ADMIN_PASSWORD;
 if(!process.env.SESSION_SECRET||!expected)return res.status(503).json({error:"Admin login has not been configured. Add ADMIN_PASSWORD and SESSION_SECRET in Vercel project settings."});
 const password=req.body&&req.body.password;
 if(typeof password!=="string"||!safeEqual(password,expected))return res.status(401).json({error:"That password is not correct."});
 setSession(res);return res.status(200).json({ok:true});
};
