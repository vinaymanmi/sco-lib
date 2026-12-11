import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, Send } from 'lucide-react';
import { libraryApi } from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const ContactPage = () => {
  useDocumentTitle(
    'Contact Us',
    'Get in touch with Shri Channaveereshwar Online Library for missing notes, broken links, or school support.'
  );

  const [form, setForm] = useState({
    name: '',
    email: '',
    studentClass: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', message: '' });

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setStatus({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await libraryApi.submitContact(form);
      setStatus({
        type: 'success',
        message: res.message || 'Your message has been sent to the library team!',
      });
      setForm({ name: '', email: '', studentClass: '', subject: '', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        message: err.response?.data?.message || 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-cyan-400">
          Student & Parent Helpdesk
        </span>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
          Contact SCO Lib
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
          Need notes for a specific chapter, spotted a link issue, or have a suggestion? Send a
          message to the school library administrator.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* School Info */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl bg-gradient-to-br from-brand-700 to-indigo-800 p-7 text-white shadow-card">
            <h2 className="font-display text-xl font-bold">School Library Desk</h2>
            <p className="mt-1 text-sm text-indigo-100">
              Shri Channaveereshwar Online Library (Classes 5–10)
            </p>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <p className="font-semibold">Campus Address</p>
                  <p className="text-indigo-100">
                    Shri Channaveereshwar School Campus, Academic & Digital Library Block
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <p className="font-semibold">Email Support</p>
                  <p className="text-indigo-100">library@scolibrary.edu.in</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <p className="font-semibold">Helpdesk Hours</p>
                  <p className="text-indigo-100">Monday – Saturday, 8:30 AM – 4:30 PM</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
                <div>
                  <p className="font-semibold">Online Access</p>
                  <p className="text-indigo-100">Available 24/7 for all students</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/80 sm:p-8"
          >
            {status.message && (
              <div
                className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
                  status.type === 'success'
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {status.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                <span>{status.message}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Student or parent name"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Class (Optional)
                </label>
                <select
                  value={form.studentClass}
                  onChange={(e) => setForm({ ...form, studentClass: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="">Select Class</option>
                  {[5, 6, 7, 8, 9, 10].map((num) => (
                    <option key={num} value={`Class ${num}`}>
                      Class {num}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                  Topic / Subject *
                </label>
                <input
                  type="text"
                  required
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g., Request Class 9 Science Ch. 4 notes"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your question, feedback, or study resource request..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none dark:border-white/15 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-60 sm:w-auto"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
