import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { logAdminAction } from '@/lib/adminLog';
import TransportRoute from '@/models/TransportRoute';
import mongoose from 'mongoose';
import { requireAdminToken } from '@/lib/adminGuard';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = requireAdminToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  const route = await TransportRoute.findByIdAndUpdate(id, await req.json(), { new: true });
  if (!route) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await logAdminAction({ adminId: user.id, adminName: user.name, action: 'update', module: 'transport', description: `Updated route: ${route.routeName}` });
  return NextResponse.json(route);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = requireAdminToken(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await connectDB();
  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
  const route = await TransportRoute.findByIdAndDelete(id);
  if (!route) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await logAdminAction({ adminId: user.id, adminName: user.name, action: 'delete', module: 'transport', description: `Deleted route: ${route.routeName}` });
  return NextResponse.json({ success: true });
}
