import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndMapPublishedCreatorPlants,
  isRecordPublished,
  mapCreatorPlantToPublicDTO,
} from '../services/zohoCreatorService.js';

const SAMPLE_CREATOR_RECORDS = [
  {
    ID: '4123456000000123001',
    Real_Plant_Name: 'Confidential Alpha Pharma Unit',
    Factory_Address: 'Plot 99, Confidential Industrial Park, Baddi',
    License_Number: 'SECRET-LIC-HP-001',
    Masked_Node_ID: 'NODE-BD-01',
    Molecule: 'Paracetamol',
    Dosage_Form: 'Tablets',
    Certification: 'WHO-GMP',
    MOQ: '10000',
    Published_to_Commerce: 'true',
    Internal_Notes: 'Must never leak',
  },
  {
    ID: '4123456000000123002',
    Real_Plant_Name: 'Confidential Unpublished Plant',
    Factory_Address: 'Plot 42, Restricted Zone, Ankleshwar',
    License_Number: 'SECRET-LIC-GJ-002',
    Masked_Node_ID: 'NODE-GJ-02',
    Molecule: 'Amoxicillin',
    Dosage_Form: 'Capsules',
    Certification: 'Schedule M',
    MOQ: 5000,
    Published_to_Commerce: 'false',
  },
  {
    ID: '4123456000000123003',
    Real_Plant_Name: 'Confidential Pune Facility',
    Factory_Address: 'MIDC Sector C, Pune',
    License_Number: 'SECRET-LIC-MH-003',
    Masked_Node_ID: 'NODE-MH-03',
    Molecule: 'Metformin',
    Dosage_Form: 'Tablets',
    Certification: 'WHO-GMP',
    MOQ: 15000,
    Published_to_Commerce: true,
  },
  {
    ID: '4123456000000123004',
    Real_Plant_Name: 'Draft Plant Without Flag',
    Factory_Address: 'Draft Address',
    License_Number: 'SECRET-LIC-DRAFT',
    Masked_Node_ID: 'NODE-DR-04',
    Molecule: 'Ibuprofen',
    Dosage_Form: 'Tablets',
    Certification: 'WHO-GMP',
    MOQ: 20000,
    Published_to_Commerce: false,
  },
];

test('isRecordPublished accepts boolean true and string "true", rejects false/missing', () => {
  assert.equal(isRecordPublished({ Published_to_Commerce: true }), true);
  assert.equal(isRecordPublished({ Published_to_Commerce: 'true' }), true);
  assert.equal(isRecordPublished({ Published_to_Commerce: ' True ' }), true);
  assert.equal(isRecordPublished({ Published_to_Commerce: false }), false);
  assert.equal(isRecordPublished({ Published_to_Commerce: 'false' }), false);
  assert.equal(isRecordPublished({ Published_to_Commerce: '' }), false);
  assert.equal(isRecordPublished({}), false);
});

test('filterAndMapPublishedCreatorPlants includes ONLY Published_to_Commerce = true records', () => {
  const result = filterAndMapPublishedCreatorPlants(SAMPLE_CREATOR_RECORDS);
  assert.equal(result.length, 2);
  assert.deepEqual(
    result.map((r) => r.nodeId),
    ['NODE-BD-01', 'NODE-MH-03']
  );
});

test('mapCreatorPlantToPublicDTO strips all confidential and internal Creator fields', () => {
  const dto = mapCreatorPlantToPublicDTO(SAMPLE_CREATOR_RECORDS[0]);

  assert.deepEqual(Object.keys(dto).sort(), [
    'certification',
    'dosageForm',
    'molecule',
    'moq',
    'nodeId',
  ]);

  assert.deepEqual(dto, {
    nodeId: 'NODE-BD-01',
    molecule: 'Paracetamol',
    dosageForm: 'Tablets',
    certification: 'WHO-GMP',
    moq: 10000,
  });

  for (const forbidden of [
    'ID',
    'id',
    'Real_Plant_Name',
    'realPlantName',
    'Factory_Address',
    'factoryAddress',
    'License_Number',
    'licenseNumber',
    'Published_to_Commerce',
    'Internal_Notes',
  ]) {
    assert.equal(forbidden in dto, false, `Confidential field "${forbidden}" must never be exposed`);
  }
});
