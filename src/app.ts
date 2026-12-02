import express, { type Application, type Request, type Response } from "express"
import { initDB } from "./config/db";
import { authRoute } from "./modules/auth/auth.route";
import { eventRoute } from "./modules/event/event.route";
import { bookingsRoute } from "./modules/bookings/bookings.route";
import config from "./config/env";

const app : Application = express()
const port = config.port

initDB()

app.use(express.json())



app.get('/', async(req:Request, res:Response)=>{
    res.status(200).json({
        success : true,
        message : 'this is route directory',
        author : 'niloy'
    })
})


app.use("/api/v1/auth", authRoute)
app.use("/api/v1/events", eventRoute)
app.use("/api/v1/bookings", bookingsRoute)






















app.listen(port, ()=>{
    console.log('Server is listening at port :',port)
})