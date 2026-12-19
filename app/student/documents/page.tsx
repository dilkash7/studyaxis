'use client';
import { useState, useEffect } from 'react';
import StudentLayout from '@/components/student/StudentLayout';
import {
  FolderLock,
  Upload,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  Eye,
  Download,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import axios from 'axios';
import FileUploader from '@/components/ui/FileUploader';

export default function StudentDocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadCategory, setUploadCategory] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const categories = [
    { key: '10th Marksheet', label: '10th Marksheet', desc: 'PDF, JPG or PNG (Max 5 MB)' },
    { key: '12th Marksheet', label: '12th Marksheet', desc: 'PDF, JPG or PNG (Max 5 MB)' },
    { key: 'ID Proof (Aadhaar/PAN)', label: 'ID Proof (Aadhaar/PAN)', desc: 'Government issued photo ID' },
    { key: 'Passport Size Photo', label: 'Passport Size Photo', desc: 'JPG or PNG (Max 2 MB)' },
    { key: 'Signature', label: 'Signature', desc: 'White background signature specimen' },
    { key: 'Entrance Exam Scorecard', label: 'Entrance Exam Scorecard', desc: 'NEET / KCET / JEE Scorecard' },
    { key: 'Transfer Certificate', label: 'Transfer Certificate', desc: 'College / School TC' },
    { key: 'Income Certificate', label: 'Income Certificate', desc: 'If applying for quota or scholarships' },
  ];

  const fetchDocuments = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('studentToken') : null;
    if (!token) return;

    axios
      .get('/api/student/documents', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        setDocuments(res.data.documents || []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUploadComplete = async (result: any) => {
    const url = typeof result === 'string' ? result : result?.url;
    if (!uploadCategory || !url) return;
    setUploading(true);

    try {
      const token = localStorage.getItem('studentToken');
      await axios.post(
        '/api/student/documents',
        {
          documentCategory: uploadCategory,
          documentName: uploadCategory,
          fileName: result.original_filename || `${uploadCategory}.${result.format || 'pdf'}`,
          fileSize: result.bytes || 0,
          fileType: result.mime_type || 'application/pdf',
          storageUrl: url,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUploadCategory(null);
      fetchDocuments();
    } catch {
      alert('Failed to register uploaded document.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <StudentLayout title="Documents">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-[#10264A] tracking-tight">Documents</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Upload and manage your admission verification documents in secure private storage.
          </p>
        </div>

        {/* Info Banner */}
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3">
          <Sparkles size={18} className="text-[#ECAA22] shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-extrabold text-[#10264A]">Private & Authenticated Document Storage</p>
            <p className="text-slate-600 mt-0.5">
              All uploaded certificates are protected by server-side authentication. Only you and authorized StudyAxis admission officers have permission to review your files.
            </p>
          </div>
        </div>

        {/* Documents Checklist Cards */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-[#ECAA22] border-t-transparent rounded-full animate-spin" />
            <p className="mt-3 text-xs font-bold text-slate-500">Loading document vault...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {categories.map((cat) => {
              const existingDoc = documents.find((d) => d.documentCategory === cat.key);
              const status = existingDoc?.verificationStatus || 'Pending Upload';

              return (
                <div
                  key={cat.key}
                  className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-slate-100 text-[#10264A] flex items-center justify-center shrink-0">
                      <FileText size={20} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[#10264A]">{cat.label}</h4>
                      <p className="text-xs text-slate-400">{cat.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-0 border-slate-100">
                    {/* Status Badge */}
                    <div>
                      {status === 'Verified' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">
                          <CheckCircle2 size={13} /> Verified
                        </span>
                      )}
                      {status === 'Pending Review' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-800">
                          <Clock size={13} /> Under Review
                        </span>
                      )}
                      {status === 'Rejected' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-red-100 text-red-800">
                          <XCircle size={13} /> Rejected
                        </span>
                      )}
                      {status === 'Uploaded' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-blue-100 text-blue-800">
                          <CheckCircle2 size={13} /> Uploaded
                        </span>
                      )}
                      {status === 'Pending Upload' && (
                        <span className="text-xs font-bold text-slate-400">
                          Not Uploaded
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {existingDoc ? (
                        <>
                          <a
                            href={`/api/student/documents/${existingDoc._id}/view`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl text-slate-600 hover:text-[#10264A] hover:bg-slate-100 transition"
                            title="Secure Preview"
                          >
                            <Eye size={16} />
                          </a>

                          <button
                            type="button"
                            onClick={() => setUploadCategory(cat.key)}
                            className="text-xs font-extrabold px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
                          >
                            Replace
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setUploadCategory(cat.key)}
                          className="text-xs font-extrabold px-4 py-2 rounded-xl bg-[#ECAA22] hover:bg-[#d69919] text-[#10264A] flex items-center gap-1.5 shadow-xs transition"
                        >
                          <Upload size={14} /> Upload
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Upload Modal */}
        {uploadCategory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 border border-slate-100">
              <h3 className="text-lg font-black text-[#10264A]">Upload {uploadCategory}</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Attach a clean, scanned copy or photograph in PDF, JPG, or PNG format.
              </p>

              <FileUploader
                onUploadComplete={handleUploadComplete}
                uploadUrl="/api/student/documents/upload"
                tokenStorageKey="studentToken"
                folder="studyaxis/student-documents"
                maxSizeMB={5}
                accept=".pdf,image/jpeg,image/png"
              />

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setUploadCategory(null)}
                  className="py-2 px-4 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
