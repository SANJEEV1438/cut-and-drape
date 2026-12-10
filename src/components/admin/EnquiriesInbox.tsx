'use client';

import { MessageCircle } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { buildWhatsAppUrl } from '@/lib/constants';
import type { Enquiry, EnquiryStatus } from '@/types/database';

export function EnquiriesInbox() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/enquiries')
      .then((r) => r.json())
      .then((data) => setEnquiries(data.enquiries || []))
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id: string, status: EnquiryStatus) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    await fetch('/api/admin/enquiries', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
  };

  if (loading) return <p className="text-sm text-[var(--text-muted)]">Loading enquiries...</p>;

  if (enquiries.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-muted)]">
        No custom design requests yet. Requests submitted on the public form appear here.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {enquiries.map((enq) => (
        <div
          key={enq.id}
          className="rounded-2xl border border-[var(--border-gold)] bg-[var(--bg-surface)] p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-[var(--text-cream)]">
                {enq.customer_name}
              </h2>
              <p className="text-xs text-[var(--accent-gold)]">{enq.phone}</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={enq.status}
                onChange={(e) => updateStatus(enq.id, e.target.value as EnquiryStatus)}
                className="rounded-full border border-[var(--border-gold)] bg-[#12080B] px-3 py-1.5 text-xs uppercase tracking-wider text-[var(--text-cream)]"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="done">Done</option>
              </select>

              <a
                href={buildWhatsAppUrl(
                  enq.phone,
                  `Hello ${enq.customer_name}, thank you for your custom design request at Cut & Drape.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-gold)] px-3.5 py-1.5 text-xs font-semibold text-[#12080B]"
              >
                <MessageCircle className="h-3.5 w-3.5" /> Reply
              </a>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-[var(--text-cream)]/90">
            {enq.description}
          </p>

          {enq.reference_photo_path && (
            <div className="mt-4">
              <p className="mb-1.5 text-[10px] uppercase tracking-[0.14em] text-[var(--accent-gold)]">
                Reference Image
              </p>
              <a
                href={enq.reference_photo_path}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block h-36 w-28 overflow-hidden rounded-xl border border-[var(--border-gold)]"
              >
                <Image
                  src={enq.reference_photo_path}
                  alt={`Reference from ${enq.customer_name}`}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </a>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-4 text-xs text-[var(--text-muted)]">
            {enq.preferred_date && <span>Preferred Date: {enq.preferred_date}</span>}
            <span>Received: {new Date(enq.created_at).toLocaleDateString('en-IN')}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
