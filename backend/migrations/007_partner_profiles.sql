ALTER TABLE partner_profiles ADD COLUMN email TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN mobile TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN alternate_mobile TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN occupation TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN experience_years INTEGER NOT NULL DEFAULT 0
  CHECK (experience_years BETWEEN 0 AND 60);
ALTER TABLE partner_profiles ADD COLUMN basic_status TEXT NOT NULL DEFAULT 'ACTION REQUIRED'
  CHECK (basic_status IN ('VERIFIED', 'ACTION REQUIRED', 'PENDING VERIFICATION'));
ALTER TABLE partner_profiles ADD COLUMN basic_reason TEXT NOT NULL DEFAULT 'Add your basic profile information';
ALTER TABLE partner_profiles ADD COLUMN address_line1 TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN address_area TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN address_city TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN address_state TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN address_pincode TEXT NOT NULL DEFAULT '';
ALTER TABLE partner_profiles ADD COLUMN address_status TEXT NOT NULL DEFAULT 'ACTION REQUIRED'
  CHECK (address_status IN ('VERIFIED', 'ACTION REQUIRED', 'PENDING VERIFICATION'));
ALTER TABLE partner_profiles ADD COLUMN address_reason TEXT NOT NULL DEFAULT 'Add your pincode';
ALTER TABLE partner_profiles ADD COLUMN avatar_key TEXT;
ALTER TABLE partner_profiles ADD COLUMN avatar_mime TEXT
  CHECK (avatar_mime IS NULL OR avatar_mime IN ('image/jpeg', 'image/png'));
ALTER TABLE partner_profiles ADD COLUMN updated_at TEXT NOT NULL DEFAULT '';
