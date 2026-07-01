import User from '../models/User.js';
import generateToken from '../utils/generateToken.js';
import jwt from 'jsonwebtoken';

// @desc    Register a new user (Patient or Doctor)
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  try {
    console.log("📥 Registration - Incoming Request Body:", req.body);
    const { firstName, lastName, email, password, role, phone, specialization, experience, bio, consultationFee } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
      console.warn(`⚠️ Registration - User already exists: ${email}`);
      res.statusCode = 400;
      throw new Error('User already exists');
    }

    // Prepare fields
    const userData = {
      firstName,
      lastName,
      email,
      password,
      role,
      phone,
    };

    if (role === 'doctor') {
      userData.specialization = specialization || 'General Medicine';
      userData.experience = experience || 0;
      userData.bio = bio || '';
      userData.consultationFee = consultationFee || 500;
    }

    console.log("💾 Registration - Creating user with data:", userData);
    const user = await User.create(userData);

    if (user) {
      console.log("===== USER SAVED =====");
      console.log(user);

      const totalUsers = await User.countDocuments();
      console.log("Total Users:", totalUsers);

      const latestUsers = await User.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("-password");

      // Format array of Mongoose objects for console.table
      const tableData = latestUsers.map(u => ({
        _id: u._id.toString(),
        name: `${u.firstName} ${u.lastName}`,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt
      }));
      console.table(tableData);

      res.status(201).json({
        success: true,
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.statusCode = 400;
      throw new Error('Invalid user data');
    }
  } catch (error) {
    console.error("❌ Registration - Error occurred during save:", error.message);
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        profileImage: user.profileImage,
        token: generateToken(user._id, user.role),
      });
    } else {
      res.statusCode = 401;
      throw new Error('Invalid email or password');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Public
export const logoutUser = async (req, res) => {
  res.json({ success: true, message: 'Successfully logged out' });
};

// @desc    Forgot Password simulation
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      res.statusCode = 404;
      throw new Error('User not found with that email');
    }

    // Simulate sending email by returning the reset token in response
    const resetToken = generateToken(user._id, user.role);

    res.json({
      success: true,
      message: 'Password reset code generated. Use the token provided to reset your password.',
      resetToken,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset Password
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res, next) => {
  try {
    const { password, token } = req.body;

    if (!token) {
      res.statusCode = 400;
      throw new Error('Verification token is required');
    }

    // Decode token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      res.statusCode = 404;
      throw new Error('User not found');
    }

    user.password = password;
    await user.save();

    res.json({
      success: true,
      message: 'Password reset successful',
    });
  } catch (error) {
    next(error);
  }
};
