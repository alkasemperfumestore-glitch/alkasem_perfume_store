/*
# Orders with sequential invoice numbers

1. New Tables
- `orders`: one row per order placed from the website.
  - `invoice_number` (identity, unique, always increasing, used as the invoice serial number)
  - `customer_name`, `customer_phone`, `customer_address` (text, required)
  - `items` (jsonb list of products with quantity and unit price)
  - `total_usd` (numeric total in US dollars)
  - `created_at` (timestamp)

2. New Functions
- `place_order(...)`: validates the customer details and cart, saves the order and returns its invoice number.

3. Security
- Row level security is enabled on `orders` with no policies, so no visitor can read or edit stored customer details directly.
- `anon` and `authenticated` have no direct table privileges on `orders`.
- `place_order` runs with the owner's rights (so it can write the order) and is the only way to add an order. Its execute permission is granted to `anon` and `authenticated` only.

4. Notes
- Invoice numbers are assigned by the database and are never reused.
- Prices are stored as sent by the website when the order is placed.
*/

CREATE TABLE IF NOT EXISTS orders (
  invoice_number bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_address text NOT NULL,
  items jsonb NOT NULL,
  total_usd numeric(12,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON orders FROM anon, authenticated;

CREATE OR REPLACE FUNCTION place_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_address text,
  p_items jsonb,
  p_total_usd numeric
)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_invoice_number bigint;
BEGIN
  IF length(trim(coalesce(p_customer_name, ''))) NOT BETWEEN 1 AND 100 THEN
    RAISE EXCEPTION 'invalid customer name';
  END IF;
  IF length(trim(coalesce(p_customer_phone, ''))) NOT BETWEEN 1 AND 30 THEN
    RAISE EXCEPTION 'invalid customer phone';
  END IF;
  IF length(trim(coalesce(p_customer_address, ''))) NOT BETWEEN 1 AND 300 THEN
    RAISE EXCEPTION 'invalid customer address';
  END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 50 THEN
    RAISE EXCEPTION 'invalid items';
  END IF;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_items) AS item
    WHERE jsonb_typeof(item->'quantity') <> 'number'
       OR (item->>'quantity')::numeric NOT BETWEEN 1 AND 100
  ) THEN
    RAISE EXCEPTION 'invalid item quantity';
  END IF;
  IF p_total_usd IS NULL OR p_total_usd < 0 THEN
    RAISE EXCEPTION 'invalid total';
  END IF;

  INSERT INTO orders (customer_name, customer_phone, customer_address, items, total_usd)
  VALUES (trim(p_customer_name), trim(p_customer_phone), trim(p_customer_address), p_items, p_total_usd)
  RETURNING invoice_number INTO v_invoice_number;

  RETURN v_invoice_number;
END;
$$;

REVOKE EXECUTE ON FUNCTION place_order(text, text, text, jsonb, numeric) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION place_order(text, text, text, jsonb, numeric) TO anon, authenticated;
