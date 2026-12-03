"use client";

import { useState } from 'react';
import { reviewEnquiry } from '@/app/admin/actions/content';
import { callLink } from '@/lib/branch-links';

type Status = 'new' | 'contacted' | 'completed';
export type EnquiryRecord = {
  id: string; created_at: string; name: string; mobile: string;
  description: string; branch_name: string | null; status: Status;
};
const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

export function EnquiriesClient({ initialData }: { initialData: EnquiryRecord[] }) {
  const [items, setItems] = useState(initialData);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');

  async function modify(item: EnquiryRecord, status: Status | 'delete') {
    if (status === 'delete' && !window.confirm('Permanently delete this enquiry?')) return;
    setBusy(item.id);
    setMessage('');
    try {
      const saved = await reviewEnquiry(item.id, status);
      if (saved) {
        setItems((previous) => status === 'delete' ? previous.filter(({ id }) => id !== item.id) :
          previous.map((row) => row.id === item.id ? { ...row, status } : row));
      }
      setMessage(saved ? (status === 'delete' ? 'Enquiry deleted.' : 'Status updated.') : 'This enquiry could not be changed.');
    } catch {
      setMessage('This enquiry could not be changed.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="space-y-4">
      {message && <p role="status">{message}</p>}
      {items.length === 0 && <p>No enquiries found.</p>}
      {items.map((item) => (
        <article key={item.id} className="space-y-3 rounded-xl border border-rose-soft bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="break-words font-serif text-xl font-bold">{item.name}</h2>
              <p className="text-sm text-charcoal-light">{dateFormat.format(new Date(item.created_at))} · {item.branch_name || 'No preferred branch recorded'}</p>
              <a href={callLink(item.mobile)} className="text-sm font-semibold text-wine">{item.mobile}</a>
            </div>
            <label className="text-sm">Status{' '}
              <select value={item.status} disabled={Boolean(busy)} className="rounded border border-rose-soft px-2 py-1"
                onChange={(event) => modify(item, event.target.value as Status)}>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="completed">Completed</option>
              </select>
            </label>
          </div>
          <p className="whitespace-pre-wrap break-words text-sm">{item.description}</p>
          <button type="button" className="text-sm text-wine hover:underline" disabled={Boolean(busy)} onClick={() => modify(item, 'delete')}>
            Delete enquiry
          </button>
        </article>
      ))}
    </div>
  );
}
