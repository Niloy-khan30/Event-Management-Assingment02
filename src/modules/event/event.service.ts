import type { Request } from "express";
import type { JwtPayload } from "jsonwebtoken";
import type { IEvent } from "./event.interface";
import { pool } from "../../config/db";

const createEventIntoDB = async (payload: IEvent, user: JwtPayload) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;
  const req_id = user.id;

  const result = await pool.query(
    `
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      req_id,
    ],
  );

  return result;
};
const getAllEventsFromDB = async () => {
  const result = await pool.query(`SELECT * FROM events`);
  return result;
};
const getAEventFromDB = async (id: any) => {
  const result = await pool.query(
    `SELECT e.id,
       e.title,
       e.description,
       e.category,
       e.date,
       e.location,
       e.total_seats,
       e.available_seats,
       e.price,
       e.organizer_id,
       json_build_object(
         'id', u.id,
         'name', u.name,
         'email', u.email
       ) AS organizer,
       e.created_at,
       e.updated_at
FROM events e
JOIN users u ON u.id = e.organizer_id
WHERE e.id = $1`,
  [id],
  );
  return result;
};

const UpdateEvent = async(payload : IEvent, id:any)=>{

    const {title, description, category, date, location, total_seats, price}  = payload

    const confirmed_tickets = await pool.query(`SELECT COUNT(*) FROM bookings WHERE status='confirmed' AND event_id=$1`,[id])
    const sold = parseInt(confirmed_tickets.rows[0].count)

    const result = await pool.query(
        `
        UPDATE events
        SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        price = COALESCE($7, price),
        available_seats = COALESCE($8, available_seats),
        updated_at = NOW()

        WHERE id=${id} RETURNING *

        `,
        [title ?? null, description ?? null, category ?? null, date ?? null, location ?? null, total_seats ?? null, price ?? null, total_seats ? (total_seats - sold) : null]
    )

    return result



}

const deleteEvent = async (id : any)=>{

    const booked = await pool.query(
        `
        SELECT * FROM bookings
        WHERE status='confirmed' AND event_id=$1

        `, [id]
    ) 

    if (booked.rowCount !== 0) {
        throw new Error('Bad request')
    }

    else{

        const result = await pool.query(`DELETE FROM events WHERE id=$1`,[id])
        return result

    }

}


/*{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}*/

export const eventServices = {
  createEventIntoDB,
  getAllEventsFromDB,
  getAEventFromDB,
  UpdateEvent,
  deleteEvent
};
