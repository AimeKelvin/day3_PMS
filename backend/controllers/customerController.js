import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireFields, CUSTOMER_STATUSES } from '../utils/validators.js';

export const getCustomers = asyncHandler(async (req, res) => {
  const search = `%${req.query.search || ''}%`;
  const status = req.query.status || '';
  const params = [search, search, search, search];
  let sql = `SELECT c.*, u.UserName FROM Customer c JOIN Users u ON c.UserID = u.UserID
             WHERE (c.FirstName LIKE ? OR c.LastName LIKE ? OR c.Email LIKE ? OR c.PhoneNumber LIKE ?)`;
  if (status) { sql += ' AND c.Status = ?'; params.push(status); }
  sql += ' ORDER BY c.CustomerID DESC';
  const [rows] = await pool.query(sql, params);
  res.json(rows);
});

export const createCustomer = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['FirstName', 'LastName', 'Email', 'PhoneNumber', 'Status']);
  if (error) return res.status(400).json({ message: error });
  if (!CUSTOMER_STATUSES.includes(req.body.Status)) return res.status(400).json({ message: 'Invalid customer status' });
  await pool.query(
    `INSERT INTO Customer (FirstName, LastName, Email, PhoneNumber, Status, UserID)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.body.FirstName, req.body.LastName, req.body.Email, req.body.PhoneNumber, req.body.Status, req.session.user.UserID]
  );
  res.status(201).json({ message: 'Customer created successfully' });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const error = requireFields(req.body, ['FirstName', 'LastName', 'Email', 'PhoneNumber', 'Status']);
  if (error) return res.status(400).json({ message: error });
  if (!CUSTOMER_STATUSES.includes(req.body.Status)) return res.status(400).json({ message: 'Invalid customer status' });
  await pool.query(
    `UPDATE Customer SET FirstName=?, LastName=?, Email=?, PhoneNumber=?, Status=? WHERE CustomerID=?`,
    [req.body.FirstName, req.body.LastName, req.body.Email, req.body.PhoneNumber, req.body.Status, req.params.id]
  );
  res.json({ message: 'Customer updated successfully' });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM Customer WHERE CustomerID = ?', [req.params.id]);
  res.json({ message: 'Customer deleted successfully' });
});
