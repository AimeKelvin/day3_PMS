import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [[vehicles]] = await pool.query('SELECT COUNT(*) AS total FROM Vehicle');
  const [[customers]] = await pool.query('SELECT COUNT(*) AS total FROM Customer');
  const [[promotions]] = await pool.query('SELECT COUNT(*) AS total FROM Promotion');
  const [[links]] = await pool.query('SELECT COUNT(*) AS total FROM Promotion_Vehicle');
  const [[activePromotions]] = await pool.query("SELECT COUNT(*) AS total FROM Promotion WHERE Status = 'Active'");
  const [[availableVehicles]] = await pool.query("SELECT COUNT(*) AS total FROM Vehicle WHERE Status = 'Available'");
  const [[activeCustomers]] = await pool.query("SELECT COUNT(*) AS total FROM Customer WHERE Status = 'Active'");

  res.json({
    vehicles: vehicles.total,
    customers: customers.total,
    promotions: promotions.total,
    promotionLinks: links.total,
    activePromotions: activePromotions.total,
    availableVehicles: availableVehicles.total,
    activeCustomers: activeCustomers.total
  });
});
