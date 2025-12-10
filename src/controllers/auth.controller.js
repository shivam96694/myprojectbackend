import bcrypt from 'bcrypt'
import pool from '../config/db.js'
import { signAccessToken,signRefreshToken,verifyRefreshToken,verifyAccessToken } from '../utils/jwt.js'
import dotenv from 'dotenv'

dotenv.config();

const cookie_name=process.env.cookie_name || 'refreshToken'

export const register=async(req,res,next)=>{
    try{
        const {username,email,password}=req.body
        if(!username|| !email || !password)
        return res.status(400),json({success:false,message:'missing field'})

        const [row]=await pool.query('select id from users where email=?',[email]);
        if(row.length>0){
            return res.status(409).json({success:'false',message:'Email in use'})
        }

       const password_hash=await bcrypt.hash(password,10);
       const [result]=await pool.query(
        'insert into users (username,email,password_hash) values(?,?,?)',
        [username,email,password_hash]
       );
       return res.status(201).json({
        success:true,
        message:'user Registered',
        data:{id:result.insertId,username,email}
       })

    }catch(err){
        next(err)
    }
}




export const login=async(req,res,next)=>{
    try{
        const {email,password}=req.body
        if( !email || !password)
        return res.status(400),json({success:false,message:'missing field'})

        const [row]=await pool.query('select * from users where email=?',[email]);
        if(row.length===0){
            return res.status(401).json({success:'false',message:'invalid'})
        }

        const user=row[0]
        const match=await bcrypt.compare(password,user.password_hash)

        if(!match){
            return res.status(401).json({success:'false',message:'invalid'})
        }

       const accessToken=signAccessToken({userId:user.id});
       const refreshToken=signRefreshToken({userId:user.id});

       const expiresAt=new Date(Date.now()+7*24*60*60*1000)
       await pool.query(
        'insert into refresh_tokens(user_id,token,expires_at) values(?,?,?)',
        [user.id,refreshToken,expiresAt]
       )

res.cookie(cookie_name,refreshToken,{
    httpOnly:true,
    sameSite:'lax',
    macAge:7*24*60*60*1000,
})

return res.json({
    success:true,
    accessToken,
    expiresAt:process.env.access_token_expires_in || '60s'
})

    }catch(err){
        next(err)
    }
}




export const refreshToken=async(req,res,next)=>{
    try{
        const token=req.cookies[cookie_name]
        if( !token)
        return res.status(401),json({success:false,message:'missing refresh token'})

let payload;
try{
    payload=verifyRefreshToken(token);
}
catch(e){
    return res.status(401).json({success:false,message:'invalid token'})
}
        const [row]=await pool.query('select * from refresh_token where token=? AND revoked=0',[token]);
        if(row.length===0){
            return res.status(401).json({success:'false',message:'token not found'})
        }
        const dbToken=rows[0]


        if(new Date(dbToken.expires_at)<new Date()){
            return res.status(401).json({success:'false',message:'token expired'})
        }

       const newAccessToken=signAccessToken({userId:payload.userId});
       const newRefreshToken=signRefreshToken({userId:payload.userId});
       const newExpiresAt=new Date(Date.now()+7*24*60*60*1000)


 await pool.query(
        'update refresh_tokens set revoked=1 where id=?',
        [dbToken.id]
       )

       await pool.query(
        'insert into refresh_tokens(user_id,token,expire_at) values(?,?,?)',
        [payload.userId,newRefreshToken,newExpiresAt]
       )

res.cookie(cookie_name,newAccessToken,{
    httpOnly:true,
    sameSite:'lax',
    macAge:7*24*60*60*1000,
})

return res.json({
    success:true,
    accessToken:newAccessToken,
    expiresAt:process.env.access_token_expires_in || '60s'
})

    }catch(err){
        next(err)
    }
}


