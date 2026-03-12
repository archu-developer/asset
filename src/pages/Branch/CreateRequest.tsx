import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, Plus, Trash2, Loader2, Send, Search, ChevronDown, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { useCreateRequestMutation } from '../../store/api/assetRequestApiSlice';
import { useGetPartCatalogQuery } from '../../store/api/inventoryApiSlice';
import { cn } from '../../utils/cn';

interface RequestItem {
    assetMasterId: number;
    requestedQuantity: number;
}

// ── Searchable Asset Dropdown ────────────────────────────────────────────────
interface AssetOption {
    id: number;
    assetNumber: string;
    assetName: string;
}

interface SearchableAssetSelectProps {
    value: number;
    options: AssetOption[];
    onChange: (id: number) => void;
    placeholder?: string;
}

const SearchableAssetSelect = ({ value, options, onChange, placeholder = 'Select asset...' }: SearchableAssetSelectProps) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const selected = options.find(o => o.id === value);

    const filtered = options.filter(o => {
        const q = query.toLowerCase();
        return (
            o.assetName.toLowerCase().includes(q) ||
            o.assetNumber.toLowerCase().includes(q)
        );
    });

    // Close on outside click
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
                setQuery('');
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleOpen = () => {
        setOpen(true);
        setTimeout(() => inputRef.current?.focus(), 50);
    };

    const handleSelect = (id: number) => {
        onChange(id);
        setOpen(false);
        setQuery('');
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange(0);
        setQuery('');
    };

    return (
        <div ref={containerRef} className="relative w-full">
            {/* Trigger */}
            <button
                type="button"
                onClick={handleOpen}
                className={cn(
                    "ent-input h-10 w-full text-sm flex items-center justify-between gap-2 text-left px-3",
                    !selected && "text-slate-400"
                )}
            >
                <span className="truncate flex-1">
                    {selected ? (
                        <>
                            <span className="font-mono text-primary-500 text-[11px] font-black">{selected.assetNumber}</span>
                            <span className="text-slate-500 mx-1">—</span>
                            <span className="font-bold text-slate-800">{selected.assetName}</span>
                        </>
                    ) : placeholder}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                    {selected && (
                        <span
                            onClick={handleClear}
                            className="p-0.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
                        >
                            <X className="w-3 h-3 text-slate-400" />
                        </span>
                    )}
                    <ChevronDown className={cn("w-4 h-4 text-slate-400 transition-transform", open && "rotate-180")} />
                </div>
            </button>

            {/* Dropdown Panel */}
            {open && (
                <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl shadow-slate-200/60 overflow-hidden">
                    {/* Search Input */}
                    <div className="p-2 border-b border-slate-100">
                        <div className="flex items-center gap-2 px-3 h-9 bg-slate-50 border border-slate-200 rounded-lg">
                            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder="Search by name or code..."
                                className="flex-1 bg-transparent text-xs font-bold text-slate-700 placeholder:text-slate-400 outline-none"
                            />
                            {query && (
                                <button type="button" onClick={() => setQuery('')}>
                                    <X className="w-3 h-3 text-slate-400 hover:text-slate-600" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Options List */}
                    <ul className="max-h-56 overflow-y-auto custom-scrollbar py-1">
                        {filtered.length === 0 ? (
                            <li className="px-4 py-6 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                No assets found
                            </li>
                        ) : (
                            filtered.map(opt => (
                                <li
                                    key={opt.id}
                                    onClick={() => handleSelect(opt.id)}
                                    className={cn(
                                        "flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-primary-50 transition-colors",
                                        value === opt.id && "bg-primary-50"
                                    )}
                                >
                                    <span className="font-mono text-[10px] font-black text-primary-500 shrink-0 w-28 truncate">
                                        {opt.assetNumber}
                                    </span>
                                    <span className="text-xs font-bold text-slate-700 truncate">{opt.assetName}</span>
                                    {value === opt.id && (
                                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-500 shrink-0" />
                                    )}
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};
// ─────────────────────────────────────────────────────────────────────────────

const CreateRequest = () => {
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { data: assets } = useGetPartCatalogQuery();
    const [createRequest, { isLoading }] = useCreateRequestMutation();

    const [priority, setPriority] = useState('NORMAL');
    const [notes, setNotes] = useState('');
    const [items, setItems] = useState<RequestItem[]>([{ assetMasterId: 0, requestedQuantity: 1 }]);

    const addItem = () => {
        setItems([...items, { assetMasterId: 0, requestedQuantity: 1 }]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: keyof RequestItem, value: number) => {
        const updated = [...items];
        updated[index] = { ...updated[index], [field]: value };
        setItems(updated);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const validItems = items.filter((i) => i.assetMasterId > 0 && i.requestedQuantity > 0);
        if (validItems.length === 0) {
            addToast('Add at least one valid item', 'error');
            return;
        }

        try {
            await createRequest({ priority, notes: notes || undefined, items: validItems }).unwrap();
            addToast('Request created as draft', 'success');
            navigate('/branch/requests');
        } catch (err: any) {
            addToast(err?.data?.message || 'Failed to create request', 'error');
        }
    };

    const assetOptions: AssetOption[] = (assets || []).map((p: any) => ({
        id: p.id,
        assetNumber: p.assetNumber,
        assetName: p.assetName,
    }));

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Create Request</h1>
                <p className="text-[11px] text-slate-800 font-bold uppercase tracking-[0.2em] mt-1.5 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-primary-500" />
                    Request spare assets from head office
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Request Info */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Request Details</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Priority</label>
                            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="ent-input h-12 w-full">
                                <option value="NORMAL">Normal</option>
                                <option value="URGENT">Urgent</option>
                                <option value="CRITICAL">Critical</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-950 uppercase tracking-widest">Notes (Optional)</label>
                            <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} className="ent-input h-12 w-full" placeholder="Any notes for admin..." />
                        </div>
                    </div>
                </div>

                {/* Items */}
                <div className="ent-card bg-white p-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xs font-black text-slate-950 uppercase tracking-[0.2em]">Requested Assets</h2>
                        <button type="button" onClick={addItem} className="flex items-center gap-2 px-4 h-9 bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-slate-200 transition-colors">
                            <Plus className="w-3.5 h-3.5" /> Add Asset
                        </button>
                    </div>

                    <div className="space-y-4">
                        {items.map((item, index) => (
                            <div key={index} className="flex items-end gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                                <div className="flex-1 space-y-2">
                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Asset</label>
                                    <SearchableAssetSelect
                                        value={item.assetMasterId}
                                        options={assetOptions}
                                        onChange={(id) => updateItem(index, 'assetMasterId', id)}
                                    />
                                </div>
                                <div className="w-32 space-y-2">
                                    <label className="text-[9px] font-black text-slate-700 uppercase tracking-widest">Quantity</label>
                                    <input type="number" min={1} value={item.requestedQuantity} onChange={(e) => updateItem(index, 'requestedQuantity', Number(e.target.value))} className="ent-input h-10 w-full text-sm" required />
                                </div>
                                {items.length > 1 && (
                                    <button type="button" onClick={() => removeItem(index)} className="p-2 hover:bg-red-50 text-red-400 hover:text-red-600 rounded-lg transition-colors mb-0.5">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <div className="flex gap-4">
                    <button type="submit" disabled={isLoading} className="flex items-center gap-2 px-8 h-12 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-primary-500 transition-all shadow-xl shadow-slate-900/10">
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Save as Draft</>}
                    </button>
                    <button type="button" onClick={() => navigate('/branch/requests')} className="px-8 h-12 border-2 border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest text-slate-950 hover:bg-slate-50 transition-colors">
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreateRequest;
