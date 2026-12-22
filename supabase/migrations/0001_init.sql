-- Geagua Gallery — store schema
-- Run in Supabase SQL editor (or `supabase db push`). Server code uses the service-role key;
-- RLS is enabled with NO public policies, so the anon key cannot read or write anything.

create extension if not exists pgcrypto;

create table if not exists products (
  id text primary key,
  name text not null,
  verse text not null default '',
  verse_source text not null default '',
  description text not null default '',
  sand_origins text[] not null default '{}',
  dimensions text not null default '',
  depth text not null default '',
  frame text not null default 'bronze' check (frame in ('bronze','silver')),
  backing text not null default 'gold' check (backing in ('gold','tekhelet')),
  price integer not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  active boolean not null default true,
  sort_order integer not null default 0,
  image_url text,
  updated_at timestamptz not null default now()
);

create sequence if not exists order_number_seq start 1001;

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number integer not null unique default nextval('order_number_seq'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer jsonb not null,
  items jsonb not null,                -- [{productId,name,unitPrice,quantity}] — snapshot at purchase time
  shipping_method text not null check (shipping_method in ('courier','pickup')),
  subtotal integer not null,
  shipping_fee integer not null,
  total integer not null,
  payment_status text not null default 'pending'
    check (payment_status in ('pending','paid','failed','expired','refunded','cancelled')),
  fulfillment_status text not null default 'new'
    check (fulfillment_status in ('new','in_production','ready','shipped','delivered','cancelled')),
  reserved_until timestamptz,
  payment jsonb,
  tracking_number text,
  internal_notes text,
  events jsonb not null default '[]'
);
create index if not exists orders_created_idx on orders (created_at desc);
create index if not exists orders_payment_status_idx on orders (payment_status);
create index if not exists orders_process_idx on orders ((payment->>'processId'));

create table if not exists stock_movements (
  id bigserial primary key,
  at timestamptz not null default now(),
  product_id text not null references products(id),
  delta integer not null,
  reason text not null,
  order_id uuid references orders(id)
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  contact_name text not null,
  organization text not null,
  phone text not null,
  email text,
  quantity integer not null default 1,
  model text not null,
  notes text,
  status text not null default 'new' check (status in ('new','contacted','quoted','won','lost')),
  internal_notes text
);

create table if not exists settings (
  id boolean primary key default true check (id),
  data jsonb not null
);

alter table products enable row level security;
alter table orders enable row level security;
alter table stock_movements enable row level security;
alter table leads enable row level security;
alter table settings enable row level security;

-- ---------- atomic stock operations ----------

create or replace function restock_order(p_order uuid, p_reason text) returns void
language plpgsql as $$
declare it jsonb;
begin
  for it in select * from jsonb_array_elements((select items from orders where id = p_order)) loop
    update products set stock = stock + (it->>'quantity')::int, updated_at = now() where id = it->>'productId';
    insert into stock_movements(product_id, delta, reason, order_id) values (it->>'productId', (it->>'quantity')::int, p_reason, p_order);
  end loop;
end $$;

-- p_items: [{"productId":"rachamim","quantity":2}], p_customer: Customer json
create or replace function create_pending_order(
  p_customer jsonb, p_items jsonb, p_shipping_method text, p_shipping_fee int, p_reservation_minutes int
) returns orders
language plpgsql as $$
declare
  it jsonb; p products; v_items jsonb := '[]'; v_subtotal int := 0; v_order orders;
begin
  perform release_expired_orders();
  for it in select * from jsonb_array_elements(p_items) order by value->>'productId' loop
    select * into p from products where id = it->>'productId' and active for update;
    if not found or p.stock < (it->>'quantity')::int then
      raise exception 'OUT_OF_STOCK:%:%', it->>'productId', coalesce(p.stock, 0);
    end if;
    update products set stock = stock - (it->>'quantity')::int, updated_at = now() where id = p.id;
    v_items := v_items || jsonb_build_object('productId', p.id, 'name', p.name, 'unitPrice', p.price, 'quantity', (it->>'quantity')::int);
    v_subtotal := v_subtotal + p.price * (it->>'quantity')::int;
  end loop;

  insert into orders (customer, items, shipping_method, subtotal, shipping_fee, total, reserved_until, events)
  values (p_customer, v_items, p_shipping_method, v_subtotal, p_shipping_fee, v_subtotal + p_shipping_fee,
          now() + make_interval(mins => p_reservation_minutes),
          jsonb_build_array(jsonb_build_object('at', now(), 'type', 'created', 'message', 'הזמנה נוצרה, המלאי שוריין עד לתשלום', 'by', 'system')))
  returning * into v_order;

  insert into stock_movements(product_id, delta, reason, order_id)
  select x->>'productId', -(x->>'quantity')::int, 'reserve', v_order.id from jsonb_array_elements(v_items) x;
  return v_order;
end $$;

create or replace function release_expired_orders() returns int
language plpgsql as $$
declare r record; n int := 0;
begin
  for r in select id from orders where payment_status = 'pending' and reserved_until < now() for update skip locked loop
    perform restock_order(r.id, 'expired');
    update orders set payment_status = 'expired', reserved_until = null, updated_at = now(),
      events = events || jsonb_build_array(jsonb_build_object('at', now(), 'type', 'expired', 'message', 'פג זמן התשלום, המלאי שוריין חזרה', 'by', 'system'))
    where id = r.id;
    n := n + 1;
  end loop;
  return n;
end $$;

create or replace function release_order(p_order uuid, p_status text, p_by text) returns orders
language plpgsql as $$
declare o orders;
begin
  select * into o from orders where id = p_order for update;
  if o.payment_status = 'pending' then
    perform restock_order(p_order, p_status);
  end if;
  if o.payment_status = 'pending' or p_status = 'cancelled' then
    update orders set
      payment_status = case when payment_status = 'paid' then 'paid' else p_status end,
      fulfillment_status = case when p_status = 'cancelled' then 'cancelled' else fulfillment_status end,
      reserved_until = null, updated_at = now(),
      events = events || jsonb_build_array(jsonb_build_object('at', now(), 'type', p_status,
        'message', case when p_status = 'cancelled' then 'ההזמנה בוטלה' else 'התשלום לא הושלם, המלאי שוחרר' end, 'by', p_by))
    where id = p_order returning * into o;
  end if;
  return o;
end $$;

create or replace function mark_order_paid(p_order uuid, p_payment jsonb) returns orders
language plpgsql as $$
declare o orders; it jsonb;
begin
  select * into o from orders where id = p_order for update;
  if o.payment_status = 'paid' then return o; end if;
  if o.payment_status <> 'pending' then
    for it in select * from jsonb_array_elements(o.items) loop
      update products set stock = greatest(0, stock - (it->>'quantity')::int), updated_at = now() where id = it->>'productId';
      insert into stock_movements(product_id, delta, reason, order_id) values (it->>'productId', -(it->>'quantity')::int, 'late_payment', p_order);
    end loop;
    o.events := o.events || jsonb_build_array(jsonb_build_object('at', now(), 'type', 'note', 'message', 'התשלום התקבל אחרי שפג השריון. המלאי נלקח מחדש, יש לוודא זמינות', 'by', 'system'));
  end if;
  update orders set payment_status = 'paid', reserved_until = null, updated_at = now(),
    payment = coalesce(payment, '{}') || p_payment || jsonb_build_object('paidAt', now()),
    events = o.events || jsonb_build_array(jsonb_build_object('at', now(), 'type', 'paid',
      'message', 'התשלום אושר' || coalesce(' (אסמכתא ' || (p_payment->>'asmachta') || ')', ''), 'by', p_payment->>'provider'))
  where id = p_order returning * into o;
  return o;
end $$;

create or replace function adjust_stock(p_product text, p_delta int, p_reason text) returns products
language plpgsql as $$
declare p products;
begin
  update products set stock = greatest(0, stock + p_delta), updated_at = now() where id = p_product returning * into p;
  insert into stock_movements(product_id, delta, reason) values (p_product, p_delta, p_reason);
  return p;
end $$;

-- Lock the functions down to the service role.
revoke all on function create_pending_order, release_expired_orders, release_order, mark_order_paid, adjust_stock, restock_order from public, anon, authenticated;

-- ---------- seed ----------
insert into products (id, name, verse, verse_source, description, sand_origins, dimensions, depth, frame, backing, price, stock, sort_order, image_url) values
('rachamim','געגוע','בְּרֶגַע קָטֹן עֲזַבְתִּיךְ וּבְרַחֲמִים גְּדֹלִים אֲקַבְּצֵךְ','ישעיהו נ״ד, ז׳',
 'מגזרת נייר מוקפדת מבריסטול לבן על גבי בריסטול זהב, בעיטור שער המקדש. משלבת שלוש מבחנות חול אמיתי: מירושלים, מגוש קטיף ומכפר עזה. נתונה במסגרת עומק בגוון ברונזה-זהב עתיק.',
 '{ירושלים,גוש קטיף,כפר עזה}','26×26 ס״מ','3 ס״מ','bronze','gold',320,0,1,'/products/rachamim.webp'),
('mikdash','מקדש','וְעָשׂוּ לִי מִקְדָּשׁ וְשָׁכַנְתִּי בְּתוֹכָם','שמות כ״ה, ח׳',
 'מגזרת נייר מבריסטול לבן על גבי בריסטול זהב, בעיטור שער המקדש. משלבת מבחנת חול אמיתי מהר הבית – ירושלים. נתונה במסגרת עומק בגוון ברונזה-זהב עתיק.',
 '{הר הבית}','23×28 ס״מ','3 ס״מ','bronze','gold',250,0,2,'/products/mikdash.webp'),
('halev','הלב','וְכָל דָּבָר יֵשׁ לוֹ לֵב וְגַם הָעוֹלָם בִּכְלָלוֹ יֵשׁ לוֹ לֵב','סיפורי מעשיות • רבי נחמן מברסלב',
 'מגזרת נייר מבריסטול לבן על גבי בריסטול זהב, בעיטור שער המקדש. משלבת מבחנת חול אמיתי מהר הבית – ירושלים. נתונה במסגרת עומק בגוון ברונזה-זהב עתיק.',
 '{הר הבית}','23×28 ס״מ','3 ס״מ','bronze','gold',250,0,3,'/products/halev.webp'),
('hatikva','התקווה','לִהְיוֹת עַם חָפְשִׁי בְּאַרְצֵנוּ אֶרֶץ צִיּוֹן וִירוּשָׁלַיִם','המנון המדינה • נפתלי הרץ אימבר',
 'מגזרת נייר מבריסטול לבן על גבי בריסטול בגוון כחול-תכלת, בעיטור דגל ישראל. משלבת מבחנת חול אמיתי מירושלים. נתונה במסגרת עומק בגוון כסף מודרני.',
 '{ירושלים}','22×28 ס״מ','3 ס״מ','silver','tekhelet',250,0,4,'/products/hatikva.webp')
on conflict (id) do nothing;

insert into settings (id, data) values (true, '{
  "shippingFee": 35, "freeShippingMinUnits": 3, "pickupEnabled": true,
  "pickupLabel": "איסוף עצמי ממושב שובה (בתיאום)", "leadTimeDays": 21, "reservationMinutes": 30,
  "whatsappNumber": "972500000000", "contactEmail": "hello@example.com",
  "announcement": "השקה ראשונה במהדורה ממוספרת • מחירי השקה בהזמנה מוקדמת"
}') on conflict (id) do nothing;
