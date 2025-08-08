import { Images, Gift, Share, Unlock, Sparkles } from 'lucide-react';

interface NavigationTabsProps {
  activeTab: 'gallery' | 'unlocked' | 'surprise' | 'earn' | 'referral';
  onTabChange: (tab: 'gallery' | 'unlocked' | 'surprise' | 'earn' | 'referral') => void;
}

export default function NavigationTabs({ activeTab, onTabChange }: NavigationTabsProps) {
  const tabs = [
    { id: 'gallery', label: 'Gallery', icon: Images },
    { id: 'unlocked', label: 'Unlocked', icon: Unlock },
    { id: 'surprise', label: 'Surprise', icon: Sparkles },
    { id: 'earn', label: 'Earn Keys', icon: Gift },
    { id: 'referral', label: 'Refer', icon: Share },
  ] as const;

  return (
    <div className="bg-dark-card border-b border-gray-800">
      <div className="flex space-x-1 p-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`nav-tab flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center space-x-2 ${
              activeTab === id ? 'active' : ''
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
