export enum UserRole {
  USER = 'USER',
  NODE_OWNER = 'NODE_OWNER',
  ADMIN = 'ADMIN'
}

export enum HotspotStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  OFFLINE = 'OFFLINE',
  SUSPENDED = 'SUSPENDED',
  ARCHIVED = 'ARCHIVED'
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED'
}

export enum SessionStatus {
  PENDING = 'PENDING',
  ACTIVE = 'ACTIVE',
  ENDED = 'ENDED',
  EXPIRED = 'EXPIRED'
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  FAILED = 'FAILED'
}

export enum HotspotSortOption {
  PRICE = 'price',
  DISTANCE = 'distance',
  RATING = 'rating',
  SPEED = 'speed',
  NEWEST = 'newest'
}
