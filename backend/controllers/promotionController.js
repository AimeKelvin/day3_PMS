import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields, DISCOUNT_TYPES, PROMOTION_STATUSES } from '../utils/validators.js';

export const getPromotions = asyncHandler(async (req, res) => {
  const search = `%${req.query.search || ''}%`;
  const status = req.query.status || '';
  const params = [search, search, search];
  let sql = `SELECT p.*, u.UserName FROM Promotion p JOIN Users u ON p.UserID = u.UserID
             WHERE (p.Title LIKE ? OR p.Description LIKE ? OR p.Discount_Type LIKE ?)`;
  if (status) { sql += ' AND p.Status = ?'; params.push(status); }
  sql += ' ORDER BY p.PromotionID DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

export const createPromotion = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['Title', 'Discount_Type', 'Discount_Value', 'Start_Date', 'End_Date', 'Status']);
  if (error) return res.status(400).json({ message: error });
  if (!DISCOUNT_TYPES.includes(req.body.Discount_Type)) return res.status(400).json({ message: 'Invalid discount type' });
  if (!PROMOTION_STATUSES.includes(req.body.Status)) return res.status(400).json({ message: 'Invalid promotion status' });
  await pool.query(
    `INSERT INTO Promotion (Title, Description, Discount_Type, Discount_Value, Start_Date, End_Date, Status, UserID)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.body.Title, req.body.Description || '', req.body.Discount_Type, req.body.Discount_Value, req.body.Start_Date, req.body.End_Date, req.body.Status, req.session.user.UserID]
  );
  res.status(201).json({ message: 'Promotion created successfully' });
});

export const updatePromotion = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['Title', 'Discount_Type', 'Discount_Value', 'Start_Date', 'End_Date', 'Status']);
  if (error) return res.status(400).json({ message: error });
  if (!DISCOUNT_TYPES.includes(req.body.Discount_Type)) return res.status(400).json({ message: 'Invalid discount type' });
  if (!PROMOTION_STATUSES.includes(req.body.Status)) return res.status(400).json({ message: 'Invalid promotion status' });
  await pool.query(
    `UPDATE Promotion SET Title=?, Description=?, Discount_Type=?, Discount_Value=?, Start_Date=?, End_Date=?, Status=? WHERE PromotionID=?`,
    [req.body.Title, req.body.Description || '', req.body.Discount_Type, req.body.Discount_Value, req.body.Start_Date, req.body.End_Date, req.body.Status, req.params.id]
  );
  res.json({ message: 'Promotion updated successfully' });
});

export const deletePromotion = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM Promotion WHERE PromotionID = ?', [req.params.id]);
  res.json({ message: 'Promotion deleted successfully' });
});
