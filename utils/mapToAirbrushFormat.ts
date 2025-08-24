import { IssuanceFormData } from '@/types';

export function mapToAirbrushFormat(data: IssuanceFormData, walletAddress: string) {
  return {
    issuer: walletAddress,
    amount: data.amount,
    assetType: data.assetType,
    listingStatus: 'issued' as const,
    timestamp: new Date().toISOString(),
    investor: data.investor,
    lockupPeriod: data.lockupPeriod,
  };
}