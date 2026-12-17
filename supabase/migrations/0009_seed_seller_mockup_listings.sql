-- Additional mock listings for the onboarded Stripe sellers so purchases can be tested repeatedly

begin;

insert into public.listings (
  id, title, description, price, category, seller_email,
  image_url, image_urls, location, status, created_at
) values
(
  '39f847f9-6ed1-4db9-8db5-1f89e978a4de',
  'Commuter road bike',
  'Lightweight commuter bike with new tires and a fresh tune-up. Pickup near campus.',
  185, 'Sporting Goods', 'wei.g@example.com',
  '/mockup/listings/bike.jpg',
  array['/mockup/listings/bike.jpg', '/mockup/listings/bike-2.jpg', '/mockup/listings/bike-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '15 minutes'
),
(
  '556c2575-4f52-4a18-bd44-44ddd884e616',
  'Mirrorless camera kit',
  'Mirrorless camera body with a zoom lens, battery, charger, and carrying case.',
  420, 'Electronics', 'wei.g@example.com',
  '/mockup/listings/camera.jpg',
  array['/mockup/listings/camera.jpg', '/mockup/listings/camera-2.jpg', '/mockup/listings/camera-3.jpg'],
  'Menlo Park, CA', 'available', now() - interval '40 minutes'
),
(
  '0755a976-9598-40f1-b510-59e06e624174',
  '13-inch laptop, 256GB',
  'Clean laptop with 256GB storage, charger included, and a fresh install.',
  510, 'Electronics', 'wei.g@example.com',
  '/mockup/listings/laptop.jpg',
  array['/mockup/listings/laptop.jpg', '/mockup/listings/laptop-2.jpg', '/mockup/listings/laptop-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '1 hour'
),
(
  '596e605e-2bc8-4439-89b5-6c2529736213',
  'Noise cancelling headphones',
  'Over-ear wireless headphones with active noise cancelling and charging cable.',
  110, 'Electronics', 'wei.g@example.com',
  '/mockup/listings/headphones.jpg',
  array['/mockup/listings/headphones.jpg', '/mockup/listings/headphones-2.jpg', '/mockup/listings/headphones-3.jpg'],
  'Mountain View, CA', 'available', now() - interval '2 hours'
),
(
  '892a597d-68ba-4b77-ad71-4aadd4fbb4aa',
  'Solid wood writing desk',
  'Compact solid wood desk with two drawers. Some light wear on the top surface.',
  160, 'Office Supplies', 'wei.g@example.com',
  '/mockup/listings/desk.jpg',
  array['/mockup/listings/desk.jpg', '/mockup/listings/desk-2.jpg', '/mockup/listings/desk-3.jpg'],
  'Redwood City, CA', 'available', now() - interval '3 hours'
),
(
  '2587c33e-8b6a-411c-bc11-67d876029746',
  'Acoustic guitar with case',
  'Full-size acoustic guitar with a padded gig bag and a spare set of strings.',
  190, 'Musical Instruments', 'wei.g@example.com',
  '/mockup/listings/guitar.jpg',
  array['/mockup/listings/guitar.jpg', '/mockup/listings/guitar-2.jpg', '/mockup/listings/guitar-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '4 hours'
),
(
  '6c219d04-694e-4c9f-9025-b8a6db457ac4',
  'Fiddle leaf fig plant',
  'Healthy indoor fiddle leaf fig in a ceramic pot, about three feet tall.',
  28, 'Garden & Outdoor', 'wei.g@example.com',
  '/mockup/listings/plant.jpg',
  array['/mockup/listings/plant.jpg', '/mockup/listings/plant-2.jpg', '/mockup/listings/plant-3.jpg'],
  'Menlo Park, CA', 'available', now() - interval '5 hours'
),
(
  '1e6d5025-c879-4c47-970d-d40c8516da75',
  'Everyday running sneakers',
  'Lightly used running shoes, size 10, cleaned and ready for pickup.',
  45, 'Apparel', 'wei.g@example.com',
  '/mockup/listings/sneakers.jpg',
  array['/mockup/listings/sneakers.jpg', '/mockup/listings/sneakers-2.jpg', '/mockup/listings/sneakers-3.jpg'],
  'Mountain View, CA', 'available', now() - interval '6 hours'
),
(
  '61187e50-de46-47d8-9e3a-be1670120513',
  'Classic road bike',
  'Steel-frame road bike with drop bars, recently serviced and ready to ride.',
  140, 'Sporting Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/bike.jpg',
  array['/mockup/listings/bike.jpg', '/mockup/listings/bike-2.jpg', '/mockup/listings/bike-3.jpg'],
  'Redwood City, CA', 'available', now() - interval '20 minutes'
),
(
  'b77b5ba4-474a-4512-993b-6e68184a2714',
  'DSLR camera with lenses',
  'DSLR camera with two lenses, bag, and charger. Shutter count under 8k.',
  580, 'Electronics', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/camera.jpg',
  array['/mockup/listings/camera.jpg', '/mockup/listings/camera-2.jpg', '/mockup/listings/camera-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '45 minutes'
),
(
  'f28aefe1-2253-4f78-add3-d8a3d052af31',
  '2016 Ford Mustang coupe',
  'Well maintained coupe with new brakes and clean interior. Test drives welcome.',
  18500, 'Vehicles', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/car.jpg',
  array['/mockup/listings/car.jpg', '/mockup/listings/car-2.jpg', '/mockup/listings/car-3.jpg'],
  'Menlo Park, CA', 'available', now() - interval '1 hour'
),
(
  'a8edbbd7-612b-4643-ad91-9362192a163b',
  'Pair of accent chairs',
  'Two upholstered accent chairs with wooden legs. Minor scuffs on the legs.',
  170, 'Home Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/chairs.jpg',
  array['/mockup/listings/chairs.jpg', '/mockup/listings/chairs-2.jpg', '/mockup/listings/chairs-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '2 hours'
),
(
  '3de8f3de-670a-4cec-b082-d3e627c76067',
  'Office desk and chair set',
  'Matching desk and ergonomic chair set. Everything works, pickup only.',
  210, 'Office Supplies', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/desk.jpg',
  array['/mockup/listings/desk.jpg', '/mockup/listings/desk-2.jpg', '/mockup/listings/desk-3.jpg'],
  'Mountain View, CA', 'available', now() - interval '3 hours'
),
(
  'db4ff79e-01f6-4e1d-b3ef-a3f3f6ff0e03',
  'Studio acoustic guitar',
  'Warm-sounding acoustic guitar with gig bag, extra strings, and capo.',
  150, 'Musical Instruments', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/guitar.jpg',
  array['/mockup/listings/guitar.jpg', '/mockup/listings/guitar-2.jpg', '/mockup/listings/guitar-3.jpg'],
  'Redwood City, CA', 'available', now() - interval '4 hours'
),
(
  'e3b9bb6c-46ad-4839-9fd0-5e82b24ec89f',
  'Black floor lamp',
  'Minimal black floor lamp with adjustable shade and warm LED bulb.',
  40, 'Home Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/lamp.jpg',
  array['/mockup/listings/lamp.jpg', '/mockup/listings/lamp-2.jpg', '/mockup/listings/lamp-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '5 hours'
),
(
  '61b1d9a7-6898-4ca8-9837-c137cb42d009',
  'Green velvet sofa',
  'Three-seat green velvet sofa in good condition. Smoke-free home.',
  320, 'Home Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/sofa.jpg',
  array['/mockup/listings/sofa.jpg', '/mockup/listings/sofa-2.jpg', '/mockup/listings/sofa-3.jpg'],
  'Menlo Park, CA', 'available', now() - interval '6 hours'
);

commit;
