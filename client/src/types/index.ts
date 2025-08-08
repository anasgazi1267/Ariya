export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export interface AppUser {
  id: string;
  telegramId: string;
  username?: string;
  firstName: string;
  lastName?: string;
  photoUrl?: string;
  keyBalance: number;
  dailyAdsWatched: number;
  referralCode: string;
  totalReferrals: number;
}

export interface ImageData {
  id: string;
  url: string;
  previewUrl?: string;
  category: string;
  source: string;
  isPremium: boolean;
  unlockCost: number;
  metadata?: any;
}

export interface UnlockedImageData {
  images: ImageData[];
  count: number;
}

export interface ReferralStats {
  totalReferrals: number;
  keysEarned: number;
}

export interface ReferralData {
  referrals: AppUser[];
  stats: ReferralStats;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        initDataUnsafe: {
          user?: TelegramUser;
        };
        showAlert: (message: string) => void;
        showConfirm: (message: string, callback: (confirmed: boolean) => void) => void;
      };
    };
    show_9687130?: (options?: any) => Promise<void>;
  }
}
