import type { AppUser } from '../types';
import { Key, Heart } from 'lucide-react';

interface TelegramHeaderProps {
  user: AppUser;
}

export default function TelegramHeader({ user }: TelegramHeaderProps) {
  return (
    <div className="bg-dark-card border-b border-gray-800 sticky top-0 z-50">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
            <Heart className="text-white w-4 h-4 fill-current" />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Aria Waifu
          </h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="bg-gradient-to-r from-gold to-yellow-500 px-3 py-1 rounded-full flex items-center space-x-2">
            <Key className="text-dark-bg w-4 h-4" />
            <span className="text-dark-bg font-semibold text-sm">{user.keyBalance}</span>
          </div>
          <div className="w-8 h-8 bg-gray-700 rounded-full overflow-hidden">
            {user.photoUrl ? (
              <img 
                src={user.photoUrl} 
                alt="User Avatar" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-primary to-secondary flex items-center justify-center text-white text-xs font-bold">
                {user.firstName?.[0] || 'U'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
