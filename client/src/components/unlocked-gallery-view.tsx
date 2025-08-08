import { useQuery } from '@tanstack/react-query';
import type { AppUser } from '../types';
import ImageCard from './image-card';

interface UnlockedGalleryViewProps {
  user: AppUser;
}

export default function UnlockedGalleryView({ user }: UnlockedGalleryViewProps) {
  const { data: unlockedImages, isLoading } = useQuery({
    queryKey: ['/api/users', user.id, 'unlocked'],
    enabled: !!user
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="aspect-[3/4] bg-gray-800 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  const images = (unlockedImages as any)?.images || [];
  
  if (!images || images.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🔒</div>
        <h3 className="text-xl font-bold text-text-primary mb-2">No Unlocked Images</h3>
        <p className="text-text-secondary">
          Start unlocking images from the gallery to see them here!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Your Unlocked Collection
        </h2>
        <p className="text-text-secondary mt-2">
          You have unlocked {images.length} premium images
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image: any) => (
          <ImageCard
            key={image.id}
            image={image}
            isUnlocked={true}
            onUnlock={() => {}} // No unlock needed - already unlocked
          />
        ))}
      </div>
    </div>
  );
}