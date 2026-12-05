export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPassword(value: string): boolean {
  return value.length >= 8;
}

export function validateRegistration(input: {
  name: string;
  email: string;
  password: string;
  confirmation: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name.trim()) errors.name = 'Name is required.';
  if (!isValidEmail(input.email)) errors.email = 'Enter a valid email address.';
  if (!isValidPassword(input.password)) errors.password = 'Use at least 8 characters.';
  if (input.confirmation !== input.password) errors.confirmation = 'Passwords do not match.';
  return errors;
}
