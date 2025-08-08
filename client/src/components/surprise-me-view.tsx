import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Play, Sparkles, Gift } from 'lucide-react';
import type { AppUser } from '../types';
import { apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import { useAds } from '../hooks/use-ads';

interface SurpriseMeViewProps {
  user: AppUser;
  onUpdateUser: () => void;
}

export default function SurpriseMeView({ user, onUpdateUser }: SurpriseMeViewProps) {
  const [adsWatched, setAdsWatched] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const { watchRewardedAd, isAdLoading } = useAds();
  const { toast } = useToast();

  const surpriseUnlockMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/surprise-unlock', {
        userId: user.id
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        toast({
          title: "Surprise Unlocked!",
          description: `You've unlocked a premium image! Check your unlocked collection.`,
        });
        setAdsWatched(0);
        onUpdateUser();
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to unlock surprise image. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleWatchAd = async () => {
    if (user.dailyAdsWatched >= 500) {
      toast({
        title: "Daily Limit Reached",
        description: "You've reached the maximum of 500 ads per day. Come back tomorrow!",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    try {
      await watchRewardedAd();
      
      // Update ad count on server
      await apiRequest('POST', '/api/watch-ad', {
        userId: user.id
      });
      
      const newCount = adsWatched + 1;
      setAdsWatched(newCount);
      
      if (newCount >= 5) {
        // Unlock surprise image
        surpriseUnlockMutation.mutate();
      } else {
        toast({
          title: "Ad Completed!",
          description: `${5 - newCount} more ads needed to unlock a surprise image!`,
        });
      }
      
      onUpdateUser();
    } catch (error) {
      console.error('Error watching ad:', error);
      toast({
        title: "Ad Failed",
        description: "Could not load advertisement. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const progressPercentage = (adsWatched / 5) * 100;

  return (
    <div className="max-w-md mx-auto">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🎁</div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
          Surprise Me!
        </h2>
        <p className="text-gray-300">
          Watch 5 ads to unlock a random premium image
        </p>
      </div>

      {/* Progress Section */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-6 mb-6 border border-purple-500/20">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Progress</h3>
          <span className="text-purple-400 font-bold">{adsWatched}/5</span>
        </div>
        
        <div className="w-full bg-gray-700 rounded-full h-4 mb-4">
          <div 
            className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 h-4 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        <div className="flex justify-center space-x-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                i < adsWatched 
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                  : 'bg-gray-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Action Button */}
      <div className="space-y-4">
        <button 
          onClick={handleWatchAd}
          disabled={isAdLoading || isProcessing || user.dailyAdsWatched >= 500}
          className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 hover:from-purple-700 hover:via-pink-700 hover:to-blue-700 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 transition-all duration-300 transform hover:scale-[1.02] shadow-lg"
        >
          {isAdLoading || isProcessing ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Loading Ad...</span>
            </>
          ) : adsWatched >= 5 ? (
            <>
              <Gift size={24} />
              <span>Unlocking Surprise...</span>
            </>
          ) : (
            <>
              <Play size={20} />
              <span>Watch Ad ({5 - adsWatched} left)</span>
            </>
          )}
        </button>

        {adsWatched > 0 && adsWatched < 5 && (
          <div className="text-center text-gray-400 text-sm">
            You're {5 - adsWatched} ads away from a surprise unlock!
          </div>
        )}
      </div>

      {/* Info Section */}
      <div className="mt-8 bg-gray-900/50 rounded-xl p-4 border border-gray-700">
        <div className="flex items-center space-x-2 mb-2">
          <Sparkles size={16} className="text-yellow-400" />
          <span className="font-semibold text-white">How it works:</span>
        </div>
        <ul className="text-sm text-gray-300 space-y-1">
          <li>• Watch 5 advertisements in a row</li>
          <li>• Get a random premium image unlocked</li>
          <li>• Higher chance for rare & exclusive content</li>
          <li>• Images are saved to your collection</li>
        </ul>
      </div>
    </div>
  );
}