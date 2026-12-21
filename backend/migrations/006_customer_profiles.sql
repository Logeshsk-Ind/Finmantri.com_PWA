CREATE TABLE IF NOT EXISTS customer_profiles (
  customer_actor_id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  mobile TEXT NOT NULL DEFAULT '',
  alternate_mobile TEXT NOT NULL DEFAULT '',
  basic_status TEXT NOT NULL DEFAULT 'ACTION REQUIRED'
    CHECK (basic_status IN ('VERIFIED', 'ACTION REQUIRED', 'PENDING VERIFICATION')),
  basic_reason TEXT NOT NULL DEFAULT 'Add your basic profile information',
  address_line1 TEXT NOT NULL DEFAULT '',
  address_area TEXT NOT NULL DEFAULT '',
  address_city TEXT NOT NULL DEFAULT '',
  address_state TEXT NOT NULL DEFAULT '',
  address_pincode TEXT NOT NULL DEFAULT '',
  address_status TEXT NOT NULL DEFAULT 'ACTION REQUIRED'
    CHECK (address_status IN ('VERIFIED', 'ACTION REQUIRED', 'PENDING VERIFICATION')),
  address_reason TEXT NOT NULL DEFAULT 'Add your pincode',
  avatar_key TEXT,
  avatar_mime TEXT CHECK (avatar_mime IS NULL OR avatar_mime IN ('image/jpeg', 'image/png')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
