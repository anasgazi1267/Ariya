import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  telegramId: text("telegram_id").notNull().unique(),
  username: text("username"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  photoUrl: text("photo_url"),
  keyBalance: integer("key_balance").notNull().default(0),
  dailyAdsWatched: integer("daily_ads_watched").notNull().default(0),
  lastAdDate: timestamp("last_ad_date"),
  referralCode: text("referral_code").notNull().unique(),
  referredBy: text("referred_by"),
  totalReferrals: integer("total_referrals").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const images = pgTable("images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  previewUrl: text("preview_url"),
  category: text("category").notNull(),
  source: text("source").notNull(), // 'waifu.pics', 'waifu.im', 'nekosapi'
  isPremium: boolean("is_premium").notNull().default(false),
  unlockCost: integer("unlock_cost").notNull().default(10),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const unlockedImages = pgTable("unlocked_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id),
  imageId: text("image_id").notNull().references(() => images.id),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
});

export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referrerId: text("referrer_id").notNull().references(() => users.id),
  referredId: text("referred_id").notNull().references(() => users.id),
  keysEarned: integer("keys_earned").notNull().default(5),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertImageSchema = createInsertSchema(images).omit({
  id: true,
  createdAt: true,
});

export const insertUnlockedImageSchema = createInsertSchema(unlockedImages).omit({
  id: true,
  unlockedAt: true,
});

export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Image = typeof images.$inferSelect;
export type InsertImage = z.infer<typeof insertImageSchema>;
export type UnlockedImage = typeof unlockedImages.$inferSelect;
export type InsertUnlockedImage = z.infer<typeof insertUnlockedImageSchema>;
export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = z.infer<typeof insertReferralSchema>;
