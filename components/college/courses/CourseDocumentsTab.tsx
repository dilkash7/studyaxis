'use client';

import { Download, FileText } from 'lucide-react';
import { BrochureData } from '@/lib/collegeTypes';

export default function CourseDocumentsTab({ brochures }: { brochures: BrochureData[] }) {
  const documents = brochures.filter(document => document.fileUrl && document.title);
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF5D8] text-[#C98708]"><FileText size={19} /></span>
      <div><h2 className="text-xl font-black text-[#10294F]">Course Documents</h2><p className="mt-1 text-sm text-slate-500">Official documents uploaded and published by the StudyAxis admin team.</p></div>
    </div>
    {documents.length > 0 ? <div className="mt-6 grid gap-3 sm:grid-cols-2">{documents.map(document => <a key={document._id || document.fileUrl} href={document.fileUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-[#E9A51A] hover:bg-[#FFFDF6]"><span className="min-w-0"><strong className="block truncate text-sm text-[#10294F]">{document.title}</strong><span className="mt-1 block text-xs uppercase text-slate-400">{document.documentType || 'Official document'}</span></span><Download size={17} className="shrink-0 text-[#10294F]" /></a>)}</div> : <p className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">No course documents have been published yet.</p>}
  </section>;
}
