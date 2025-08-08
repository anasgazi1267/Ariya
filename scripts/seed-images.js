import { neon } from '@neondatabase/serverless';
import fetch from 'node-fetch';

// Initialize database connection
const sql = neon(process.env.DATABASE_URL);

async function fetchRandomImages(api, count) {
  const images = [];
  
  for (let i = 0; i < count; i++) {
    try {
      let url, response, data;
      
      switch (api) {
        case 'waifu-pics-sfw':
          url = 'https://api.waifu.pics/sfw/waifu';
          response = await fetch(url);
          data = await response.json();
          if (data.url) {
            images.push({
              url: data.url,
              category: 'anime',
              source: 'waifu.pics',
              isPremium: false,
              unlockCost: 1
            });
          }
          break;
          
        case 'waifu-pics-nsfw':
          url = 'https://api.waifu.pics/nsfw/waifu';
          response = await fetch(url);
          data = await response.json();
          if (data.url) {
            images.push({
              url: data.url,
              category: 'anime',
              source: 'waifu.pics',
              isPremium: true,
              unlockCost: 3
            });
          }
          break;
          
        case 'nekosapi':
          url = 'https://api.nekosapi.com/v3/images/random?limit=1&rating=suggestive';
          response = await fetch(url);
          data = await response.json();
          if (data.items && data.items[0]) {
            const item = data.items[0];
            images.push({
              url: item.image_url,
              category: 'anime',
              source: 'nekosapi',
              isPremium: item.rating !== 'safe',
              unlockCost: item.rating === 'safe' ? 1 : 3
            });
          }
          break;
          
        case 'waifu-im':
          url = 'https://api.waifu.im/search/?included_tags=waifu&height=>=2000&width=>=2000';
          response = await fetch(url);
          data = await response.json();
          if (data.images && data.images[0]) {
            const item = data.images[0];
            images.push({
              url: item.url,
              category: 'anime',
              source: 'waifu.im',
              isPremium: item.is_nsfw,
              unlockCost: item.is_nsfw ? 3 : 1
            });
          }
          break;
      }
      
      // Add delay to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 100));
      
      if (i % 50 === 0) {
        console.log(`${api}: ${i}/${count} images fetched`);
      }
      
    } catch (error) {
      console.error(`Error fetching from ${api}:`, error.message);
    }
  }
  
  return images;
}

async function seedImages() {
  try {
    console.log('Starting image seeding process...');
    
    // Check current image count
    const existingImages = await sql`SELECT COUNT(*) as count FROM images`;
    console.log(`Current images in database: ${existingImages[0].count}`);
    
    if (existingImages[0].count >= 1000) {
      console.log('Database already has 1000+ images. Skipping...');
      return;
    }
    
    const targetTotal = 1200;
    const needed = targetTotal - existingImages[0].count;
    console.log(`Need to add ${needed} more images`);
    
    // Distribute fetching across different APIs
    const perApi = Math.ceil(needed / 4);
    
    console.log('Fetching from waifu.pics SFW...');
    const waifuSfwImages = await fetchRandomImages('waifu-pics-sfw', perApi);
    
    console.log('Fetching from waifu.pics NSFW...');
    const waifuNsfwImages = await fetchRandomImages('waifu-pics-nsfw', perApi);
    
    console.log('Fetching from nekosapi...');
    const nekosImages = await fetchRandomImages('nekosapi', perApi);
    
    console.log('Fetching from waifu.im...');
    const waifuImImages = await fetchRandomImages('waifu-im', perApi);
    
    // Combine all images
    const allImages = [
      ...waifuSfwImages,
      ...waifuNsfwImages,
      ...nekosImages,
      ...waifuImImages
    ];
    
    console.log(`Total images fetched: ${allImages.length}`);
    
    // Insert images in batches
    const batchSize = 50;
    let inserted = 0;
    
    for (let i = 0; i < allImages.length; i += batchSize) {
      const batch = allImages.slice(i, i + batchSize);
      
      for (const image of batch) {
        try {
          try {
            await sql`
              INSERT INTO images (url, category, source, is_premium, unlock_cost)
              VALUES (${image.url}, ${image.category}, ${image.source}, ${image.isPremium}, ${image.unlockCost})
            `;
          } catch (err) {
            // Skip duplicates silently
            if (!err.message.includes('duplicate key')) {
              throw err;
            }
          }
          inserted++;
        } catch (error) {
          console.error('Error inserting image:', error.message);
        }
      }
      
      console.log(`Inserted batch ${Math.floor(i/batchSize) + 1}/${Math.ceil(allImages.length/batchSize)}`);
    }
    
    // Final count
    const finalCount = await sql`SELECT COUNT(*) as count FROM images`;
    console.log(`✅ Seeding complete! Total images: ${finalCount[0].count}`);
    console.log(`✅ Successfully inserted ${inserted} new unique images`);
    
  } catch (error) {
    console.error('Error during seeding:', error);
  }
}

// Run the seeding
seedImages().then(() => {
  console.log('Image seeding finished');
  process.exit(0);
}).catch(error => {
  console.error('Seeding failed:', error);
  process.exit(1);
});