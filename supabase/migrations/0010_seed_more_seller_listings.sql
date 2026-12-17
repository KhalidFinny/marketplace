-- More mock listings for the two onboarded sellers so payments can be tested repeatedly

begin;

insert into public.listings (
  id, title, description, price, category, seller_email,
  image_url, image_urls, location, status, created_at
) values
(
  'c33e910f-124b-43ac-8d85-9c11b7886919',
  'Vintage road bike',
  'Steel-frame road bike with new tires, fresh brake pads, and a clean drivetrain.',
  175, 'Sporting Goods', 'wei.g@example.com',
  '/mockup/listings/bike.jpg',
  array['/mockup/listings/bike.jpg', '/mockup/listings/bike-2.jpg', '/mockup/listings/bike-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '1 minute'
),
(
  'e7f5e235-7299-460a-b0e1-43f138f91f13',
  'Velvet accent armchair',
  'Upholstered accent chair with solid wood legs and a soft velvet finish.',
  120, 'Home Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/chairs.jpg',
  array['/mockup/listings/chairs.jpg', '/mockup/listings/chairs-2.jpg', '/mockup/listings/chairs-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '2 minutes'
),
(
  '71089040-4091-415e-9d98-6de95be21868',
  'Wireless over-ear headphones',
  'Black wireless headphones with cushioned ear pads, charging cable, and carrying pouch.',
  95, 'Electronics', 'wei.g@example.com',
  '/mockup/listings/headphones.jpg',
  array['/mockup/listings/headphones.jpg', '/mockup/listings/headphones-2.jpg', '/mockup/listings/headphones-3.jpg'],
  'Mountain View, CA', 'available', now() - interval '3 minutes'
),
(
  'c7c0007e-5db0-483f-b717-f7d312b22316',
  'Soft glow floor lamp',
  'Tall floor lamp with an adjustable shade and a warm LED bulb included.',
  48, 'Home Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/lamp.jpg',
  array['/mockup/listings/lamp.jpg', '/mockup/listings/lamp-2.jpg', '/mockup/listings/lamp-3.jpg'],
  'Palo Alto, CA', 'available', now() - interval '4 minutes'
),
(
  '37dabf88-1dda-44e9-8d4b-81a523e80479',
  'Compact study desk',
  'Space-saving wood desk with a lower shelf and two drawers. Light wear on the top.',
  145, 'Office Supplies', 'wei.g@example.com',
  '/mockup/listings/desk.jpg',
  array['/mockup/listings/desk.jpg', '/mockup/listings/desk-2.jpg', '/mockup/listings/desk-3.jpg'],
  'Redwood City, CA', 'available', now() - interval '5 minutes'
),
(
  'ed0ba9ff-969c-4b4d-811b-9901e38c66d8',
  'Travel acoustic guitar',
  'Compact acoustic guitar with a padded gig bag, strap, and spare strings.',
  165, 'Musical Instruments', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/guitar.jpg',
  array['/mockup/listings/guitar.jpg', '/mockup/listings/guitar-2.jpg', '/mockup/listings/guitar-3.jpg'],
  'Redwood City, CA', 'available', now() - interval '6 minutes'
),
(
  '5bbc8070-4ebc-4f4b-ac21-d712ac19c9da',
  'Potted indoor plant',
  'Low-maintenance indoor plant in a cream ceramic pot, about two feet tall.',
  30, 'Garden & Outdoor', 'wei.g@example.com',
  '/mockup/listings/plant.jpg',
  array['/mockup/listings/plant.jpg', '/mockup/listings/plant-2.jpg', '/mockup/listings/plant-3.jpg'],
  'Menlo Park, CA', 'available', now() - interval '7 minutes'
),
(
  '3a59aea7-d171-4089-b67a-a0dbfae40f2e',
  'City commuter bike',
  'Upright commuter bicycle with fenders, a rear rack, and recently serviced brakes.',
  160, 'Sporting Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/bike.jpg',
  array['/mockup/listings/bike.jpg', '/mockup/listings/bike-2.jpg', '/mockup/listings/bike-3.jpg'],
  'Redwood City, CA', 'available', now() - interval '8 minutes'
),
(
  '3dfb5551-158a-4739-acab-d5076bb67b2e',
  'Lightweight running shoes',
  'Breathable running shoes, size 9, worn twice and cleaned before listing.',
  55, 'Apparel', 'wei.g@example.com',
  '/mockup/listings/sneakers.jpg',
  array['/mockup/listings/sneakers.jpg', '/mockup/listings/sneakers-2.jpg', '/mockup/listings/sneakers-3.jpg'],
  'Mountain View, CA', 'available', now() - interval '9 minutes'
),
(
  '9a0515ed-00b0-4d72-b2fe-76b2a57b3b3c',
  'Three-seat velvet sofa',
  'Deep green velvet sofa with removable cushion covers. Pickup from a smoke-free home.',
  340, 'Home Goods', coalesce((select seller_email from public.seller_accounts where seller_email <> 'wei.g@example.com' order by created_at desc limit 1), 'seller@example.com'),
  '/mockup/listings/sofa.jpg',
  array['/mockup/listings/sofa.jpg', '/mockup/listings/sofa-2.jpg', '/mockup/listings/sofa-3.jpg'],
  'Menlo Park, CA', 'available', now() - interval '10 minutes'
);

commit;
