import { Router } from "express";
import { bookingController } from "./bookings.controller";
import auth from "../../middleware/auth.miiddleware";

const router = Router()

router.post('/', auth("organizer", "attendee"), bookingController.BookEventTickets)
router.get('/', auth("organizer", "attendee"), bookingController.getAllBookings)
router.patch('/:id/cancel', auth("organizer", "attendee"), bookingController.cancelBookings)


export const bookingsRoute = router