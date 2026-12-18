import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import Admin from '@/models/Admin';
import AdminLog from '@/models/AdminLog';

export const dynamic = 'force-dynamic';

const startedAt = Date.now();

function envStatus(keys: string[]) {
  return keys.map((key) => ({ key, configured: Boolean(process.env[key]) }));
}

// GET /api/admin/system-health — infrastructure & configuration health (no secrets exposed).
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'systemHealth', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();

    const dbStart = Date.now();
    await mongoose.connection.db!.admin().ping();
    const dbLatencyMs = Date.now() - dbStart;

    const [adminCount, recentLogs, collections] = await Promise.all([
      Admin.countDocuments({ isActive: true }),
      AdminLog.find().sort({ createdAt: -1 }).limit(5)
        .select('action module adminName description createdAt')
        .lean(),
      mongoose.connection.db!.listCollections().toArray(),
    ]);

    const memory = process.memoryUsage();

    return NextResponse.json({
      success: true,
      uptime: {
        processMs: Date.now() - startedAt,
        nodeVersion: process.version,
        env: process.env.NODE_ENV,
      },
      database: {
        status: 'connected',
        latencyMs: dbLatencyMs,
        name: mongoose.connection.name,
        collections: collections.length,
      },
      memory: {
        rssMb: Math.round(memory.rss / 1048576),
        heapUsedMb: Math.round(memory.heapUsed / 1048576),
        heapTotalMb: Math.round(memory.heapTotal / 1048576),
      },
      activeAdmins: adminCount,
      integrations: {
        database: envStatus(['MONGODB_URI']),
        auth: envStatus(['JWT_SECRET']),
        storage: envStatus(['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']),
        email: envStatus(['SMTP_HOST', 'SMTP_USER', 'EMAIL_FROM', 'RESEND_API_KEY']),
        messaging: envStatus(['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'NEXT_PUBLIC_WHATSAPP_NUMBER']),
        ocr: envStatus(['GOOGLE_VISION_KEY_JSON', 'GOOGLE_APPLICATION_CREDENTIALS']),
        cron: envStatus(['CRON_SECRET']),
      },
      recentActivity: recentLogs,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
