import express, { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Appointment from '../models/Appointment';
import { IAuthResponse, ILoginRequest, IRegisterRequest } from '../types';

const router = express.Router();

// Register new user
router.post('/register', async (req: Request<{}, {}, IRegisterRequest>, res: Response) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const user = new User({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword
    });

    const savedUser = await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: savedUser._id, role: savedUser.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    const response: IAuthResponse = {
      token,
      user: {
        id: savedUser._id.toString(),
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
        email: savedUser.email,
        phone: savedUser.phone,
        role: savedUser.role
      }
    };

    res.status(201).json(response);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Login user
router.post('/login', async (req: Request<{}, {}, ILoginRequest>, res: Response) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '24h' }
    );

    const response: IAuthResponse = {
      token,
      user: {
        id: user._id.toString(),
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    };

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

// Get user profile with appointments
router.get('/profile', async (req: Request, res: Response) => {
  try {
    // This would normally use middleware to get userId from token
    // For now, we'll assume it's passed in query params
    const { userId } = req.query;
    
    if (!userId || typeof userId !== 'string') {
      return res.status(400).json({ message: 'User ID is required' });
    }
    
    const user = await User.findById(userId).select('-password -dentistNotes');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const appointments = await Appointment.find({ 
      patient: userId 
    })
    .select('-dentistNotes')
    .populate('patient', 'firstName lastName email phone')
    .sort({ date: -1 });

    res.json({
      user,
      appointments
    });
  } catch (error) {
    res.status(500).json({ message: (error as Error).message });
  }
});

export default router;
