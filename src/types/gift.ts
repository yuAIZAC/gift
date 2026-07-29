export type GiftDirection = "received" | "sent";
export type GiftStatus = "unused" | "used";

export interface Gift {
  id: string;
  direction: GiftDirection;
  title: string;
  imageUrl?: string;
  url?: string;
  amount?: number;
  partnerName: string;
  expiryDate?: string; // YYYY-MM-DD
  status: GiftStatus;
  memo?: string;
  createdAt: string;
  updatedAt: string;
}

export type GiftInput = Omit<Gift, "id" | "createdAt" | "updatedAt">;
