const express = require('express');
const {
  register,
  login,
  logout,
  verifyToken,
  forgotPassword,
  resetPassword,
  updateUser,
  getAllUsers,
  getUserById,
  saveUserPermissions,
  createUser,

} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.put('/update/:id', updateUser)
router.get('/', protect, getAllUsers);
router.get('/:id', protect, getUserById); 
router.post('/login', login);
router.post('/logout', protect, logout);
router.post('/verify-token', protect, verifyToken);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);
router.put('/set-permissions/:id', saveUserPermissions);
router.post('/create', protect, createUser);

module.exports = router;