
import React from 'react';
import { Rule } from '../types';

interface RuleCardProps {
  rule: Rule;
  language: 'en' | 'bn';
}

const RuleCard: React.FC<RuleCardProps> = ({ rule, language }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mb-4">
        <i className={`fas ${rule.icon} text-blue-600 text-xl`}></i>
      </div>
      <h3 className="text-lg font-bold text-slate-800 mb-2">
        {language === 'bn' ? rule.bnTitle : rule.title}
      </h3>
      <p className="text-slate-600 text-sm leading-relaxed">
        {language === 'bn' ? rule.bnDescription : rule.description}
      </p>
    </div>
  );
};

export default RuleCard;
