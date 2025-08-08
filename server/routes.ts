import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { insertUserSchema } from "@shared/schema";

const telegramUserSchema = z.object({
  id: z.number(),
  first_name: z.string(),
  last_name: z.string().optional(),
  username: z.string().optional(),
  photo_url: z.string().optional(),
  referral_code: z.string().optional(),
});

const unlockImageSchema = z.object({
  imageId: z.string(),
  userId: z.string(),
});

const watchAdSchema = z.object({
  userId: z.string(),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Telegram WebApp auth
  app.post("/api/auth/telegram", async (req, res) => {
    try {
      const telegramUser = telegramUserSchema.parse(req.body);
      
      let user = await storage.getUserByTelegramId(telegramUser.id.toString());
      
      if (!user) {
        const userData = {
          telegramId: telegramUser.id.toString(),
          username: telegramUser.username,
          firstName: telegramUser.first_name,
          lastName: telegramUser.last_name,
          photoUrl: telegramUser.photo_url,
          referredBy: telegramUser.referral_code,
          referralCode: '',  // Will be generated in storage
        };
        
        user = await storage.createUser(userData);
      } else {
        // Update user info
        user = await storage.updateUser(user.id, {
          username: telegramUser.username,
          firstName: telegramUser.first_name,
          lastName: telegramUser.last_name,
          photoUrl: telegramUser.photo_url,
        });
      }
      
      res.json(user);
    } catch (error) {
      res.status(400).json({ error: "Invalid telegram user data" });
    }
  });

  // Get user profile
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Get images with filters
  app.get("/api/images", async (req, res) => {
    try {
      const category = req.query.category as string;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const images = await storage.getImages(category, limit, offset);
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to get images" });
    }
  });

  // Get user's unlocked images
  app.get("/api/users/:id/unlocked", async (req, res) => {
    try {
      const unlockedImages = await storage.getUserUnlockedImages(req.params.id);
      const unlockedCount = await storage.getUserUnlockedCount(req.params.id);
      
      res.json({
        images: unlockedImages,
        count: unlockedCount
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get unlocked images" });
    }
  });

  // Check if image is unlocked
  app.get("/api/users/:userId/unlocked/:imageId", async (req, res) => {
    try {
      const isUnlocked = await storage.isImageUnlocked(req.params.userId, req.params.imageId);
      res.json({ unlocked: isUnlocked });
    } catch (error) {
      res.status(500).json({ error: "Failed to check unlock status" });
    }
  });

  // Unlock image with keys
  app.post("/api/unlock", async (req, res) => {
    try {
      const { imageId, userId } = unlockImageSchema.parse(req.body);
      
      const user = await storage.getUser(userId);
      const image = await storage.getImage(imageId);
      
      if (!user || !image) {
        return res.status(404).json({ error: "User or image not found" });
      }

      const isAlreadyUnlocked = await storage.isImageUnlocked(userId, imageId);
      if (isAlreadyUnlocked) {
        return res.status(400).json({ error: "Image already unlocked" });
      }

      if (user.keyBalance < image.unlockCost) {
        return res.status(400).json({ error: "Insufficient keys" });
      }

      // Deduct keys and unlock image
      await storage.updateUserKeys(userId, -image.unlockCost);
      await storage.unlockImage(userId, imageId);
      
      const updatedUser = await storage.getUser(userId);
      res.json({ success: true, user: updatedUser });
    } catch (error) {
      res.status(400).json({ error: "Failed to unlock image" });
    }
  });

  // Watch ad to earn keys
  // Surprise unlock endpoint - unlock random premium image after 5 ads
  app.post("/api/surprise-unlock", async (req, res) => {
    try {
      const { userId } = req.body;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Get a random premium image that user hasn't unlocked
      const unlockedImageIds = await storage.getUserUnlockedImages(userId);
      const unlockedIds = unlockedImageIds.map((ui: any) => ui.imageId);
      
      const allPremiumImages = await storage.getImages();
      const availableImages = allPremiumImages.filter((img: any) => 
        img.isPremium && !unlockedIds.includes(img.id)
      );
      
      if (availableImages.length === 0) {
        return res.status(400).json({ error: "No premium images available to unlock" });
      }
      
      // Select random image
      const randomImage = availableImages[Math.floor(Math.random() * availableImages.length)];
      
      // Unlock the image
      await storage.unlockImage(userId, randomImage.id);
      
      res.json({ success: true, unlockedImage: randomImage });
    } catch (error) {
      console.error('Surprise unlock error:', error);
      res.status(500).json({ error: "Failed to unlock surprise image" });
    }
  });

  app.post("/api/watch-ad", async (req, res) => {
    try {
      const { userId } = watchAdSchema.parse(req.body);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check daily ad limit
      const today = new Date();
      const lastAdDate = user.lastAdDate ? new Date(user.lastAdDate) : null;
      const isSameDay = lastAdDate && 
        lastAdDate.getDate() === today.getDate() &&
        lastAdDate.getMonth() === today.getMonth() &&
        lastAdDate.getFullYear() === today.getFullYear();

      if (!isSameDay) {
        // Reset daily counter if new day
        await storage.updateUser(userId, {
          dailyAdsWatched: 0,
          lastAdDate: today
        });
      }

      if (user.dailyAdsWatched >= 500) {
        return res.status(400).json({ error: "Daily ad limit reached" });
      }

      // Award key and increment counter
      await storage.updateUser(userId, {
        keyBalance: user.keyBalance + 1,
        dailyAdsWatched: user.dailyAdsWatched + 1,
        lastAdDate: today
      });

      const updatedUser = await storage.getUser(userId);
      res.json({ success: true, user: updatedUser });
    } catch (error) {
      res.status(400).json({ error: "Failed to process ad reward" });
    }
  });

  // Get random image for surprise me
  app.get("/api/random-image", async (req, res) => {
    try {
      // Fetch from nekosapi
      const response = await fetch("https://api.nekosapi.com/v4/images/random");
      if (!response.ok) {
        throw new Error("Failed to fetch from nekosapi");
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to get random image" });
    }
  });

  // Get referral stats
  app.get("/api/users/:id/referrals", async (req, res) => {
    try {
      const referrals = await storage.getUserReferrals(req.params.id);
      const stats = await storage.getReferralStats(req.params.id);
      
      res.json({
        referrals,
        stats
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get referrals" });
    }
  });

  // Seed initial images (for development)
  app.post("/api/seed-images", async (req, res) => {
    try {
      const categories = ['anime', 'realistic', 'cosplay'];
      const sources = [
        { name: 'waifu.pics', endpoint: 'https://api.waifu.pics/sfw/waifu' },
        { name: 'waifu.im', endpoint: 'https://api.waifu.im/sfw/waifu', key: 'AYI5xNFUBvLosl2CgduYW2hZrCpZaM1oq-MOBzpdS0cjFCFJnU3z8X5BtaL4fnU__uScUQBBqpBOHlW1_X2NM7BXS5JRfrSd4zQEkmDDSoWfx4oAmKBhlEbB8id4jbhzRiiQgAOcO6wvS6Fqkd2x6s_KDzfIXKc33Aqam3SrSNU' }
      ];

      const images = [];
      
      for (const category of categories) {
        for (let i = 0; i < 10; i++) {
          const source = sources[Math.floor(Math.random() * sources.length)];
          
          try {
            const response = await fetch(source.endpoint + (source.key ? `?apikey=${source.key}` : ''));
            const data = await response.json();
            
            const imageUrl = data.url || data.images?.[0]?.url;
            if (imageUrl) {
              images.push({
                url: imageUrl,
                category,
                source: source.name,
                isPremium: Math.random() > 0.8,
                unlockCost: Math.random() > 0.8 ? 20 : 10
              });
            }
          } catch (error) {
            console.error(`Failed to fetch from ${source.name}:`, error);
          }
        }
      }

      const createdImages = [];
      for (const image of images) {
        try {
          const created = await storage.createImage(image);
          createdImages.push(created);
        } catch (error) {
          console.error("Failed to create image:", error);
        }
      }

      res.json({ message: `Created ${createdImages.length} images` });
    } catch (error) {
      res.status(500).json({ error: "Failed to seed images" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
