/* Business Rules:
Find the event by event_id. If not found, return 404 Not Found.
If the event's organizer_id equals req.user.id, return 403 Forbidden (organizers cannot book their own events).
If the event date has already passed, return 400 Bad Request.
Check if available_seats >= tickets_booked. If insufficient, return 400 Bad Request (Sold Out / Insufficient seats).
Calculate total_price = event.price * tickets_booked.
Decrement available_seats on the event and insert the booking record with status confirmed.*/

import type { JwtPayload } from "jsonwebtoken";
import { pool } from "../../config/db";
import { CustomError } from "../../middleware/error.middleware";
import { Result } from "pg";
import { parentPort } from "node:worker_threads";

const BookTickets = async (
  payload: { event_id: number; tickets_booked: number },
  user: JwtPayload,
) => {

    const {event_id,tickets_booked} = payload

    // find the event 
    const event = await pool.query(`SELECT * FROM events WHERE id=$1`,[event_id])

    if(event.rowCount === 0){
        throw new CustomError(404, 'event not found')
    }

    else if (user.id === event.rows[0].organizer_id){
        throw new CustomError(403, 'Forbidden (organizers cannot book their own events)')
    }

    else if(new Date(event.rows[0].date) < new Date()){
        throw new CustomError(400, 'Bad Request, event date has already passed')
    }


    else if (tickets_booked > event.rows[0].available_seats){
        throw new CustomError(400, 'Bad Request, Sold Out / Insufficient seats')
    }

    else{
        // Calculate total_price = event.price * tickets_booked.
        const total_price = event.rows[0].price * tickets_booked
        // Decrement available_seats on the event and insert the booking record with status confirmed.
        const new_available_seats = event.rows[0].available_seats - tickets_booked
        const status = 'confirmed'

        const event_updated = await pool.query(
      "UPDATE events SET available_seats =$1 WHERE id = $2", [new_available_seats, event_id])

        const result = await pool.query(`INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
        VALUES ($1, $2, $3, $4, $5) RETURNING *`,[event_id,user.id,tickets_booked,total_price,status])

        return result
    }

    

};

const getAllbookingsFromDB = async(user:JwtPayload)=>{

    // const booking = await pool.query(
    //     `SELECT * FROM bookings WHERE attendee_id = $1 `,[user.id]
    // )
    // const event = await pool.query(
    //     `SELECT * FROM events WHERE id = $1`,[booking.rows[0].event_id]
    // )

    const result = await pool.query(
        `SELECT b.id ,
        json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
        ) as event,
        b.tickets_booked, b.total_price, b.status, b.created_at 
        FROM bookings b INNER JOIN events e ON b.event_id = e.id
        WHERE b.attendee_id=$1 ORDER BY b.created_at DESC `,[user.id]
    )

    return result



}

const cancelBookingFromDB = async(booking_id : any ,user_id:number)=>{

    const booking = await pool.query(
        `SELECT * FROM bookings WHERE id=$1`,[booking_id]
    )

    const event = await pool.query(
        `SELECT * FROM events WHERE id=$1`, [booking.rows[0].event_id]
    )

    if (booking.rowCount === 0){
        throw new CustomError(404, 'booking not found')
    }

    else if (booking.rows[0].attendee_id !== user_id){
        throw new CustomError(403, 'forbidden')
    }

    else if (booking.rows[0].status === 'cancelled'){
        throw new CustomError(403, 'conflict')
    }

    else if (new Date(event.rows[0].date) < new Date()){
        throw new CustomError(400, 'bad request')
    }

    else{

        const result = await pool.query(
            `UPDATE bookings
            SET status = 'cancelled',
            updated_at = NOW()
            WHERE id = $1 RETURNING *`,[booking_id]
        )

        const new_available_seats = event.rows[0].available_seats + booking.rows[0].tickets_booked

        const res2 = await pool.query(
            `UPDATE events SET available_seats = $1, updated_at = NOW()
             WHERE id = $2`,
             [new_available_seats, event.rows[0].id]
        )

        return result

    }






}


export const bookingService = {
  BookTickets,
  getAllbookingsFromDB,
  cancelBookingFromDB
};


