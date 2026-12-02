import type { RequestHandler } from "express";
import { bookingService } from "./bookings.service";
import type { JwtPayload } from "jsonwebtoken";
import { CustomError } from "../../middleware/error.middleware";




const getAllBookings: RequestHandler = async (req, res) => {
  try {
    const result = await bookingService.getAllbookingsFromDB(
      req.user as JwtPayload,
    );

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result.rows,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const BookEventTickets: RequestHandler = async (req, res) => {
  try {
    const result = await bookingService.BookTickets(
      req.body,
      req.user as JwtPayload,
    );

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result.rows[0],
    });
    
  } catch (error) {
    if (error instanceof CustomError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const cancelBookings: RequestHandler = async (req, res) => {
  try {
    const result = await bookingService.cancelBookingFromDB(req.params.id, req.user?.id);

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result.rows[0],
    });
    
  } catch (error) {
    if (error instanceof CustomError) {
      res.status(error.status).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const bookingController = {
  BookEventTickets,
  getAllBookings,
  cancelBookings
};
