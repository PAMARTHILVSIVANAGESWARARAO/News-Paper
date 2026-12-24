import {useState} from 'react';
import {Check, Mail, MapPin, Clock} from 'lucide-react';
import {
  addContactSubmission,
  getContactSubmissions,
  type ContactSubmission,
} from '../utils/storage';
import {formatRelativeTime} from '../utils/format';

interface ContactPageProps {
  onNotify: (title: string, detail?: string, tone?: 'neutral' | 'error' | 'success') => void;
}

export function ContactPage({onNotify}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Reader Feedback');
  const [message, setMessage] = useState('');
  const [submissions, setSubmissions] = useState<ContactSubmission[]>(() =>
    getContactSubmissions(),
  );
  const [justSent, setJustSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      onNotify('Please complete all fields', undefined, 'error');
      return;
    }
    const next = addContactSubmission({
      name: name.trim(),
      email: email.trim(),
      subject,
      message: message.trim(),
    });
    setSubmissions(next);
    setName('');
    setEmail('');
    setMessage('');
    setJustSent(true);
    onNotify('Letter Recorded', 'Saved locally in your Correspondence log.', 'success');
    window.setTimeout(() => setJustSent(false), 3500);
  };

  return (
    <section className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6">
      <div className="border-b border-base-content pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-base-content/60">
          Letters &amp; Inquiries
        </p>
        <h1 className="mt-2 font-display text-[clamp(2.1rem,4vw,3.1rem)] font-bold leading-[1.1] text-base-content">
          Contact Us
        </h1>
        <p className="mt-2 max-w-xl text-[16px] text-base-content/75">
          Share feedback on edition layout, suggest a news section, or report a broken publisher link.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1.4fr_1fr]">
        {/* Letter Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-base-content/75">
                Full Name
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="input input-bordered mt-1.5 h-11 w-full rounded-none border-base-300 bg-base-100 text-sm focus:border-base-content focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-base-content/75">
                Email Address
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="reader@example.com"
                className="input input-bordered mt-1.5 h-11 w-full rounded-none border-base-300 bg-base-100 text-sm focus:border-base-content focus:outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-base-content/75">
              Editorial Desk
            </span>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="select select-bordered mt-1.5 h-11 w-full rounded-none border-base-300 bg-base-100 text-sm focus:border-base-content focus:outline-none"
            >
              <option>Reader Feedback</option>
              <option>Report a Broken Link</option>
              <option>Suggest a Category</option>
              <option>Correction Notice</option>
              <option>General Inquiry</option>
            </select>
          </label>

          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-base-content/75">
              Message
            </span>
            <textarea
              required
              rows={6}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your note to the editorial desk…"
              className="textarea textarea-bordered mt-1.5 w-full rounded-none border-base-300 bg-base-100 text-sm leading-relaxed focus:border-base-content focus:outline-none"
            />
          </label>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              className="btn btn-primary h-11 min-h-11 rounded-none px-7 font-mono text-[11px] uppercase tracking-[0.12em]"
            >
              Send Dispatch
            </button>
            {justSent && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-base-content">
                <Check className="h-3.5 w-3.5" />
                Saved to correspondence log
              </span>
            )}
          </div>
        </form>

        {/* Desk Directory & Sent Receipts */}
        <aside className="space-y-8 border-t border-base-300 pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
          <div className="space-y-4">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/75">
              Editorial Directory
            </h2>
            <div className="flex items-start gap-3 text-sm">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-base-content/70" />
              <div>
                <p className="font-semibold">Letters &amp; Corrections</p>
                <p className="text-base-content/70">desk@thenewspaper.local</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-base-content/70" />
              <div>
                <p className="font-semibold">Primary Edition Desk</p>
                <p className="text-base-content/70">India &amp; Global Newsroom Index</p>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-base-content/70" />
              <div>
                <p className="font-semibold">Edition Schedule</p>
                <p className="text-base-content/70">Continuous live wire sync (5-min fetch window)</p>
              </div>
            </div>
          </div>

          <div className="border-t border-base-300 pt-6">
            <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/75">
              Your Recent Letters ({submissions.length})
            </h2>
            {submissions.length === 0 ? (
              <p className="mt-2 text-xs leading-relaxed text-base-content/60">
                Messages you submit are stored locally in your browser so you can review them anytime.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-base-300">
                {submissions.slice(0, 4).map((item) => (
                  <li key={item.id} className="py-2.5 text-xs">
                    <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-base-content/55">
                      {item.subject} · {formatRelativeTime(item.sentAt)}
                    </p>
                    <p className="mt-0.5 font-semibold text-base-content">{item.name}</p>
                    <p className="mt-0.5 line-clamp-2 text-base-content/75">{item.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
