-- Demo listings for the marketplace home page

insert into public.listings (title, description, price, category, seller_email, image_url, location, created_at) values
(
  'Orange Bike for sale',
  'Lightweight commuter bike, tuned up last month. Pick up on campus.',
  120.00,
  'Sporting Goods',
  'wei.g@example.com',
  '/mockup/listings/bike.jpg',
  'Palo Alto, CA',
  now() - interval '5 minutes'
),
(
  'Canon DSLR with two lenses',
  'Comes with 18-55mm and 50mm lenses, bag, and charger. Shutter count under 8k.',
  640.00,
  'Electronics',
  'maya.r@example.com',
  '/mockup/listings/camera.jpg',
  'Palo Alto, CA',
  now() - interval '1 hour'
),
(
  'MacBook Pro 13 inch, 256GB',
  'Great battery life, minor scuffs on the lid. Charger included.',
  720.00,
  'Electronics',
  'daniel.k@example.com',
  '/mockup/listings/laptop.jpg',
  'Palo Alto, CA',
  now() - interval '3 hours'
),
(
  'Wireless over-ear headphones',
  'Noise cancelling, 30 hour battery. Ear pads replaced last month.',
  85.00,
  'Electronics',
  'priya.s@example.com',
  '/mockup/listings/headphones.jpg',
  'Palo Alto, CA',
  now() - interval '6 hours'
),
(
  'Green velvet sofa',
  'Comfortable three-seater, barely used. Moving out this weekend.',
  380.00,
  'Home Goods',
  'nora.b@example.com',
  '/mockup/listings/sofa.jpg',
  'Palo Alto, CA',
  now() - interval '9 hours'
),
(
  'Acoustic guitar with gig bag',
  'Warm tone, new strings, small scratch on the back.',
  145.00,
  'Musical Instruments',
  'omar.h@example.com',
  '/mockup/listings/guitar.jpg',
  'Palo Alto, CA',
  now() - interval '1 day'
),
(
  'Succulent in ceramic pot',
  'Healthy four-inch succulent in a pale mint pot.',
  18.00,
  'Garden & Outdoor',
  'lena.m@example.com',
  '/mockup/listings/plant.jpg',
  'Palo Alto, CA',
  now() - interval '1 day 4 hours'
),
(
  'Nike running shoes, size 10',
  'Worn twice, too small for me. Original box included.',
  65.00,
  'Apparel',
  'alex.t@example.com',
  '/mockup/listings/sneakers.jpg',
  'Palo Alto, CA',
  now() - interval '1 day 12 hours'
),
(
  'Black floor lamp',
  'Matte black reading lamp, height adjustable, bulb included.',
  32.00,
  'Home Goods',
  'jules.w@example.com',
  '/mockup/listings/lamp.jpg',
  'Palo Alto, CA',
  now() - interval '2 days'
),
(
  'Cream accent chair',
  'Tufted armchair, sturdy frame, light wear on one leg.',
  190.00,
  'Home Goods',
  'sofia.p@example.com',
  '/mockup/listings/chairs.jpg',
  'Palo Alto, CA',
  now() - interval '2 days 6 hours'
),
(
  '2016 Ford Mustang GT',
  '62k miles, clean title, regular service. Test drives welcome.',
  18500.00,
  'Vehicles',
  'marc.d@example.com',
  '/mockup/listings/car.jpg',
  'Palo Alto, CA',
  now() - interval '3 days'
),
(
  'Office desk and chair set',
  'Solid wood desk and ergonomic chair, great for a home office.',
  240.00,
  'Office Supplies',
  'tessa.l@example.com',
  '/mockup/listings/desk.jpg',
  'Palo Alto, CA',
  now() - interval '5 days'
);
