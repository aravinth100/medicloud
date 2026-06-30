import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import { sendNotification } from '../utils/sendNotification.js';

// @desc    Create a new appointment
// @route   POST /api/appointments
// @access  Private/Patient
export const createAppointment = async (req, res, next) => {
  try {
    const { doctorId, appointmentDate, appointmentTime, symptoms, notes } = req.body;
    const patientId = req.user.id;

    // Check if doctor exists and is indeed a doctor
    const doctor = await User.findOne({ _id: doctorId, role: 'doctor' });
    if (!doctor) {
      res.statusCode = 404;
      throw new Error('Doctor not found');
    }

    const appointment = await Appointment.create({
      patientId,
      doctorId,
      appointmentDate,
      appointmentTime,
      symptoms,
      notes,
    });

    const io = req.app.get('socketio');
    const patientName = `${req.user.firstName} ${req.user.lastName}`;

    // Send notification to the doctor
    await sendNotification(io, {
      userId: doctorId,
      title: 'New Appointment Booking',
      message: `${patientName} has booked an appointment for ${new Date(appointmentDate).toLocaleDateString()} at ${appointmentTime}.`,
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments for the logged-in user (Patient or Doctor)
// @route   GET /api/appointments
// @access  Private
export const getAppointments = async (req, res, next) => {
  try {
    let appointments;

    if (req.user.role === 'patient') {
      appointments = await Appointment.find({ patientId: req.user.id })
        .populate('doctorId', 'firstName lastName specialization profileImage phone')
        .sort({ appointmentDate: 1, appointmentTime: 1 });
    } else {
      appointments = await Appointment.find({ doctorId: req.user.id })
        .populate('patientId', 'firstName lastName profileImage phone email')
        .sort({ appointmentDate: 1, appointmentTime: 1 });
    }

    res.json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointment details by ID
// @route   GET /api/appointments/:id
// @access  Private
export const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'firstName lastName profileImage phone email')
      .populate('doctorId', 'firstName lastName specialization profileImage phone email');

    if (!appointment) {
      res.statusCode = 404;
      throw new Error('Appointment not found');
    }

    // Verify authorized user (must be the patient or doctor in the booking)
    const isPatient = appointment.patientId._id.toString() === req.user.id;
    const isDoctor = appointment.doctorId._id.toString() === req.user.id;

    if (!isPatient && !isDoctor) {
      res.statusCode = 403;
      throw new Error('Not authorized to view this appointment');
    }

    res.json({
      success: true,
      data: appointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status (confirm, complete, cancel, reschedule)
// @route   PUT /api/appointments/:id/status
// @access  Private
export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status, notes, appointmentDate, appointmentTime } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      res.statusCode = 404;
      throw new Error('Appointment not found');
    }

    // Auth check
    const isPatient = appointment.patientId.toString() === req.user.id;
    const isDoctor = appointment.doctorId.toString() === req.user.id;

    if (!isPatient && !isDoctor) {
      res.statusCode = 403;
      throw new Error('Not authorized to update this appointment');
    }

    // Validate rules: Patient can only cancel or reschedule. Doctor can confirm, complete, cancel.
    if (req.user.role === 'patient' && status && !['cancelled'].includes(status)) {
      res.statusCode = 400;
      throw new Error('Patients can only cancel appointments. Use rescheduling options for changing dates.');
    }

    if (status) {
      appointment.status = status;
    }

    if (notes !== undefined) {
      appointment.notes = notes;
    }

    // Handling rescheduling
    let isRescheduled = false;
    if (appointmentDate && appointmentTime) {
      appointment.appointmentDate = appointmentDate;
      appointment.appointmentTime = appointmentTime;
      isRescheduled = true;
    }

    const updatedAppointment = await appointment.save();
    const io = req.app.get('socketio');

    // Send notifications to the counterparty
    const userToNotify = req.user.role === 'patient' ? appointment.doctorId : appointment.patientId;
    const actorName = `${req.user.firstName} ${req.user.lastName}`;
    
    let notifyTitle = `Appointment Status Updated`;
    let notifyMessage = `Your appointment has been marked as ${status} by ${actorName}.`;

    if (isRescheduled) {
      notifyTitle = `Appointment Rescheduled`;
      notifyMessage = `${actorName} rescheduled the appointment to ${new Date(appointmentDate).toLocaleDateString()} at ${appointmentTime}.`;
    }

    await sendNotification(io, {
      userId: userToNotify,
      title: notifyTitle,
      message: notifyMessage,
    });

    res.json({
      success: true,
      message: 'Appointment status updated successfully',
      data: updatedAppointment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete appointment (Doctors / Patients can delete cancelled ones, or cancel it)
// @route   DELETE /api/appointments/:id
// @access  Private
export const deleteAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      res.statusCode = 404;
      throw new Error('Appointment not found');
    }

    const isPatient = appointment.patientId.toString() === req.user.id;
    const isDoctor = appointment.doctorId.toString() === req.user.id;

    if (!isPatient && !isDoctor) {
      res.statusCode = 403;
      throw new Error('Not authorized to remove this appointment');
    }

    await appointment.deleteOne();

    res.json({
      success: true,
      message: 'Appointment deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
