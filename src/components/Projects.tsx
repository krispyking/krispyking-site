import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

type Status = 'Live' | 'Beta' | 'Concept'

const STATUS_STYLES: Record<Status, string> = {
  Live:    'text-emerald-400 border-emerald-400/30 bg-emerald-400/5',
  Beta:    'text-amber-400 border-amber-400/30 bg-amber-400/5',
  Concept: 'text-gray-400 border-gray-400/30 bg-gray-400/5',
}

type Project = {
  icon: string
  title: string
  desc: string
  url?: string
  badge: string
  status: Status
}

const OWNED: Project[] = [
  {
    icon: '🏰',
    title: 'The Cyber Castle',
    desc: 'Interactive 3D fortress that explains security, risk, governance, compliance and insurance as five lenses on one model — with a live attack console, a Zero Trust switch and an insider view.',
    url: 'https://www.krispyking.com/cyber-castle/',
    badge: 'Security / 3D',
    status: 'Live',
  },
  {
    icon: '🚀',
    title: 'Nowtrax',
    desc: 'Real-time logistics and tracking intelligence platform. Live data, smart routing, and operational visibility — built for speed.',
    url: 'https://www.nowtrax.com',
    badge: 'AI / Logistics',
    status: 'Live',
  },
  {
    icon: '☕',
    title: 'Sijahtra',
    desc: 'Luxury wild Kopi Luwak sourced from the Gayo Highlands, Sumatra. Positioned at the very top end of the market. Full e-commerce with gift options.',
    url: 'https://www.sijahtra.com',
    badge: 'E-Commerce / Luxury',
    status: 'Live',
  },
  {
    icon: '🧠',
    title: 'BrainINTuition',
    desc: 'Multi-agent AI platform. A fleet of specialist agents covering finance, legal, ops, marketing, analytics, and research — all connected and orchestrated.',
    url: 'https://brainintuition.com',
    badge: 'AI / Multi-Agent',
    status: 'Live',
  },
  {
    icon: '🏠',
    title: 'Fractal Homes',
    desc: '3D real estate platform. Property search reimagined with immersive spatial experiences.',
    url: 'https://fractalhomes.app',
    badge: 'PropTech / 3D',
    status: 'Beta',
  },
  {
    icon: '🥽',
    title: 'HoloDive',
    desc: 'AI underwater goggle. Real-time species identification, dive logging, and underwater navigation — now live.',
    url: 'https://www.holodive.io',
    badge: 'AI / Hardware',
    status: 'Live',
  },
  {
    icon: '🔒',
    title: 'MyPrivacyTool',
    desc: "Privacy awareness platform. Know what data you're giving away and who has it.",
    url: 'https://www.myprivacytool.io',
    badge: 'Privacy / Consumer',
    status: 'Beta',
  },
  {
    icon: '🎷',
    title: 'Elobabe',
    desc: "Elodie Lee — jazz vocalist in Hong Kong. A quartet and intimate sets in four languages, with a promoter's page, a press kit and a booking route built to replace WhatsApp and Drive links.",
    url: 'https://elobabe.com',
    badge: 'Jazz / Artist Brand',
    status: 'Beta',
  },
  {
    icon: '🧭',
    title: 'Contrapreneurs',
    desc: 'A free guide to discovering your Massive Transformative Purpose (MTP) — and turning it into work that serves people and planet. Five-question framework, essays and threads. Site live; first essays publish at launch.',
    url: 'https://contrapreneurs-site.pages.dev',
    badge: 'Purpose / Media',
    status: 'Beta',
  },
]

const SUBDOMAINS: Project[] = [
  {
    icon: '🛸',
    title: 'Future Tech',
    desc: 'Star Trek and the wider sci-fi canon made hundreds of specific predictions about future technology. This screens 1,002 of them — real-world benefit, AI leverage, and the narrow slices one person plus an agent fleet could actually ship.',
    url: 'https://www.krispyking.com/futuretech',
    badge: 'Sci-Fi / Venture Screening',
    status: 'Live',
  },
  {
    icon: '🎬',
    title: 'The Word of a Gentleman',
    desc: 'A family finishes a film their grandfather could not. Drawn from a 1978 Livingstone biography and a 2001 screenplay — made with AI, told in his own words. Private preview on request.',
    url: 'https://www.krispyking.com/gentleman',
    badge: 'AI Film / Legacy',
    status: 'Beta',
  },
  {
    icon: '🎮',
    title: 'theARgame',
    desc: 'Location-based augmented reality gaming. Decode your city. Connect 4 in the real world.',
    url: 'https://theargame.krispyking.com',
    badge: 'AR / Gaming',
    status: 'Beta',
  },
  {
    icon: '🐬',
    title: 'Dolphins Intuition',
    desc: "Using Google's DolphinGemma AI to decode dolphin vocalisations. Because why not try to talk to dolphins.",
    url: 'https://dolphinsintuition.krispyking.com',
    badge: 'AI / Research',
    status: 'Beta',
  },
  {
    icon: '🔍',
    title: 'LocateAMate',
    desc: 'AI-powered CRM platform. Full fleet of specialist agents running ops, support, legal, marketing, and analytics.',
    url: 'https://locateamate.krispyking.com',
    badge: 'AI / CRM',
    status: 'Live',
  },
  {
    icon: '🥊',
    title: 'BoxingTOOL',
    desc: 'AI-powered boxing media production and video automation platform. Content pipeline, brand management, and market intelligence — all agent-run.',
    url: 'https://boxingtool.krispyking.com',
    badge: 'AI / Media / Sports',
    status: 'Beta',
  },
  {
    icon: '⛳',
    title: 'GolfTOOL',
    desc: 'AI-powered golf intelligence platform. Course analysis, player performance, and content automation — all agent-run with a dedicated OpenClaw agent.',
    url: 'https://golftool.krispyking.com',
    badge: 'AI / Sports',
    status: 'Live',
  },
  {
    icon: '✈️',
    title: 'Flight Planner',
    desc: 'AI travel planning tool. Itinerary building, route optimisation, and destination intelligence — built on top of 30 years of passport-stamped experience.',
    url: 'https://www.krispyking.com/travel',
    badge: 'AI / Travel',
    status: 'Beta',
  },
  {
    icon: '⛷',
    title: 'Rusutsu Ridge Retreat',
    desc: 'Interactive investment map for a ski-adjacent land parcel near Rusutsu Resort, Hokkaido. Drive-time rings, off-piste routes, terrain satellite view, and property data — all on one page.',
    url: 'https://rusutsu.krispyking.com',
    badge: 'PropTech / Japan',
    status: 'Live',
  },
  {
    icon: '🎭',
    title: 'Understudy Labs',
    desc: 'Licensed digital performer marketplace. Real humans, consented and contracted, categorised by archetype, delivered by API for film, advertising, gaming, and creator content.',
    url: 'https://www.krispyking.com/understudylabs',
    badge: 'AI / Licensed Talent',
    status: 'Concept',
  },
  {
    icon: '🏢',
    title: '12E Block 5',
    desc: 'AI-managed residential property at Park Island, Hong Kong. A dedicated agent handles tenant management, lease reviews, maintenance scheduling, and admin — fully autonomous, human-in-the-loop for key decisions.',
    url: 'https://www.krispyking.com/12eblock5',
    badge: 'PropTech / AI Agent',
    status: 'Live',
  },
  {
    icon: '🧊',
    title: '14 The Cube',
    desc: 'Canal-side Shoreditch flat run as a media-wrapped property asset. A dedicated AI brand custodian keeps the brand guidelines, external content and documentation current — no brief required.',
    url: 'https://www.krispyking.com/14thecube',
    badge: 'PropTech / AI Agent',
    status: 'Live',
  },
  {
    icon: '💼',
    title: 'SalesFolks',
    desc: 'Professional sales practitioner community and thought leadership. Direct access to 20+ years of APAC enterprise sales expertise across Twilio, Verizon, and independent ventures.',
    url: 'https://salesfolks.com/profile/krispyking',
    badge: 'B2B / Sales',
    status: 'Live',
  },
  {
    icon: '🏄',
    title: 'SUP China',
    desc: 'Stand-up paddleboard experiences and community across coastal China. Equipment, coaching, and event organisation for enthusiasts of all levels.',
    url: 'https://supchin.krispyking.com',
    badge: 'Sports / Lifestyle',
    status: 'Beta',
  },
  {
    icon: '👟',
    title: 'HeroStep',
    desc: 'AI-powered footwear that anticipates your journey. Precision fit, predictive delivery — early access to the Hero Agent.',
    url: 'https://herostep.krispyking.com',
    badge: 'AI / Footwear',
    status: 'Beta',
  },
  {
    icon: '🩻',
    title: 'LifeScan AI',
    desc: 'Independent AI validation for radiology departments and hospitals across APAC — prove an AI diagnostic tool works in your environment before you deploy it. Early access open.',
    url: 'https://lifescan.krispyking.com',
    badge: 'Health AI / Radiology',
    status: 'Beta',
  },
  {
    icon: '🧬',
    title: 'Peptide Atlas',
    desc: 'A plain-language guide to 33 therapeutic peptides — what each does, what it targets, what to measure, and how strong the evidence really is. Education only, not medical advice.',
    url: 'https://www.krispyking.com/pept',
    badge: 'Health / Peptides',
    status: 'Live',
  },
  {
    icon: '⚖️',
    title: 'LegalTOOL.IO',
    desc: 'Legal-operations tooling for founders, SMEs and corporate teams across Asia-Pacific — contract templates, compliance checklists, IP and trademark triage, and entity-setup workflows.',
    url: 'https://www.krispyking.com/legaltool',
    badge: 'LegalTech / APAC',
    status: 'Live',
  },
  {
    icon: '🌅',
    title: 'Sunset Lookout Utila',
    desc: 'A circular summit terrace above the hillside on Utila — an 18 m plate cut into the slope, with infinity water, hammocks and seven site films. Survey plan and centreline section; design stage, not engineered approval.',
    url: 'https://www.krispyking.com/sunsetlookoututila',
    badge: 'Hospitality / Utila',
    status: 'Beta',
  },
]

function ProjectCard({ p, i, inView }: { p: Project; i: number; inView: boolean }) {
  return (
    <motion.div
      key={p.title}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: i * 0.07 }}
      className="rounded-2xl p-6 border-t-2 border-t-accent border border-border hover:border-accent transition-colors group flex flex-col"
      style={{ background: '#1a2235' }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-3xl">{p.icon}</span>
        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${STATUS_STYLES[p.status]}`}>
          {p.status}
        </span>
      </div>
      <h3 className="font-serif text-lg font-semibold text-text-primary mb-2 group-hover:text-accent transition-colors">
        {p.title}
      </h3>
      <p className="text-sm text-text-secondary leading-relaxed flex-1 mb-4">
        {p.desc}
      </p>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs px-3 py-1 rounded-full font-medium text-accent border border-accent/30 bg-accent/5">
          {p.badge}
        </span>
        {p.url && (
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-text-secondary hover:text-accent transition-colors shrink-0"
          >
            Visit →
          </a>
        )}
      </div>
    </motion.div>
  )
}

export default function Projects() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <section id="projects" className="py-24 px-6 bg-bg-primary">
      <div className="max-w-5xl mx-auto">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-text-primary mb-3">
            What I'm Building
          </h2>
          <p className="text-text-secondary text-lg">
            Passion projects, AI experiments, and businesses in various states of done.
          </p>
        </motion.div>

        {/* Own-domain projects */}
        <p className="text-xs font-semibold uppercase tracking-widest text-text-secondary mb-4">
          Projects
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {OWNED.map((p, i) => (
            <ProjectCard key={p.title} p={p} i={i} inView={inView} />
          ))}
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-border" />
          <p className="text-xs font-semibold uppercase tracking-widest text-text-secondary whitespace-nowrap">
            Also on krispyking.com
          </p>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Subdomain projects */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {SUBDOMAINS.map((p, i) => (
            <ProjectCard key={p.title} p={p} i={i + OWNED.length} inView={inView} />
          ))}
        </div>
      </div>
    </section>
  )
}
