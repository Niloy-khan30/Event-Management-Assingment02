import bcrypt from "bcryptjs";
import type { IUser } from "./auth.interface";
import { pool } from "../../config/db";
import jwt from 'jsonwebtoken'
import config from "../../config/env";

const UserRegistration = async (payload: IUser) => {
  try {
    const { name, email, password, role } = payload;

    const hashpassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `
        INSERT INTO users(name, email, password,role) VALUES ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `,
      [name, email, hashpassword, role],
    );
    delete result.rows[0].password;
    return result;
  } catch (error: any) {
    throw new Error(error);
  }
};

const logInUser = async (payload: { email: string; password: string }) => {
    const {email, password } = payload;

    const user = await pool.query(`SELECT * FROM users WHERE email=$1`, [email])

    // console.log(user)
    if (user.rowCount === 0 ){
        throw new Error("Invalid Credintial")
    }

    const matchPassword = await bcrypt.compare(password, user.rows[0].password)

    if (!matchPassword){
        throw new Error("invalid credintial")
    }

    const jwtPayload = {
        id : user.rows[0].id,
        role : user.rows[0].role
    }

    

    const accessToken = jwt.sign(jwtPayload, config.access_secret, {expiresIn:"1h"})
    const refreshToken = jwt.sign(jwtPayload, config.refresh_secret, {expiresIn:"10d"})
    
    delete user.rows[0].password
    return {accessToken, refreshToken, user}
   
  
};

export const authService = {
  UserRegistration,
  logInUser,
};
