import { useState } from 'react';
import { useToast } from './use-toast';

export function useAds() {
  const [isAdLoading, setIsAdLoading] = useState(false);
  const { toast } = useToast();

  const watchRewardedAd = async (): Promise<boolean> => {
    setIsAdLoading(true);
    
    try {
      if (window.show_9687130) {
        await window.show_9687130();
        return true;
      } else {
        throw new Error('Ad SDK not available');
      }
    } catch (error) {
      console.error('Ad failed:', error);
      toast({
        title: "Ad Failed",
        description: "The advertisement failed to load. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsAdLoading(false);
    }
  };

  const showSurpriseAd = async (): Promise<boolean> => {
    setIsAdLoading(true);
    
    try {
      if (window.show_9687130) {
        await window.show_9687130({
          type: 'inApp',
          inAppSettings: {
            frequency: 2,
            capping: 0.1,
            interval: 30,
            timeout: 5,
            everyPage: false
          }
        });
        return true;
      } else {
        throw new Error('Ad SDK not available');
      }
    } catch (error) {
      console.error('Surprise ad failed:', error);
      toast({
        title: "Ad Failed",
        description: "The surprise ads failed to load. Please try again.",
        variant: "destructive"
      });
      return false;
    } finally {
      setIsAdLoading(false);
    }
  };

  return {
    watchRewardedAd,
    showSurpriseAd,
    isAdLoading
  };
}
