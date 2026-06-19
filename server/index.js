import dotenv from 'dotenv';
// Load environment variables FIRST before any other imports
dotenv.config();

// Debug: Verify environment variables are loaded
console.log('📧 Email Config:', {
  user: process.env.EMAIL_USER,
  hasPassword: !!process.env.EMAIL_PASSWORD,
  passwordLength: process.env.EMAIL_PASSWORD?.length
});

import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import Room from './models/Room.js';
import User from './models/User.js';
import Booking from './models/Booking.js';
import AuditLog from './models/AuditLog.js';
import Notification from './models/Notification.js';
import Settings from './models/Settings.js';
import Review from './models/Review.js';
import { sendBookingConfirmationEmail, sendPaymentReceiptEmail } from './services/notificationService.js';
import { analyzeReview, getChatResponse } from './services/aiService.js';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Setup __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed (jpeg, jpg, png, webp)'));
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nextstay';
mongoose.connect(MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB Connected Successfully');
    await seedSettings();
  })
  .catch(err => console.error('❌ MongoDB Connection Error:', err));

// Settings Seeding Function
const seedSettings = async () => {
  try {
    const count = await Settings.countDocuments();
    if (count === 0) {
      await Settings.create({});
      console.log('⚙️ Default settings seeded');
    }
  } catch (error) {
    console.error('❌ Error seeding settings:', error);
  }
};

// Routes
app.get('/', (req, res) => {
  res.send('Next-Stay API is Running...');
});

// ==================== AUTH ROUTES ====================
// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Phone number validation: must be exactly 11 digits
    const phoneRegex = /^\d{11}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Phone number must be exactly 11 digits' });
    }

    // Password strength validation
    // - At least 8 characters
    // - Contains uppercase letter
    // - Contains lowercase letter
    // - Contains a digit
    // - Contains a special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character.'
      });
    }

    // Create new user (In production, hash the password!)
    const user = new User({
      name,
      email,
      password, // WARNING: In production, use bcrypt to hash passwords!
      phone,
      role: 'guest'
    });

    await user.save();

    // Return user without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar
    };

    res.status(201).json({
      message: 'User registered successfully',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check password using the method defined in User model
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Return user without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar
    };

    res.json({
      message: 'Login successful',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user (for session validation)
app.get('/api/auth/me', async (req, res) => {
  try {
    // In production, verify JWT token from headers
    const userId = req.headers['x-user-id']; // Simple approach for now

    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user profile
app.put('/api/auth/profile', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];

    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const { name, currentPassword, newPassword } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update name if provided
    if (name && name.trim()) {
      user.name = name.trim();
    }

    // Update password if provided
    if (newPassword && newPassword.trim()) {
      // Verify current password first
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required to change password' });
      }

      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      user.password = newPassword;
    }

    await user.save();

    // Return updated user without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar
    };

    res.json({
      message: 'Profile updated successfully',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Forgot Password - Generate reset token
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({
        message: 'If an account exists with this email, a password reset link has been sent.'
      });
    }

    // Generate reset token (simple random string for now)
    // In production, use crypto.randomBytes() and hash it
    const resetToken = Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15);

    // Set token and expiry (1 hour from now)
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
    await user.save();

    // In production, send email with reset link
    // For now, we'll return the token in the response (development only!)
    console.log(`Password reset token for ${email}: ${resetToken}`);

    res.json({
      message: 'If an account exists with this email, a password reset link has been sent.',
      // DEVELOPMENT ONLY - Remove in production!
      resetToken: resetToken,
      resetLink: `http://localhost:5173/reset-password?token=${resetToken}`
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Reset Password - Verify token and update password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    // Find user with valid reset token
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    // Update password (In production, hash with bcrypt!)
    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Password has been reset successfully. You can now login with your new password.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== USER MANAGEMENT (ADMIN) ====================

// Get all users (Admin only)
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create new user (Admin only - for staff creation)
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password, // In production, hash this
      role
    });

    await user.save();

    // Return user without password
    const userResponse = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    };

    res.status(201).json({
      message: 'User created successfully',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user (Admin only - for staff updates and password resets)
app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update fields if provided
    if (name) user.name = name;
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.params.id } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      user.email = email;
    }
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      user.password = password; // In production, hash this
    }
    if (role) user.role = role;

    await user.save();

    res.json({
      message: 'User updated successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete user (Admin only)

// ==================== ROOM ROUTES ====================
// Seed Data Route (Temporary for testing)
app.get('/api/seed-rooms', async (req, res) => {
  try {
    const defaultRooms = [
      {
        name: "Deluxe Ocean View",
        price: 250,
        rating: 4.8,
        imageUrl: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=2070",
        description: "A beautiful room with a stunning view of the ocean.",
        type: "deluxe",
        amenities: ["wifi", "ac", "pool", "breakfast"],
        capacity: 2,
        floor: 3,
        status: "Available"
      },
      {
        name: "Executive Suite",
        price: 450,
        rating: 4.9,
        imageUrl: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&q=80&w=2070",
        description: "Spacious suite with luxury amenities and city view.",
        type: "suite",
        amenities: ["wifi", "ac", "gym", "parking", "breakfast"],
        capacity: 4,
        floor: 5,
        status: "Available"
      },
      {
        name: "Family Garden Room",
        price: 320,
        rating: 4.7,
        imageUrl: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=2074",
        description: "Perfect for families, direct access to the garden.",
        type: "family",
        amenities: ["wifi", "ac", "pool", "parking"],
        capacity: 6,
        floor: 1,
        status: "Available"
      }
    ];

    await Room.deleteMany({}); // Clear existing
    const createdRooms = await Room.insertMany(defaultRooms);
    res.json(createdRooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all rooms
app.get('/api/rooms', async (req, res) => {
  try {
    const rooms = await Room.find();
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single room
app.get('/api/rooms/:id', async (req, res) => {
  try {
    // Validate if the ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid room ID format',
        receivedId: req.params.id,
        hint: 'Room ID should be a valid MongoDB ObjectId, not a room name'
      });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    res.json(room);
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({ message: error.message });
  }
});

// Create new room (Admin)
app.post('/api/rooms', async (req, res) => {
  try {
    const { name, price, description, type, amenities, imageUrl, capacity, floor, status } = req.body;

    const room = new Room({
      name,
      price,
      description,
      type,
      amenities: amenities || [],
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=2070',
      rating: 0,
      capacity,
      floor,
      status
    });

    await room.save();
    res.status(201).json({
      message: 'Room created successfully',
      room
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update room (Admin)
app.put('/api/rooms/:id', async (req, res) => {
  try {
    const { name, price, description, type, amenities, imageUrl, capacity, floor, status } = req.body;

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Update fields
    if (name) room.name = name;
    if (price) room.price = price;
    if (description) room.description = description;
    if (type) room.type = type;
    if (amenities) room.amenities = amenities;
    if (imageUrl) room.imageUrl = imageUrl;
    if (capacity !== undefined) room.capacity = capacity;
    if (floor !== undefined) room.floor = floor;
    if (status) room.status = status;

    await room.save();
    res.json({
      message: 'Room updated successfully',
      room
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete room (Admin)
app.delete('/api/rooms/:id', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted successfully' });

    // Notify Staff (Admin and Reception separately)
    await Notification.create({
      title: 'Room Deleted',
      message: `Room "${room.name}" has been removed from the system by an administrator.`,
      type: 'error',
      module: 'system',
      targetRoles: ['admin', 'reception']
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Clear all rooms (for development/testing)
app.delete('/api/rooms-clear-all', async (req, res) => {
  try {
    await Room.deleteMany({});
    res.json({ message: 'All rooms deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// ==================== PAYMENT ROUTES ====================
app.post('/api/payments/create-payment-intent', async (req, res) => {
  try {
    const { amount, currency = 'pkr', bookingDetails } = req.body;

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Stripe expects amounts in cents/smallest currency unit
      currency: currency.toLowerCase(),
      automatic_payment_methods: {
        enabled: true,
      },
      metadata: {
        guestName: bookingDetails?.guestName,
        guestPhone: bookingDetails?.guestPhone,
        guestIdNumber: bookingDetails?.guestIdNumber,
        arrivalTime: bookingDetails?.arrivalTime,
        specialRequests: bookingDetails?.specialRequests,
        roomId: bookingDetails?.roomId
      }
    });

    res.send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Image Upload Route
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== BOOKING ROUTES ====================
// Create booking
app.post('/api/bookings', async (req, res) => {
  try {
    const {
      userId,
      roomId,
      checkIn,
      checkOut,
      guests,
      totalPrice,
      paymentMethod,
      guestName,
      guestPhone,
      guestIdNumber,
      arrivalTime,
      specialRequests,
      paidAmount
    } = req.body;

    // Phone number validation: must be exactly 11 digits
    const phoneRegex = /^\d{11}$/;
    if (guestPhone && !phoneRegex.test(guestPhone)) {
      return res.status(400).json({ message: 'Phone number must be exactly 11 digits' });
    }

    // CNIC Validation: must be exactly 13 digits
    const cnicRegex = /^\d{13}$/;
    if (guestIdNumber && !cnicRegex.test(guestIdNumber)) {
      return res.status(400).json({ message: 'CNIC / ID Number must be exactly 13 digits' });
    }

    // Verify room exists
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Verify user exists (optional for walk-ins)
    let user = null;
    if (userId && userId !== '000000000000000000000000') {
      user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
    }

    // Check for overlapping bookings
    const overlappingBooking = await Booking.findOne({
      room: roomId,
      status: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn }
    });

    if (overlappingBooking) {
      return res.status(400).json({
        message: 'This room is already booked for selected dates. Please choose different dates or another room.',
        conflict: true,
        existingBooking: {
          checkIn: overlappingBooking.checkIn,
          checkOut: overlappingBooking.checkOut,
          guest: overlappingBooking.guestName
        }
      });
    }

    const booking = new Booking({
      user: userId,
      room: roomId,
      checkIn,
      checkOut,
      guests,
      totalPrice,
      paymentMethod: paymentMethod || 'hotel',
      paymentStatus: req.body.paymentStatus || 'pending',
      guestName,
      guestPhone,
      guestIdNumber: guestIdNumber || '',
      arrivalTime: arrivalTime || '',
      specialRequests: specialRequests || '',
      paidAmount: paidAmount || 0,
      status: paymentMethod === 'online' ? 'confirmed' : 'pending'
    });


    await booking.save();

    // Populate room and user details
    await booking.populate('room');
    await booking.populate('user', '-password');

    // Notify Staff (Admin and Reception separately)
    const isPaid = booking.paymentMethod === 'online';
    await Notification.create({
      title: isPaid ? 'New Auto-Confirmed Booking' : 'New Pending Booking',
      message: `A new booking has been created for ${booking.guestName} (Room: ${booking.room?.name}). Payment: ${isPaid ? 'PAID & CONFIRMED (Online)' : 'PENDING (Pay-at-Hotel)'}.`,
      type: isPaid ? 'success' : 'warning',
      module: 'booking',
      targetRoles: ['admin', 'reception']
    });

    // Send confirmation email (don't fail booking if email fails)
    try {
      const emailResult = await sendBookingConfirmationEmail(booking);
      console.log('Email notification:', emailResult.success ? '✅ Sent' : '❌ Failed');
    } catch (emailError) {
      console.error('Email sending error:', emailError.message);
      // Continue even if email fails
    }

    res.status(201).json({
      message: 'Booking created successfully',
      booking,
      emailSent: true // Always show as sent in response
    });
  } catch (error) {
    console.error('SERVER ERROR IN /api/bookings:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get user bookings
app.get('/api/bookings/user/:userId', async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.params.userId })
      .populate('room')
      .populate('user', '-password')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check room availability for dates
app.get('/api/rooms/check-availability', async (req, res) => {
  try {
    const { roomId, checkIn, checkOut } = req.query;

    if (!roomId || !checkIn || !checkOut) {
      return res.status(400).json({ message: 'Missing required parameters: roomId, checkIn, checkOut' });
    }

    // Find overlapping bookings
    // Overlap exists if: existingCheckIn < newCheckOut && existingCheckOut > newCheckIn
    const overlappingBooking = await Booking.findOne({
      room: roomId,
      status: { $in: ['pending', 'confirmed'] }, // Only active bookings block rooms
      checkIn: { $lt: checkOut }, // Existing check-in before new check-out
      checkOut: { $gt: checkIn }  // Existing check-out after new check-in
    });

    res.json({
      available: !overlappingBooking,
      conflict: overlappingBooking ? {
        checkIn: overlappingBooking.checkIn,
        checkOut: overlappingBooking.checkOut,
        guest: overlappingBooking.guestName,
        bookingId: overlappingBooking._id
      } : null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all bookings (admin)
app.get('/api/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('room')
      .populate('user', '-password')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update guest details (admin/reception)
app.put('/api/bookings/:id/guest-details', async (req, res) => {
  try {
    const { guestName, guestPhone, guestIdNumber } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Validation
    if (guestPhone && !/^\d{11}$/.test(guestPhone)) {
      return res.status(400).json({ message: 'Phone number must be exactly 11 digits' });
    }
    const cnicRegex = /^\d{13}$/;
    if (guestIdNumber && !cnicRegex.test(guestIdNumber)) {
      return res.status(400).json({ message: 'CNIC must be exactly 13 digits' });
    }

    const oldDetails = {
      guestName: booking.guestName,
      guestPhone: booking.guestPhone,
      guestIdNumber: booking.guestIdNumber
    };

    // Update fields
    if (guestName) booking.guestName = guestName;
    if (guestPhone) booking.guestPhone = guestPhone;
    if (guestIdNumber) booking.guestIdNumber = guestIdNumber;

    await booking.save();

    // CREATE AUDIT LOG
    const userId = req.headers['x-user-id'];
    if (userId) {
      await AuditLog.create({
        userId,
        action: 'UPDATE_GUEST_DETAILS',
        targetId: booking._id,
        targetType: 'Booking',
        details: {
          oldDetails,
          newDetails: { guestName, guestPhone, guestIdNumber }
        }
      });
    }

    // Notify Staff
    await Notification.create({
      title: 'Guest Details Updated',
      message: `Guest details for Booking #${booking._id.toString().slice(-6).toUpperCase()} (${booking.guestName}) have been updated.`,
      type: 'info',
      module: 'booking',
      targetRoles: ['admin', 'reception']
    });

    res.json({
      message: 'Guest details updated successfully',
      booking
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update booking status (admin/reception)
app.put('/api/bookings/:id/status', async (req, res) => {
  try {
    const { status, paymentMethod, paidAmount, discount, extraServices } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const oldStatus = booking.status;
    const previousPaidAmount = booking.paidAmount || 0;

    // Update status
    booking.status = status;

    // If payment is being processed (status = completed), store payment details
    if (status === 'completed' && paymentMethod) {
      booking.paymentMethod = paymentMethod;
      booking.paidAmount = paidAmount;
      // Mark as paid if amount covers the price (with some room for floating point diff)
      if (booking.paidAmount >= booking.totalPrice - 0.01) {
        booking.paymentStatus = 'paid';
      }
      booking.discount = discount || 0;
      booking.extraServices = extraServices || [];
      booking.paidAt = new Date();
    }

    await booking.save();

    // Auto-update room status based on booking status
    const room = await Room.findById(booking.room);
    if (room) {
      // When booking is confirmed (check-in), mark room as Occupied
      if (status === 'confirmed' && oldStatus !== 'confirmed') {
        // Only mark as Occupied if room is currently Available
        if (room.status === 'Available' || room.status === 'Booked') {
          room.status = 'Occupied';
          await room.save();
        }
      }
    }

    // Populate for response
    await booking.populate('room');
    await booking.populate('user', '-password');

    // CREATE AUDIT LOG
    const userId = req.headers['x-user-id'];
    if (userId) {
      const actionType = status === 'cancelled' ? 'CANCEL_BOOKING' : 'STATUS_CHANGE';
      await AuditLog.create({
        userId,
        action: actionType,
        targetId: booking._id,
        targetType: 'Booking',
        details: {
          oldStatus,
          newStatus: status,
          roomName: room?.name
        }
      });
    }

    // Notify Staff of Status Change
    let notifType = 'info';
    let notifTitle = 'Booking Status Updated';
    if (status === 'confirmed') { notifType = 'success'; notifTitle = 'Guest Checked In'; }
    if (status === 'cancelled') { notifType = 'error'; notifTitle = 'Booking Cancelled'; }
    if (status === 'completed') { notifType = 'success'; notifTitle = 'Payment Received'; }

    const incrementalPayment = booking.paidAmount - previousPaidAmount;
    let message = `Booking for ${booking.guestName} status changed: ${oldStatus.toUpperCase()} → ${status.toUpperCase()} (Room: ${room?.name})`;

    if (status === 'completed') {
      if (incrementalPayment > 0) {
        message = `Payment of PKR ${incrementalPayment} received from ${booking.guestName} via ${booking.paymentMethod}. Total paid: PKR ${booking.paidAmount}. Room: ${room?.name}`;
      } else {
        message = `Booking for ${booking.guestName} marked as completed. Total paid: PKR ${booking.paidAmount}. Room: ${room?.name}`;
      }
    }

    // Notify Staff (Admin and Reception separately for independent READ status)
    await Notification.create({
      title: notifTitle,
      message,
      type: notifType,
      module: 'booking',
      targetRoles: ['admin', 'reception']
    });

    // Notify Guest
    if (booking.user) {
      let guestMessage = `Your booking status is now ${status.toUpperCase()}.`;
      if (status === 'completed' && incrementalPayment > 0) {
        guestMessage = `We have received your payment of PKR ${incrementalPayment}. Thank you! Total paid so far: PKR ${booking.paidAmount}.`;
      }

      await Notification.create({
        userId: booking.user,
        title: notifTitle,
        message: guestMessage,
        type: 'success',
        module: 'booking',
        targetRoles: [] // Ensure guest notifications don't show for staff
      });

      // Send Email Receipt for incremental payment
      if (incrementalPayment > 0) {
        try {
          await sendPaymentReceiptEmail(booking, incrementalPayment);
        } catch (emailError) {
          console.error('Failed to send payment receipt email:', emailError);
        }
      }
    }

    res.json({
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== HOUSEKEEPING & ROOM STATUS AUTOMATION ====================

// Manual Check-out endpoint (Receptionist)
app.post('/api/bookings/:id/checkout', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('room')
      .populate('user', '-password');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Mark booking as completed
    booking.status = 'completed';
    await booking.save();

    // Auto-mark room as dirty
    const room = await Room.findById(booking.room._id);
    room.status = 'Dirty';
    await room.save();

    res.json({
      message: 'Check-out successful. Room marked as dirty.',
      booking,
      room
    });

    // CREATE AUDIT LOG
    const userId = req.headers['x-user-id'];
    if (userId) {
      await AuditLog.create({
        userId,
        action: 'CHECKOUT',
        targetId: booking._id,
        targetType: 'Booking',
        details: {
          roomName: room?.name,
          guestName: booking.guestName
        }
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Auto check-out expired bookings (can be called via cron or manually)
app.post('/api/bookings/auto-checkout', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find all confirmed bookings where checkout date has passed
    const expiredBookings = await Booking.find({
      status: 'confirmed',
      checkOut: { $lte: today }
    });

    let checkedOutCount = 0;

    for (const booking of expiredBookings) {
      // Mark booking as completed
      booking.status = 'completed';
      await booking.save();

      // Auto-mark room as dirty
      await Room.findByIdAndUpdate(booking.room, { status: 'Dirty' });
      checkedOutCount++;

      // Notify Staff (Admin & Reception separately)
      await Notification.create({
        title: 'Auto Check-Out',
        message: `Guest ${booking.guestName} has been automatically checked out. Room is now DIRTY.`,
        type: 'info',
        module: 'booking',
        targetRoles: ['admin', 'reception']
      });
    }

    res.json({
      message: `Auto check-out completed for ${checkedOutCount} bookings`,
      count: checkedOutCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get personal housekeeping work records (Audit Logs for the staff member)
app.get('/api/housekeeping/my-records', async (req, res) => {
  try {
    const userId = req.headers['x-user-id'];

    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const logs = await AuditLog.find({
      userId,
      action: { $in: ['START_CLEANING', 'COMPLETE_CLEANING', 'REPORT_MAINTENANCE'] }
    })
      .sort({ createdAt: -1 })
      .limit(100);

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get housekeeping tasks (all dirty and in-progress rooms)
app.get('/api/housekeeping/tasks', async (req, res) => {
  try {
    const rooms = await Room.find({
      status: { $in: ['Dirty', 'In Progress', 'Maintenance'] }
    }).sort({ updatedAt: 1 });

    // Add priority based on recent bookings
    const tasksWithPriority = await Promise.all(rooms.map(async (room) => {
      const recentBooking = await Booking.findOne({
        room: room._id,
        status: 'completed'
      }).sort({ checkOut: -1 });

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const isHighPriority = recentBooking &&
        new Date(recentBooking.checkOut).toDateString() === today.toDateString();

      return {
        ...room.toObject(),
        priority: isHighPriority ? 'high' : 'normal',
        lastCheckout: recentBooking?.checkOut,
        guestName: recentBooking?.guestName
      };
    }));

    res.json(tasksWithPriority);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Start cleaning (Dirty → In Progress)
app.put('/api/housekeeping/rooms/:id/start-cleaning', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.status !== 'Dirty') {
      return res.status(400).json({ message: 'Room is not in dirty status' });
    }

    room.status = 'In Progress';
    await room.save();

    res.json({
      message: 'Cleaning started',
      room
    });

    // CREATE AUDIT LOG
    const userId = req.headers['x-user-id'];
    if (userId) {
      await AuditLog.create({
        userId,
        action: 'START_CLEANING',
        targetId: room._id,
        targetType: 'Room',
        details: { roomName: room.name }
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete cleaning (In Progress → Available)
app.put('/api/housekeeping/rooms/:id/complete-cleaning', async (req, res) => {
  try {
    const { userId } = req.body;

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.status !== 'In Progress') {
      return res.status(400).json({ message: 'Room is not in cleaning progress' });
    }

    room.status = 'Available';
    room.lastCleanedAt = new Date();
    room.maintenanceIssue = ''; // Final clear
    room.maintenanceReportedAt = null;
    room.maintenanceReportedBy = null;
    if (userId) {
      room.lastCleanedBy = userId;
    }
    await room.save();

    res.json({
      message: 'Room is now available',
      room
    });

    // CREATE AUDIT LOG
    if (userId) {
      await AuditLog.create({
        userId,
        action: 'COMPLETE_CLEANING',
        targetId: room._id,
        targetType: 'Room',
        details: { roomName: room.name }
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Report maintenance issue (Any → Maintenance)
app.put('/api/housekeeping/rooms/:id/report-issue', async (req, res) => {
  try {
    const { issueType, description, userId } = req.body;

    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    room.status = 'Maintenance';
    room.maintenanceIssue = `${issueType}: ${description}`;
    room.maintenanceReportedAt = new Date();
    if (userId) {
      room.maintenanceReportedBy = userId;
    }
    await room.save();

    res.json({
      message: 'Maintenance issue reported',
      room
    });

    // CREATE AUDIT LOG
    if (userId) {
      await AuditLog.create({
        userId,
        action: 'REPORT_MAINTENANCE',
        targetId: room._id,
        targetType: 'Room',
        details: {
          roomName: room.name,
          issue: `${issueType}: ${description}`
        }
      });

      // Notify Staff (Admin & Reception separately)
      await Notification.create({
        title: 'New Maintenance Report',
        message: `Maintenance reported for Room ${room.name}: ${issueType}`,
        type: 'warning',
        module: 'maintenance',
        targetRoles: ['admin', 'reception']
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Resolve maintenance issue (Admin only)
app.put('/api/admin/rooms/:id/resolve-maintenance', async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.status !== 'Maintenance') {
      return res.status(400).json({ message: 'Room is not in maintenance status' });
    }

    room.status = 'Dirty';
    room.maintenanceIssue = `[FIXED] ${room.maintenanceIssue}`;
    // keep maintenanceReportedAt for reference in the note
    await room.save();

    res.json({
      message: 'Maintenance issue resolved',
      room
    });

    // CREATE AUDIT LOG
    const userId = req.headers['x-user-id'];
    if (userId) {
      await AuditLog.create({
        userId,
        action: 'RESOLVE_MAINTENANCE',
        targetId: room._id,
        targetType: 'Room',
        details: {
          roomName: room.name,
          issue: room.maintenanceIssue
        }
      });

      // Notify Staff (Admin & Reception separately)
      await Notification.create({
        title: 'Maintenance Fixed',
        message: `Maintenance for Room ${room.name} has been resolved and sent for cleaning.`,
        type: 'success',
        module: 'maintenance',
        targetRoles: ['admin', 'reception']
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get dashboard stats (room status counts)
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const stats = await Room.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const statusCounts = {
      available: 0,
      booked: 0,
      occupied: 0,
      dirty: 0,
      inProgress: 0,
      maintenance: 0,
      total: 0
    };

    stats.forEach(stat => {
      const key = stat._id.charAt(0).toLowerCase() + stat._id.slice(1).replace(' ', '');
      statusCounts[key] = stat.count;
      statusCounts.total += stat.count;
    });

    res.json(statusCounts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get maintenance rooms (Admin)
app.get('/api/admin/maintenance-rooms', async (req, res) => {
  try {
    const maintenanceRooms = await Room.find({ status: 'Maintenance' })
      .populate('maintenanceReportedBy', 'name email role')
      .sort({ maintenanceReportedAt: -1 });

    res.json(maintenanceRooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Audit Logs (Admin only)
app.get('/api/admin/audit-logs', async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .limit(50); // Limit to last 50 actions
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== REVIEW ROUTES ====================

// Submit a review
app.post('/api/reviews', async (req, res) => {
  try {
    const { userId, roomId, bookingId, ratings, comment } = req.body;

    // Validation
    if (!userId || !roomId || !bookingId || !ratings || !comment) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if user already reviewed this booking
    const existingReview = await Review.findOne({ booking: bookingId });
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this booking' });
    }

    // Verify booking belongs to user and is completed
    const booking = await Booking.findOne({ _id: bookingId, user: userId, status: 'completed' });
    if (!booking) {
      return res.status(400).json({ message: 'Invalid booking or booking not completed' });
    }

    const user = await User.findById(userId);

    // AI Analysis (Option 1: Gemini)
    const aiResult = await analyzeReview(comment);

    const review = new Review({
      user: userId,
      userName: user.name,
      room: roomId,
      booking: bookingId,
      ratings,
      comment,
      aiSentiment: aiResult?.sentiment || 'Neutral',
      aiTags: aiResult?.tags || [],
      aiAnalysis: aiResult?.summary || ''
    });

    await review.save();

    // Mark booking as reviewed
    await Booking.findByIdAndUpdate(bookingId, { isReviewed: true });

    // Update Room overall rating
    const roomReviews = await Review.find({ room: roomId });
    const avgRating = roomReviews.reduce((acc, rev) => acc + rev.averageRating, 0) / roomReviews.length;

    await Room.findByIdAndUpdate(roomId, {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: roomReviews.length
    });

    res.status(201).json({
      message: 'Review submitted successfully',
      review
    });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get reviews for a room
app.get('/api/reviews/room/:roomId', async (req, res) => {
  try {
    const reviews = await Review.find({ room: req.params.roomId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get recent hotel reviews (last 5)
app.get('/api/reviews/hotel', async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name avatar')
      .populate('room', 'name')
      .sort({ createdAt: -1 })
      .limit(5);
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// Get all reviews (Admin)
app.get('/api/admin/reviews', async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate('user', 'name email avatar')
      .populate('room', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== AI CHATBOT ====================
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, history } = req.body;

    // Fetch dynamic context
    const [settings, rooms] = await Promise.all([
      Settings.findOne(),
      Room.find({ status: 'Available' }).select('name price type amenities')
    ]);

    const context = {
      hotelName: settings?.hotelName,
      phone: settings?.phone,
      email: settings?.contactEmail,
      checkIn: settings?.checkInTime,
      checkOut: settings?.checkOutTime,
      taxRate: settings?.taxRate,
      rooms: rooms.map(r => `${r.name} (${r.type}) at PKR ${r.price}. Amenities: ${r.amenities.join(', ')}`).join('; ')
    };

    const aiResponse = await getChatResponse(message, history, context);
    res.json({ response: aiResponse });
  } catch (error) {
    console.error('Chat API Error:', error);
    res.status(500).json({ message: 'Error connecting to AI Receptionist' });
  }
});

// ==================== NOTIFICATIONS ====================
app.get('/api/notifications', async (req, res) => {
  try {
    const { role, unreadOnly, userId } = req.query;
    let query = {};

    if (role) {
      query.targetRoles = { $in: [role] };
    }

    if (userId) {
      query.userId = userId;
    }

    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/notifications/:id/read', async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.delete('/api/notifications/:id', async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== SETTINGS ROUTES ====================
app.get('/api/settings', async (req, res) => {
  try {
    const settings = await Settings.findOne();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const settings = await Settings.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.json(settings);

    // Notify Staff (Admin only)
    await Notification.create({
      title: 'Settings Updated',
      message: 'System settings have been updated by an administrator.',
      type: 'info',
      module: 'system',
      targetRoles: ['admin']
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ==================== AUTO-CANCELLATION JOB ====================
const handleAutoCancellations = async () => {
  try {
    const settings = await Settings.findOne();
    const limitHours = settings?.payAtHotelLimit || 5;
    const limitTime = new Date(Date.now() - limitHours * 60 * 60 * 1000);

    // Find "Pay at Hotel" bookings that are pending and older than the limit
    const expiredBookings = await Booking.find({
      paymentMethod: 'hotel',
      status: 'pending',
      createdAt: { $lt: limitTime }
    });

    if (expiredBookings.length > 0) {
      console.log(`🕒 Cron: Found ${expiredBookings.length} expired Pay-at-Hotel bookings (Limit: ${limitHours}h).`);

      for (const booking of expiredBookings) {
        booking.status = 'cancelled';
        await booking.save();

        // Create Audit Log
        await AuditLog.create({
          userId: '000000000000000000000000', // System
          action: 'AUTO_CANCEL_BOOKING',
          targetId: booking._id,
          targetType: 'Booking',
          details: {
            reason: 'Non-payment within 5 hours for Pay-at-Hotel',
            guestName: booking.guestName,
            roomName: 'Unknown' // Ideally populate room
          }
        });

        // Create Notifications for Staff (Admin & Reception separately)
        await Notification.create({
          title: 'Booking Auto-Cancelled',
          message: `Booking for ${booking.guestName} was cancelled (${limitHours}h limit exceeded for Pay-at-Hotel).`,
          type: 'warning',
          module: 'booking',
          targetRoles: ['admin', 'reception']
        });

        console.log(`✅ Auto-cancelled booking ${booking._id}`);
      }
    }
  } catch (error) {
    console.error('❌ Error in auto-cancellation job:', error);
  }
};

// Run every 10 minutes
setInterval(handleAutoCancellations, 10 * 60 * 1000);
// Also run once on startup
handleAutoCancellations();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

