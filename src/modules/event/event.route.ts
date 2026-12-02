import { Router } from "express";
import { eventController } from "./event.controller";
import auth from "../../middleware/auth.miiddleware";

const router = Router()

router.post("/", auth('organizer'), eventController.createEvent )
router.get("/",eventController.getAllEvents)
router.get("/:id",eventController.getASingleEvent)
router.put("/:id",auth('organizer'),eventController.UpdateSingleEvent)
router.delete("/:id",auth('organizer'),eventController.deleteAEvent)



export const eventRoute = router