import { useState, useEffect } from 'react';
import type { TelegramUser, AppUser } from '../types';
import { apiRequest } from '../lib/queryClient';

export function useTelegram() {
  const [telegramUser, setTelegramUser] = useState<TelegramUser | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initTelegram = async () => {
      try {
        if (window.Telegram?.WebApp) {
          const tg = window.Telegram.WebApp;
          tg.ready();
          tg.expand();

          const user = tg.initDataUnsafe?.user;
          if (user) {
            setTelegramUser(user);
            
            // Get referral code from URL
            const urlParams = new URLSearchParams(window.location.search);
            const referralCode = urlParams.get('ref');
            
            // Authenticate with backend
            const response = await apiRequest('POST', '/api/auth/telegram', {
              ...user,
              referral_code: referralCode
            });
            
            const userData = await response.json();
            setAppUser(userData);
          }
        } else {
          // Development mode - create mock user
          const mockUser: TelegramUser = {
            id: 123456789,
            first_name: 'Test',
            last_name: 'User',
            username: 'testuser',
          };
          setTelegramUser(mockUser);
          
          const response = await apiRequest('POST', '/api/auth/telegram', mockUser);
          const userData = await response.json();
          setAppUser(userData);
        }
      } catch (error) {
        console.error('Failed to initialize Telegram:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initTelegram();
  }, []);

  const updateUser = async (): Promise<AppUser | null> => {
    if (!appUser) return null;
    
    try {
      const response = await apiRequest('GET', `/api/users/${appUser.id}`);
      const userData = await response.json();
      setAppUser(userData);
      return userData;
    } catch (error) {
      console.error('Failed to update user:', error);
      return null;
    }
  };

  return {
    telegramUser,
    appUser,
    isLoading,
    updateUser,
    isReady: !isLoading && appUser !== null
  };
}
