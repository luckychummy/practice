-- Seed basic data: 6 parks, sample sites, staff user (password hash placeholder)

INSERT INTO holiday_parks (name, code, address, city, state, postcode, phone, email)
VALUES
  ('Noosa River Holiday Park', 'NRHP', '4 Russell St', 'Noosaville', 'QLD', '4566', '07 0000 0001', 'noosa@parks.example'),
  ('Maroochydore Beach Holiday Park', 'MBHP', 'Melrose Pde', 'Maroochydore', 'QLD', '4558', '07 0000 0002', 'maroochy@parks.example'),
  ('Mooloolaba Beach Holiday Park', 'MLHP', 'Parkyn Pde', 'Mooloolaba', 'QLD', '4557', '07 0000 0003', 'mooloolaba@parks.example'),
  ('Coolum Beach Holiday Park', 'CBHP', 'David Low Way', 'Coolum Beach', 'QLD', '4573', '07 0000 0004', 'coolum@parks.example'),
  ('Cotton Tree Holiday Park', 'CTHP', 'Cotton Tree Pde', 'Maroochydore', 'QLD', '4558', '07 0000 0005', 'cottontree@parks.example'),
  ('Dicky Beach Family Holiday Park', 'DBHP', 'Beerburrum St', 'Dicky Beach', 'QLD', '4551', '07 0000 0006', 'dicky@parks.example')
ON CONFLICT DO NOTHING;

-- Create a small number of sites per park for prototype
WITH parks AS (
  SELECT id, code FROM holiday_parks
)
INSERT INTO sites (park_id, site_number, type, capacity, powered, accessible, base_rate_cents)
SELECT p.id, CONCAT(p.code, '-', gs::text) AS site_number,
       CASE WHEN gs % 10 = 0 THEN 'cabin' ELSE 'caravan' END AS type,
       6, (gs % 3 = 0), (gs % 7 = 0), 5000
FROM parks p
JOIN generate_series(1, 20) gs ON true
ON CONFLICT DO NOTHING;

-- Staff user (password: admin123 - replace in production)
-- Hash will be set by application seed if needed; this placeholder is not used for auth directly here.
INSERT INTO staff_users (role, email, password_hash, name)
VALUES ('MASTER', 'admin@parks.example', '$2a$10$zV4k9T1l3c7J7lK0mHkR7uQn7b2oiE0QfQwZ7l8O9QnYwI7nCkM8G', 'Master Admin')
ON CONFLICT DO NOTHING;

-- Basic message templates
INSERT INTO message_templates (key, name, subject, body, channel)
VALUES
('booking_confirmation_email', 'Booking Confirmation Email', 'Your booking {{bookingId}} is confirmed', 'Hello {{name}}, your booking {{bookingId}} at {{park}} from {{checkIn}} to {{checkOut}} is confirmed.', 'email'),
('booking_confirmation_sms', 'Booking Confirmation SMS', null, 'Booking {{bookingId}} confirmed. {{park}} {{checkIn}}-{{checkOut}}.', 'sms')
ON CONFLICT DO NOTHING;

