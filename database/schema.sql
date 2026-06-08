DROP DATABASE IF EXISTS PMS;
CREATE DATABASE PMS;
USE PMS;

CREATE TABLE Users (
  UserID INT PRIMARY KEY AUTO_INCREMENT,
  UserName VARCHAR(100) NOT NULL UNIQUE,
  Password VARCHAR(255) NOT NULL,
  Role VARCHAR(50) NOT NULL
);

CREATE TABLE Vehicle (
  Plate_Number VARCHAR(30) PRIMARY KEY,
  Brand VARCHAR(100) NOT NULL,
  Model VARCHAR(100) NOT NULL,
  Year INT NOT NULL,
  Vehicle_Type VARCHAR(100) NOT NULL,
  Purchase_Price DECIMAL(12,2) NOT NULL,
  Status VARCHAR(50) NOT NULL,
  UserID INT NOT NULL,
  FOREIGN KEY (UserID) REFERENCES Users(UserID)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE Customer (
  CustomerID INT PRIMARY KEY AUTO_INCREMENT,
  FirstName VARCHAR(100) NOT NULL,
  LastName VARCHAR(100) NOT NULL,
  Email VARCHAR(150) NOT NULL UNIQUE,
  PhoneNumber VARCHAR(30) NOT NULL,
  CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  Status VARCHAR(50) NOT NULL,
  UserID INT NOT NULL,
  FOREIGN KEY (UserID) REFERENCES Users(UserID)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE Promotion (
  PromotionID INT PRIMARY KEY AUTO_INCREMENT,
  Title VARCHAR(150) NOT NULL,
  Description TEXT,
  Discount_Type VARCHAR(50) NOT NULL,
  Discount_Value DECIMAL(10,2) NOT NULL,
  Start_Date DATE NOT NULL,
  End_Date DATE NOT NULL,
  Status VARCHAR(50) NOT NULL,
  UserID INT NOT NULL,
  FOREIGN KEY (UserID) REFERENCES Users(UserID)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);

CREATE TABLE Promotion_Vehicle (
  PromotionVehicleID INT PRIMARY KEY AUTO_INCREMENT,
  PromotionID INT NOT NULL,
  Plate_Number VARCHAR(30) NOT NULL,
  Performance VARCHAR(100) NOT NULL,
  FOREIGN KEY (PromotionID) REFERENCES Promotion(PromotionID)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  FOREIGN KEY (Plate_Number) REFERENCES Vehicle(Plate_Number)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  UNIQUE(PromotionID, Plate_Number)
);

-- Password for both seeded users is: admin123 / employee123 respectively
INSERT INTO Users (UserName, Password, Role) VALUES
('admin', '$2a$10$1QzjrTWuGvAQdSqDxNUg5.v4a08qgayxI7mypN6tLtOg1U02LQYii', 'Admin'),
('employee', '$2a$10$1QzjrTWuGvAQdSqDxNUg5.v4a08qgayxI7mypN6tLtOg1U02LQYii', 'Employee');

INSERT INTO Vehicle (Plate_Number, Brand, Model, Year, Vehicle_Type, Purchase_Price, Status, UserID) VALUES
('RAB123A', 'Toyota', 'RAV4', 2021, 'SUV', 28500.00, 'Available', 1),
('RAD456B', 'Hyundai', 'Tucson', 2022, 'SUV', 31000.00, 'Rented', 1),
('RAF789C', 'Mercedes-Benz', 'C-Class', 2020, 'Sedan', 42000.00, 'Available', 2),
('RAG222D', 'Nissan', 'Navara', 2023, 'Pickup', 39000.00, 'Maintenance', 2);

INSERT INTO Customer (FirstName, LastName, Email, PhoneNumber, Status, UserID) VALUES
('Aline', 'Uwase', 'aline.uwase@example.com', '0788000001', 'Active', 1),
('Eric', 'Mugisha', 'eric.mugisha@example.com', '0788000002', 'Active', 1),
('Grace', 'Ishimwe', 'grace.ishimwe@example.com', '0788000003', 'Inactive', 2),
('Patrick', 'Ntwali', 'patrick.ntwali@example.com', '0788000004', 'Blocked', 2);

INSERT INTO Promotion (Title, Description, Discount_Type, Discount_Value, Start_Date, End_Date, Status, UserID) VALUES
('New Year Sale', 'New year vehicle promotion campaign.', 'Percentage', 10.00, '2026-01-01', '2026-01-31', 'Active', 1),
('Holiday Price Slash', 'Holiday discounts for selected cars.', 'FLAT_RATE', 1500.00, '2026-06-01', '2026-06-30', 'Active', 1),
('Weekend Flash Sale', 'Fast weekend campaign for high interest vehicles.', 'CASHBACK', 500.00, '2026-06-07', '2026-06-09', 'Inactive', 2),
('Clearance Discount Offer', 'Clearance promotion for old stock.', 'Amount', 2000.00, '2026-07-01', '2026-07-31', 'Active', 2),
('Seasonal Price Drop', 'Seasonal marketing campaign.', 'Bundle', 0.00, '2026-08-01', '2026-08-31', 'Active', 1);

INSERT INTO Promotion_Vehicle (PromotionID, Plate_Number, Performance) VALUES
(1, 'RAB123A', 'High Interest'),
(1, 'RAF789C', 'Medium Interest'),
(2, 'RAD456B', 'Strong Leads'),
(3, 'RAG222D', 'Low Engagement'),
(4, 'RAF789C', 'Excellent'),
(5, 'RAB123A', 'Good');
