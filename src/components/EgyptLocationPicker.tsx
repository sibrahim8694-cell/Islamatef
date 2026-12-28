import React, { useState, useMemo, useRef, useEffect } from 'react';
import { MapPin, LocateFixed, ChevronDown, Search, Check, Loader2, X } from 'lucide-react';
import {
  EGYPT_GOVERNORATES,
  LocationState,
  findNearestGovernorate,
  saveLocation,
} from '../lib/egyptPrayer';
import { toast } from 'sonner';

interface EgyptLocationPickerProps {
  location: LocationState;
  onChange: (loc: LocationState) => void;
  compact?: boolean;
}

export const EgyptLocationPicker: React.FC<EgyptLocationPickerProps> = ({
  location,
  onChange,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutside);
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return EGYPT_GOVERNORATES;
    return EGYPT_GOVERNORATES.filter(
      g => g.nameAr.includes(q) || g.regionAr.includes(q)
    );
  }, [query]);

  const selectGovernorate = (id: string) => {
    const gov = EGYPT_GOVERNORATES.find(g => g.id === id);
    if (!gov) return;
    const next: LocationState = {
      mode: 'governorate',
      governorateId: gov.id,
      nameAr: gov.nameAr,
      lat: gov.lat,
      lng: gov.lng,
    };
    saveLocation(next);
    onChange(next);
    setIsOpen(false);
    setQuery('');
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      toast.error('متصفحك لا يدعم تحديد الموقع الجغرافي تلقائياً');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        const nearest = findNearestGovernorate(latitude, longitude);
        const next: LocationState = {
          mode: 'gps',
          governorateId: nearest.id,
          nameAr: `موقعك الحالي (قرب ${nearest.nameAr})`,
          lat: latitude,
          lng: longitude,
        };
        saveLocation(next);
        onChange(next);
        setIsLocating(false);
        setIsOpen(false);
        toast.success(`تم تحديد موقعك بدقة قرب ${nearest.nameAr}`);
      },
      err => {
        setIsLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          toast.error('يرجى السماح بصلاحية الموقع (GPS) أو اختيار محافظتك يدوياً');
        } else {
          toast.error('تعذر تحديد الموقع حالياً، يمكنك اختيار المحافظة يدوياً');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <div className={`relative flex flex-wrap sm:flex-nowrap items-center gap-2 ${compact ? 'w-full sm:w-auto' : 'w-full'}`} ref={dropdownRef}>
      {/* Governorate Selector Button */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className="flex-1 sm:flex-initial min-w-[200px] min-h-[44px] flex items-center justify-between gap-3 px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-semibold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <span className="flex items-center gap-2 min-w-0">
          <MapPin size={17} className="text-emerald-700 shrink-0" />
          <span className="truncate">{location.nameAr}</span>
        </span>
        <ChevronDown
          size={16}
          className={`text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* GPS Auto-Locate Button */}
      <button
        type="button"
        onClick={handleUseGps}
        disabled={isLocating}
        className="min-h-[44px] px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 touch-press cursor-pointer"
        title="تحديد موقعك الدقيق باستخدام GPS"
      >
        {isLocating ? (
          <Loader2 size={16} className="animate-spin shrink-0" />
        ) : (
          <LocateFixed size={16} className="shrink-0" />
        )}
        <span>{isLocating ? 'جاري التحديد...' : 'موقعي الدقيق'}</span>
      </button>

      {/* Dropdown Sheet */}
      {isOpen && (
        <div
          className="absolute top-full right-0 mt-2 w-full sm:w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden"
          role="listbox"
          aria-label="اختيار المحافظة المصرية"
        >
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="ابحث باسم المحافظة (٢٧ محافظة)..."
                className="w-full h-10 bg-slate-50 border border-slate-200 rounded-lg pr-9 pl-8 text-sm text-slate-800 focus:outline-none focus:border-emerald-600"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center text-slate-400 hover:text-slate-600"
                  aria-label="مسح البحث"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto py-1 divide-y divide-slate-50">
            {filtered.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                لا توجد محافظة مطابقة للبحث
              </div>
            ) : (
              filtered.map(gov => {
                const isSelected = location.mode === 'governorate' && location.governorateId === gov.id;
                return (
                  <button
                    key={gov.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectGovernorate(gov.id)}
                    className={`w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between text-right transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-900'
                        : 'hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="text-sm font-bold block truncate">{gov.nameAr}</span>
                      <span className="text-[11px] text-slate-500 block truncate">{gov.regionAr}</span>
                    </div>
                    {isSelected && <Check size={16} className="text-emerald-700 shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
