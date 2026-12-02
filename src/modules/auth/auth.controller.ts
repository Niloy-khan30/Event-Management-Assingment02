import type { Request, Response } from "express";
import { authService } from "./auth.service";
const signUp = async (req: Request, res: Response) => {
  try {
    console.log()
    const result = await authService.UserRegistration(req.body)

    res.status(201).json({
        success : true,
        message : 'User registered successfully',
        data : result.rows[0]
    })


  } catch (error:any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};
const logIn = async (req: Request, res: Response) => {
  try {
    console.log()
    const result = await authService.logInUser(req.body)
    const {refreshToken,accessToken, user} = result

    // res.cookie('refreshToken', refreshToken ,{
    //     secure : false,
    //     httpOnly : true,
    //     sameSite : "lax",
    //     path : "/",
    //     domain : "localhost"
    // })

    res.status(201).json({
        success : true,
        message : 'Login successful',
        data : {
            token : accessToken,
            user : user.rows[0]
        }
    })


  } catch (error:any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
};

export const authController = {
  signUp,
  logIn
};
