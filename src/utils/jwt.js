import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config();

export const signAccessToken=(payload)=>{
    return jwt.sign(payload,process.env.access_token_secret,{
        expiresIn:process.env.access_token_expires_in ||'60s'
    })
}

export const signRefreshToken=(payload)=>{
    return jwt.sign(payload,process.env.refresh_token_secret,{
        expiresIn:process.env.refresh_token_expries_in ||'7d'
    })
}

export const verifyAccessToken=(token)=>{
    return jwt.verify(token,process.env.access_token_secret)
}

export const verifyRefreshToken=(token)=>{
    return jwt.verify(token,process.env.refresh_token_secret)
}

