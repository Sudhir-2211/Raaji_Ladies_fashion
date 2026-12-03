import { indianMobile } from './branch-links';

export const enquiryFields = { name: 100, mobile: 20, description: 1500 };
export const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function validateEnquiry(input: unknown) {
  if (!input || typeof input !== 'object') return null;
  const { name, mobile, description, branch_id: branchId } =
    input as Record<string, unknown>;
  if (typeof name !== 'string' || typeof mobile !== 'string' ||
      typeof description !== 'string' || typeof branchId !== 'string' ||
      !uuidPattern.test(branchId) || mobile.length > enquiryFields.mobile) return null;

  const cleanedName = name.trim();
  const cleanedDescription = description.trim();
  const number = indianMobile(mobile);
  if (!number || cleanedName.length < 2 || cleanedName.length > enquiryFields.name ||
      cleanedDescription.length < 10 || cleanedDescription.length > enquiryFields.description ||
      /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(cleanedName + cleanedDescription) ||
      /[\r\n\t]/.test(cleanedName)) return null;

  return { name: cleanedName, description: cleanedDescription, mobile: number, branchId };
}
