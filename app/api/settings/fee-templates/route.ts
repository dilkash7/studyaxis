import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdmin } from '@/lib/adminAuth';
import Settings from '@/models/Settings';
import { getDefaultFeeTemplates, type FeeTemplate } from '@/lib/feeTemplates';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const record = await Settings.findOne({ key: 'feeTemplates' }).lean() as { value?: unknown } | null;
    const stored = record?.value as { templates?: FeeTemplate[]; assignments?: unknown[] } | undefined;
    const templates = Array.isArray(record?.value) ? record.value : (stored?.templates?.length ? stored.templates : getDefaultFeeTemplates());
    return NextResponse.json(req.nextUrl.searchParams.get('includeAssignments') === 'true' ? { templates, assignments: stored?.assignments || [] } : templates);
  } catch { return NextResponse.json(getDefaultFeeTemplates()); }
}

export async function POST(req: NextRequest) {
  const authorization = await requireAdmin(req);
  if (!authorization.authorized) return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  try {
    const input = await req.json() as { templates?: FeeTemplate[]; assignments?: unknown[] };
    if (!Array.isArray(input.templates) || input.templates.length === 0) return NextResponse.json({ error: 'Templates are required' }, { status: 400 });
    const templates = input.templates.slice(0, 20).map((template, index) => ({ ...template, id: String(template.id || `custom-${index}`), name: String(template.name || 'Untitled template').slice(0, 80), enabled: template.enabled !== false, isDefault: index === 0 ? true : template.isDefault === true }));
    const defaultIndex = templates.findIndex(template => template.isDefault && template.enabled);
    const normalized = templates.map((template, index) => ({ ...template, isDefault: index === (defaultIndex >= 0 ? defaultIndex : 0) }));
    await connectDB();
    const assignments = Array.isArray(input.assignments) ? input.assignments.slice(0, 500) : [];
    await Settings.findOneAndUpdate({ key: 'feeTemplates' }, { key: 'feeTemplates', value: { templates: normalized, assignments }, label: 'Fee Templates' }, { upsert: true, new: true });
    return NextResponse.json(normalized);
  } catch { return NextResponse.json({ error: 'Unable to save fee templates' }, { status: 500 }); }
}
