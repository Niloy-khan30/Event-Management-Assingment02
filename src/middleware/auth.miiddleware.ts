import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from 'jsonwebtoken'
import { pool } from "../config/db";
import config from "../config/env";
const auth = (...role:string[])=>{


    return async(req:Request, res : Response, next:NextFunction)=>{

    try {

        const token = req.headers.authorization
        // console.log(token)

        if(!token) {
            return res.status(401).json({
                success : false,
                message : "Unauthorizes access"
            })
        }

        const decode = jwt.verify(token as string, config.access_secret) as JwtPayload

        // console.log(decode)

        const user = await pool.query(`SELECT * FROM users WHERE id=$1`,[decode.id])
        // console.log(user)

        if(user.rowCount === 0){
            return res.status(404).json({
            success : false,
            message : 'user is not found'
        })
        }

        if (role.length && !role.includes(user.rows[0].role)) {
         return res.status(401).json({
            success : false,
            message : 'unauthorized access'})
    }

    req.user = decode 
    // console.log(req.user)
    next()



        
    } catch (error) {
        next(error)
        
    }

}
}

export default auth