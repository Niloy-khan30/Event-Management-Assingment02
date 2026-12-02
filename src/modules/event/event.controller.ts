import type { RequestHandler } from "express";
import { eventServices } from "./event.service";
import type { JwtPayload } from "jsonwebtoken";

const createEvent : RequestHandler = async(req, res) =>{

    

    try {

        const result = await eventServices.createEventIntoDB(req.body, req.user as JwtPayload)
        res.status(201).json({
        success : true,
        message : 'Event created successfully',
        data : result.rows[0]
        // data : {name , id}
    })
        
        
        
    } catch (error:any) {
         res.status(500).json({
        success : false,
        message : error?.message
        // data : {name , id}
    })
    }

}


const getAllEvents : RequestHandler = async(req, res) =>{

    

    try {

        const result = await eventServices.getAllEventsFromDB()
        res.status(200).json({
        success : true,
        message : 'Events retrieved successfully',
        data : result.rows
        // data : {name , id}
    })
        
        
        
    } catch (error:any) {
         res.status(500).json({
        success : false,
        message : error?.message
        // data : {name , id}
    })
    }

}


const getASingleEvent : RequestHandler = async(req, res) =>{


    try {

        const result = await eventServices.getAEventFromDB(req.params.id)
        res.status(200).json({
        success : true,
        message : 'Events retrieved successfully',
        data : result.rows[0]
        // data : {name , id}
    })
        
        
        
    } catch (error:any) {
         res.status(500).json({
        success : false,
        message : error?.message
        // data : {name , id}
    })
    }

}

const UpdateSingleEvent : RequestHandler = async(req, res) =>{


    try {

        if (Object.keys(req.body).length === 0){
            return res.status(400).json({
                success : false,
                message : 'atleast one field is required'
            })
        }

        const result = await eventServices.UpdateEvent(req.body, req.params.id)
        res.status(200).json({
        success : true,
        message : 'Event updated successfully',
        data : result.rows[0]
        // data : {name , id}
    })
        
        
        
    } catch (error:any) {
         res.status(500).json({
        success : false,
        message : error?.message
        // data : {name , id}
    })
    }

}


const deleteAEvent : RequestHandler = async(req, res) =>{


    try {

        const result = await eventServices.deleteEvent(req.params.id)

        if (result.rowCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Event is not found",
                data: null
            });
        }

        return res.status(200).json({
            success: true,
            message: "Event deleted successfully",
            data: null
        });
    }
    catch (error:any) {
        const statusCode = error.message === "Bad request" ? 400 : 500;
        res.status(statusCode).json({
            success: false,
            message: error.message
        })
    }

}

export const eventController = {

    createEvent,
    getAllEvents,
    getASingleEvent,
    UpdateSingleEvent,
    deleteAEvent

}