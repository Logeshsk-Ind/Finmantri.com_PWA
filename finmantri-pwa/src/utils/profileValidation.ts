/**
 * Shared validation rules for Basic profile, Communication address, KYC upload, and Bank details.
 * TODO: Backend (Member 1 API) must run the exact same validation rules before saving.
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_UPLOAD_MIME = ['image/jpeg', 'image/png', 'application/pdf'] as const;
export const ACCEPTED_UPLOAD_EXT = /\.(jpe?g|png|pdf)$/i;
export const UPLOAD_ACCEPT_ATTR = '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf';

export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const FULL_NAME_REGEX = /^[A-Za-z. ]+$/;
export const ACCOUNT_HOLDER_REGEX = /^[A-Za-z ]+$/;
export const MOBILE_REGEX = /^[6-9]\d{9}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PINCODE_REGEX = /^\d{6}$/;
export const ACCOUNT_NUMBER_REGEX = /^\d{9,18}$/;
export const WHOLE_NUMBER_REGEX = /^\d+$/;

export const OCCUPATION_OPTIONS = [
  'Salaried',
  'Self-employed',
  'Business owner',
  'Insurance agent',
  'Retired',
  'Student',
  'Other'
] as const;

// TODO: replace static state/district list with Member 1's master data API.
export const STATE_DISTRICTS: Record<string, readonly string[]> = {
  'Andhra Pradesh': ['Anantapur', 'Chittoor', 'Guntur', 'Krishna', 'Visakhapatnam', 'Other'],
  Delhi: ['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'South Delhi', 'West Delhi'],
  Gujarat: ['Ahmedabad', 'Gandhinagar', 'Rajkot', 'Surat', 'Vadodara', 'Other'],
  Karnataka: ['Bengaluru Urban', 'Bengaluru Rural', 'Belagavi', 'Mangaluru', 'Mysuru', 'Other'],
  Kerala: ['Ernakulam', 'Kozhikode', 'Kollam', 'Thiruvananthapuram', 'Thrissur', 'Other'],
  Maharashtra: ['Mumbai', 'Nagpur', 'Nashik', 'Pune', 'Thane', 'Other'],
  Rajasthan: ['Jaipur', 'Jodhpur', 'Kota', 'Udaipur', 'Other'],
  'Tamil Nadu': [
    'Chennai',
    'Coimbatore',
    'Erode',
    'Kanchipuram',
    'Madurai',
    'Salem',
    'Tiruchirappalli',
    'Tirunelveli',
    'Vellore',
    'Other'
  ],
  Telangana: ['Hyderabad', 'Karimnagar', 'Nizamabad', 'Rangareddy', 'Warangal', 'Other'],
  'Uttar Pradesh': ['Agra', 'Ghaziabad', 'Kanpur', 'Lucknow', 'Noida', 'Varanasi', 'Other'],
  'West Bengal': ['Darjeeling', 'Howrah', 'Kolkata', 'North 24 Parganas', 'Siliguri', 'Other']
};

export const STATE_OPTIONS = Object.keys(STATE_DISTRICTS);

export function validateFullName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Full name is required.';
  if (trimmed.length < 3) return 'Full name must be at least 3 characters.';
  if (!FULL_NAME_REGEX.test(trimmed)) return 'Use letters, spaces, and dot only.';
  return null;
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Email is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Enter a valid email address.';
  return null;
}

export function validateMobile(value: string, required = true): string | null {
  const trimmed = value.trim();
  if (!trimmed) return required ? 'Mobile number is required.' : null;
  if (!MOBILE_REGEX.test(trimmed)) return 'Enter a 10-digit mobile number starting with 6 to 9.';
  return null;
}

export function validateAlternateMobile(altValue: string, mainValue: string): string | null {
  const trimmed = altValue.trim();
  if (!trimmed) return null;
  if (!MOBILE_REGEX.test(trimmed)) return 'Enter a 10-digit mobile number starting with 6 to 9.';
  if (mainValue.trim() && trimmed === mainValue.trim()) {
    return 'Alternate mobile must differ from the main mobile.';
  }
  return null;
}

export function validateOccupation(value: string): string | null {
  if (!value.trim()) return 'Select an occupation.';
  return null;
}

export function validateExperience(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Experience is required.';
  if (!WHOLE_NUMBER_REGEX.test(trimmed)) return 'Enter a whole number from 0 to 60.';
  const num = Number(trimmed);
  if (num < 0 || num > 60) return 'Enter a whole number from 0 to 60.';
  return null;
}

export function validateAddressLine(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Address line is required.';
  if (trimmed.length < 5 || trimmed.length > 100) return 'Address line must be 5 to 100 characters.';
  if (!/[A-Za-z]/.test(trimmed)) return 'Address line must contain a letter.';
  return null;
}

export function validateState(value: string): string | null {
  if (!value.trim()) return 'Select a state.';
  return null;
}

export function validateDistrict(value: string): string | null {
  if (!value.trim()) return 'Select a district.';
  return null;
}

export function validatePincode(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Pincode is required.';
  if (!PINCODE_REGEX.test(trimmed)) return 'Enter exactly 6 digits.';
  return null;
}

export function validateAccountHolderName(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Account holder name is required.';
  if (!ACCOUNT_HOLDER_REGEX.test(trimmed)) return 'Use letters and spaces only.';
  return null;
}

export function validateAccountNumber(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'Account number is required.';
  if (!ACCOUNT_NUMBER_REGEX.test(trimmed)) return 'Enter 9 to 18 digits.';
  return null;
}

export function validateIfsc(value: string): string | null {
  const trimmed = value.trim().toUpperCase();
  if (!trimmed) return 'IFSC code is required.';
  if (!IFSC_REGEX.test(trimmed)) return 'Enter a valid IFSC code (e.g. HDFC0001234).';
  return null;
}

export function validatePan(value: string): string | null {
  const trimmed = value.trim().toUpperCase();
  if (!trimmed) return 'PAN number is required.';
  if (!PAN_REGEX.test(trimmed)) return 'Enter a valid PAN number (e.g. ABCDE1234F).';
  return null;
}

export function validateUploadFile(file: File | null): string | null {
  if (!file) return 'Upload a JPG, PNG, or PDF file under 5 MB.';
  const mimeOk = (ACCEPTED_UPLOAD_MIME as readonly string[]).includes(file.type);
  const extOk = ACCEPTED_UPLOAD_EXT.test(file.name);
  if (!mimeOk && !extOk) return 'Only JPG, PNG, or PDF files are allowed.';
  if (file.size >= MAX_UPLOAD_BYTES) return 'File must be under 5 MB.';
  return null;
}
