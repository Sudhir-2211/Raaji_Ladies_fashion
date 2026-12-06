"use client";

import { useRef, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { PublicBranch } from '@/data/branches';
import { enquiryFields } from '@/lib/enquiries';
import { Modal } from '@/components/ui/Modal';
import { trackAnalytics } from '@/lib/analytics';

const fieldClass = 'w-full rounded-lg border border-charcoal/20 px-4 py-2.5 text-base focus-visible:outline-2 focus-visible:outline-wine';

export function EnquireModal({ branches, isOpen, onClose }: {
  branches: PublicBranch[];
  isOpen?: boolean;
  onClose?: () => void;
}) {
  const [internalOpen, setOpen] = useState(false);
  const open = isOpen ?? internalOpen;
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  function close() {
    if (submitting.current) return;
    if (onClose) onClose();
    else setOpen(false);
    setSuccess(false);
    setError('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      if (response.ok) {
        setSuccess(true);
        if (response.status === 201) trackAnalytics({ name: 'generate_lead' });
      } else setError(result.message);
    } catch {
      setError('Please check your connection or contact your branch directly.');
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <>
      {isOpen === undefined && (
        <button type="button" onClick={() => setOpen(true)}
          className="px-4 py-2 text-sm font-semibold text-white bg-wine rounded-full hover:bg-wine/90 shadow-sm">
          Enquire Now
        </button>
      )}
      <Modal open={open} onClose={close} label="Enquire Now"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-[520px] max-h-[calc(100dvh-2rem)] overflow-auto rounded-2xl bg-white text-charcoal shadow-2xl">
        <div className="p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between border-b border-rose-soft pb-3">
            <h2 className="font-serif font-bold text-xl sm:text-2xl text-wine">Enquire Now</h2>
            <button type="button" onClick={close} aria-label="Close enquiry" disabled={loading} className="rounded-full p-2">
              <X className="size-5" />
            </button>
          </div>
          {success ? (
            <p role="status" className="py-8 text-center">Your enquiry has been received.</p>
          ) : (
            <form onSubmit={submit} className="space-y-4" aria-busy={loading}>
              {error && <p role="alert" className="rounded-lg bg-blush p-3 text-sm text-wine">{error}</p>}
              <label className="block space-y-1 text-sm font-medium">
                <span>Preferred branch</span>
                <select name="branch_id" required defaultValue="" className={fieldClass}
                  onChange={(event) => trackAnalytics({ name: 'branch_select', branchId: event.currentTarget.value, source: 'enquiry_form' })}>
                  <option value="" disabled>Choose a branch</option>
                  {branches.map((branch) => <option key={branch.id} value={branch.id}>{branch.name}</option>)}
                </select>
              </label>
              <label className="block space-y-1 text-sm font-medium">
                <span>Name</span>
                <input name="name" autoComplete="name" required minLength={2} maxLength={enquiryFields.name} className={fieldClass} />
              </label>
              <label className="block space-y-1 text-sm font-medium">
                <span>Mobile number</span>
                <input name="mobile" type="tel" autoComplete="tel" required maxLength={enquiryFields.mobile} className={fieldClass} />
              </label>
              <label className="block space-y-1 text-sm font-medium">
                <span>Enquiry description</span>
                <textarea name="description" rows={3} required minLength={10} maxLength={enquiryFields.description} className={fieldClass} />
              </label>
              <div aria-hidden="true" className="hidden">
                <input name="website" tabIndex={-1} autoComplete="off" />
              </div>
              <p className="text-xs text-charcoal-light">We use your details to respond to your enquiry.</p>
              {branches.length === 0 && <p role="status">There are currently no branches available for enquiries.</p>}
              <button type="submit" disabled={loading || !branches.length}
                className="w-full rounded-lg bg-wine py-3 text-sm font-bold text-white disabled:opacity-60">
                {loading ? 'Submitting…' : 'Submit Enquiry'}
              </button>
            </form>
          )}
        </div>
      </Modal>
    </>
  );
}
