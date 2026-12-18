import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Lead from '@/models/Lead';
import Application from '@/models/Application';
import Ticket from '@/models/Ticket';
import { requireAdminToken } from '@/lib/adminGuard';

export async function GET(req: NextRequest) {
  try {
    const user = requireAdminToken(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await connectDB();

    // Query recent leads, applications, and support tickets in parallel
    const [leads, applications, tickets] = await Promise.all([
      Lead.find()
        .select('name course createdAt phone source')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Application.find()
        .select('studentName course applicationNumber createdAt status')
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Ticket.find({ unreadByAdmin: true })
        .select('studentName subject createdAt lastMessageAt')
        .sort({ lastMessageAt: -1, createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    const items: Array<{
      id: string;
      type: string;
      title: string;
      message: string;
      time: string;
      url: string;
      read: boolean;
      phone?: string;
      source?: string;
    }> = [];

    leads.forEach((l: any) => {
      items.push({
        id: l._id.toString(),
        type: 'new_lead',
        title: 'New Inquiry',
        message: `${l.name} enquired about ${l.course || 'a course'}`,
        time: l.createdAt ? new Date(l.createdAt).toISOString() : new Date().toISOString(),
        url: `/admin/leads?id=${l._id}`,
        read: false,
        phone: l.phone,
        source: l.source || 'Website',
      });
    });

    applications.forEach((a: any) => {
      items.push({
        id: a._id.toString(),
        type: 'new_application',
        title: 'New Application',
        message: `${a.studentName} applied for ${a.course || 'a course'}${
          a.applicationNumber ? ` (${a.applicationNumber})` : ''
        }`,
        time: a.createdAt ? new Date(a.createdAt).toISOString() : new Date().toISOString(),
        url: `/admin/applications?search=${encodeURIComponent(a.applicationNumber || a.studentName)}`,
        read: false,
      });
    });

    tickets.forEach((t: any) => {
      const ticketTime = t.lastMessageAt || t.createdAt;
      items.push({
        id: t._id.toString(),
        type: 'new_ticket',
        title: 'Support Ticket',
        message: `${t.studentName}: ${t.subject}`,
        time: ticketTime ? new Date(ticketTime).toISOString() : new Date().toISOString(),
        url: `/admin/tickets`,
        read: false,
      });
    });

    // Sort combined items descending by timestamp
    items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());

    // Return top 10
    return NextResponse.json(items.slice(0, 10));
  } catch (err) {
    console.error('Error fetching notifications:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
