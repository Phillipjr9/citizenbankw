import React from 'react';
import { Building2, BriefcaseBusiness, CarFront, ChartNoAxesColumnIncreasing, CreditCard, House, PiggyBank } from 'lucide-react';
import logo from '../assets/bank/logo-color.png';

export type IconName = 'briefcase' | 'car' | 'chartLine' | 'checkMultiple' | 'creditCards' | 'creditScore' | 'house' | 'piggy' | 'planeTravel';
export type CardProduct = 'debit' | 'debitBusiness' | 'sapphire' | 'reserve' | 'freedom' | 'freedomFlex' | 'inkUnlimited' | 'inkPreferred' | 'inkCash';
const IconByName: Record<IconName, React.ComponentType<{ size?: number; className?: string }>> = {
  briefcase: BriefcaseBusiness, car: CarFront, chartLine: ChartNoAxesColumnIncreasing,
  checkMultiple: Building2, creditCards: CreditCard, creditScore: ChartNoAxesColumnIncreasing,
  house: House, piggy: PiggyBank, planeTravel: Building2,
};
export const CitizensIcon: React.FC<{ name: IconName; size?: number; className?: string; alt?: string }> = ({ name, size = 24, className = '' }) => {
  const Icon = IconByName[name];
  return <Icon size={size} className={className} aria-hidden="true" />;
};
export const CitizensCardImage: React.FC<{ product: CardProduct; className?: string; alt?: string }> = ({ product, className = '', alt }) => (
  <div role="img" aria-label={alt || `${product} account card`} className={`flex aspect-[1.6] items-center justify-between overflow-hidden rounded-xl bg-gradient-to-br from-[#073f72] to-[#0076a8] p-4 text-white shadow-md ${className}`}>
    <span className="text-sm font-semibold tracking-wide">Citizens Bank</span>
    <img src={logo} alt="" className="max-h-8 w-20 object-contain brightness-0 invert" />
  </div>
);
export const RetirementPlanLogo: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string; employer?: string | null }> = ({ className = '', employer }) => (
  <span className={`inline-flex items-center justify-center rounded border border-gray-200 bg-white p-2 ${className}`} title={employer || 'Retirement plan'}><BriefcaseBusiness size={22} aria-hidden="true" /></span>
);
export const cardProductFor = (_name: string, type?: string): CardProduct => type === 'checking' ? 'debit' : 'sapphire';
export const iconForAccountType = (type: string): IconName => ({ savings: 'piggy', cd: 'chartLine', '401k': 'briefcase', 'auto-loan': 'car', mortgage: 'house', 'credit-card': 'creditCards' } as Record<string, IconName>)[type] || 'checkMultiple';
const BrandLabel: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => <span className={`inline-flex items-center gap-1.5 font-semibold text-[#174b75] ${className}`}><Building2 size={16} aria-hidden="true" />{children}</span>;
export const ZelleLogo: React.FC<{ className?: string }> = ({ className = '' }) => <BrandLabel className={className}>Payments</BrandLabel>;
export const JpmwmLogo: React.FC<{ className?: string }> = ({ className = '' }) => <BrandLabel className={className}>Citizens Wealth</BrandLabel>;
