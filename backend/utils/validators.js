export function requireFields(body, fields) {
  for (const field of fields) {
    if (body[field] === undefined || body[field] === null || body[field] === '') {
      return `${field} is required`;
    }
  }
  return null;
}

export function isAllowed(value, allowed) {
  return allowed.includes(value);
}

export const CUSTOMER_STATUSES = ['Active', 'Inactive', 'Blocked'];
export const VEHICLE_STATUSES = ['Available', 'Sold', 'Rented', 'Maintenance', 'Unavailable'];
export const PROMOTION_STATUSES = ['Active', 'Inactive', 'Expired'];
export const DISCOUNT_TYPES = ['Free', 'Percentage', 'FLAT_RATE', 'CASHBACK', 'BUY_ONE_GET_ONE', 'Bundle', 'Amount'];
export const USER_ROLES = ['Admin', 'Employee'];
