'use client';
import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import Loader from '@/components/ui/Loader';
import { Activity, Users, MousePointerClick, Smartphone, Globe, Briefcase, LineChart } from 'lucide-react';

interface AnalyticsData {
  totalPageviews: number;
  activeSessions: number;
  topPages: { _id: string; views: number }[];
  topClicks: { _id: string; clicks: number; path: string }[];
  devices: { _id: string; count: number }[];
}

interface TrendPoint { label: string; value: number }
interface BreakdownItem { name: string; value: number }

interface BusinessAnalytics {
  overview: { registrations: number; enquiries: number; applications: number; admissions: number; conversionRate: number; revenue: number };
  students: { trend: TrendPoint[]; byCity: BreakdownItem[]; byCourseInterest: BreakdownItem[]; byEntranceExam: BreakdownItem[]; byAccountStatus: BreakdownItem[] };
  enquiries: { trend: TrendPoint[]; bySource: BreakdownItem[]; byStatus: BreakdownItem[]; byCourse: BreakdownItem[] };
  applications: { trend: TrendPoint[]; byStatus: BreakdownItem[]; byCollege: BreakdownItem[]; byCourse: BreakdownItem[]; completionRate: number };
  admissions: { trend: TrendPoint[]; byCollege: BreakdownItem[]; byCourse: BreakdownItem[]; total: number };
  colleges: Array<BreakdownItem & { admitted: number }>;
  courseDemand: BreakdownItem[];
  counsellors: Array<{ id: string; name: string; role: string; leads: number; followUpsDone: number; followUpsPending: number; counselling: number; tasksOpen: number }>;
  financial: { collected: number; pendingAmount: number; refunded: number; failedCount: number; monthlyRevenue: TrendPoint[]; byMethod: BreakdownItem[]; byType: BreakdownItem[] };
}

const inr = (n: number) => `₹${(n || 0).toLocaleString('en-IN')}`;

function TrendBars({ points, format }: { points: TrendPoint[]; format?: (v: number) => string }) {
  const max = Math.max(1, ...points.map((p) => p.value));
  if (points.length === 0) return <p className="text-xs text-gray-400">No data in range.</p>;
  return (
    <div className="flex items-end gap-1 h-32">
      {points.map((p, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
          <div
            className="w-full rounded-t bg-gradient-to-t from-[#0B2348] to-[#D9A12E]"
            style={{ height: `${Math.max(3, (p.value / max) * 100)}%` }}
            title={`${p.label}: ${format ? format(p.value) : p.value}`}
          />
          <span className="text-[9px] text-gray-400 truncate w-full text-center">{p.label}</span>
        </div>
      ))}
    </div>
  );
}

function BreakdownList({ items, limit = 8 }: { items: BreakdownItem[]; limit?: number }) {
  if (items.length === 0) return <p className="text-xs text-gray-400">No data.</p>;
  return (
    <ul className="space-y-1.5">
      {items.slice(0, limit).map((item, i) => (
        <li key={i} className="flex items-center justify-between text-xs">
          <span className="text-gray-600 truncate pr-2">{item.name}</span>
          <span className="font-bold text-gray-800">{item.value.toLocaleString('en-IN')}</span>
        </li>
      ))}
    </ul>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-5">
      <h3 className="text-sm font-bold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  );
}

function BusinessTab() {
  const [data, setData] = useState<BusinessAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [range, setRange] = useState('30d');

  const params = useMemo(() => {
    const to = new Date();
    const from = new Date();
    if (range === '7d') from.setDate(from.getDate() - 7);
    else if (range === '90d') from.setDate(from.getDate() - 90);
    else if (range === 'all') from.setFullYear(2000);
    else from.setDate(from.getDate() - 30);
    return { from: from.toISOString(), to: to.toISOString() };
  }, [range]);

  useEffect(() => {
    let cancelled = false;
    axios.get('/api/admin/analytics', { params })
      .then((res) => { if (!cancelled) setData(res.data); })
      .catch((err) => { if (!cancelled) setError(err.response?.data?.error || 'Failed to load business analytics'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [params]);

  if (loading) return <Loader />;
  if (error) return <div className="text-red-500 p-6">{error}</div>;
  if (!data) return null;

  const kpis = [
    { label: 'Registrations', value: data.overview.registrations.toLocaleString('en-IN'), icon: Users },
    { label: 'Enquiries', value: data.overview.enquiries.toLocaleString('en-IN'), icon: Activity },
    { label: 'Applications', value: data.overview.applications.toLocaleString('en-IN'), icon: Briefcase },
    { label: 'Admissions', value: data.overview.admissions.toLocaleString('en-IN'), icon: LineChart },
    { label: 'Conversion', value: `${data.overview.conversionRate}%`, icon: Activity },
    { label: 'Revenue', value: inr(data.overview.revenue), icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <div className="flex rounded-xl border border-gray-200 overflow-hidden">
          {['7d', '30d', '90d', 'all'].map((r) => (
            <button
              key={r}
              onClick={() => { setLoading(true); setError(''); setRange(r); }}
              className={`px-3 py-1.5 text-xs font-bold ${range === r ? 'bg-[#0B2348] text-white' : 'bg-white text-gray-600'}`}
            >
              {r === 'all' ? 'All' : r}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map(({ label, value }) => (
          <div key={label} className="bg-white p-4 rounded-2xl shadow-xs border border-gray-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{label}</p>
            <p className="text-xl font-extrabold text-gray-900 mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Student registrations trend"><TrendBars points={data.students.trend} /></Panel>
        <Panel title="Enquiry trend"><TrendBars points={data.enquiries.trend} /></Panel>
        <Panel title="Application trend"><TrendBars points={data.applications.trend} /></Panel>
        <Panel title="Admission trend"><TrendBars points={data.admissions.trend} /></Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel title="Students by city"><BreakdownList items={data.students.byCity} /></Panel>
        <Panel title="Course interest"><BreakdownList items={data.students.byCourseInterest} /></Panel>
        <Panel title="Entrance exams"><BreakdownList items={data.students.byEntranceExam} /></Panel>
        <Panel title="Enquiries by source"><BreakdownList items={data.enquiries.bySource} /></Panel>
        <Panel title="Applications by status"><BreakdownList items={data.applications.byStatus} /></Panel>
        <Panel title="Top colleges by applications">
          <ul className="space-y-1.5">
            {data.colleges.slice(0, 8).map((c, i) => (
              <li key={i} className="flex items-center justify-between text-xs">
                <span className="text-gray-600 truncate pr-2">{c.name}</span>
                <span className="font-bold text-gray-800">{c.value} <span className="text-emerald-600 font-semibold">({c.admitted} admitted)</span></span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Course demand"><BreakdownList items={data.courseDemand} /></Panel>
        <Panel title="Applications completion rate">
          <p className="text-3xl font-extrabold text-[#0B2348]">{data.applications.completionRate}%</p>
          <p className="text-xs text-gray-400 mt-1">of applications reached a terminal state</p>
        </Panel>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Panel title="Financial overview">
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: 'Collected', value: inr(data.financial.collected) },
              { label: 'Pending', value: inr(data.financial.pendingAmount) },
              { label: 'Refunded', value: inr(data.financial.refunded) },
            ].map((f) => (
              <div key={f.label} className="bg-gray-50 rounded-xl p-3 text-center">
                <p className="text-[10px] font-bold uppercase text-gray-400">{f.label}</p>
                <p className="text-sm font-extrabold text-gray-900">{f.value}</p>
              </div>
            ))}
          </div>
          <TrendBars points={data.financial.monthlyRevenue} format={inr} />
        </Panel>
        <Panel title="Counsellor performance">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-gray-400 uppercase text-[10px]">
                  <th className="pb-2">Counsellor</th>
                  <th className="pb-2 text-right">Leads</th>
                  <th className="pb-2 text-right">Done</th>
                  <th className="pb-2 text-right">Pending</th>
                  <th className="pb-2 text-right">Sessions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.counsellors.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2 font-semibold text-gray-800">{c.name}</td>
                    <td className="py-2 text-right">{c.leads}</td>
                    <td className="py-2 text-right">{c.followUpsDone}</td>
                    <td className="py-2 text-right">{c.followUpsPending}</td>
                    <td className="py-2 text-right">{c.counselling}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function WebTab() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get('/api/analytics/dashboard')
      .then(res => setData(res.data.stats))
      .catch(err => setError(err.response?.data?.error || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <div className="text-red-500 p-6">{error}</div>;
  if (!data) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Activity, label: 'Pageviews (7d)', value: data.totalPageviews, color: 'bg-blue-100 text-blue-600' },
          { icon: Users, label: 'Active Sessions (24h)', value: data.activeSessions, color: 'bg-green-100 text-green-600' },
          { icon: MousePointerClick, label: 'Tracked Clicks (7d)', value: data.topClicks.reduce((a, c) => a + c.clicks, 0), color: 'bg-purple-100 text-purple-600' },
          { icon: Smartphone, label: 'Top Device', value: (data.devices[0]?._id || 'N/A').toString(), color: 'bg-orange-100 text-orange-600' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="bg-white p-6 rounded-2xl shadow-xs border border-gray-100 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}><Icon size={24} /></div>
            <div>
              <p className="text-sm font-medium text-gray-500">{label}</p>
              <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
            <Globe className="text-gray-400" size={20} />
            <h2 className="text-lg font-bold text-gray-900">Top Visited Pages</h2>
          </div>
          <div className="space-y-4">
            {data.topPages.map((page, idx) => (
              <div key={idx} className="flex justify-between items-center">
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className="text-xs font-bold text-gray-400 w-4">{idx + 1}</span>
                  <a href={page._id} target="_blank" rel="noreferrer" className="text-sm font-medium text-gray-700 hover:text-blue-600 truncate">
                    {page._id === '/' ? '/ (Homepage)' : page._id}
                  </a>
                </div>
                <span className="text-sm font-bold bg-gray-50 px-3 py-1 rounded-lg text-gray-600">{page.views}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-6 border-b border-gray-100 pb-4">
            <MousePointerClick className="text-gray-400" size={20} />
            <h2 className="text-lg font-bold text-gray-900">Highest Engagement Clicks</h2>
          </div>
          <div className="space-y-4">
            {data.topClicks.map((click, idx) => (
              <div key={idx} className="flex justify-between items-center">
                <div className="flex flex-col overflow-hidden pr-4">
                  <span className="text-sm font-bold text-gray-800 truncate">{click._id}</span>
                  <span className="text-[10px] text-gray-400 truncate">Path: {click.path}</span>
                </div>
                <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg shrink-0">{click.clicks} Clicks</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xs border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Device Breakdown</h2>
        <div className="flex gap-4">
          {data.devices.map(d => (
            <div key={d._id} className="flex-1 bg-gray-50 rounded-xl p-4 text-center border border-gray-100">
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">{d._id}</p>
              <p className="text-2xl font-black text-gray-900">{d.count}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsDashboard() {
  const [tab, setTab] = useState<'business' | 'web'>('business');

  return (
    <AdminLayout title="Analytics">
      <div className="flex gap-1 mb-5 border-b border-gray-200">
        {[
          { key: 'business' as const, label: 'Business Analytics', icon: Briefcase },
          { key: 'web' as const, label: 'Web Analytics', icon: Globe },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold border-b-2 -mb-px transition ${
              tab === key ? 'border-[#D9A12E] text-[#0B2348]' : 'border-transparent text-gray-400 hover:text-gray-600'
            }`}
          >
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>
      {tab === 'business' ? <BusinessTab /> : <WebTab />}
    </AdminLayout>
  );
}
