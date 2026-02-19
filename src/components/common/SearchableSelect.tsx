import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface Option {
    id: number | string;
    label: string;
    subLabel?: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: number | string | '';
    onChange: (value: number | string) => void;
    placeholder: string;
    label: string;
    disabled?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
    options,
    value,
    onChange,
    placeholder,
    label,
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedOption = useMemo(() =>
        options.find(opt => String(opt.id) === String(value)),
        [options, value]);

    const filteredOptions = useMemo(() => {
        if (!searchTerm) return options;
        const term = searchTerm.toLowerCase();
        return options.filter(opt =>
            opt.label.toLowerCase().includes(term) ||
            opt.subLabel?.toLowerCase().includes(term)
        );
    }, [options, searchTerm]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (optionId: number | string) => {
        onChange(optionId);
        setIsOpen(false);
        setSearchTerm('');
    };

    return (
        <div className="space-y-2 relative" ref={dropdownRef}>
            <label className="text-[11px] font-black text-slate-700 uppercase tracking-widest ml-1">{label}</label>
            <div
                className={cn(
                    "w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold transition-all flex items-center justify-between cursor-pointer hover:border-primary-400",
                    isOpen && "ring-2 ring-primary-500 border-primary-500 bg-white",
                    disabled && "opacity-50 cursor-not-allowed hover:border-slate-200"
                )}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <span className={cn(
                    "truncate",
                    !selectedOption ? "text-slate-400" : "text-slate-900"
                )}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown className={cn(
                    "w-5 h-5 text-slate-700 transition-transform",
                    isOpen && "rotate-180"
                )} />
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-3 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
                        <Search className="w-4 h-4 text-slate-700" />
                        <input
                            autoFocus
                            type="text"
                            className="bg-transparent border-none outline-none w-full text-sm font-bold text-slate-700 placeholder:text-slate-700"
                            placeholder="Type to search..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>
                    <div className="max-h-60 overflow-y-auto overscroll-contain">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((opt) => (
                                <div
                                    key={opt.id}
                                    className={cn(
                                        "px-4 py-3 hover:bg-primary-50 cursor-pointer flex items-center justify-between transition-colors",
                                        value === opt.id && "bg-primary-50"
                                    )}
                                    onClick={() => handleSelect(opt.id)}
                                >
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-slate-900">{opt.label}</span>
                                        {opt.subLabel && (
                                            <span className="text-[10px] font-black text-primary-500 uppercase tracking-widest">{opt.subLabel}</span>
                                        )}
                                    </div>
                                    {value === opt.id && <Check className="w-4 h-4 text-primary-500" />}
                                </div>
                            ))
                        ) : (
                            <div className="px-4 py-8 text-center text-slate-700 text-xs font-bold uppercase tracking-widest">
                                No matches found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SearchableSelect;
