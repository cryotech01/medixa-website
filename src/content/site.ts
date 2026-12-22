/**
 * Facts about the business shown on the website, kept in one place. Every sentence must stay true to the business
 * rules (docs in medixa-backend: docs/requirements/01-business-requirements.md). Copy is reviewed by the owner (Q8).
 */
export const site = {
  /** Name users see. Open question Q11 (DOTMEDIXA or Medixa): change it here only. */
  name: 'DOTMEDIXA',
  legalName: 'Medis Group LLP',
  description:
    'Hospitals and diagnostic centres in Pune and Mumbai post a fault on an imaging machine. Verified service engineers reply with their availability and their charge.',
  cities: ['Pune', 'Mumbai'],
  supportEmail: 'support@dotmedixa.com',
  securityEmail: 'security@dotmedixa.com',
  /** Initial equipment categories (OD-13, decided 2026-12-04). */
  equipmentCategories: [
    'CT',
    'MRI',
    'X-ray, DR and CR',
    'C-arm',
    'Cath lab',
    'Mammography',
    'Ultrasound',
    'DEXA',
    'PET-CT',
  ],
} as const;
