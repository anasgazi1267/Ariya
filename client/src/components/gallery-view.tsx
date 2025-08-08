import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Dice6, Plus } from 'lucide-react';
import type { AppUser, ImageData } from '../types';
import ImageCard from './image-card';
import { useAds } from '../hooks/use-ads';
import { apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';

interface GalleryViewProps {
  user: AppUser;
  onUnlockImage: (imageId: string) => void;
  onUpdateUser: () => void;
}

export default function GalleryView({ user, onUnlockImage, onUpdateUser }: GalleryViewProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { showSurpriseAd } = useAds();
  const { toast } = useToast();

  const { data: images, isLoading: imagesLoading } = useQuery<ImageData[]>({
    queryKey: ['/api/images', selectedCategory],
    queryFn: async () => {
      const response = await fetch(`/api/images?category=${selectedCategory}`);
      if (!response.ok) throw new Error('Failed to fetch images');
      return response.json();
    }
  });

  const { data: unlockedData } = useQuery({
    queryKey: ['/api/users', user.id, 'unlocked'],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user.id}/unlocked`);
      if (!response.ok) throw new Error('Failed to fetch unlocked images');
      return response.json();
    }
  });

  const categories = [
    { id: 'all', label: 'All' },
    { id: 'anime', label: 'Anime' },
    { id: 'realistic', label: 'Realistic' },
    { id: 'cosplay', label: 'Cosplay' },
  ];

  const handleSurpriseMe = async () => {
    const success = await showSurpriseAd();
    if (success) {
      try {
        const response = await apiRequest('GET', '/api/random-image');
        const randomImage = await response.json();
        
        toast({
          title: "Surprise Image!",
          description: "Enjoy your random image reward!",
        });
        
        // Show the random image in a modal or new view
        console.log('Random image:', randomImage);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to get surprise image. Please try again.",
          variant: "destructive"
        });
      }
    }
  };

  if (imagesLoading) {
    return (
      <div className="text-center py-8">
        <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-text-secondary">Loading gallery...</p>
      </div>
    );
  }

  const totalImages = images?.length || 0;
  const unlockedCount = unlockedData?.count || 0;

  return (
    <div>
      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-dark-card rounded-xl p-4 text-center border border-gray-800">
          <div className="text-2xl font-bold text-primary">{unlockedCount}</div>
          <div className="text-sm text-text-secondary">Unlocked</div>
        </div>
        <div className="bg-dark-card rounded-xl p-4 text-center border border-gray-800">
          <div className="text-2xl font-bold text-accent">{totalImages}</div>
          <div className="text-sm text-text-secondary">Total Images</div>
        </div>
        <div className="bg-dark-card rounded-xl p-4 text-center border border-gray-800">
          <div className="text-2xl font-bold text-gold">{user.dailyAdsWatched}</div>
          <div className="text-sm text-text-secondary">Ads Today</div>
        </div>
      </div>

      {/* Surprise Me Button */}
      <div className="bg-gradient-to-r from-primary to-secondary rounded-xl p-6 mb-6 text-center">
        <h3 className="text-xl font-bold mb-2">
          <Dice6 className="inline mr-2" size={24} />
          Surprise Me
        </h3>
        <p className="text-sm opacity-90 mb-4">Watch 2 ads to unlock a random premium image!</p>
        <button 
          onClick={handleSurpriseMe}
          className="bg-white text-dark-bg px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center space-x-2 mx-auto"
        >
          <span>Start Surprise</span>
        </button>
      </div>

      {/* Category Filters */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`category-filter px-4 py-2 rounded-full text-sm whitespace-nowrap border ${
              selectedCategory === category.id ? 'active' : ''
            }`}
          >
            {category.label}
          </button>
        ))}
      </div>

      {/* Image Gallery */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {images?.map((image) => (
          <ImageCard
            key={image.id}
            image={image}
            isUnlocked={unlockedData?.images?.some((img: any) => img.id === image.id) || false}
            onUnlock={() => onUnlockImage(image.id)}
          />
        ))}
      </div>

      {/* Load More Button */}
      {images && images.length > 0 && (
        <div className="text-center mt-8">
          <button className="bg-dark-card border border-gray-700 text-text-primary px-6 py-3 rounded-lg hover:border-primary transition-colors flex items-center space-x-2 mx-auto">
            <Plus size={20} />
            <span>Load More Images</span>
          </button>
        </div>
      )}
    </div>
  );
}
