import { Lock, Unlock, Crown } from 'lucide-react';
import type { ImageData } from '../types';

interface ImageCardProps {
  image: ImageData;
  isUnlocked: boolean;
  onUnlock: () => void;
}

export default function ImageCard({ image, isUnlocked, onUnlock }: ImageCardProps) {
  return (
    <div className={`image-card bg-dark-card rounded-xl overflow-hidden border transition-all ${
      isUnlocked ? 'border-green-500' : image.isPremium ? 'border-gold' : 'border-gray-800 hover:border-accent'
    }`}>
      <div className="relative aspect-square">
        <img 
          src={isUnlocked ? image.url : (image.previewUrl || image.url)} 
          alt={`${image.category} content`}
          className={`w-full h-full object-cover ${!isUnlocked ? 'blur-md' : ''}`}
        />
        
        {/* Status indicator */}
        <div className="absolute top-2 right-2">
          <div className={`p-1 rounded-full ${
            isUnlocked ? 'bg-green-500' : image.isPremium ? 'bg-gold' : 'bg-gray-600'
          }`}>
            {isUnlocked ? (
              <Unlock className="text-white w-3 h-3" />
            ) : image.isPremium ? (
              <Crown className="text-dark-bg w-3 h-3" />
            ) : (
              <Lock className="text-white w-3 h-3" />
            )}
          </div>
        </div>

        {/* Unlock overlay */}
        {!isUnlocked && (
          <div className="absolute inset-0 bg-black bg-opacity-60 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">
                {image.isPremium ? '👑' : '🔒'}
              </div>
              <button 
                onClick={onUnlock}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${
                  image.isPremium 
                    ? 'bg-gradient-to-r from-gold to-yellow-500 text-dark-bg'
                    : 'bg-gradient-to-r from-accent to-blue-500 text-white'
                }`}
              >
                {image.isPremium ? (
                  <>👑 {image.unlockCost} Keys</>
                ) : (
                  <>🔑 {image.unlockCost} Keys</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Card footer */}
      <div className="p-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-text-secondary capitalize">
            {image.category} #{image.id.substring(0, 6)}
          </span>
          <span className={`text-xs px-2 py-1 rounded-full font-medium ${
            isUnlocked 
              ? 'bg-green-500 text-white'
              : image.isPremium
                ? 'bg-gold text-dark-bg'
                : 'bg-gray-600 text-white'
          }`}>
            {isUnlocked ? 'Unlocked' : image.isPremium ? 'Premium' : 'Locked'}
          </span>
        </div>
      </div>
    </div>
  );
}
