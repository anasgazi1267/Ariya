import { useState } from 'react';
import { Unlock, Key, Play } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { AppUser } from '../types';
import { apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';

interface UnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: AppUser;
  imageId: string | null;
  onUpdateUser: () => void;
}

export default function UnlockModal({ isOpen, onClose, user, imageId, onUpdateUser }: UnlockModalProps) {
  const [isUnlocking, setIsUnlocking] = useState(false);
  const { toast } = useToast();

  const handleUnlockWithKeys = async () => {
    if (!imageId) return;
    
    setIsUnlocking(true);
    
    try {
      const response = await apiRequest('POST', '/api/unlock', {
        userId: user.id,
        imageId: imageId
      });
      
      const result = await response.json();
      if (result.success) {
        toast({
          title: "Image Unlocked!",
          description: "You have successfully unlocked this image.",
        });
        
        await onUpdateUser();
        onClose();
      }
    } catch (error: any) {
      const errorMsg = error.message || "Failed to unlock image";
      toast({
        title: "Unlock Failed",
        description: errorMsg,
        variant: "destructive"
      });
    } finally {
      setIsUnlocking(false);
    }
  };

  const unlockCost = 10; // Default cost, can be fetched from image data
  const canUnlock = user.keyBalance >= unlockCost;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-dark-card border-gray-800 text-text-primary max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-lg font-semibold">
            🔓 Unlock Image
          </DialogTitle>
        </DialogHeader>
        
        <div className="text-center py-4">
          <div className="text-4xl mb-4">🖼️</div>
          <p className="text-sm text-text-secondary mb-4">
            This will cost {unlockCost} keys. You currently have{' '}
            <span className="text-gold font-semibold">{user.keyBalance}</span> keys.
          </p>
          
          {!canUnlock && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
              <p className="text-red-400 text-sm">
                You need {unlockCost - user.keyBalance} more keys to unlock this image.
              </p>
            </div>
          )}
          
          <div className="space-y-3">
            <button 
              onClick={handleUnlockWithKeys}
              disabled={!canUnlock || isUnlocking}
              className="w-full bg-gradient-to-r from-primary to-secondary text-white py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isUnlocking ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Unlocking...</span>
                </>
              ) : (
                <>
                  <Key size={16} />
                  <span>Unlock for {unlockCost} Keys</span>
                </>
              )}
            </button>
            
            {!canUnlock && (
              <button 
                className="w-full bg-gradient-to-r from-accent to-blue-500 text-white py-3 rounded-lg font-medium flex items-center justify-center space-x-2"
                onClick={() => {
                  onClose();
                  // Navigate to earn keys tab - this would need to be passed as prop
                }}
              >
                <Play size={16} />
                <span>Watch Ads to Earn Keys</span>
              </button>
            )}
            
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
