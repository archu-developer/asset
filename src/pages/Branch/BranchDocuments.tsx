import { useState, useRef } from 'react';
import { FileText, Upload, Download, Eye, Image, File, X, Loader2 } from 'lucide-react';
import { useGetMyDocumentsQuery, useUploadDocumentMutation } from '../../store/api/documentApiSlice';
import { useToast } from '../../context/ToastContext';

const DOCUMENT_TYPES = [
    'Water Bill', 'Electricity Bill', 'Rental Agreement', 'Asset Purchase Bill',
    'Insurance Document', 'AMC Document', 'Miscellaneous'
];

const BranchDocuments = () => {
    const { addToast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showUpload, setShowUpload] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [documentType, setDocumentType] = useState('');
    const [description, setDescription] = useState('');
    const [dragOver, setDragOver] = useState(false);

    const { data: documents = [], isLoading } = useGetMyDocumentsQuery();
    const [uploadDocument, { isLoading: isUploading }] = useUploadDocumentMutation();

    const apiBase = import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || '';

    const handleFileSelect = (file: File) => {
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!['pdf', 'jpg', 'jpeg', 'png'].includes(ext || '')) {
            addToast('Only PDF, JPG, and PNG files allowed', 'error');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            addToast('File size must be under 5MB', 'error');
            return;
        }
        setSelectedFile(file);
    };

    const handleUpload = async () => {
        if (!selectedFile || !documentType) {
            addToast('Please select a file and document type', 'warning');
            return;
        }
        const formData = new FormData();
        formData.append('File', selectedFile);
        formData.append('DocumentType', documentType);
        if (description) formData.append('Description', description);
        formData.append('RelatedEntityType', 'Branch');

        try {
            await uploadDocument(formData).unwrap();
            addToast('Document uploaded successfully', 'success');
            setShowUpload(false);
            setSelectedFile(null);
            setDocumentType('');
            setDescription('');
        } catch {
            addToast('Upload failed', 'error');
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const getFileIcon = (fileType: string) => {
        if (['JPG', 'JPEG', 'PNG'].includes(fileType.toUpperCase())) return <Image size={20} className="text-blue-500" />;
        if (fileType.toUpperCase() === 'PDF') return <File size={20} className="text-red-500" />;
        return <FileText size={20} className="text-slate-500" />;
    };

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">My Documents</h1>
                    <p className="text-xs sm:text-sm text-slate-400 font-semibold mt-1">Upload and manage branch documents</p>
                </div>
                <button
                    onClick={() => setShowUpload(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/20"
                >
                    <Upload size={16} /> Upload Document
                </button>
            </div>

            {/* Upload Modal */}
            {showUpload && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-md p-4">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 w-full max-w-md">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-lg font-bold text-slate-800">Upload Document</h3>
                            <button onClick={() => { setShowUpload(false); setSelectedFile(null); }} className="p-1 rounded-lg hover:bg-slate-100">
                                <X size={18} className="text-slate-400" />
                            </button>
                        </div>

                        {/* Drop Zone */}
                        <div
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={(e) => { e.preventDefault(); setDragOver(false); if (e.dataTransfer.files[0]) handleFileSelect(e.dataTransfer.files[0]); }}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'}`}
                        >
                            <input ref={fileInputRef} type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => { if (e.target.files?.[0]) handleFileSelect(e.target.files[0]); }} />
                            {selectedFile ? (
                                <div className="flex items-center gap-3 justify-center">
                                    {getFileIcon(selectedFile.name.split('.').pop() || '')}
                                    <div className="text-left">
                                        <p className="text-sm font-bold text-slate-700 truncate max-w-[200px]">{selectedFile.name}</p>
                                        <p className="text-[10px] text-slate-400">{formatSize(selectedFile.size)}</p>
                                    </div>
                                    <button onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }} className="p-1 rounded hover:bg-red-50">
                                        <X size={14} className="text-red-400" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <Upload size={28} className="mx-auto text-slate-300 mb-2" />
                                    <p className="text-sm font-bold text-slate-500">Drop file here or click to browse</p>
                                    <p className="text-[10px] text-slate-400 mt-1">PDF, JPG, PNG - Max 5MB</p>
                                </>
                            )}
                        </div>

                        {/* Document Type */}
                        <div className="mt-4">
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Document Type *</label>
                            <select
                                value={documentType}
                                onChange={(e) => setDocumentType(e.target.value)}
                                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="">Select type...</option>
                                {DOCUMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>

                        {/* Description */}
                        <div className="mt-3">
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Description (Optional)</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={2}
                                placeholder="Brief description..."
                                className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            />
                        </div>

                        {/* Submit */}
                        <button
                            onClick={handleUpload}
                            disabled={isUploading || !selectedFile || !documentType}
                            className="w-full mt-5 py-3 bg-blue-600 text-white rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isUploading ? <><Loader2 size={16} className="animate-spin" /> Uploading...</> : <><Upload size={16} /> Upload Document</>}
                        </button>
                    </div>
                </div>
            )}

            {/* Documents List */}
            <div className="space-y-3">
                {isLoading ? (
                    <div className="flex items-center justify-center py-20 text-slate-400">Loading...</div>
                ) : documents.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col items-center justify-center py-20 text-slate-400">
                        <FileText size={40} strokeWidth={1.5} />
                        <p className="mt-3 text-sm font-bold">No documents uploaded yet</p>
                        <p className="text-xs text-slate-300 mt-1">Click "Upload Document" to get started</p>
                    </div>
                ) : (
                    documents.map((doc: any) => (
                        <div key={doc.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-50 flex items-center justify-center flex-shrink-0">
                                {getFileIcon(doc.fileType)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-bold text-slate-700 truncate text-sm sm:text-base">{doc.originalFileName}</p>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 text-[10px] font-bold">{doc.documentType}</span>
                                    <span className="text-[10px] text-slate-400 font-semibold">{doc.fileType} - {formatSize(doc.fileSize)}</span>
                                    <span className="text-[10px] text-slate-400">{new Date(doc.createdAt).toLocaleDateString()}</span>
                                </div>
                                {doc.description && <p className="text-xs text-slate-400 mt-1 truncate">{doc.description}</p>}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                                <a
                                    href={`${apiBase}${doc.fileUrl}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="p-2 rounded-xl hover:bg-blue-50 text-blue-500 transition-colors"
                                    title="View"
                                >
                                    <Eye size={16} />
                                </a>
                                <a
                                    href={`${apiBase}${doc.fileUrl}`}
                                    download
                                    className="p-2 rounded-xl hover:bg-emerald-50 text-emerald-500 transition-colors"
                                    title="Download"
                                >
                                    <Download size={16} />
                                </a>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default BranchDocuments;
