/**
 * Fictional sample RFQ inquiry records for prototype demonstration.
 * All records are explicitly tagged with isDemoData: true.
 */

export const initialDemoRFQs = [
  {
    rfqId: 'RFQ-2026-0001',
    buyerName: 'Aarav Mehta (Demo Buyer)',
    buyerEmail: 'procurement.demo1@example.com',
    nodeId: 'NODE-BD-01',
    targetQuantity: 25000,
    submittedAt: '2026-11-29T10:15:00.000Z',
    status: 'Under Review',
    source: 'local-demo',
    isDemoData: true,
  },
  {
    rfqId: 'RFQ-2026-0002',
    buyerName: 'Priya Nair (Demo Buyer)',
    buyerEmail: 'sourcing.demo2@example.com',
    nodeId: 'NODE-GJ-02',
    targetQuantity: 12000,
    submittedAt: '2026-12-01T08:42:00.000Z',
    status: 'Contacted',
    source: 'local-demo',
    isDemoData: true,
  },
  {
    rfqId: 'RFQ-2026-0003',
    buyerName: 'Rohan Kulkarni (Demo Buyer)',
    buyerEmail: 'supply.demo3@example.com',
    nodeId: 'NODE-MH-03',
    targetQuantity: 50000,
    submittedAt: '2026-12-02T16:20:00.000Z',
    status: 'New',
    source: 'local-demo',
    isDemoData: true,
  },
];
