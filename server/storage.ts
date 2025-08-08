import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import { eq, and, desc, count, gte } from "drizzle-orm";
import { 
  users, 
  images, 
  unlockedImages, 
  referrals,
  type User,
  type InsertUser,
  type Image,
  type InsertImage,
  type UnlockedImage,
  type InsertUnlockedImage,
  type Referral,
  type InsertReferral
} from "@shared/schema";
import { randomUUID } from "crypto";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByTelegramId(telegramId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  updateUserKeys(id: string, keyChange: number): Promise<User>;
  resetDailyAds(userId: string): Promise<void>;

  // Image methods
  getImages(category?: string, limit?: number, offset?: number): Promise<Image[]>;
  getImage(id: string): Promise<Image | undefined>;
  createImage(image: InsertImage): Promise<Image>;
  getRandomImage(): Promise<Image | undefined>;

  // Unlock methods
  isImageUnlocked(userId: string, imageId: string): Promise<boolean>;
  unlockImage(userId: string, imageId: string): Promise<void>;
  getUserUnlockedImages(userId: string): Promise<Image[]>;
  getUserUnlockedCount(userId: string): Promise<number>;

  // Referral methods
  createReferral(referral: InsertReferral): Promise<Referral>;
  getUserReferrals(userId: string): Promise<User[]>;
  getReferralStats(userId: string): Promise<{ totalReferrals: number; keysEarned: number }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByTelegramId(telegramId: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.telegramId, telegramId)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const referralCode = randomUUID().substring(0, 8);
    const userData = {
      ...user,
      referralCode,
      keyBalance: user.referredBy ? 5 : 0, // Bonus keys if referred
    };

    const result = await db.insert(users).values(userData).returning();
    
    // If user was referred, create referral record and reward referrer
    if (user.referredBy) {
      const referrer = await db.select().from(users).where(eq(users.referralCode, user.referredBy)).limit(1);
      if (referrer[0]) {
        await db.insert(referrals).values({
          referrerId: referrer[0].id,
          referredId: result[0].id,
        });
        
        await db.update(users)
          .set({ 
            keyBalance: referrer[0].keyBalance + 5,
            totalReferrals: referrer[0].totalReferrals + 1
          })
          .where(eq(users.id, referrer[0].id));
      }
    }

    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const result = await db.update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async updateUserKeys(id: string, keyChange: number): Promise<User> {
    const user = await this.getUser(id);
    if (!user) throw new Error("User not found");
    
    const newBalance = Math.max(0, user.keyBalance + keyChange);
    return this.updateUser(id, { keyBalance: newBalance });
  }

  async resetDailyAds(userId: string): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    await db.update(users)
      .set({ dailyAdsWatched: 0 })
      .where(and(
        eq(users.id, userId),
        gte(users.lastAdDate, today)
      ));
  }

  async getImages(category?: string, limit = 20, offset = 0): Promise<Image[]> {
    let query = db.select().from(images);
    
    if (category && category !== 'all') {
      return query.where(eq(images.category, category)).orderBy(desc(images.createdAt)).limit(limit).offset(offset);
    }
    
    return query.orderBy(desc(images.createdAt)).limit(limit).offset(offset);
  }

  async getImage(id: string): Promise<Image | undefined> {
    const result = await db.select().from(images).where(eq(images.id, id)).limit(1);
    return result[0];
  }

  async createImage(image: InsertImage): Promise<Image> {
    const result = await db.insert(images).values(image).returning();
    return result[0];
  }

  async getRandomImage(): Promise<Image | undefined> {
    const sqlRandom = sql`RANDOM()`;
    const result = await db.select().from(images).orderBy(sqlRandom).limit(1);
    return result[0];
  }

  async isImageUnlocked(userId: string, imageId: string): Promise<boolean> {
    const result = await db.select().from(unlockedImages)
      .where(and(eq(unlockedImages.userId, userId), eq(unlockedImages.imageId, imageId)))
      .limit(1);
    return result.length > 0;
  }

  async unlockImage(userId: string, imageId: string): Promise<void> {
    await db.insert(unlockedImages).values({
      userId,
      imageId
    });
  }

  async getUserUnlockedImages(userId: string): Promise<Image[]> {
    const result = await db
      .select({ image: images })
      .from(unlockedImages)
      .innerJoin(images, eq(unlockedImages.imageId, images.id))
      .where(eq(unlockedImages.userId, userId))
      .orderBy(desc(unlockedImages.unlockedAt));
    
    return result.map(r => r.image);
  }

  async getUserUnlockedCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(unlockedImages)
      .where(eq(unlockedImages.userId, userId));
    return result[0].count;
  }

  async createReferral(referral: InsertReferral): Promise<Referral> {
    const result = await db.insert(referrals).values(referral).returning();
    return result[0];
  }

  async getUserReferrals(userId: string): Promise<User[]> {
    const result = await db
      .select({ user: users })
      .from(referrals)
      .innerJoin(users, eq(referrals.referredId, users.id))
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));
    
    return result.map(r => r.user);
  }

  async getReferralStats(userId: string): Promise<{ totalReferrals: number; keysEarned: number }> {
    const sumKeysEarned = sql`COALESCE(SUM(keys_earned), 0)::integer`;
    const result = await db
      .select({ 
        totalReferrals: count(),
        keysEarned: sumKeysEarned
      })
      .from(referrals)
      .where(eq(referrals.referrerId, userId));
    
    return {
      totalReferrals: result[0]?.totalReferrals || 0,
      keysEarned: Number(result[0]?.keysEarned) || 0
    };
  }
}

export const storage = new DatabaseStorage();
