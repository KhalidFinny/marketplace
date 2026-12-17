-- Give seeded listings gallery views from local detail crops

begin;

update public.listings
set image_urls = array[
  regexp_replace(image_url, '\.jpg$', '-2.jpg'),
  regexp_replace(image_url, '\.jpg$', '-3.jpg')
]
where image_url like '/mockup/listings/%'
  and cardinality(image_urls) = 0;

commit;
