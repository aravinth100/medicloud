import User from '../models/User.js';

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (user) {
      res.json({
        success: true,
        data: user,
      });
    } else {
      res.statusCode = 404;
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      res.statusCode = 404;
      throw new Error('User not found');
    }

    user.firstName = req.body.firstName || user.firstName;
    user.lastName = req.body.lastName || user.lastName;
    user.phone = req.body.phone || user.phone;

    if (user.role === 'doctor') {
      user.specialization = req.body.specialization || user.specialization;
      user.experience = req.body.experience !== undefined ? req.body.experience : user.experience;
      user.bio = req.body.bio || user.bio;
      user.consultationFee = req.body.consultationFee !== undefined ? req.body.consultationFee : user.consultationFee;
      
      if (req.body.availability) {
        user.availability = {
          workingDays: req.body.availability.workingDays || user.availability.workingDays,
          startTime: req.body.availability.startTime || user.availability.startTime,
          endTime: req.body.availability.endTime || user.availability.endTime,
          isAvailable: req.body.availability.isAvailable !== undefined ? req.body.availability.isAvailable : user.availability.isAvailable,
        };
      }
    }

    const updatedUser = await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload profile image
// @route   POST /api/users/profile-image
// @access  Private
export const uploadProfileImage = async (req, res, next) => {
  try {
    if (!req.file) {
      res.statusCode = 400;
      throw new Error('Please upload an image file');
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      res.statusCode = 404;
      throw new Error('User not found');
    }

    // Save relative URL path
    const fileUrl = `/uploads/profile/${req.file.filename}`;
    user.profileImage = fileUrl;
    await user.save();

    res.json({
      success: true,
      message: 'Profile image uploaded successfully',
      profileImage: fileUrl,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change password
// @route   PUT /api/users/change-password
// @access  Private
export const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user.id).select('+password');

    if (!user) {
      res.statusCode = 404;
      throw new Error('User not found');
    }

    const isMatch = await user.matchPassword(oldPassword);
    if (!isMatch) {
      res.statusCode = 400;
      throw new Error('Incorrect current password');
    }

    user.password = newPassword;
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    next(error);
  }
};
