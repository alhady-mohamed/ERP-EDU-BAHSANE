import React, { useState, useEffect } from 'react';
import { MapPin, Phone, Mail, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { UniversityInfo } from '../../types';
import { UniversitySiteCopy } from './universityContent';
import { AcademicSeal } from './AcademicSeal';
import { SectionHeading } from './SectionHeading';

interface ContactPageProps {
  copy: UniversitySiteCopy['contact'];
  primaryColor: string;
  universityInfo: UniversityInfo;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  copy,
  primaryColor,
  universityInfo,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState(copy.departments[0] || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    if (copy.departments.length > 0 && !copy.departments.includes(department)) {
      setDepartment(copy.departments[0]);
    }
  }, [copy.departments, department]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (
      name.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      subject.trim().length < 3 ||
      message.trim().length < 8
    ) {
      setError(copy.validationError);
      return;
    }
    setIsSent(true);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setError('');
    setIsSent(false);
  };

  return (
    <div>
      {/* Header */}
      <section className="pt-12 pb-14 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <AcademicSeal
            size={60}
            primaryColor={primaryColor}
            className="text-slate-800 dark:text-slate-200 mb-4"
          />
          <div className="w-full [&>div]:mb-0">
            <SectionHeading
              as="h1"
              align="center"
              kicker={copy.kicker}
              title={copy.title}
              description={copy.subtitle}
              primaryColor={primaryColor}
              icon={<Mail size={14} />}
            />
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/60 text-start">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Main Campus Info + Departmental Offices */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin size={18} style={{ color: primaryColor }} className="shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.campusAddressLabel}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 break-words">
                    {universityInfo?.address || copy.defaultAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Phone size={18} style={{ color: primaryColor }} className="shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.phoneLabel}
                  </p>
                  <a
                    href={`tel:${universityInfo?.phone || '+252610000000'}`}
                    dir="ltr"
                    className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5 block hover:underline"
                  >
                    {universityInfo?.phone || '+252 61 000 0000'}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Mail size={18} style={{ color: primaryColor }} className="shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.emailLabel}
                  </p>
                  <a
                    href={`mailto:${universityInfo?.email || 'admissions@university.edu'}`}
                    dir="ltr"
                    className="text-sm font-mono font-semibold text-slate-900 dark:text-white mt-0.5 block hover:underline break-all"
                  >
                    {universityInfo?.email || 'admissions@university.edu'}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <Clock size={18} style={{ color: primaryColor }} className="shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {copy.hoursLabel}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                    {copy.hoursValue}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {copy.officesTitle}
              </h2>
              {copy.offices.map((office, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                >
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {office.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {office.location} · {office.hours}
                  </p>
                  <a
                    href={`mailto:${office.email}`}
                    className="text-xs font-mono font-semibold mt-1.5 inline-block hover:underline"
                    style={{ color: primaryColor }}
                  >
                    {office.email}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Validated Direct Contact Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="font-uni-display text-2xl font-bold text-slate-900 dark:text-white mb-2">
              {copy.formTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">{copy.formDesc}</p>

            {isSent ? (
              <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 size={20} />
                  <h3 className="text-lg font-bold">{copy.sentTitle}</h3>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {copy.sentDesc}
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 rounded-xl text-white text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  {copy.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {copy.fields.name}
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {copy.fields.email}
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {copy.fields.department}
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                    >
                      {copy.departments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      {copy.fields.subject}
                    </label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {copy.fields.message}
                  </label>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[var(--color-primary)]"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl text-white text-sm font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                  style={{ backgroundColor: primaryColor }}
                >
                  {copy.fields.send}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
