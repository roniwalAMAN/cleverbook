import React, { useRef, useState } from 'react';
import { UploadCloud, X, File, CheckCircle2 } from 'lucide-react';
import { uploadSettlements } from '../services/api';

const UploadModal = ({ isOpen, onClose, onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  if (!isOpen) return null;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    try {
      await uploadSettlements(file);
      onUploadSuccess();
    } catch (err) {
      setError(err?.response?.data?.error || err.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-slate-800 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-700 overflow-hidden transform scale-100 transition-all">
        <div className="flex justify-between items-center p-6 border-b border-slate-700/50">
          <h2 className="text-xl font-semibold text-white">Upload Settlement Batch</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>
        
        <div className="p-6">
          {!file ? (
            <div 
              onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition-colors ${dragActive ? 'border-primary-500 bg-primary-500/10' : 'border-slate-600 hover:border-slate-500 bg-slate-800/50'}`}
              onClick={() => inputRef.current?.click()}
            >
              <UploadCloud size={48} className="text-slate-400 mb-4" />
              <p className="text-slate-300 font-medium text-lg">Click or drag file to this area to upload</p>
              <p className="text-slate-500 text-sm mt-2">Support for a single or bulk upload. Strictly CSV or JSON.</p>
              <input ref={inputRef} type="file" className="hidden" accept=".csv,.json" onChange={(e) => e.target.files && setFile(e.target.files[0])} />
            </div>
          ) : (
            <div className="bg-slate-700/50 rounded-2xl p-6 flex flex-col items-center justify-center border border-slate-600">
              <div className="bg-slate-800 p-4 rounded-full mb-4">
                <File size={32} className="text-primary-400" />
              </div>
              <p className="text-white font-medium break-all">{file.name}</p>
              <p className="text-slate-400 text-sm mt-1">{(file.size / 1024).toFixed(2)} KB</p>
              <button onClick={() => setFile(null)} className="text-red-400 text-sm mt-4 hover:underline">Remove file</button>
            </div>
          )}

          {error && (
            <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="mt-8 flex justify-end gap-4">
            <button onClick={onClose} className="px-6 py-2.5 rounded-xl font-medium text-slate-300 hover:bg-slate-700 transition-colors">
              Cancel
            </button>
            <button 
              onClick={handleUpload} 
              disabled={!file || loading}
              className="px-6 py-2.5 rounded-xl font-medium bg-primary-600 text-white hover:bg-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              {loading ? 'Uploading...' : 'Confirm Upload'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;
