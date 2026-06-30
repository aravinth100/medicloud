import Prescription from '../models/Prescription.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import { sendNotification } from '../utils/sendNotification.js';

// @desc    Create new prescription (Doctor only)
// @route   POST /api/prescriptions
// @access  Private/Doctor
export const createPrescription = async (req, res, next) => {
  try {
    const { patientId, appointmentId, medicines, notes } = req.body;
    const doctorId = req.user.id;

    // Check if patient exists
    const patient = await User.findOne({ _id: patientId, role: 'patient' });
    if (!patient) {
      res.statusCode = 404;
      throw new Error('Patient not found');
    }

    if (!medicines || medicines.length === 0) {
      res.statusCode = 400;
      throw new Error('Please add at least one medicine');
    }

    const prescription = await Prescription.create({
      doctorId,
      patientId,
      appointmentId,
      medicines,
      notes,
    });

    // If appointmentId exists, mark appointment status as 'completed'
    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, { status: 'completed' });
    }

    const io = req.app.get('socketio');
    const doctorName = `Dr. ${req.user.firstName} ${req.user.lastName}`;

    await sendNotification(io, {
      userId: patientId,
      title: 'New Prescription Received',
      message: `${doctorName} has added a new prescription for you.`,
    });

    res.status(201).json({
      success: true,
      message: 'Prescription created successfully',
      data: prescription,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prescriptions (all for Patient or Doctor)
// @route   GET /api/prescriptions
// @access  Private
export const getPrescriptions = async (req, res, next) => {
  try {
    let prescriptions;

    if (req.user.role === 'patient') {
      prescriptions = await Prescription.find({ patientId: req.user.id })
        .populate('doctorId', 'firstName lastName specialization contactNumber bio')
        .sort({ createdAt: -1 });
    } else {
      // Doctor can query all or filter by patientId
      const { patientId } = req.query;
      const query = { doctorId: req.user.id };
      if (patientId) {
        query.patientId = patientId;
      }
      prescriptions = await Prescription.find(query)
        .populate('patientId', 'firstName lastName email phone profileImage')
        .sort({ createdAt: -1 });
    }

    res.json({
      success: true,
      count: prescriptions.length,
      data: prescriptions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get prescription by ID
// @route   GET /api/prescriptions/:id
// @access  Private
export const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone profileImage')
      .populate('doctorId', 'firstName lastName specialization availability');

    if (!prescription) {
      res.statusCode = 404;
      throw new Error('Prescription not found');
    }

    // Verify authorized user
    const isPatient = prescription.patientId._id.toString() === req.user.id;
    const isDoctor = prescription.doctorId._id.toString() === req.user.id;

    if (!isPatient && !isDoctor) {
      res.statusCode = 403;
      throw new Error('Not authorized to access this prescription');
    }

    res.json({
      success: true,
      data: prescription,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download Prescription details as simulated text/JSON format (client generates PDF)
// @route   GET /api/prescriptions/:id/download
// @access  Private
export const downloadPrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone')
      .populate('doctorId', 'firstName lastName specialization');

    if (!prescription) {
      res.statusCode = 404;
      throw new Error('Prescription not found');
    }

    res.json({
      success: true,
      prescription,
    });
  } catch (error) {
    next(error);
  }
};
