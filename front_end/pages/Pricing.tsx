import React from 'react';
import { Check } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Plan } from '../types';

const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Home Security',
    price: 9.99,
    features: ['Human Detection', 'Unknown Person Alert', 'Intrusion Detection', 'Two-Way Talk', 'Siren Trigger'],
  },
  {
    id: 'safety',
    name: 'Threat & Safety',
    price: 14.99,
    features: ['Fire/Smoke Detection', 'Wild Animal Alerts', 'Violence Detection', 'Crowd Alerts', 'Audio Emergency'],
  },
  {
    id: 'driver',
    name: 'Dashcam Pro',
    price: 12.99,
    features: ['Continuous Recording', 'Crash Detection', 'Distance Alert', 'SOS Trigger', 'AI Voice Guide'],
  },
  {
    id: 'business',
    name: 'Business Analytics',
    price: 29.99,
    features: ['All Security Features', 'Face Recognition DB', 'Visitor Logs', 'Staff Attendance', 'Entry/Exit Analytics'],
    recommended: true,
  },
  {
    id: 'assets',
    name: 'Asset Monitor',
    price: 8.99,
    features: ['Object Detection', 'Pet Monitoring', 'Theft Alerts', 'Keyword Detection'],
  }
];

export const Pricing = () => {
  return (
    <div className="min-h-screen pt-20 pb-20 px-4 md:px-8 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 dark:text-white mb-4">
          Flexible Protection Plans
        </h1>
        <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
          Choose the AI models that fit your specific needs. Toggle them on or off anytime from your dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {PLANS.map((plan) => (
          <div 
            key={plan.id} 
            className={`
              relative p-8 rounded-2xl border flex flex-col
              ${plan.recommended 
                ? 'border-brand-500 dark:border-brand-500 shadow-xl shadow-brand-500/10 bg-white dark:bg-zinc-900' 
                : 'border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50'
              }
            `}
          >
            {plan.recommended && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-600 text-white px-4 py-1 rounded-full text-sm font-medium">
                Best Value
              </div>
            )}
            <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mb-6">
              <span className="text-4xl font-bold text-zinc-900 dark:text-white">${plan.price}</span>
              <span className="text-zinc-500">/camera/mo</span>
            </div>
            
            <ul className="space-y-4 mb-8 flex-1">
              {plan.features.map((feature, idx) => (
                <li key={idx} className="flex items-start gap-3 text-zinc-600 dark:text-zinc-300">
                  <Check size={20} className="text-brand-500 shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              variant={plan.recommended ? 'primary' : 'outline'} 
              className="w-full"
            >
              Select Plan
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};