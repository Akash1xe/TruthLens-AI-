import { useState } from 'react'

export function ContactPage() {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    
    // Simulate API request
    setTimeout(() => {
      setStatus('success')
      setFormState({ name: '', email: '', subject: '', message: '' })
      
      // Reset status after a few seconds
      setTimeout(() => setStatus('idle'), 5000)
    }, 1500)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormState({
      ...formState,
      [e.target.name]: e.target.value
    })
  }

  return (
    <main className="scanlines min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-16">
        
        {/* Header */}
        <section className="text-center pt-6">
          <p className="font-mono text-xs uppercase tracking-[0.38em] text-amber-400/80 mb-4">Contact us</p>
          <h1 className="text-4xl font-bold leading-tight text-[var(--text-primary)] sm:text-5xl">
            Get in touch
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[var(--text-muted)]">
            Have questions about TruthLens, want to report a bug, or interested in API access for your organization? Send us a message and our team will get back to you securely.
          </p>
        </section>

        <section className="grid gap-12 lg:grid-cols-5 lg:gap-8 items-start">
          
          {/* Contact Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="rounded-3xl border border-white/10 bg-black/20 p-8">
              <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Contact Information</h3>
              
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[var(--text-muted)]">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] mb-1">Phone</p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">+1 (555) 000-0000</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">Mon-Fri 9am to 6pm EST</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[var(--text-muted)]">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] mb-1">Email</p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">hello@truthlens.ai</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">We typically reply within 24h</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[var(--text-muted)]">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] mb-1">Office</p>
                    <p className="text-sm font-medium text-[var(--text-primary)]">100 Truth Ave</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">San Francisco, CA 94107</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-amber-400/10 bg-amber-400/5 p-6">
              <h4 className="text-sm font-bold text-[var(--text-primary)] mb-2">Looking for API access?</h4>
              <p className="text-sm text-[var(--text-muted)] mb-4">
                Integrate TruthLens into your own platform for automated fact-checking at scale.
              </p>
              <a href="#" className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.1em] text-amber-400 hover:text-amber-300 transition-colors">
                View API Documentation
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-3 rounded-3xl border border-white/10 bg-black/20 p-8">
            <h3 className="text-xl font-bold text-[var(--text-primary)] mb-6">Send a message</h3>
            
            {status === 'success' ? (
              <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-green-500/20 bg-green-500/5 h-[400px]">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20 text-green-400 mb-6">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-[var(--text-primary)] mb-2">Message Sent!</h4>
                <p className="text-[var(--text-muted)] max-w-md">
                  Thanks for reaching out. We've received your message and will get back to you shortly.
                </p>
                <button 
                  onClick={() => setStatus('idle')}
                  className="mt-8 rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-white/10 transition-colors"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="name" className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] ml-1">Full Name</label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-[var(--text-muted)]">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                          <circle cx="12" cy="7" r="4" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formState.name}
                        onChange={handleChange}
                        required
                        placeholder="John Doe"
                        className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition-colors focus:border-amber-400/50 focus:bg-black/60"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="email" className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] ml-1">Email Address</label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-[var(--text-muted)]">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect width="20" height="16" x="2" y="4" rx="2" />
                          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                        </svg>
                      </div>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formState.email}
                        onChange={handleChange}
                        required
                        placeholder="john@example.com"
                        className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition-colors focus:border-amber-400/50 focus:bg-black/60"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="subject" className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] ml-1">Subject</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-[var(--text-muted)] pointer-events-none">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                      </svg>
                    </div>
                    <select
                      id="subject"
                      name="subject"
                      value={formState.subject}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-10 pr-10 text-sm text-[var(--text-primary)] outline-none transition-colors focus:border-amber-400/50 focus:bg-black/60 appearance-none cursor-pointer"
                    >
                      <option value="" disabled className="bg-[#0f0f0f] text-[var(--text-muted)]">Select a subject...</option>
                      <option value="general" className="bg-[#0f0f0f]">General Inquiry</option>
                      <option value="support" className="bg-[#0f0f0f]">Technical Support</option>
                      <option value="api" className="bg-[#0f0f0f]">API Integration</option>
                      <option value="feedback" className="bg-[#0f0f0f]">Feedback / Feature Request</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center justify-center text-[var(--text-muted)] pointer-events-none">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="message" className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] ml-1">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formState.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    placeholder="How can we help you?"
                    className="w-full rounded-xl border border-white/10 bg-black/40 p-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition-colors focus:border-amber-400/50 focus:bg-black/60 resize-y min-h-[120px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-4 text-sm font-bold uppercase tracking-[0.15em] text-black transition-all duration-200 hover:bg-amber-300 hover:shadow-[0_0_20px_rgba(245,165,36,0.35)] active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
                >
                  {status === 'loading' ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Message
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 2 11 13" />
                        <path d="m22 2-7 20-4-9-9-4Z" />
                      </svg>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

        </section>
      </div>
    </main>
  )
}
