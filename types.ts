
export enum UserRole {
  CARGO_OWNER = 'CARGO_OWNER',
  TRANSPORTER = 'TRANSPORTER',
  ADMIN = 'ADMIN'
}

export enum SubscriptionStatus {
  NONE = 'NONE',
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  REJECTED = 'REJECTED',
  EXPIRED = 'EXPIRED'
}

export interface User {
  id: string;
  name: string;
  email?: string; // Added email field
  password?: string;
  role: UserRole;
  subscriptionStatus: SubscriptionStatus;
  subscriptionExpiry?: Date;
  phoneNumber?: string;
  joinedAt: number;
}

export enum ListingType {
  CARGO = 'CARGO',
  TRUCK = 'TRUCK'
}

export interface Listing {
  id: string;
  userId: string;
  userName: string;
  type: ListingType;
  title: string;
  origin: string;
  destination: string; // "Qualquer" for trucks willing to go anywhere
  description: string;
  specifications: string; // Weight, Volume, Truck Type
  priceEstimate?: string;
  dateAvailable: string;
  createdAt: number;
}

export interface MatchResult {
  matchId: string;
  reason: string;
  score: number;
}