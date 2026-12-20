import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import * as Flags from 'country-flag-icons/react/3x2';

export interface CountryDialCode {
  code: string;
  name: string;
  dial: string;
}

export const COUNTRY_CODES: CountryDialCode[] = [
  { code: 'IN', name: 'India', dial: '+91' },
  { code: 'US', name: 'United States', dial: '+1' },
  { code: 'GB', name: 'United Kingdom', dial: '+44' },
  { code: 'CA', name: 'Canada', dial: '+1' },
  { code: 'AU', name: 'Australia', dial: '+61' },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971' },
  { code: 'SG', name: 'Singapore', dial: '+65' },
  { code: 'NZ', name: 'New Zealand', dial: '+64' },
  { code: 'DE', name: 'Germany', dial: '+49' },
  { code: 'FR', name: 'France', dial: '+33' },
  { code: 'NL', name: 'Netherlands', dial: '+31' },
  { code: 'IE', name: 'Ireland', dial: '+353' },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966' },
  { code: 'QA', name: 'Qatar', dial: '+974' },
  { code: 'KW', name: 'Kuwait', dial: '+965' },
  { code: 'OM', name: 'Oman', dial: '+968' },
  { code: 'BH', name: 'Bahrain', dial: '+973' },
  { code: 'MY', name: 'Malaysia', dial: '+60' },
  { code: 'JP', name: 'Japan', dial: '+81' },
  { code: 'KR', name: 'South Korea', dial: '+82' },
  { code: 'HK', name: 'Hong Kong', dial: '+852' },
  { code: 'TW', name: 'Taiwan', dial: '+886' },
  { code: 'CN', name: 'China', dial: '+86' },
  { code: 'ZA', name: 'South Africa', dial: '+27' },
  { code: 'CH', name: 'Switzerland', dial: '+41' },
  { code: 'SE', name: 'Sweden', dial: '+46' },
  { code: 'NO', name: 'Norway', dial: '+47' },
  { code: 'DK', name: 'Denmark', dial: '+45' },
  { code: 'FI', name: 'Finland', dial: '+358' },
  { code: 'IS', name: 'Iceland', dial: '+354' },
  { code: 'IT', name: 'Italy', dial: '+39' },
  { code: 'ES', name: 'Spain', dial: '+34' },
  { code: 'PT', name: 'Portugal', dial: '+351' },
  { code: 'BE', name: 'Belgium', dial: '+32' },
  { code: 'AT', name: 'Austria', dial: '+43' },
  { code: 'LU', name: 'Luxembourg', dial: '+352' },
  { code: 'PL', name: 'Poland', dial: '+48' },
  { code: 'CZ', name: 'Czech Republic', dial: '+420' },
  { code: 'SK', name: 'Slovakia', dial: '+421' },
  { code: 'HU', name: 'Hungary', dial: '+36' },
  { code: 'RO', name: 'Romania', dial: '+40' },
  { code: 'BG', name: 'Bulgaria', dial: '+359' },
  { code: 'GR', name: 'Greece', dial: '+30' },
  { code: 'HR', name: 'Croatia', dial: '+385' },
  { code: 'SI', name: 'Slovenia', dial: '+386' },
  { code: 'RS', name: 'Serbia', dial: '+381' },
  { code: 'UA', name: 'Ukraine', dial: '+380' },
  { code: 'EE', name: 'Estonia', dial: '+372' },
  { code: 'LV', name: 'Latvia', dial: '+371' },
  { code: 'LT', name: 'Lithuania', dial: '+370' },
  { code: 'MT', name: 'Malta', dial: '+356' },
  { code: 'CY', name: 'Cyprus', dial: '+357' },
  { code: 'TR', name: 'Turkey', dial: '+90' },
  { code: 'IL', name: 'Israel', dial: '+972' },
  { code: 'JO', name: 'Jordan', dial: '+962' },
  { code: 'LB', name: 'Lebanon', dial: '+961' },
  { code: 'EG', name: 'Egypt', dial: '+20' },
  { code: 'MA', name: 'Morocco', dial: '+212' },
  { code: 'TN', name: 'Tunisia', dial: '+216' },
  { code: 'DZ', name: 'Algeria', dial: '+213' },
  { code: 'NG', name: 'Nigeria', dial: '+234' },
  { code: 'KE', name: 'Kenya', dial: '+254' },
  { code: 'GH', name: 'Ghana', dial: '+233' },
  { code: 'TZ', name: 'Tanzania', dial: '+255' },
  { code: 'UG', name: 'Uganda', dial: '+256' },
  { code: 'ET', name: 'Ethiopia', dial: '+251' },
  { code: 'MU', name: 'Mauritius', dial: '+230' },
  { code: 'ZW', name: 'Zimbabwe', dial: '+263' },
  { code: 'BW', name: 'Botswana', dial: '+267' },
  { code: 'NA', name: 'Namibia', dial: '+264' },
  { code: 'NP', name: 'Nepal', dial: '+977' },
  { code: 'LK', name: 'Sri Lanka', dial: '+94' },
  { code: 'BD', name: 'Bangladesh', dial: '+880' },
  { code: 'PK', name: 'Pakistan', dial: '+92' },
  { code: 'BT', name: 'Bhutan', dial: '+975' },
  { code: 'MV', name: 'Maldives', dial: '+960' },
  { code: 'AF', name: 'Afghanistan', dial: '+93' },
  { code: 'PH', name: 'Philippines', dial: '+63' },
  { code: 'ID', name: 'Indonesia', dial: '+62' },
  { code: 'TH', name: 'Thailand', dial: '+66' },
  { code: 'VN', name: 'Vietnam', dial: '+84' },
  { code: 'KH', name: 'Cambodia', dial: '+855' },
  { code: 'MM', name: 'Myanmar', dial: '+95' },
  { code: 'BN', name: 'Brunei', dial: '+673' },
  { code: 'MO', name: 'Macao', dial: '+853' },
  { code: 'BR', name: 'Brazil', dial: '+55' },
  { code: 'MX', name: 'Mexico', dial: '+52' },
  { code: 'AR', name: 'Argentina', dial: '+54' },
  { code: 'CL', name: 'Chile', dial: '+56' },
  { code: 'CO', name: 'Colombia', dial: '+57' },
  { code: 'PE', name: 'Peru', dial: '+51' },
  { code: 'EC', name: 'Ecuador', dial: '+593' },
  { code: 'UY', name: 'Uruguay', dial: '+598' },
  { code: 'CR', name: 'Costa Rica', dial: '+506' },
  { code: 'PA', name: 'Panama', dial: '+507' },
  { code: 'JM', name: 'Jamaica', dial: '+1' },
  { code: 'TT', name: 'Trinidad & Tobago', dial: '+1' },
  { code: 'DO', name: 'Dominican Republic', dial: '+1' },
  { code: 'FJ', name: 'Fiji', dial: '+679' },
  { code: 'RU', name: 'Russia', dial: '+7' },
  { code: 'KZ', name: 'Kazakhstan', dial: '+7' },
  { code: 'UZ', name: 'Uzbekistan', dial: '+998' },
  { code: 'GE', name: 'Georgia', dial: '+995' },
  { code: 'AM', name: 'Armenia', dial: '+374' },
  { code: 'AZ', name: 'Azerbaijan', dial: '+994' },
];

const FlagIcon: React.FC<{ code: string; className?: string }> = ({
  code,
  className = 'w-5 h-3.5 rounded-[2px] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)] shrink-0',
}) => {
  const FlagComponent = (Flags as Record<string, React.ComponentType<{ className?: string; title?: string }>>)[code];
  if (!FlagComponent) {
    return (
      <span className="inline-flex items-center justify-center w-5 h-3.5 rounded-[2px] bg-[#E4DFD7] text-[8px] font-semibold text-[#1E2621] shrink-0">
        {code}
      </span>
    );
  }
  return <FlagComponent className={className} title={code} />;
};

interface PhoneInputWithCountryProps {
  countryCode: string;
  onCountryCodeChange: (code: string) => void;
  phoneNumber: string;
  onPhoneNumberChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  id?: string;
  compact?: boolean;
}

export function formatFullPhoneNumber(countryCode: string, localNumber: string): string {
  const trimmed = localNumber.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('+')) return trimmed;
  const country = COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];
  return `${country.dial} ${trimmed}`;
}

export const PhoneInputWithCountry: React.FC<PhoneInputWithCountryProps> = ({
  countryCode,
  onCountryCodeChange,
  phoneNumber,
  onPhoneNumberChange,
  required = false,
  placeholder = '98765 43210',
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const selected = COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setSearch('');
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const query = search.trim().toLowerCase();
  const filtered = query
    ? COUNTRY_CODES.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.dial.includes(query) ||
          c.code.toLowerCase().includes(query)
      )
    : COUNTRY_CODES;

  return (
    <div ref={containerRef} className="relative flex w-full">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Select country code, currently ${selected.name} ${selected.dial}`}
        className="flex items-center gap-1.5 px-2.5 py-2.5 bg-[#F3EFEA] border border-r-0 border-[#E4DFD7] rounded-l-lg text-sm text-[#1E2621] hover:bg-[#EAE4DB] focus:outline-none focus:border-[#2F5D46] transition-colors shrink-0 cursor-pointer"
      >
        <FlagIcon code={selected.code} />
        <span className="font-tabular text-xs font-medium text-[#1E2621]">
          {selected.dial}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-[#526056]" />
      </button>

      <input
        id={id}
        type="tel"
        required={required}
        value={phoneNumber}
        onChange={(e) => onPhoneNumberChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-w-0 px-3 py-2.5 bg-white border border-[#E4DFD7] rounded-r-lg text-sm font-tabular text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
      />

      {open && (
        <div
          className="absolute left-0 top-full mt-1.5 z-50 w-72 max-w-[calc(100vw-2rem)] bg-white border border-[#E4DFD7] rounded-xl shadow-xl overflow-hidden"
          role="listbox"
          aria-label="Country dial codes"
        >
          <div className="p-2 border-b border-[#E4DFD7] bg-[#FAF8F5]">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[#526056] absolute left-2.5 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 100+ countries or code..."
                className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-[#E4DFD7] rounded-lg text-xs text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
              />
            </div>
          </div>

          <ul className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2.5 text-xs text-[#526056] text-center">
                No matching countries
              </li>
            ) : (
              filtered.map((country) => {
                const isSelected = country.code === selected.code;
                return (
                  <li key={country.code} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        onCountryCodeChange(country.code);
                        setOpen(false);
                        setSearch('');
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#2F5D46]/10 text-[#1E2621] font-semibold'
                          : 'text-[#1E2621] hover:bg-[#F3EFEA]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <FlagIcon code={country.code} />
                        <span className="truncate">{country.name}</span>
                      </span>
                      <span className="font-tabular text-[#526056] shrink-0">
                        {country.dial}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
