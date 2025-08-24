export type Issuance = {
    _id?:any;
    issuer: string;
    amount: number;
    assetType: string;
    listingStatus: 'issued' | 'listed';
    timestamp: string;
    cid?: string;
    txHash?: string;
  };
  
  export type IssuanceFormData = {
    investor: string;
    amount: number;
    assetType: string;
    lockupPeriod: number;
    document: File | null;
  };
  
  export type DashboardFilters = {
    cid: string;
    issuer: string;
    startDate: string;
    endDate: string;
  };