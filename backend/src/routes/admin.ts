import express, { Request, Response } from 'express';
import Appointment from '../models/Appointment';
import User from '../models/User';
import { IUpdateAppointmentRequest } from '../types';
import { AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get all patients
router.get('/patients', async (req: Request, res: Response) => {
  try {
    const patients = await User.find({ role: 'patient' })
      .select('-password')
      .sort({ lastName: 1, firstName: 1 });

    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Get appointments for a specific date
router.get('/appointments/:date', async (req: Request<{ date: string }>, res: Response) => {
  try {
    const date = new Date(req.params.date);
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const appointments = await Appointment.find({
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      },
      status: { $ne: 'cancelled' }
    })
    .populate('patient', 'firstName lastName email phone')
    .sort({ timeSlot: 1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Get patient details with their appointments
router.get('/patient/:patientId', async (req: Request<{ patientId: string }>, res: Response) => {
  try {
    const patient = await User.findById(req.params.patientId).select('-password');
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const appointments = await Appointment.find({ 
      patient: req.params.patientId 
    })
    .populate('patient', 'firstName lastName email phone')
    .sort({ date: -1 });

    res.json({
      patient,
      appointments
    });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Update appointment (status, dentistNotes)
router.put('/appointment/:appointmentId', async (req: Request<{ appointmentId: string }, {}, IUpdateAppointmentRequest>, res: Response) => {
  try {
    const { status, dentistNotes } = req.body;

    const updateFields: any = {};
    if (status) updateFields.status = status;
    if (dentistNotes !== undefined) updateFields.dentistNotes = dentistNotes;

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.appointmentId,
      updateFields,
      { new: true }
    ).populate('patient', 'firstName lastName email phone');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Add a dentist note to a patient (append-only history)
router.post('/patient/:patientId/dentist-notes', async (req: AuthRequest, res: Response) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Note text is required' });
    }

    const patient = await User.findByIdAndUpdate(
      req.params.patientId,
      {
        $push: {
          dentistNotes: {
            text: text.trim(),
            createdAt: new Date(),
            createdBy: req.user?.userId
          }
        }
      },
      { new: true }
    ).select('-password');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

export default router;
