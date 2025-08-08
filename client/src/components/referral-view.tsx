import { useQuery } from '@tanstack/react-query';
import { Copy, Share, User } from 'lucide-react';
import type { AppUser, ReferralData } from '../types';
import { useToast } from '../hooks/use-toast';

interface ReferralViewProps {
  user: AppUser;
}

export default function ReferralView({ user }: ReferralViewProps) {
  const { toast } = useToast();
  
  const { data: referralData } = useQuery<ReferralData>({
    queryKey: ['/api/users', user.id, 'referrals'],
    queryFn: async () => {
      const response = await fetch(`/api/users/${user.id}/referrals`);
      if (!response.ok) throw new Error('Failed to fetch referrals');
      return response.json();
    }
  });

  const referralLink = `http://t.me/AriaWifuubot/Ariya?ref=${user.referralCode}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(referralLink);
      toast({
        title: "Link Copied!",
        description: "Your referral link has been copied to clipboard.",
      });
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = referralLink;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      
      toast({
        title: "Link Copied!",
        description: "Your referral link has been copied to clipboard.",
      });
    }
  };

  const handleShareTelegram = () => {
    const message = encodeURIComponent(`Join me on Aria Waifu - Premium Gallery! 🔥\n\nGet free keys when you join: ${referralLink}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${message}`, '_blank');
  };

  const handleShareWhatsApp = () => {
    const message = encodeURIComponent(`Join me on Aria Waifu - Premium Gallery! 🔥\n\nGet free keys when you join: ${referralLink}`);
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const handleShareGeneral = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Aria Waifu - Premium Gallery',
        text: 'Join me on Aria Waifu and get free keys!',
        url: referralLink,
      });
    } else {
      handleCopyLink();
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">🚀 Referral Program</h2>
        <p className="text-text-secondary">Earn 5 keys for each friend you invite!</p>
      </div>

      {/* Referral Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-dark-card rounded-xl p-4 text-center border border-gray-800">
          <div className="text-2xl font-bold text-primary">{referralData?.stats.totalReferrals || user.totalReferrals}</div>
          <div className="text-sm text-text-secondary">Friends Invited</div>
        </div>
        <div className="bg-dark-card rounded-xl p-4 text-center border border-gray-800">
          <div className="text-2xl font-bold text-gold">{referralData?.stats.keysEarned || user.totalReferrals * 5}</div>
          <div className="text-sm text-text-secondary">Keys Earned</div>
        </div>
      </div>

      {/* Referral Link */}
      <div className="bg-dark-card rounded-xl p-6 border border-gray-800 mb-6">
        <h3 className="text-lg font-semibold mb-4">Your Referral Link</h3>
        <div className="flex items-center space-x-3">
          <input 
            type="text" 
            value={referralLink}
            className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            readOnly
          />
          <button 
            onClick={handleCopyLink}
            className="bg-gradient-to-r from-accent to-blue-500 text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            <Copy size={20} />
          </button>
        </div>
      </div>

      {/* Share Options */}
      <div className="space-y-4">
        <button 
          onClick={handleShareTelegram}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-xl flex items-center justify-center space-x-3 hover:opacity-90 transition-opacity"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.568 8.16l-1.58 7.44c-.12.536-.432.668-.864.42l-2.388-1.764-1.152 1.108c-.128.128-.236.236-.48.236l.168-2.388L16.692 8.5c.204-.18-.048-.284-.312-.104L10.08 12.64l-2.388-.756c-.516-.156-.528-.516.12-.768L20.712 7.32c.432-.156.804.108.66.54z"/>
          </svg>
          <span className="font-medium">Share on Telegram</span>
        </button>
        
        <button 
          onClick={handleShareWhatsApp}
          className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white p-4 rounded-xl flex items-center justify-center space-x-3 hover:opacity-90 transition-opacity"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488"/>
          </svg>
          <span className="font-medium">Share on WhatsApp</span>
        </button>
        
        <button 
          onClick={handleShareGeneral}
          className="w-full bg-gradient-to-r from-pink-600 to-pink-700 text-white p-4 rounded-xl flex items-center justify-center space-x-3 hover:opacity-90 transition-opacity"
        >
          <Share size={20} />
          <span className="font-medium">More Options</span>
        </button>
      </div>

      {/* Recent Referrals */}
      {referralData?.referrals && referralData.referrals.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold mb-4">Recent Referrals</h3>
          <div className="space-y-3">
            {referralData.referrals.slice(0, 5).map((referral) => (
              <div key={referral.id} className="bg-dark-card rounded-lg p-4 border border-gray-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center">
                    {referral.photoUrl ? (
                      <img 
                        src={referral.photoUrl} 
                        alt="User" 
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <User className="text-white w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <div className="font-medium">
                      {referral.username ? `@${referral.username}` : `${referral.firstName} ${referral.lastName || ''}`.trim()}
                    </div>
                    <div className="text-sm text-text-secondary">Recently joined</div>
                  </div>
                </div>
                <div className="text-gold font-semibold">+5 Keys</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
