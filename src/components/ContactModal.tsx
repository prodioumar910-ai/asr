import { FormEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, MessageSquare, X } from 'lucide-react';
import { ASR_CONTACT_CONFIG, buildWhatsAppUrl } from '../config/asrConfig';

interface ContactModalProps {
  isOpen: boolean;
  initialSubject?: string;
  onClose: () => void;
}

export function ContactModal({
  isOpen,
  initialSubject = '',
  onClose,
}: ContactModalProps) {
  const [fullName, setFullName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [subject, setSubject] = useState(initialSubject);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSubject(initialSubject);
    setSubmitted(false);
    setErrorMsg('');
  }, [initialSubject, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    const trimmedContact = contactInfo.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Veuillez renseigner votre nom complet.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneDigits = trimmedContact.replace(/[^\d]/g, '');
    if (!emailRegex.test(trimmedContact) && phoneDigits.length < 7) {
      setErrorMsg('Veuillez saisir une adresse e-mail ou un numéro de téléphone valide.');
      return;
    }

    setErrorMsg('');
    setSubmitted(true);
  };

  const whatsappUrl = buildWhatsAppUrl(
    `Bonjour ASR, je m'appelle ${fullName || '...'}. Je souhaite échanger au sujet de : ${
      subject || 'Votre sélection de véhicules premium'
    }. ${message}`
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#18212B]/40 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white border border-[#E8EDF1] p-6 sm:p-10 shadow-xl my-auto"
          >
            <div className="flex items-start justify-between gap-6 pb-6 border-b border-[#E8EDF1]">
              <div>
                <p className="font-heading text-xs font-semibold tracking-[0.2em] text-[#1675C5] mb-2">
                  ACCOMPAGNEMENT PERSONNALISÉ
                </p>
                <h2
                  id="contact-modal-title"
                  className="font-display text-xl sm:text-2xl text-[#18212B]"
                >
                  CONTACTER ASR.
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la fenêtre de contact"
                className="w-10 h-10 flex items-center justify-center border border-[#E8EDF1] hover:border-[#65B9F2] text-[#18212B] hover:text-[#1675C5] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {submitted ? (
              <div className="py-10">
                <div className="w-12 h-12 flex items-center justify-center bg-[#F5F7F9] border border-[#65B9F2] text-[#1675C5] mb-6">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-heading text-lg font-semibold tracking-[0.06em] text-[#18212B]">
                  Votre demande a bien été enregistrée
                </h3>
                <p className="mt-3 font-sans-body text-sm leading-[1.7] text-[#18212B]/80">
                  Merci {fullName}. Un conseiller ASR examinera votre projet automobile
                  {subject ? ` (${subject})` : ''} dans les plus brefs délais.
                </p>

                <div className="mt-8 pt-6 border-t border-[#E8EDF1] flex flex-wrap items-center justify-between gap-4">
                  <span className="font-sans-body text-xs text-[#18212B]/65">
                    {ASR_CONTACT_CONFIG.emailDisplay}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-3 bg-[#1675C5] hover:bg-[#12518A] text-white font-heading text-xs font-semibold tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    RETOUR AU SHOWROOM
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="asr-fullname"
                      className="block font-heading text-xs font-semibold tracking-[0.12em] text-[#18212B] mb-2"
                    >
                      NOM COMPLET *
                    </label>
                    <input
                      id="asr-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Votre nom et prénom"
                      className="w-full px-4 py-3 bg-[#F5F7F9] border border-[#E8EDF1] focus:border-[#1675C5] focus:bg-white focus:outline-none font-sans-body text-sm text-[#18212B] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="asr-contact"
                      className="block font-heading text-xs font-semibold tracking-[0.12em] text-[#18212B] mb-2"
                    >
                      TÉLÉPHONE OU E-MAIL *
                    </label>
                    <input
                      id="asr-contact"
                      type="text"
                      required
                      value={contactInfo}
                      onChange={(e) => setContactInfo(e.target.value)}
                      placeholder="E-mail ou téléphone"
                      className="w-full px-4 py-3 bg-[#F5F7F9] border border-[#E8EDF1] focus:border-[#1675C5] focus:bg-white focus:outline-none font-sans-body text-sm text-[#18212B] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="asr-subject"
                    className="block font-heading text-xs font-semibold tracking-[0.12em] text-[#18212B] mb-2"
                  >
                    VÉHICULE OU CATÉGORIE SOUHAITÉE
                  </label>
                  <input
                    id="asr-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ex. Mercedes-Benz, Toyota, 4x4 & SUV..."
                    className="w-full px-4 py-3 bg-[#F5F7F9] border border-[#E8EDF1] focus:border-[#1675C5] focus:bg-white focus:outline-none font-sans-body text-sm text-[#18212B] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="asr-message"
                    className="block font-heading text-xs font-semibold tracking-[0.12em] text-[#18212B] mb-2"
                  >
                    PRÉCISIONS SUR VOTRE PROJET
                  </label>
                  <textarea
                    id="asr-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Usage prévu, préférences de motorisation, délais souhaités..."
                    className="w-full px-4 py-3 bg-[#F5F7F9] border border-[#E8EDF1] focus:border-[#1675C5] focus:bg-white focus:outline-none font-sans-body text-sm text-[#18212B] transition-colors resize-y"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="font-sans-body text-xs text-red-700 bg-red-50 border border-red-200 px-4 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-7 py-3.5 bg-[#1675C5] hover:bg-[#12518A] text-white font-heading text-xs font-semibold tracking-[0.14em] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    ENVOYER MA DEMANDE
                  </button>

                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-[#65B9F2] text-[#12518A] hover:bg-[#F5F7F9] font-heading text-xs font-semibold tracking-[0.12em] transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-4 h-4 text-[#1675C5]" aria-hidden="true" />
                      <span>ÉCRIRE SUR WHATSAPP</span>
                    </a>
                  ) : (
                    <span className="font-sans-body text-xs text-[#18212B]/60">
                      WhatsApp configurable dans <code className="text-[#12518A]">src/config/asrConfig.ts</code>
                    </span>
                  )}
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
