import { useState } from 'react';
import { X, Play } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { AppUser } from '../types';
import { useAds } from '../hooks/use-ads';
import { apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';

interface AdModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AppUser;
  onUpdateUser: () => void;
}

export default function AdModal({ isOpen, onClose, user, onUpdateUser }: AdModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const { watchRewardedAd, isAdLoading } = useAds();
  const { toast } = useToast();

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
      const success = await watchRewardedAd();
      if (success) {
        // Reward user on backend
        const response = await apiRequest('POST', '/api/watch-ad', {
          userId: user.id
        });
        
        const result = await response.json();
        if (result.success) {
          toast({
            title: "Key Earned!",
            description: "You earned 1 key! Keep watching ads to unlock more content.",
          });
          
          await onUpdateUser();
          onClose();
        }
      }
    } catch (error) {
      console.error('Failed to process ad reward:', error);
      toast({
        title: "Error",
        description: "Failed to process ad reward. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-dark-card border-gray-800 text-text-primary max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-semibold">
            🎥 Watch Ad to Earn Key
          </DialogTitle>
        </DialogHeader>
        
        <div className="text-center py-4">
          <div className="text-4xl mb-4">🎬</div>
          <p className="text-sm text-text-secondary mb-6">
            Watch a short advertisement to earn 1 key. This helps support our platform!
          </p>
          
          <div className="text-xs text-text-secondary mb-4">
            Daily Progress: {user.dailyAdsWatched}/500
          </div>
          
          <div className="space-y-3">
            <button 
              onClick={handleWatchAd}
              disabled={isAdLoading || isProcessing || user.dailyAdsWatched >= 500}
              className="w-full bg-gradient-to-r from-accent to-blue-500 text-white py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isAdLoading || isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <Play size={16} />
                  <span>Start Ad (30s)</span>
                </>
              )}
            </button>
            
            <button 
              onClick={onClose}
              className="w-full bg-gray-600 text-gray-300 py-3 rounded-lg font-medium hover:bg-gray-500 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
