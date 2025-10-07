import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SectionHeaderProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ icon: Icon, title, description }) => {
  return (
    <div className="section-header  border-gray-200 pb-4">
      <div className="header-title-area flex items-center mb-2">
        <Icon className="section-icon h-5 w-5 text-primary-600 mr-2" />
        <h3 className="section-title text-lg font-medium text-white">{title}</h3>
      </div>
      <p className="section-description text-sm text-gray-600">{description}</p>
    </div>
  );
};

export default SectionHeader;