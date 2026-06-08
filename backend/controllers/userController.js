import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields, USER_ROLES } from '../utils/validators.js';

export const getUsers = asyncHandler(async (req, res) => {
  const search = `%${req.query.search || ''}%`;
  const [rows] = await pool.query(
    `SELECT UserID, UserName, Role FROM Users
     WHERE UserName LIKE ? OR Role LIKE ?
     ORDER BY UserID DESC`,
    [search, search]
  );
  res.json(rows);
});

export const createUser = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['UserName', 'Password', 'Role']);
  if (error) return res.status(400).json({ message: error });
  if (!USER_ROLES.includes(req.body.Role)) return res.status(400).json({ message: 'Invalid role' });

  const hash = await bcrypt.hash(req.body.Password, 10);
  await pool.query('INSERT INTO Users (UserName, Password, Role) VALUES (?, ?, ?)', [
    req.body.UserName,
    hash,
    req.body.Role
  ]);
  res.status(201).json({ message: 'User created successfully' });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { UserName, Password, Role } = req.body;
  if (!UserName || !Role) return res.status(400).json({ message: 'UserName and Role are required' });
  if (!USER_ROLES.includes(Role)) return res.status(400).json({ message: 'Invalid role' });

  if (Password) {
    const hash = await bcrypt.hash(Password, 10);
    await pool.query('UPDATE Users SET UserName = ?, Password = ?, Role = ? WHERE UserID = ?', [
      UserName,
      hash,
      Role,
      req.params.id
    ]);
  } else {
    await pool.query('UPDATE Users SET UserName = ?, Role = ? WHERE UserID = ?', [UserName, Role, req.params.id]);
  }
  res.json({ message: 'User updated successfully' });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (Number(req.params.id) === req.session.user.UserID) {
    return res.status(400).json({ message: 'You cannot delete your own active account' });
  }
  await pool.query('DELETE FROM Users WHERE UserID = ?', [req.params.id]);
  res.json({ message: 'User deleted successfully' });
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const { UserName, CurrentPassword, NewPassword } = req.body;
  if (!UserName) return res.status(400).json({ message: 'UserName is required' });

  const [rows] = await pool.query('SELECT * FROM Users WHERE UserID = ?', [req.session.user.UserID]);
  const user = rows[0];
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (NewPassword) {
    if (!CurrentPassword) return res.status(400).json({ message: 'Current password is required' });
    const ok = await bcrypt.compare(CurrentPassword, user.Password);
    if (!ok) return res.status(401).json({ message: 'Current password is incorrect' });
    const hash = await bcrypt.hash(NewPassword, 10);
    await pool.query('UPDATE Users SET UserName = ?, Password = ? WHERE UserID = ?', [UserName, hash, req.session.user.UserID]);
  } else {
    await pool.query('UPDATE Users SET UserName = ? WHERE UserID = ?', [UserName, req.session.user.UserID]);
  }

  req.session.user.UserName = UserName;
  res.json({ message: 'Profile updated successfully', user: req.session.user });
});
