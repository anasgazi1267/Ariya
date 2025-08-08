import { Play, Share, Gift, Clock } from 'lucide-react';
import type { AppUser } from '../types';

interface EarnKeysViewProps {
  user: AppUser;
  onShowAdModal: () => void;
  onUpdateUser: () => void;
}

export default function EarnKeysView({ user, onShowAdModal, onUpdateUser }: EarnKeysViewProps) {
  const dailyProgress = (user.dailyAdsWatched / 200) * 100;
  const remainingAds = 200 - user.dailyAdsWatched;

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">💰 Earn Free Keys</h2>
        <p className="text-text-secondary">Watch ads to earn keys and unlock premium content!</p>
      </div>

      {/* Daily Progress */}
      <div className="bg-dark-card rounded-xl p-6 mb-6 border border-gray-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Daily Progress</h3>
          <span className="text-sm text-text-secondary">{user.dailyAdsWatched}/200</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-primary to-secondary h-3 rounded-full transition-all duration-300" 
            style={{ width: `${dailyProgress}%` }}
          />
        </div>
        <p className="text-sm text-text-secondary mt-2">{remainingAds} ads remaining today</p>
      </div>

      {/* Earning Options */}
      <div className="space-y-4">
        <div className="bg-dark-card rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-accent to-blue-500 rounded-xl flex items-center justify-center">
                <Play className="text-white" size={20} />
              </div>
              <div>
                <h4 className="font-semibold">Rewarded Video</h4>
                <p className="text-sm text-text-secondary">Watch a short video ad</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-gold">+1 Key</div>
              <button 
                onClick={onShowAdModal}
                disabled={user.dailyAdsWatched >= 200}
                className="bg-gradient-to-r from-accent to-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {user.dailyAdsWatched >= 200 ? 'Limit Reached' : 'Watch Ad'}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-dark-card rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-primary to-secondary rounded-xl flex items-center justify-center">
                <Share className="text-white" size={20} />
              </div>
              <div>
                <h4 className="font-semibold">Invite Friends</h4>
                <p className="text-sm text-text-secondary">Each friend gives you 5 keys</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-gold">+5 Keys</div>
              <button className="bg-gradient-to-r from-primary to-secondary text-white px-4 py-2 rounded-lg text-sm font-medium mt-2">
                Invite Now
              </button>
            </div>
          </div>
        </div>

        <div className="bg-dark-card rounded-xl p-6 border border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-gold to-yellow-500 rounded-xl flex items-center justify-center">
                <Gift className="text-dark-bg" size={20} />
              </div>
              <div>
                <h4 className="font-semibold">Daily Bonus</h4>
                <p className="text-sm text-text-secondary">Come back tomorrow</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-gray-500">+3 Keys</div>
              <button className="bg-gray-600 text-gray-400 px-4 py-2 rounded-lg text-sm font-medium mt-2 cursor-not-allowed flex items-center space-x-1" disabled>
                <Clock size={16} />
                <span>23:45:12</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
