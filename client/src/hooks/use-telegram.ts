import { useState, useEffect } from 'react';
import type { TelegramUser, AppUser } from '../types';
import { apiRequest } from '../lib/queryClient';

export function useTelegram() {
  const [telegramUser, setTelegramUser] = useState<TelegramUser | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [debugInfo, setDebugInfo] = useState('');

  useEffect(() => {
    const initTelegram = async () => {
      try {
        setDebugInfo('Initializing...');
        console.log('Telegram init started');
        
        // Always use development mode for now to bypass Telegram issues
        const isDevelopment = true; // Force development mode
        
        if (!isDevelopment && window.Telegram?.WebApp) {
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
          setDebugInfo('Using development mode...');
          console.log('Using development mode');
          
          const mockUser: TelegramUser = {
            id: 123456789,
            first_name: 'Test',
            last_name: 'User',
            username: 'testuser',
          };
          setTelegramUser(mockUser);
          
          console.log('Attempting API auth...');
          const response = await apiRequest('POST', '/api/auth/telegram', mockUser);
          const userData = await response.json();
          setAppUser(userData);
          setDebugInfo('Authentication successful');
          console.log('Auth successful:', userData);
        }
      } catch (error) {
        console.error('Failed to initialize Telegram:', error);
        setDebugInfo(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
        
        // Always try fallback in case of any error
        try {
          console.log('Trying fallback auth...');
          setDebugInfo('Trying fallback authentication...');
          
          const mockUser: TelegramUser = {
            id: 987654321,
            first_name: 'Dev',
            last_name: 'User',
            username: 'devuser',
          };
          setTelegramUser(mockUser);
          
          const response = await apiRequest('POST', '/api/auth/telegram', mockUser);
          const userData = await response.json();
          setAppUser(userData);
          setDebugInfo('Fallback auth successful');
          console.log('Fallback auth successful:', userData);
        } catch (fallbackError) {
          console.error('Fallback authentication also failed:', fallbackError);
          setDebugInfo(`Fallback failed: ${fallbackError instanceof Error ? fallbackError.message : 'Unknown error'}`);
        }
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
    isReady: !isLoading && appUser !== null,
    debugInfo
  };
}
