import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields } from '../utils/validators.js';

export const getPromotionVehicles = asyncHandler(async (req, res) => {
  const search = `%${req.query.search || ''}%`;
  const [rows] = await pool.query(
    `SELECT pv.*, p.Title, p.Status AS PromotionStatus, v.Brand, v.Model, v.Vehicle_Type
     FROM Promotion_Vehicle pv
     JOIN Promotion p ON pv.PromotionID = p.PromotionID
     JOIN Vehicle v ON pv.Plate_Number = v.Plate_Number
     WHERE p.Title LIKE ? OR v.Plate_Number LIKE ? OR v.Brand LIKE ? OR v.Model LIKE ? OR pv.Performance LIKE ?
     ORDER BY pv.PromotionVehicleID DESC`,
    [search, search, search, search, search]
  );
  res.json(rows);
});

export const createPromotionVehicle = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['PromotionID', 'Plate_Number', 'Performance']);
  if (error) return res.status(400).json({ message: error });
  await pool.query(
    'INSERT INTO Promotion_Vehicle (PromotionID, Plate_Number, Performance) VALUES (?, ?, ?)',
    [req.body.PromotionID, req.body.Plate_Number, req.body.Performance]
  );
  res.status(201).json({ message: 'Promotion assigned to vehicle successfully' });
});

export const updatePromotionVehicle = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['PromotionID', 'Plate_Number', 'Performance']);
  if (error) return res.status(400).json({ message: error });
  await pool.query(
    `UPDATE Promotion_Vehicle SET PromotionID=?, Plate_Number=?, Performance=? WHERE PromotionVehicleID=?`,
    [req.body.PromotionID, req.body.Plate_Number, req.body.Performance, req.params.id]
  );
  res.json({ message: 'Promotion vehicle link updated successfully' });
});

export const deletePromotionVehicle = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM Promotion_Vehicle WHERE PromotionVehicleID = ?', [req.params.id]);
  res.json({ message: 'Promotion vehicle link deleted successfully' });
});
