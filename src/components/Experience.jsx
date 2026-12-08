import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ExternalLink, X } from 'lucide-react'
import { certifications } from '../data/content'
import SectionHeading, { Reveal } from './SectionHeading'

function CertificateCard({ certificate, index, onOpen }) {
  const reduce = useReducedMotion()
  return (
    <Reveal as="li" delay={index * 0.06}>
      <article className="card h-full p-5 md:p-6">
        <button type="button" onClick={(event) => onOpen(certificate, event)}
          aria-label={'View ' + certificate.title + ' certificate full size'}
          aria-haspopup="dialog"
          className="group relative block w-full overflow-hidden rounded-[18px] border border-ink/10 bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
          <motion.img src={certificate.image} alt={certificate.title + ' certificate'}
            loading="lazy" decoding="async" whileHover={reduce ? undefined : { scale: 1.025 }}
            transition={{ duration: 0.4 }}
            className="block h-auto w-full" />
          <span aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/80 px-3 py-2 text-xs font-semibold text-cream opacity-100 shadow-lg transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100">
            View certificate
          </span>
        </button>
        <div className="mt-6">
          <p className="text-xs font-semibold tracking-[0.16em] text-gold">
            {String(index + 1).padStart(2, '0')} / 06 <span className="text-ink/40">— {certificate.category.toUpperCase()}</span>
          </p>
          <h3 className="mt-2 text-2xl font-bold">{certificate.title}</h3>
          <p className="serif mt-1 text-lg text-ink/60">{certificate.issuer}</p>
          {(certificate.completed || certificate.issued) && (
            <p className="mt-1 text-xs font-medium text-ink/55">
              {certificate.completed && 'Completed ' + certificate.completed}
              {certificate.issued && ' · Issued ' + certificate.issued}
            </p>
          )}
          <p className="mt-4 text-sm leading-relaxed text-ink/75">{certificate.description}</p>
          <ul aria-label={certificate.title + ' skills'} className="mt-4 flex flex-wrap gap-2">
            {certificate.skills.map((skill) => <li key={skill} className="chip">{skill}</li>)}
          </ul>
          {certificate.verify && (
            <a href={certificate.verify} target="_blank" rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ink transition-colors hover:text-gold">
              Verify Credential <ExternalLink size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      </article>
    </Reveal>
  )
}

export default function Experience() {
  const [activeCertificate, setActiveCertificate] = useState(null)
  const triggerRef = useRef(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!activeCertificate) return
    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setActiveCertificate(null)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
      triggerRef.current?.focus()
    }
  }, [activeCertificate])

  const openCertificate = (certificate, event) => {
    triggerRef.current = event.currentTarget
    setActiveCertificate(certificate)
  }

  return (
    <section id="experience" aria-labelledby="exp-h" className="relative overflow-hidden px-5 py-24 md:px-10 md:py-32">
      <span aria-hidden="true" className="pointer-events-none absolute right-0 top-10 select-none whitespace-nowrap text-[11vw] font-extrabold tracking-tighter text-ink/[0.04]">Certifications</span>
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading id="exp-h" eyebrow="CERTIFICATIONS & CREDENTIALS" parts={['Building knowledge. ', 'Earning skills']} />
        <Reveal delay={0.1}>
          <p className="max-w-3xl text-lg leading-relaxed text-ink/70">
            A collection of certifications reflecting my continuous learning journey across programming, frontend development, cloud technologies, software development methodologies and artificial intelligence.
          </p>
        </Reveal>
        <ol className="mt-12 grid list-none gap-6 md:grid-cols-2">
          {certifications.map((certificate, index) => (
            <CertificateCard key={certificate.title} certificate={certificate} index={index}
              onOpen={openCertificate} />
          ))}
        </ol>
      </div>
      {createPortal(
        <AnimatePresence>
          {activeCertificate && (
            <motion.div key="certificate-preview" role="dialog" aria-modal="true"
              aria-labelledby="certificate-preview-title"
              onClick={(event) => { if (event.target === event.currentTarget) setActiveCertificate(null) }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[120] grid place-items-center bg-ink/95 p-4 backdrop-blur-sm sm:p-8">
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: reduce ? 0.12 : 0.25 }}
                className="flex max-h-full max-w-full flex-col items-center">
                <div className="mb-3 flex w-full max-w-6xl items-center justify-between gap-4 text-cream">
                  <p id="certificate-preview-title" className="font-semibold">{activeCertificate.title} · {activeCertificate.issuer}</p>
                  <button type="button" autoFocus onClick={() => setActiveCertificate(null)}
                    aria-label="Close certificate preview"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 transition hover:bg-white/20 focus-visible:outline-white">
                    <X size={21} aria-hidden="true" />
                  </button>
                </div>
                <img src={activeCertificate.image} alt={activeCertificate.title + ' certificate full size'}
                  className="max-h-[calc(100vh-7rem)] max-w-full rounded-xl object-contain shadow-2xl" />
                <p className="sr-only">Press Escape or click outside the certificate to close.</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  )
}
