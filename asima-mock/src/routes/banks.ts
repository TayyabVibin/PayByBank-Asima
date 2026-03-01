import { Router } from 'express';

export const banksRouter = Router();

const PIS_BANKS = [
  { bank_name: 'lloyds-bank', display_name: 'Lloyds Bank', logo: 'https://example.com/logos/lloyds.png', status: 'active', ob_version: '3.1' },
  { bank_name: 'hsbc', display_name: 'HSBC', logo: 'https://example.com/logos/hsbc.png', status: 'active', ob_version: '4.0' },
  { bank_name: 'barclays', display_name: 'Barclays', logo: 'https://example.com/logos/barclays.png', status: 'active', ob_version: '3.1' },
  { bank_name: 'natwest', display_name: 'NatWest', logo: 'https://example.com/logos/natwest.png', status: 'active', ob_version: '3.1' },
  { bank_name: 'santander', display_name: 'Santander', logo: 'https://example.com/logos/santander.png', status: 'active', ob_version: '4.0' },
];

banksRouter.get('/', (req, res) => {
  const type = (req.query.type as string) || 'pis';
  const data = type === 'pis' ? PIS_BANKS : PIS_BANKS;
  res.json({ data });
});
