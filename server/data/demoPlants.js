/**
 * Fictional internal pharmaceutical plant records for prototype demonstration.
 * CONFIDENTIAL BOUNDARY: This module must ONLY exist on the server and be
 * accessed through authenticated /api/admin/* endpoints.
 * Public storefront endpoints must pass records through toPublicFormulation().
 */

export const initialDemoPlants = [
  {
    id: 'PLT-INT-001',
    realPlantName: 'Apex Formulation Unit Alpha (Demo)',
    factoryAddress: 'Plot 14, Industrial Area Phase II, Baddi, Himachal Pradesh (Fictional Demo Address)',
    licenseNumber: 'DEMO-MFG-HP-2026-001',
    nodeId: 'NODE-BD-01',
    molecule: 'Paracetamol',
    dosageForm: 'Tablets',
    certification: 'WHO-GMP',
    moq: 10000,
    publicationStatus: 'Published',
    confidentialNotes:
      'Internal demo record only. Oral solid dosage compression line with blister packaging capability.',
    updatedAt: '2026-11-18T09:30:00.000Z',
    isDemoData: true,
  },
  {
    id: 'PLT-INT-002',
    realPlantName: 'Western Beta-Lactam Facility (Demo)',
    factoryAddress: 'Sector 8, GIDC Industrial Estate, Ankleshwar, Gujarat (Fictional Demo Address)',
    licenseNumber: 'DEMO-MFG-GJ-2026-002',
    nodeId: 'NODE-GJ-02',
    molecule: 'Amoxicillin',
    dosageForm: 'Capsules',
    certification: 'Schedule M',
    moq: 5000,
    publicationStatus: 'Published',
    confidentialNotes:
      'Internal demo record only. Dedicated hard gelatin capsule filling suite with segregated HVAC.',
    updatedAt: '2026-11-22T14:15:00.000Z',
    isDemoData: true,
  },
  {
    id: 'PLT-INT-003',
    realPlantName: 'Deccan Oral Solids Plant (Demo)',
    factoryAddress: 'Plot C-22, MIDC Industrial Area, Pune, Maharashtra (Fictional Demo Address)',
    licenseNumber: 'DEMO-MFG-MH-2026-003',
    nodeId: 'NODE-MH-03',
    molecule: 'Metformin',
    dosageForm: 'Tablets',
    certification: 'WHO-GMP',
    moq: 15000,
    publicationStatus: 'Published',
    confidentialNotes:
      'Internal demo record only. High-volume sustained and immediate-release tablet manufacturing block.',
    updatedAt: '2026-11-28T11:00:00.000Z',
    isDemoData: true,
  },
];
