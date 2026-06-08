import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields, VEHICLE_STATUSES } from '../utils/validators.js';

export const getVehicles = asyncHandler(async (req, res) => {
  const search = `%${req.query.search || ''}%`;
  const status = req.query.status || '';
  const params = [search, search, search, search];
  let sql = `SELECT v.*, u.UserName FROM Vehicle v JOIN Users u ON v.UserID = u.UserID
             WHERE (v.Plate_Number LIKE ? OR v.Brand LIKE ? OR v.Model LIKE ? OR v.Vehicle_Type LIKE ?)`;
  if (status) { sql += ' AND v.Status = ?'; params.push(status); }
  sql += ' ORDER BY v.Brand ASC, v.Model ASC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

export const createVehicle = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['Plate_Number', 'Brand', 'Model', 'Year', 'Vehicle_Type', 'Purchase_Price', 'Status']);
  if (error) return res.status(400).json({ message: error });
  if (!VEHICLE_STATUSES.includes(req.body.Status)) return res.status(400).json({ message: 'Invalid vehicle status' });
  await pool.query(
    `INSERT INTO Vehicle (Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status, UserID)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.body.Plate_Number, req.body.Brand, req.body.Model, req.body.Year, req.body.Vehicle_Type, req.body.Purchase_Price, req.body.Status, req.session.user.UserID]
  );
  res.status(201).json({ message: 'Vehicle created successfully' });
});

export const updateVehicle = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['Brand', 'Model', 'Year', 'Vehicle_Type', 'Purchase_Price', 'Status']);
  if (error) return res.status(400).json({ message: error });
  if (!VEHICLE_STATUSES.includes(req.body.Status)) return res.status(400).json({ message: 'Invalid vehicle status' });
  await pool.query(
    `UPDATE Vehicle SET Brand=?, Model=?, Year=?, Vehicle_Type=?, Purchase_Price=?, Status=? WHERE Plate_Number=?`,
    [req.body.Brand, req.body.Model, req.body.Year, req.body.Vehicle_Type, req.body.Purchase_Price, req.body.Status, req.params.plate]
  );
  res.json({ message: 'Vehicle updated successfully' });
});

export const deleteVehicle = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM Vehicle WHERE Plate_Number = ?', [req.params.plate]);
  res.json({ message: 'Vehicle deleted successfully' });
});
