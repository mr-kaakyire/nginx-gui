import React, { useState } from 'react';
import { LucideIcon } from 'lucide-react';

export interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  defaultTab?: string;
  className?: string;
}

const Tabs: React.FC<TabsProps> = ({ tabs, defaultTab, className = '' }) => {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.id);

  const activeTabContent = tabs.find(tab => tab.id === activeTab)?.content;

  return (
    <div className={`tabs-container w-full ${className}`}>
      {/* Tab Navigation */}
      <div className="tab-navigation bg-gray-50 p-1 rounded-lg mb-6">
        <nav className="tab-nav flex space-x-1" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  tab-button group inline-flex items-center px-4 py-2.5 rounded-md font-medium text-sm transition-all duration-200 flex-1 justify-center
                  ${isActive
                    ? 'tab-button-active bg-white text-gray-900 shadow-sm border border-gray-200'
                    : 'tab-button-inactive text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon 
                  className={`
                    tab-icon mr-2 h-4 w-4 transition-colors duration-200
                    ${isActive 
                      ? 'tab-icon-active text-gray-700' 
                      : 'tab-icon-inactive text-gray-500 group-hover:text-gray-700'
                    }
                  `} 
                />
                <span className="tab-label whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTabContent}
      </div>
    </div>
  );
};

export default Tabs;