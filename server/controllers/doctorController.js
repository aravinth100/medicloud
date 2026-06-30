import User from '../models/User.js';

// @desc    Get all doctors with optional specialization/name filtering
// @route   GET /api/doctors
// @access  Private
export const getDoctors = async (req, res, next) => {
  try {
    const { search, specialization } = req.query;
    let query = { role: 'doctor' };

    if (specialization) {
      query.specialization = { $regex: specialization, $options: 'i' };
    }

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
      ];
    }

    const doctors = await User.find(query).select('-password');
    res.json({
      success: true,
      count: doctors.length,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Private
export const getDoctorById = async (req, res, next) => {
  try {
    const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' }).select('-password');
    if (!doctor) {
      res.statusCode = 404;
      throw new Error('Doctor not found');
    }
    res.json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update doctor availability (Doctor only)
// @route   PUT /api/doctors/availability
// @access  Private/Doctor
export const updateAvailability = async (req, res, next) => {
  try {
    const { workingDays, startTime, endTime, isAvailable } = req.body;

    const doctor = await User.findById(req.user.id);
    if (!doctor || doctor.role !== 'doctor') {
      res.statusCode = 403;
      throw new Error('Unauthorized');
    }

    doctor.availability = {
      workingDays: workingDays || doctor.availability.workingDays,
      startTime: startTime || doctor.availability.startTime,
      endTime: endTime || doctor.availability.endTime,
      isAvailable: isAvailable !== undefined ? isAvailable : doctor.availability.isAvailable,
    };

    const updatedDoctor = await doctor.save();
    res.json({
      success: true,
      message: 'Availability updated successfully',
      data: updatedDoctor.availability,
    });
  } catch (error) {
    next(error);
  }
};
