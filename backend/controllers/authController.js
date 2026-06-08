import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields } from '../utils/validators.js';

export const login = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['UserName', 'Password']);
  if (error) return res.status(400).json({ message: error });

  const [rows] = await pool.query('SELECT * FROM Users WHERE UserName = ?', [req.body.UserName]);
  const user = rows[0];
  if (!user) return res.status(401).json({ message: 'Invalid username or password' });

  const matches = await bcrypt.compare(req.body.Password, user.Password);
  if (!matches) return res.status(401).json({ message: 'Invalid username or password' });

  req.session.user = {
    UserID: user.UserID,
    UserName: user.UserName,
    Role: user.Role
  };

  res.json({ message: 'Login successful', user: req.session.user });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.session?.user || null });
});

export const logout = asyncHandler(async (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('swiftwheels.sid');
    res.json({ message: 'Logged out successfully' });
  });
});
