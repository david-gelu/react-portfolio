import React, { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import ProgressBar from 'react-bootstrap/ProgressBar'
import emailjs from '@emailjs/browser'

// EmailJS IDs are public by design (they ship to the browser).
// Protect the form in the EmailJS dashboard: allowed domains + reCAPTCHA.
const EMAILJS_SERVICE_ID = 'service_8dkv0jh'
const EMAILJS_TEMPLATE_ID = 'template_t2tba9l'
const EMAILJS_PUBLIC_KEY = 'u0Jo1bqtqbl6bWq10'
const COOLDOWN_MS = 30_000

type SendStatus = 'idle' | 'sending' | 'success' | 'error' | 'wait'

const STATUS_MESSAGES: Record<Exclude<SendStatus, 'idle' | 'sending'>, string> = {
  success: 'Thanks! Your message was sent.',
  error: 'Something went wrong. Please try again or email me directly.',
  wait: 'Please wait a few seconds before sending another message.',
}

function ContactPage() {
  const [messageLength, setMessageLength] = useState(0)
  const [status, setStatus] = useState<SendStatus>('idle')
  const lastSentAt = useRef(0)
  const maxLength = 500

  const sendEmail = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (status === 'sending') return

    const form = e.currentTarget
    const data = new FormData(form)

    // Honeypot: real users never see or fill this field; bots often do.
    if (data.get('website')) {
      form.reset()
      setMessageLength(0)
      setStatus('success')
      return
    }

    if (Date.now() - lastSentAt.current < COOLDOWN_MS) {
      setStatus('wait')
      return
    }

    setStatus('sending')
    emailjs
      .sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form, EMAILJS_PUBLIC_KEY)
      .then(() => {
        lastSentAt.current = Date.now()
        form.reset()
        setMessageLength(0)
        setStatus('success')
      })
      .catch(() => setStatus('error'))
  }

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageLength(e.target.value.length)
  }

  const progressPercentage = (messageLength / maxLength) * 100

  const getProgressVariant = () => {
    if (progressPercentage < 50) return 'success'
    if (progressPercentage < 80) return 'warning'
    return 'danger'
  }

  return (
    <section className="section" style={{ paddingBottom: '5em' }} id="contact">

      <div aria-hidden="true" />

      <div className="header">
        <div className="header-left">
          <span className="eyebrow">// informations</span>
          <h2 className="title">Contact</h2>
        </div>
        <div className="header-line" />
      </div>
      <div className="contact-card">

        {/* Header — same as CV mockup */}
        <div className="contact-header">
          <div className="contact-header__eyebrow">GET IN TOUCH</div>
          <h2 className="contact-header__title">Interested in working together?</h2>
          <p className="contact-header__summary">
            My inbox is always open.
          </p>
          <div className="contact-header__meta">
            <span className="meta-item"><span className="meta-dot" />Brașov, Romania</span>
            <span className="meta-item"><span className="meta-dot" />david.gelu90@gmail.com</span>
            <span className="meta-item"><span className="meta-dot" />+40 744 598 995</span>
          </div>
        </div>

        {/* Body — 2 columns like CV mockup */}
        <div className="contact-body">

          {/* Sidebar */}
          <aside className="contact-sidebar">
            <div className="sidebar-section">
              <div className="sidebar-section__title">Direct links</div>
              <a href="mailto:david.gelu90@gmail.com" className="sidebar-link">
                <i className="fa fa-envelope" aria-hidden="true" />
                david.gelu90@gmail.com
              </a>
              <a href="tel:+40744598995" className="sidebar-link">
                <i className="fa fa-mobile" aria-hidden="true" />
                +40 744 598 995
              </a>
              <a href="https://linkedin.com/in/gelu-fanel-david" target="_blank" rel="noreferrer" className="sidebar-link">
                <i className="fa fa-linkedin" aria-hidden="true" />
                LinkedIn
              </a>
              <a href="https://github.com/david-gelu" target="_blank" rel="noreferrer" className="sidebar-link">
                <i className="fa fa-github" aria-hidden="true" />
                GitHub
              </a>
              <a href="https://davidgelu.netlify.app" target="_blank" rel="noreferrer" className="sidebar-link">
                <i className="fa fa-globe" aria-hidden="true" />
                Portfolio
              </a>
            </div>

            <div className="sidebar-section">
              <div className="sidebar-section__title">Availability</div>
              <div className="availability-badge">
                <span className="availability-dot" />
                Open to opportunities
              </div>
              <p className="availability-note">
                Full-time projects. Remote or Brașov-based.
              </p>
            </div>
          </aside>

          {/* Main — form */}
          <main className="contact-main">
            <div className="form-section-title">Send a message</div>
            <form className="contact-form" onSubmit={sendEmail}>
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, opacity: 0 }}
              />
              <div className="field-group">
                <label htmlFor="emailFrom">Email</label>
                <input
                  pattern="[A-Za-z0-9._+\-']+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}"
                  maxLength={64}
                  required
                  type="email"
                  name="email_from"
                  id="emailFrom"
                  placeholder="person@example.com"
                />
              </div>

              <div className="field-group">
                <label htmlFor="message">Message</label>
                <textarea
                  required
                  placeholder="Enter your message here…"
                  name="message"
                  maxLength={maxLength}
                  rows={6}
                  id="message"
                  onChange={handleMessageChange}
                />
                <div className="char-track">
                  <div
                    className={`char-bar char-bar--${getProgressVariant()}`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <div
                  className={`char-count ${messageLength >= maxLength ? 'char-count--danger' : ''}`}
                >
                  {messageLength} / {maxLength}
                </div>
              </div>

              <motion.button
                className="submit-btn"
                whileTap={{ scale: 0.94 }}
                type="submit"
                disabled={status === 'sending'}
              >
                {status === 'sending' ? 'Sending…' : 'Send message'}
              </motion.button>
              <p
                role="status"
                aria-live="polite"
                className={`form-status ${status === 'success' ? 'form-status--success' : status === 'idle' || status === 'sending' ? '' : 'form-status--error'}`}
              >
                {status === 'idle' || status === 'sending' ? '' : STATUS_MESSAGES[status]}
              </p>
            </form>
          </main>
        </div>

        {/* Footer note — same as ATS note bar */}
        <div className="contact-note">
          <div className="note-item"><span className="note-check">✓</span>Usually replies within 24h</div>
          {/* <div className="note-item"><span className="note-check">✓</span>Open to remote work</div> */}
          <div className="note-item"><span className="note-check">✓</span>React / TypeScript / Node.js</div>
        </div>
      </div>
    </section>
  )
}

export default ContactPage