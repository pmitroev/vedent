import express, { Request, Response } from 'express';
import Appointment from '../models/Appointment';
import User from '../models/User';
import { getScheduleForDate, generateSlots } from '../utils/schedule';

const router = express.Router();

// Get available time slots for a specific date
router.get('/available/:date', async (req: Request<{ date: string }>, res: Response) => {
  try {
    const date = new Date(req.params.date as string);
    const schedule = getScheduleForDate(date);

    // If not a working day, return empty slots
    if (!schedule.isWorkingDay) {
      return res.json([]);
    }

    // Generate all possible time slots based on the day's schedule
    const allSlots = generateSlots(schedule);

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Get booked slots for the date
    const bookedAppointments = await Appointment.find({
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      status: { $ne: 'cancelled' }
    }).select('timeSlot');

    const bookedSlots = bookedAppointments.map(apt => apt.timeSlot);
    const availableSlots = allSlots.filter(slot => !bookedSlots.includes(slot));

    res.json(availableSlots);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Book a new appointment
router.post('/', async (req: Request, res: Response) => {
  try {
    const { patientId, date, timeSlot, reason } = req.body;

    // Check if slot is already booked
    const existingAppointment = await Appointment.findOne({
      date: new Date(date),
      timeSlot,
      status: { $ne: 'cancelled' }
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'This time slot is already booked' });
    }

    // Create new appointment
    const appointment = new Appointment({
      patient: patientId,
      date: new Date(date),
      timeSlot,
      reason
    });

    const savedAppointment = await appointment.save();
    await savedAppointment.populate('patient', 'firstName lastName email phone');

    res.status(201).json(savedAppointment);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Get user's appointments
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const appointments = await Appointment.find({ 
      patient: req.params.userId 
    })
    .select('-dentistNotes')
    .populate('patient', 'firstName lastName email phone')
    .sort({ date: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Cancel appointment (patient self-service)
router.put('/:appointmentId/cancel', async (req: Request, res: Response) => {
  try {
    const { appointmentId } = req.params;
    const { userId } = req.body;

    // Find the appointment
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Verify the user owns this appointment
    if (appointment.patient.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to cancel this appointment' });
    }

    // Check if appointment is already cancelled or completed
    if (appointment.status !== 'scheduled') {
      return res.status(400).json({ message: 'Cannot cancel this appointment' });
    }

    // Check if appointment is at least 24 hours away
    const appointmentDate = new Date(appointment.date);
    const now = new Date();
    const hoursUntilAppointment = (appointmentDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilAppointment < 24) {
      return res.status(400).json({ message: 'Cannot cancel appointments less than 24 hours before' });
    }

    // Cancel the appointment
    appointment.status = 'cancelled';
    await appointment.save();

    res.json({ message: 'Appointment cancelled successfully', appointment });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

export default router;
