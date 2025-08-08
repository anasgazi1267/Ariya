import { useState } from 'react';
import { useTelegram } from '../hooks/use-telegram';
import TelegramHeader from '../components/telegram-header';
import NavigationTabs from '../components/navigation-tabs';
import GalleryView from '../components/gallery-view';
import UnlockedGalleryView from '../components/unlocked-gallery-view';
import SurpriseMeView from '../components/surprise-me-view';
import EarnKeysView from '../components/earn-keys-view';
import ReferralView from '../components/referral-view';
import AdModal from '../components/ad-modal';
import UnlockModal from '../components/unlock-modal';

export default function Home() {
  const { appUser, isLoading, updateUser, isReady, debugInfo } = useTelegram();
  const [activeTab, setActiveTab] = useState<'gallery' | 'unlocked' | 'surprise' | 'earn' | 'referral'>('gallery');
  const [showAdModal, setShowAdModal] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isReady || !appUser) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">❌</div>
          <h1 className="text-xl font-bold text-text-primary mb-2">Connection Failed</h1>
          <p className="text-text-secondary">Unable to connect to Telegram Mini App</p>
          <p className="text-xs text-text-secondary mt-2">Debug: Loading={isLoading.toString()}, AppUser={!!appUser}</p>
          {debugInfo && <p className="text-xs text-yellow-500 mt-1">{debugInfo}</p>}
        </div>
      </div>
    );
  }

  const handleUnlockImage = (imageId: string) => {
    setSelectedImageId(imageId);
    setShowUnlockModal(true);
  };

  return (
    <div className="min-h-screen bg-dark-bg text-text-primary font-inter">
      <TelegramHeader user={appUser} />
      <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {activeTab === 'gallery' && (
          <GalleryView 
            user={appUser} 
            onUnlockImage={handleUnlockImage}
            onUpdateUser={updateUser}
          />
        )}
        {activeTab === 'unlocked' && (
          <UnlockedGalleryView user={appUser} />
        )}
        {activeTab === 'surprise' && (
          <SurpriseMeView user={appUser} onUpdateUser={updateUser} />
        )}
        {activeTab === 'earn' && (
          <EarnKeysView 
            user={appUser} 
            onShowAdModal={() => setShowAdModal(true)}
            onUpdateUser={updateUser}
          />
        )}
        {activeTab === 'referral' && (
          <ReferralView user={appUser} />
        )}
      </div>

      <AdModal 
        isOpen={showAdModal}
        onClose={() => setShowAdModal(false)}
        user={appUser}
        onUpdateUser={updateUser}
      />
      
      <UnlockModal
        isOpen={showUnlockModal}
        onClose={() => setShowUnlockModal(false)}
        user={appUser}
        imageId={selectedImageId}
        onUpdateUser={updateUser}
      />
    </div>
  );
}
