import { verifyAccessToken } from "../utils/jwt.js";
export const protect=(req,res,next)=>{
    try{
        const authHeader=req.headers.authorization;
        if(!authHeader) return res.status(401).json({success:false,message:'no token'})

const token =authHeader.split(' ')[1];
const payload =verifyAccessToken(token);
req.user={id:payload.userId};
next();
    }
    catch(err){
        return res.status(401).json({success:false,message:'invalid token and expired token'})
    }
}