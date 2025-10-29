const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/asyncHandler');
const sendEmail = require('../utils/sendEmail');
const mongoose = require('mongoose');

// @desc    Get all users
// @route   POST /api/auth/
// @access  Public
exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find();

  if (!users) {
    return next(new ErrorResponse('No users found', 404));
  }

  res.status(200).json({
    success: true,
    data: users
  });
});

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
// exports.getUserById = asyncHandler(async (req, res, next) => {
//   const user = await User.findById(req.params.id);

//   if (!user) {
//     return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
//   }
  
//   res.status(200).json({
//     success: true,
//     data: user
//   });
// });

exports.getUserById = asyncHandler(async (req, res, next) => {
  // Validate the ID format first
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return next(new ErrorResponse(`Invalid user ID format`, 400));
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }
  
  res.status(200).json({
    success: true,
    data: user
  });
});

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, avatar, department, assignedSites, contactNumber, nic, address } = req.body;


  // Validate input
  if (!name || !email || !password) {
    return next(new ErrorResponse('Please provide name, email and password', 400));
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ErrorResponse('User already exists with this email', 400));
  }

  // Validate role if provided
  if (role && !['super_admin',
  'admin',
  'sales_executive',
  'sales_manager',
  'assistant_sales_manager',
    'recovery_officer',
    'accountant',
    'customer',
    'legal_officer',
    'assistant_accountant',
    'development_officer',].includes(role)) {
    return next(new ErrorResponse('Invalid role specified', 400));
  }

  // Create user (password will be hashed automatically via the User model pre-save hook)
  const user = await User.create({
    name,
    email,
    password,
    role: role || 'N/A', 
    avatar: avatar || '',
    department: department,
    assignedSites: assignedSites || 'N/A',
    contactNumber: contactNumber,
    nic: nic || '',
    address: address || '',
    logged_before: false,
    mustChangePassword: true // Force password change on first login
  });

  // Generate JWT token
  const token = user.getSignedJwtToken();

  res.status(201).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      department: user.department,
      position: user.position,
      joinDate: user.joinDate,
      lastActive: user.lastActive,
      assignedSites: user.assignedSites,
      contactNumber: user.contactNumber,
      nic: user.nic,
      address: user.address,
      permissions: user.permissions,
      logged_before: user.logged_before,
      mustChangePassword: user.mustChangePassword
    }
  });
});

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Validate email & password
  if (!email || !password) {
    return next(new ErrorResponse('Please provide email and password', 400));
  }

  // Check for user
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    return next(new ErrorResponse('Invalid credentials', 401));
  }

  const isFirstLogin = user.logged_before===false;

  if (isFirstLogin) {
    user.logged_before = true;
    await user.save();
  }
  
  const token = user.getSignedJwtToken();

  res.status(200).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      department: user.department,
      position: user.position,
      joinDate: user.joinDate,
      lastActive: user.lastActive,
      assignedSites: user.assignedSites,
      contactNumber: user.contactNumber,
      permissions: user.permissions,
      logged_before: isFirstLogin ? false : true,
      mustChangePassword: user.mustChangePassword
    }
  });
});

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
exports.logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get current logged in user
// @route   POST /api/auth/verify-token
// @access  Private
exports.verifyToken = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    valid: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      permissions: user.permissions,
      logged_before: user.logged_before,
      mustChangePassword: user.mustChangePassword
    }
  });
});

// @desc    Forgot password
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = asyncHandler(async (req, res, next) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    return next(new ErrorResponse('No user with that email', 404));
  }

  // Get reset token
  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  // Create reset URL
  const resetUrl = `${req.protocol}://${req.get(
    'host'
  )}/api/auth/reset-password/${resetToken}`;

  const message = `You are receiving this email because you (or someone else) has requested a password reset. Please make a PUT request to: \n\n ${resetUrl}`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Password reset token',
      message
    });

    res.status(200).json({ success: true, message: 'Email sent' });
  } catch (err) {
    console.error(err);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    return next(new ErrorResponse('Email could not be sent', 500));
  }
});

// @desc    Reset password
// Reset password (via email + new password)
// @route   PUT /api/auth/reset-password
// @access  Public (or protected if you want only logged-in users)
exports.resetPassword = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorResponse("Please provide email and new password", 400));
  }

  const user = await User.findOne({ email });
  if (!user) return next(new ErrorResponse("User not found with this email", 404));

  // Set new password
  user.password = password;
  user.mustChangePassword = false;   // clear force-change flag
  await user.save();

  // Create token
  const token = user.getSignedJwtToken();

  res.status(200).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      permissions: user.permissions,
      logged_before: user.logged_before
    }
  });
});

// @desc    Update user
// @route   PUT /api/auth/update/:id
// @access  Public
exports.updateUser = asyncHandler(async(req, res, next) => {
  let user = await User.findById(req.params.id);
  
  console.log(user)

  if (!user) {
     return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
  }

  if (req.body.name) user.name = req.body.name
  if (req.body.role) user.role = req.body.role
  if (req.body.avatar) user.avatar = req.body.avatar
  if (req.body.lastActive) user.lastActive = req.body.lastActive
  if (req.body.assignedSite) user.assignedSite = req.body.assignedSite
  if (req.body.contactNumber) user.contactNumber = req.body.contactNumber
  if (req.body.nic) user.nic = req.body.nic
  if (req.body.teamId) {
    user.teamId = req.body.teamId;
    
    const team = await mongoose.model('Team').findById(req.body.teamId);
    if (team && team.assignedSiteId) {
      user.assignedSite = team.assignedSiteId.toString();
    }
  }
  if (req.body.birthdate) user.birthdate = req.body.birthdate
  if (req.body.address) user.address = req.body.address
  if (req.body.bio) user.bio = req.body.bio

   // User settings ---
   if (req.body.settings && typeof req.body.settings === 'object') {
    const { theme, language, notifications } = req.body.settings;

    if (theme && ['light', 'dark', 'system'].includes(theme))
      user.settings.theme = theme;

    if (language) user.settings.language = language;

    if (notifications && typeof notifications === 'object') {
      user.settings.notifications = {
        ...user.settings.notifications,
        ...notifications,
      };
    }
  }
  try {
    const updatedUser = await user.save();
    res.status(200).json({
      success: true,
      data: updatedUser
    })
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return next(new ErrorResponse(messages.join(', '), 400));
    }
    next(error);
  }
}
);
exports.saveUserPermissions = asyncHandler(async (req, res, next) => {
  const { userId, permissions, role } = req.body;

  if (!userId) {
    return next(new ErrorResponse('Please provide userId', 400));
  }

  const user = await User.findById(userId);

  if (!user) {
    return next(new ErrorResponse(`User not found with id of ${userId}`, 404));
  }

  // Update permissions if provided
  if (permissions && typeof permissions === "object") {
    user.permissions = permissions;
  }

  // Update role if provided
  if (role) {
    user.role = role;
  }

  await user.save();

  res.status(200).json({
    success: true,
    data: user,
  });
});

exports.createUser = asyncHandler(async (req, res, next) => {
  const { name, email, password, role, avatar, department, position, contactNumber, nic, address } = req.body;

  // Validate input
  if (!name || !email || !password) {
    return next(new ErrorResponse('Please provide name, email and password', 400));
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new ErrorResponse('User already exists with this email', 400));
  }

  // Validate role
  const allowedRoles = [
    'super_admin',
    'admin',
    'sales_executive',
    'sales_manager',
    'assistant_sales_manager',
      'recovery_officer',
      'accountant',
      'customer',
      'legal_officer',
      'assistant_accountant',
      'development_officer',
  ];
  if (role && !allowedRoles.includes(role)) {
    return next(new ErrorResponse('Invalid role specified', 400));
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password, // hashed in User schema pre-save hook
    role: role || 'sales_executive',
    avatar: avatar || '/avatars/default.png',
    department: department || '',
    position: position || '',
    contactNumber: contactNumber || '',
    nic: nic || '',
    address: address || '',
  });

  res.status(201).json({
    success: true,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      department: user.department,
      position: user.position,
      contactNumber: user.contactNumber,
      nic: user.nic,
      address: user.address,
      joinDate: user.joinDate,
    },
  });
});