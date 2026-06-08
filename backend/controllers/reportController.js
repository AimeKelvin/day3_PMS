import PDFDocument from 'pdfkit';
import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function buildReportQuery(query) {
  const search = `%${query.search || ''}%`;
  const params = [search, search, search, search, search];
  let sql = `
    SELECT
      CONCAT(c.FirstName, ' ', c.LastName) AS CustomerFullName,
      c.Status AS CustomerStatus,
      v.Brand AS VehicleBrand,
      v.Model AS VehicleModel,
      p.Title AS PromotionTitle,
      p.Discount_Value AS DiscountValue,
      p.Status AS PromotionStatus,
      pv.Performance AS Performance
    FROM Customer c
    CROSS JOIN Promotion_Vehicle pv
    JOIN Promotion p ON pv.PromotionID = p.PromotionID
    JOIN Vehicle v ON pv.Plate_Number = v.Plate_Number
    WHERE (
      c.FirstName LIKE ? OR c.LastName LIKE ? OR v.Brand LIKE ? OR v.Model LIKE ? OR p.Title LIKE ?
    )`;

  if (query.customerStatus) {
    sql += ' AND c.Status = ?';
    params.push(query.customerStatus);
  }
  if (query.promotionStatus) {
    sql += ' AND p.Status = ?';
    params.push(query.promotionStatus);
  }
  sql += ' ORDER BY c.FirstName ASC, p.Title ASC, v.Brand ASC';
  return { sql, params };
}

export const getMarketingReport = asyncHandler(async (req, res) => {
  const { sql, params } = buildReportQuery(req.query);
  const [rows] = await pool.query(sql, params);
  res.json({
    rows,
    summary: {
      totalOpportunities: rows.length,
      uniqueCustomers: new Set(rows.map((r) => r.CustomerFullName)).size,
      uniquePromotions: new Set(rows.map((r) => r.PromotionTitle)).size,
      uniqueVehicles: new Set(rows.map((r) => `${r.VehicleBrand} ${r.VehicleModel}`)).size
    }
  });
});

export const exportMarketingReportCsv = asyncHandler(async (req, res) => {
  const { sql, params } = buildReportQuery(req.query);
  const [rows] = await pool.query(sql, params);
  const header = ['Customer Full Name', 'Vehicle Brand', 'Vehicle Model', 'Promotion Title', 'Discount Value', 'Performance'];
  const csvRows = rows.map((r) => [
    r.CustomerFullName,
    r.VehicleBrand,
    r.VehicleModel,
    r.PromotionTitle,
    r.DiscountValue,
    r.Performance
  ].map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
  const csv = [header.join(','), ...csvRows].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="swiftwheels-marketing-report.csv"');
  res.send(csv);
});

export const exportMarketingReportPdf = asyncHandler(async (req, res) => {
  const { sql, params } = buildReportQuery(req.query);
  const [rows] = await pool.query(sql, params);

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="swiftwheels-marketing-report.pdf"');

  const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
  doc.pipe(res);
  doc.fontSize(18).text('SwiftWheels Enterprise Marketing Opportunities Report', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).text(`Generated: ${new Date().toLocaleString()}`);
  doc.text(`Total opportunities: ${rows.length}`);
  doc.moveDown();

  const columns = [40, 190, 300, 410, 560, 650];
  const headers = ['Customer', 'Brand', 'Model', 'Promotion', 'Discount', 'Performance'];
  doc.fontSize(9).font('Helvetica-Bold');
  headers.forEach((h, i) => doc.text(h, columns[i], doc.y, { width: 130 }));
  doc.moveDown();
  doc.font('Helvetica');

  rows.forEach((r) => {
    if (doc.y > 520) doc.addPage();
    const y = doc.y;
    doc.text(r.CustomerFullName, columns[0], y, { width: 140 });
    doc.text(r.VehicleBrand, columns[1], y, { width: 100 });
    doc.text(r.VehicleModel, columns[2], y, { width: 100 });
    doc.text(r.PromotionTitle, columns[3], y, { width: 140 });
    doc.text(String(r.DiscountValue), columns[4], y, { width: 80 });
    doc.text(r.Performance, columns[5], y, { width: 120 });
    doc.moveDown(0.8);
  });

  doc.end();
});
