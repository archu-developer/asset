import { useState } from 'react';
import { FileText, Download, Trash2, Search, Filter, Eye, Image, File, Plus, X, Settings } from 'lucide-react';
import { useGetAllDocumentsQuery, useDeleteDocumentMutation, useGetDocumentTypesQuery, useCreateDocumentTypeMutation, useDeleteDocumentTypeMutation } from '../../store/api/documentApiSlice';
import { useGetBranchesQuery } from '../../store/api/organizationApiSlice';
import { useToast } from '../../context/ToastContext';
import SearchableSelect from '../../components/common/SearchableSelect';

const AdminDocuments = () => {
    const { addToast } = useToast();
    const [filters, setFilters] = useState<Record<string, any>>({});
    const [showFilters, setShowFilters] = useState(false);
    const [search, setSearch] = useState('');
    const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
    const [showManageTypes, setShowManageTypes] = useState(false);
    const [newTypeName, setNewTypeName] = useState('');

    const { data: branches } = useGetBranchesQuery();
    const { data: documents = [], isLoading } = useGetAllDocumentsQuery({ ...filters, search: search || undefined });
    const [deleteDocument] = useDeleteDocumentMutation();
    const { data: documentTypes = [] } = useGetDocumentTypesQuery();
    const [createDocumentType] = useCreateDocumentTypeMutation();
    const [deleteDocumentType] = useDeleteDocumentTypeMutation();

    const apiBase = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || '';

    const handleAddType = async () => {
        if (!newTypeName.trim()) return;
        try {
            await createDocumentType({ name: newTypeName.trim() }).unwrap();
            addToast('Document type added', 'success');
            setNewTypeName('');
        } catch {
            addToast('Failed to add document type', 'error');
        }
    };

    const handleDeleteType = async (id: number) => {
        try {
            await deleteDocumentType(id).unwrap();
            addToast('Document type deleted', 'success');
        } catch {
            addToast('Failed to delete document type', 'error');
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await deleteDocument(id).unwrap();
            addToast('Document deleted', 'success');
            setConfirmDelete(null);
        } catch {
            addToast('Failed to delete document', 'error');
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const getFileIcon = (fileType: string) => {
        if (['JPG', 'JPEG', 'PNG'].includes(fileType.toUpperCase())) return <Image size={18} className="text-blue-500" />;
        if (fileType.toUpperCase() === 'PDF') return <File size={18} className="text-red-500" />;
        return <FileText size={18} className="text-slate-500" />;
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Documents</h1>
                    <p className="text-xs sm:text-sm text-slate-400 font-semibold mt-1">All uploaded documents across branches</p>
                </div>
                <div className="flex items-center gap-2 text-sm font-bold text-slate-500">
                    <FileText size={16} />
                    {documents.length} TOTAL
                </div>
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by file name or description..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                        />
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${showFilters ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
                    >
                        <Filter size={14} /> Filters
                    </button>
                    <button
                        onClick={() => setShowManageTypes(!showManageTypes)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all ${showManageTypes ? 'bg-violet-50 text-violet-600 border-violet-200' : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'}`}
                    >
                        <Settings size={14} /> Manage Types
                    </button>
                </div>

                {showFilters && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Branch</label>
                            <SearchableSelect
                                options={(branches || []).map((b: any) => ({ id: b.id, label: b.name }))}
                                value={filters.branchId || ''}
                                onChange={(val) => setFilters({ ...filters, branchId: val || undefined })}
                                placeholder="All branches"
                                label=""
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Document Type</label>
                            <select
                                value={filters.documentType || ''}
                                onChange={(e) => setFilters({ ...filters, documentType: e.target.value || undefined })}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="">All types</option>
                                {documentTypes.map((t: any) => <option key={t.id} value={t.name}>{t.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">From Date</label>
                            <input
                                type="date"
                                value={filters.fromDate || ''}
                                onChange={(e) => setFilters({ ...filters, fromDate: e.target.value || undefined })}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">To Date</label>
                            <input
                                type="date"
                                value={filters.toDate || ''}
                                onChange={(e) => setFilters({ ...filters, toDate: e.target.value || undefined })}
                                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                )}
            </div>

            {/* Manage Document Types */}
            {showManageTypes && (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 space-y-3">
                    <h3 className="text-sm font-bold text-slate-700">Document Types</h3>
                    <div className="flex flex-wrap gap-2">
                        {documentTypes.map((t: any) => (
                            <span key={t.id} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${t.isSystem ? 'bg-slate-100 text-slate-600' : 'bg-violet-50 text-violet-600'}`}>
                                {t.name}
                                {t.isSystem ? (
                                    <span className="text-[9px] text-slate-400 ml-1">SYSTEM</span>
                                ) : (
                                    <button onClick={() => handleDeleteType(t.id)} className="p-0.5 rounded hover:bg-red-100 text-red-400 hover:text-red-600 transition-colors">
                                        <X size={12} />
                                    </button>
                                )}
                            </span>
                        ))}
                    </div>
                    <div className="flex gap-2 items-center pt-2 border-t border-slate-100">
                        <input
                            type="text"
                            value={newTypeName}
                            onChange={(e) => setNewTypeName(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleAddType()}
                            placeholder="New type name..."
                            className="flex-1 max-w-xs px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none"
                        />
                        <button
                            onClick={handleAddType}
                            disabled={!newTypeName.trim()}
                            className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 text-white rounded-xl text-sm font-bold hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Plus size={14} /> Add
                        </button>
                    </div>
                </div>
            )}

            {/* Documents Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20 text-slate-400">Loading...</div>
                ) : documents.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                        <FileText size={40} strokeWidth={1.5} />
                        <p className="mt-3 text-sm font-bold">No documents found</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100">
                                    <th className="text-left px-4 sm:px-6 py-3 text-[10px] font-black text-slate-400 uppercase">File</th>
                                    <th className="text-left px-4 sm:px-6 py-3 text-[10px] font-black text-slate-400 uppercase hidden md:table-cell">Type</th>
                                    <th className="text-left px-4 sm:px-6 py-3 text-[10px] font-black text-slate-400 uppercase hidden lg:table-cell">Branch</th>
                                    <th className="text-left px-4 sm:px-6 py-3 text-[10px] font-black text-slate-400 uppercase hidden sm:table-cell">Uploaded By</th>
                                    <th className="text-left px-4 sm:px-6 py-3 text-[10px] font-black text-slate-400 uppercase hidden lg:table-cell">Size</th>
                                    <th className="text-left px-4 sm:px-6 py-3 text-[10px] font-black text-slate-400 uppercase">Date</th>
                                    <th className="text-right px-4 sm:px-6 py-3 text-[10px] font-black text-slate-400 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {documents.map((doc: any) => (
                                    <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                                        <td className="px-4 sm:px-6 py-3">
                                            <div className="flex items-center gap-2">
                                                {getFileIcon(doc.fileType)}
                                                <div className="min-w-0">
                                                    <p className="font-bold text-slate-700 truncate max-w-[150px] sm:max-w-[250px]">{doc.originalFileName}</p>
                                                    <p className="text-[10px] text-slate-400 font-semibold">{doc.fileType}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 sm:px-6 py-3 hidden md:table-cell">
                                            <span className="px-2 py-1 rounded-lg bg-blue-50 text-blue-600 text-[10px] font-bold">{doc.documentType}</span>
                                        </td>
                                        <td className="px-4 sm:px-6 py-3 hidden lg:table-cell">
                                            <span className="text-xs font-semibold text-slate-600">{doc.branchName}</span>
                                        </td>
                                        <td className="px-4 sm:px-6 py-3 hidden sm:table-cell">
                                            <span className="text-xs font-semibold text-slate-500">{doc.uploadedByName}</span>
                                        </td>
                                        <td className="px-4 sm:px-6 py-3 hidden lg:table-cell">
                                            <span className="text-xs text-slate-400">{formatSize(doc.fileSize)}</span>
                                        </td>
                                        <td className="px-4 sm:px-6 py-3">
                                            <span className="text-xs text-slate-500">{new Date(doc.createdAt).toLocaleDateString()}</span>
                                        </td>
                                        <td className="px-4 sm:px-6 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <a
                                                    href={`${apiBase}${doc.fileUrl}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-500 transition-colors"
                                                    title="View"
                                                >
                                                    <Eye size={15} />
                                                </a>
                                                <a
                                                    href={`${apiBase}${doc.fileUrl}`}
                                                    download
                                                    className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-500 transition-colors"
                                                    title="Download"
                                                >
                                                    <Download size={15} />
                                                </a>
                                                <button
                                                    onClick={() => setConfirmDelete(doc.id)}
                                                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {confirmDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-md p-4">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 w-full max-w-sm">
                        <h3 className="text-lg font-bold text-slate-800">Delete Document?</h3>
                        <p className="text-sm text-slate-500 mt-2">This will permanently remove the file from the system.</p>
                        <div className="flex gap-3 mt-6">
                            <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
                            <button onClick={() => handleDelete(confirmDelete)} className="flex-1 py-2 rounded-xl bg-red-500 text-white text-sm font-bold hover:bg-red-600">Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDocuments;
