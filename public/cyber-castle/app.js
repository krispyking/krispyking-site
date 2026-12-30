/* ============================================================
   THE CYBER CASTLE — one fortress, five lenses
   Pure three.js r128. No build step, no network required.
   ============================================================ */
(function () {
  "use strict";

  // ---------------------------------------------------------- boot guard
  // If WebGL is unavailable (locked-down laptop, old phone) or anything throws
  // before the first frame, show the written version instead of a black screen.
  // Declared here, not in the boot section, so the handler below can never hit
  // the temporal dead zone (a top-level throw would skip a later `let`).
  let booted = false;
  function showFallback(err) {
    if (booted) return;
    const el = document.getElementById("fallback");
    if (!el) return;
    el.hidden = false;
    document.body.classList.add("fallback-on");
    if (err) console.error("[cyber-castle] boot failed:", err);
  }
  addEventListener("error", e => showFallback(e.error || e.message));
  setTimeout(() => { if (!booted) showFallback("no first frame after 15s"); }, 15000);

  // ---------------------------------------------------------- data
  const CHAPTERS = [
    {
      id: "fortress", num: "01", label: "The fortress", kicker: "Orientation",
      title: "The fortress",
      thesis: "A castle is the right model for security — and the wrong one for the business around it. This is one fortress, read five ways.",
      points: [
        "Defence in depth is a <b>sequence</b>, not a shopping list. Every ring costs an attacker time.",
        "Only one thing in the middle actually matters. Everything else is <b>delay</b> — and delay is what buys a response.",
        "The castle has one fatal flaw: it trusts anyone already inside. <b>Zero Trust</b> is the correction.",
        "Each ring is a <b>control</b>; the centre is the <b>asset</b>. The risk is what happens when a ring fails."
      ],
      boardQ: "If the walls fell tonight, what would we wish we had done last quarter?",
      proof: "26 years selling security and infrastructure into APAC enterprises — and the same question in every boardroom: <em>are we safe?</em>",
      camera: [12.9, 14.2, 17.9], target: [0, 1.2, 0], lens: "none"
    },
    {
      id: "security", num: "02", label: "Security", kicker: "Lens 02 — Security",
      title: "Security",
      thesis: "Security is a chain, not a wall: FW → IDS → IPS → SecOps. Each link is useless without the next.",
      points: [
        "The <b>drawbridge is the firewall</b>: it decides what crosses. The <b>gatehouse is the IDS</b>: it sees, logs and alerts — and stops nothing.",
        "The <b>portcullis is the IPS</b>: it drops on what the gatehouse flagged. One without the other is theatre.",
        "The <b>guards are SecOps</b>: they need a signal to act. Detection without response is just a log file."
      ],
      boardQ: "Which link in the chain is missing — and who would notice?",
      proof: "In enterprise security deals, the audit trail wins the room.",
      camera: [13.2, 15.0, 17.0], target: [0, 1.1, 0], lens: "security", controls: "layers"
    },
    {
      id: "insider", num: "↳", label: "The insider", kicker: "Lens 02a — The insider", sub: true,
      title: "The insider",
      thesis: "Not every threat is outside the walls. Insider risk is five motives wearing the same badge.",
      points: [],
      boardQ: "Which of your people could hurt you most — and would you know before they did?",
      proof: "The most dangerous insider never looks like an attacker. They look like a colleague with a reason.",
      camera: [10.2, 11.6, 14.2], target: [0, 1.0, 1.2], lens: "insider", controls: "insider"
    },
    {
      id: "siege", num: "↳", label: "The siege", kicker: "Lens 02b — The siege", sub: true,
      title: "The siege",
      thesis: "A castle is not a wall. It is a system that assumes the wall will fall — and keeps working anyway.",
      points: [],
      boardQ: "What survives the first breach — and who repairs the wall at 2am?",
      proof: "The wall that stopped the last attack is the reason this one works.",
      camera: [13.5, 12.5, 17.5], target: [0, 1.6, 0], lens: "siege", controls: "siege"
    },
    {
      id: "nist", num: "↳", label: "The cycle", kicker: "Lens 02c — NIST CSF", sub: true,
      title: "The cycle",
      thesis: "NIST CSF is not another wall. It is the cycle that runs over every ring: identify, protect, detect, respond, recover.",
      points: [],
      boardQ: "Which function are we weakest at — and would we know before an incident tells us?",
      proof: "A framework is a verb, not a diagram. The value is in the running order.",
      camera: [14.0, 13.2, 19.0], target: [0, 2.2, 0], lens: "nist", controls: "nist"
    },
    {
      id: "lifelines", num: "↳", label: "Lifelines", kicker: "Lens 02d — Lifelines", sub: true,
      title: "What keeps it alive",
      thesis: "A castle is not just walls. It is water, power, supplies and one very large pipe.",
      points: [
        "The <b>internet</b> is the big pipe: one border, one provider, one BGP session — and everything the castle serves crosses it.",
        "The <b>power</b> feed, the <b>water</b> main and the <b>supply road</b> are single points of failure the wall never protects.",
        "Lifelines are attack surfaces: cut them, poison them or flood them, and the castle falls without a breach."
      ],
      boardQ: "Which lifeline would stop the business first — and who owns the second path?",
      proof: "Security protects the treasure. Resilience keeps the taps running. You need both.",
      camera: [17.0, 11.0, 21.0], target: [0, 1.2, 5.0], lens: "lifelines", controls: "lifelines"
    },
    {
      id: "channels", num: "↳", label: "Channels", kicker: "Lens 02e — Channels", sub: true,
      title: "How it talks",
      thesis: "Every channel is a door: phones, fax, cloud, data centre, wireless.",
      points: [
        "The <b>phone</b> is still the fastest way to reset a password — vishing and SIM swap beat most firewalls.",
        "The <b>fax</b> is the legacy door nobody watches; the <b>cloud</b> is the side door staff open without asking.",
        "The <b>data centre</b> is east-west traffic; <b>Bluetooth and Wi-Fi</b> are the doors within arm's reach."
      ],
      boardQ: "Which channel could reach the crown jewels without touching the wall?",
      proof: "The wall guards the edge. The channels are already inside the conversation.",
      camera: [19.0, 12.0, 25.0], target: [-1.0, 1.2, 4.5], lens: "channels", controls: "channels"
    },
    {
      id: "risk", num: "03", label: "Risk", kicker: "Lens 03 — Risk",
      title: "Risk",
      thesis: "Risk is not 'are we safe'. It is 'what are we willing to lose, how often, and who decided that'.",
      points: [
        "Likelihood × impact, not fear. A number a board can argue with beats an adjective it can't.",
        "<b>Inherent</b> risk is the exposure before controls. <b>Residual</b> is what you still own afterwards.",
        "Appetite is a board decision. Tolerance is an operating limit. Most firms have neither written down."
      ],
      boardQ: "What is our risk appetite in money — not adjectives?",
      proof: "The first question I ask a CISO: what number would make you stop the project? Most have never been asked.",
      camera: [11.4, 14.0, 15.8], target: [0, 2.2, 0], lens: "risk", controls: "risk"
    },
    {
      id: "governance", num: "04", label: "Governance", kicker: "Lens 04 — Governance",
      title: "Governance",
      thesis: "Security programmes rarely fail at a firewall. They fail at the seam between two people who each thought the other owned it.",
      points: [
        "The <b>board</b> owns appetite. The <b>CISO</b> owns the programme. The <b>business</b> owns the risk it creates.",
        "Decision rights beat org charts: who can say yes, who can say stop, who must be told.",
        "If nobody can halt the business for a day, you do not have governance — you have a diagram."
      ],
      boardQ: "Who has the authority to shut the business down for a day?",
      proof: "The failures I've seen were never technical. They were two committees each assuming the other had signed.",
      camera: [13.6, 13.2, 15.4], target: [0, 2.2, 0], lens: "governance"
    },
    {
      id: "compliance", num: "05", label: "Compliance", kicker: "Lens 05 — Compliance",
      title: "Compliance",
      thesis: "Compliance proves you did what you said you would. It does not prove you are safe. Confusing the two is how boards get surprised.",
      points: [
        "Frameworks are a <b>common language</b> — ISO 27001, SOC 2, NIST CSF, PCI DSS, GDPR — not a guarantee.",
        "Evidence is the product: a named owner, a date, a log. No evidence, no control.",
        "Scope is the real argument: what is in, what is out, and who agreed to the boundary."
      ],
      boardQ: "Could we prove our controls to a regulator in 48 hours?",
      proof: "Every enterprise deal I've closed turned on evidence — not on the architecture diagram.",
      camera: [15.6, 12.6, 14.4], target: [0, 2.0, 0], lens: "compliance"
    },
    {
      id: "insurance", num: "06", label: "Insurance", kicker: "Lens 06 — Insurance",
      title: "Insurance",
      thesis: "Insurance does not stop the fire. It decides who pays for it — and what you still have to survive on your own.",
      points: [
        "<b>Transfer</b> vs <b>retain</b>: premium buys certainty, the deductible buys discipline.",
        "Exclusions, sub-limits and aggregation are where the argument really happens — not the headline limit.",
        "Cover is not a control. It is a balance-sheet decision made <em>after</em> the controls."
      ],
      boardQ: "What loss can we survive, and what loss can we only transfer?",
      proof: "The most useful risk conversation I've had wasn't about firewalls. It was about which losses the company could survive.",
      camera: [19.5, 15.5, 21.5], target: [0, 2.2, 0], lens: "insurance", controls: "insurance"
    },
    {
      id: "track", num: "07", label: "Track record", kicker: "Lens 07 — Track record", title: "The deals behind the model",
      thesis: "Every ring here was sold to someone. Twenty-nine security deals, 2002–2022, across a 2002–2026 career.",
      points: [],
      boardQ: "Which deal would you repeat — and which would you run differently?",
      proof: "The model is not a theory. It is the pattern behind the deals.",
      camera: [15.0, 13.5, 19.0], target: [0, 2.0, 0], lens: "track", controls: "track"
    }
  ];

  const LAYERS = {
    moat:       { name: "The Moat",       control: "Perimeter", short: "Moat",   sub: "perimeter & DDoS",    tech: "DDoS scrubbing",       risk: "Volumetric attack",   anchor: [-5.6, 0.1, 4.6],     dir: [-1, 0.3, 0.5],   dist: 2.2 },
    wall:       { name: "Outer Wall",     control: "Network",   short: "Wall",   sub: "network & encryption",tech: "Encryption & segmentation", risk: "Network exposure",    anchor: [5.0, 2.35, 3.7],     dir: [1, 0.3, 0.8],    dist: 1.9 },
    drawbridge: { name: "The Drawbridge", control: "FW",        short: "FW",     sub: "firewall",            tech: "Firewall",             risk: "Intrusion",           anchor: [-0.55, 0.22, 7.55],  dir: [-1, 0.35, 0.5],  dist: 2.1 },
    gate:       { name: "The Gatehouse",  control: "IDS",       short: "IDS",    sub: "inspection",          tech: "Intrusion detection",                  risk: "Blind spots",         anchor: [0.95, 1.5, 6.8],     dir: [1, 0.35, 0.5],   dist: 1.8 },
    ips:        { name: "The Portcullis", control: "IPS",       short: "IPS",    sub: "blocking",            tech: "Intrusion prevention",                  risk: "Known-bad traffic",   anchor: [0, 1.15, 6.95],      dir: [0, 1, 0.18],     dist: 1.55 },
    towers:     { name: "Guard Towers",   control: "SecOps",    short: "SecOps", sub: "response",            tech: "Security Operations",  risk: "Uncontained incident",anchor: [-4.45, 4.05, 4.45],  dir: [-1, 0.65, 1],    dist: 1.7 },
    inner:      { name: "Inner Wall",     control: "Segment",   short: "Inner",  sub: "segmentation",        tech: "Zones & least privilege",         risk: "Lateral movement",    anchor: [-2.92, 1.55, 2.92],  dir: [-1, 0.4, 1],     dist: 1.9 },
    windows:    { name: "Windows",        control: "AppSec",    short: "Apps",   sub: "applications & API",  tech: "WAF & API security", risk: "Application exploit", anchor: [2.1, 1.15, -2.1],    dir: [1, 0.45, -1],    dist: 1.7 },
    keep:       { name: "The Keep",       control: "Core",      short: "Keep",   sub: "core infrastructure", tech: "Hardening & cloud config",       risk: "Core compromise",     anchor: [1.05, 4.6, 0.85],    dir: [1, 0.6, 0.7],    dist: 1.8 },
    vault:      { name: "Crown Jewels",   control: "Data",      short: "Data",   sub: "data & IP",           tech: "Encryption, backup & DLP",      risk: "Data loss",           anchor: [0, 5.35, 0],         dir: [0, 1, 0.18],     dist: 1.6 }
  };
  Object.values(LAYERS).forEach(l => {
    const d = new THREE.Vector3(l.dir[0], l.dir[1], l.dir[2]).normalize();
    l.pos = [l.anchor[0] + d.x * l.dist, l.anchor[1] + d.y * l.dist, l.anchor[2] + d.z * l.dist];
  });

  const THREATS = {
    ddos: {
      label: "DDoS", identity: false, color: 0x38bdf8, icon: "storm", tactic: "volumetric flood — outside the wall",
      path: [[-13.5, 2.4, 9.2], [-7.7, 1.0, 6.3], [-3.3, 1.0, 2.6], [-0.2, 1.4, 0.4]],
      breachLabel: "OUTAGE", breachStatus: "OUTAGE — service down, data intact", breachSub: "service down — availability lost, data intact",
      checks: [
        { layer: "moat", kind: "block", block: "traffic scrubbed upstream — 42 Gbps absorbed before the wall", pass: "volume flood reached the outer wall — link saturation begins" },
        { layer: "wall", kind: "block", block: "rate limits held — legitimate traffic stayed up", pass: "wall saturated — service degrading for real users" },
        { layer: "keep", kind: "block", block: "autoscaling absorbed the load — core stayed responsive", pass: "core unavailable — outage, not breach" }
      ]
    },
    phishing: {
      label: "Phishing", identity: true, color: 0x818cf8, icon: "envelope", tactic: "email + click — inside the inbox",
      path: [[2.45, 1.2, -2.45], [1.8, 1.2, -1.5], [1.0, 1.1, -0.4], [0.4, 1.0, 0.3], [0.2, 0.95, 0.5]],
      breachLabel: "BREACH", breachSub: "credentials and data exfiltrated — the click was the breach",
      checks: [
        { layer: "windows", kind: "block",  block: "the credential page was blocked by app security — the session never opened", pass: "the credential page loaded — a live session on people-ops.co" },
        { layer: "inner",   kind: "block",  block: "the clicked session was isolated at the inner wall", pass: "the clicked session crossed into the core" },
        { layer: "towers",  kind: "respond", block: "behaviour flagged the session and isolated the laptop", pass: "no signal — the session continued" },
        { layer: "vault",   kind: "block",  block: "DLP and keys denied the export", pass: "credentials and data exfiltrated" }
      ]
    },
    ransomware: {
      label: "Ransomware", identity: true, color: 0xfb7185, icon: "lock",
      tactic: "payload lands inside, net bomb armed",
      path: [[2.45, 1.2, -2.45], [1.7, 1.2, -1.4], [0.9, 1.1, -0.3], [0.4, 1.0, 0.3], [0.2, 0.95, 0.5]],
      breachLabel: "ENCRYPTED", breachStatus: "ENCRYPTED — the vault is locked, backups next", breachSub: "the net bomb detonated inside the wall — the vault is encrypted, backups are next",
      checks: [
        { layer: "windows", kind: "block",  block: "endpoint protection quarantined the payload — the bomb never armed", pass: "payload armed on a laptop inside the wall" },
        { layer: "inner",   kind: "block",  block: "segmentation contained the spread at the inner wall", pass: "the spread crossed into the core" },
        { layer: "towers",  kind: "respond", block: "SecOps isolated the host and killed the process", pass: "no signal — the bomb keeps ticking" },
        { layer: "vault",   kind: "block",  block: "immutable backups held — restore, no ransom", pass: "the vault is encrypted — the net bomb detonated" }
      ]
    },
    apt: {
      label: "Nation-state", identity: true, color: 0xfbbf24, icon: "eye",
      tactic: "intrusion + espionage — quiet, patient",
      path: [[2.45, 1.2, -2.45], [1.8, 1.2, -1.5], [1.0, 1.1, -0.4], [0.4, 1.0, 0.3], [0.2, 0.95, 0.5]],
      breachLabel: "ESPIONAGE", breachStatus: "ESPIONAGE — the archive is gone", breachSub: "the archive left the building — quietly. Months of access, no alarm.",
      checks: [
        { layer: "windows", kind: "block",  block: "EDR caught the implant at the app layer", pass: "implant established on an app server" },
        { layer: "inner",   kind: "block",  block: "segmentation blocked lateral movement to the core", pass: "the intruder moved to the core" },
        { layer: "towers",  kind: "respond", block: "SecOps hunted and evicted the session — dwell time cut", pass: "the intruder stayed quiet — no signal" },
        { layer: "vault",   kind: "block",  block: "DLP and egress controls stopped the exfiltration", pass: "the archive was copied and exfiltrated" }
      ]
    },
    insider_hr: {
      label: "HR", insider: true, identity: true, color: 0xf97316,
      path: [[2.5, 1.0, 2.6], [2.3, 1.05, 1.5], [1.0, 1.3, 0.5], [0.1, 1.4, 0.1]],
      breachLabel: "BREACH", outcome: "RECORDS TAKEN", breachSub: "HR records and board papers taken — a grievance, not an exploit",
      checks: [
        { layer: "windows", kind: "detect", block: "HR system logged unusual record access — behaviour flag raised", pass: "valid application access — nothing looks wrong" },
        { layer: "inner",   kind: "block", block: "least privilege denied the path to the core", pass: "over-permissioned — moves toward the keep" },
        { layer: "vault",   kind: "block", block: "DLP stopped the bulk records export", pass: "records and board papers leave the building" }
      ]
    },
    insider_bribe: {
      label: "Bribes", insider: true, identity: true, color: 0xf43f5e,
      path: [[0, 1.0, 7.2], [0, 1.0, 6.95], [0, 1.0, 3.2], [1.0, 1.3, 0.5], [0.1, 1.4, 0.1]],
      breachLabel: "BREACH", outcome: "ACCESS SOLD", breachSub: "access sold — the buyer is already inside",
      checks: [
        { layer: "gate",  kind: "detect", block: "badge anomaly at an unusual hour — logged and flagged to SecOps", pass: "valid badge, usual hour — nothing flagged" },
        { layer: "ips",   kind: "block",  block: "portcullis dropped — entry denied at the gate", pass: "gate open — the buyer walks in" },
        { layer: "inner", kind: "block",  block: "segmentation stopped the walk to the core", pass: "flat access — reaches the keep" },
        { layer: "vault", kind: "block",  block: "privileged access re-verified — the sale fails", pass: "access sold — the buyer is inside" }
      ]
    },
    insider_wages: {
      label: "Wages", insider: true, identity: true, color: 0xfbbf24,
      path: [[2.2, 1.0, 2.2], [1.2, 1.2, 1.0], [0.2, 1.4, 0.2]],
      breachLabel: "BREACH", outcome: "DATA SOLD", breachSub: "customer data sold — the debt is paid",
      checks: [
        { layer: "towers", kind: "detect", block: "UEBA flagged bulk access at 02:00 — analyst picked it up", pass: "no behaviour baseline — nothing flagged" },
        { layer: "vault",  kind: "block",  block: "DLP blocked the export — data never leaves", pass: "customer data sold — the debt is paid" }
      ]
    },
    insider_negligent: {
      label: "Negligence", insider: true, identity: true, color: 0x38bdf8,
      path: [[2.5, 1.0, -2.2], [2.0, 1.0, -1.0], [0.4, 1.3, 0.3], [0.1, 1.4, 0.1]],
      breachLabel: "BREACH", outcome: "EXPOSED", breachSub: "public bucket — everything exposed, nothing stolen",
      checks: [
        { layer: "windows", kind: "block", block: "unapproved app blocked by policy", pass: "shadow IT in use — data syncing to a personal drive" },
        { layer: "keep",    kind: "block", block: "secure baseline caught the open bucket", pass: "bucket public — data exposed" },
        { layer: "vault",   kind: "block", block: "classification stopped the copy", pass: "everything exposed" }
      ]
    },
    insider_leaver: {
      label: "Leavers", insider: true, identity: true, color: 0xa78bfa,
      path: [[0.2, 1.3, 0.6], [0, 0.9, 3.2], [0, 0.9, 7.0], [0, 0.9, 9.6]],
      breachLabel: "BREACH", outcome: "WALKED OUT", breachSub: "walks out with the playbook — notice period, no review",
      checks: [
        { layer: "vault",  kind: "block",  block: "DLP flagged the download — exit review triggered", pass: "IP downloaded to a personal device" },
        { layer: "towers", kind: "detect", block: "monitoring saw the export — analyst picked it up", pass: "no one watching the exit" },
        { layer: "ips",    kind: "block",  block: "portcullis dropped across the exit — access revoked, device seized", pass: "walks out with the playbook" }
      ]
    }
  };

  const INSIDER = {
    insider_hr: {
      tag: "HR", title: "The grievance",
      story: "Passed over, performance-managed, or being made redundant. They know the systems, the shortcuts, and exactly which records would embarrass the board.",
      motive: "Perceived injustice — the most common insider motive, and the least discussed.",
      access: "Their own valid credentials. Nothing about the login looks wrong.",
      target: "HR records, mailboxes, board papers, customer data.",
      catches: ["Least privilege", "Behaviour analytics", "HR-to-security escalation", "Manager signal"],
      insight: "Most insider incidents are not sophisticated. They are authorised access used for an unauthorised purpose."
    },
    insider_bribe: {
      tag: "Bribes", title: "The purchase",
      story: "A criminal, competitor or state actor pays for access. The insider may never touch the data — they sell a credential, a badge, or a quiet favour.",
      motive: "Money, coercion, or leverage — a debt, a secret, a family.",
      access: "A privileged account, a physical badge, or a supplier relationship.",
      target: "Access itself — accounts, door codes, a place in the supply chain.",
      catches: ["Separation of duties", "Privileged access management", "Privilege-use anomalies", "Supplier due diligence"],
      insight: "The most dangerous insider never exfiltrates anything. They sell the key."
    },
    insider_wages: {
      tag: "Wages", title: "The quiet motive",
      story: "Financial distress: falling behind, a second job, a gambling debt, a cost-of-living squeeze. The motive is not ideology. It is next month.",
      motive: "Debt and financial pressure — often invisible, often worsening.",
      access: "Whatever their day job touches: payments, customer records, pricing, credentials.",
      target: "Data to sell, payment redirection, fraudulent invoices, access.",
      catches: ["Segregation of duties", "Mandatory leave", "Dual authorisation", "DLP on bulk exports"],
      insight: "Financial pressure is the most common precursor to fraud — and the easiest to miss, because it looks like ordinary life."
    },
    insider_negligent: {
      tag: "Negligence", title: "No malice required",
      story: "No adversary, no motive. A misconfigured bucket, a shadow IT tool, a clicked link, a laptop left on a train. The insider is often the person trying to help.",
      motive: "None. Speed, convenience, fatigue.",
      access: "Whatever they can reach, plus whatever they have quietly signed up for.",
      target: "Nothing — but they expose everything.",
      catches: ["Secure defaults", "App allow-listing", "Data classification", "Blame-free reporting"],
      insight: "Most breaches do not need an insider. They need an employee in a hurry."
    },
    insider_leaver: {
      tag: "Leavers", title: "The exit that isn't clean",
      story: "The notice period is the highest-risk window: access still live, loyalty already gone, and a new employer who would love the playbook.",
      motive: "Career self-interest, leverage, or simply 'it's on my laptop'.",
      access: "Everything their role had — still active after the resignation.",
      target: "Client lists, pricing, source code, playbooks, pipeline.",
      catches: ["Same-day revocation", "Exit interview with security", "Device and cloud audit", "DLP on exfiltration"],
      insight: "The most valuable IP often leaves in the last two weeks, not the last two minutes."
    }
  };
  const INSIDER_IDS = Object.keys(INSIDER);

  const SIEGE_DEMOS = {
    siege_flood: {
      tag: "Flood", full: "The flood", title: "The wall takes the volume",
      story: "A flood does not need a gap. It needs volume — and a service that has to answer every request.",
      changes: "The storm hits the moat: scrubbing absorbs the volume, rate limits protect the wall, autoscaling keeps the core answering. Pull the moat and the wall saturates; pull that too and the core goes dark.",
      lesson: "Availability is a control: absorb, rate-limit, autoscale — in that order.",
      question: "At what volume does your service stop answering?"
    },
    siege_breach: {
      tag: "Breach", full: "Assume breach", title: "The wall is already down",
      story: "The outer wall has fallen. If your plan only works while it stands, you don't have a plan.",
      changes: "The east wall collapses and attackers enter the lists. The inner wall, segmentation and DLP still hold.",
      lesson: "Assume breach is not pessimism. It is architecture.",
      question: "If the outer wall falls tonight, what still holds?"
    },
    siege_human: {
      tag: "Garrison", full: "The human layer", title: "Stone does not repair itself",
      story: "The same wall, twice: once with nobody on the walk, once with a garrison that reacts.",
      changes: "With the garrison stood down, the breach stays open. With it mustered, guards converge, repair the wall and push the attackers back.",
      lesson: "Controls are static. Operations are adaptive. You need both.",
      question: "Who repairs the wall at 2am?"
    },
    siege_adapt: {
      tag: "Attacker", full: "The attacker learns", title: "Every wall teaches",
      story: "Escalade, mining, artillery — and the attacker changes with each wave: an external hacker, someone with a badge, then your own automation.",
      changes: "Wave 1: an external hacker and a ladder. Wave 2: an insider with a badge, mining from inside. Wave 3: internal code — your automation turned into artillery. The wall only answers the first.",
      lesson: "The wall stops the external hacker. Identity answers the insider. Code review and supply-chain controls answer the tool.",
      question: "Which control are we still buying because it worked two years ago?"
    },
    siege_deception: {
      tag: "Deception", full: "Deception is architecture", title: "A gate that is not a gate",
      story: "The postern looks like the easy way in. It is the only gate with a cage above it.",
      changes: "The attacker is lured to the postern, steps inside, and the trap closes. The real gate is never touched.",
      lesson: "Deception is architecture, not a product. A false gate is cheaper than a thicker wall.",
      question: "Where would an attacker go if we made it easy?"
    }
  };
  const SIEGE_IDS = Object.keys(SIEGE_DEMOS);

  const NIST = {
    identify: {
      tag: "Identify", title: "Know what you have",
      asks: "What do we own, what does it depend on, and what would actually hurt if it were lost?",
      lives: "The crown jewels, the keep, the application estate — and the register that names them.",
      question: "Could you list your ten most valuable systems from memory?",
      layers: ["vault", "keep", "windows", "inner"]
    },
    protect: {
      tag: "Protect", title: "Make the easy path expensive",
      asks: "Which controls reduce the likelihood or the impact — and are they actually on?",
      lives: "The gate chain (FW, IDS, IPS), segmentation, application security, the walls themselves.",
      question: "Which control, if switched off tonight, would nobody notice until Monday?",
      layers: ["drawbridge", "wall", "inner", "ips", "windows"]
    },
    detect: {
      tag: "Detect", title: "See it while it is happening",
      asks: "What would tell us we are being attacked — and how long would it take?",
      lives: "The gatehouse IDS and the guard towers: inspection, telemetry, behaviour, alerting.",
      question: "If the crown jewels were touched right now, who would know?",
      layers: ["gate", "towers"]
    },
    respond: {
      tag: "Respond", title: "Act before it spreads",
      asks: "Who decides, who acts, and how fast can we contain it?",
      lives: "The portcullis, the garrison, SecOps — containment and isolation while the incident is live.",
      question: "Who has the authority to cut the connection, and have they practised it?",
      layers: ["ips", "towers", "gate"]
    },
    recover: {
      tag: "Recover", title: "Survive the breach",
      asks: "What do we need to keep operating, and how fast can we restore what matters?",
      lives: "The keep's stores and well, immutable backups, the disaster-recovery site — resilience, not prevention.",
      question: "What can we keep running while the castle is on fire?",
      layers: ["keep", "vault"]
    }
  };
  const NIST_IDS = Object.keys(NIST);

  // ---------------------------------------------------------- state
  const LIFELINES = {
    internet: {
      tag: "Internet", title: "The big pipe",
      story: "Every request the castle serves crosses this pipe. It is the largest dependency you own — and the easiest to forget.",
      carries: "10 Gbps, one border, one provider, one BGP session",
      risk: "DDoS, fibre cut, provider outage, a routing mistake",
      question: "What is your second path — and has it ever carried production traffic?",
      color: 0x38bdf8, cam: [10, 7, 21], target: [0, 0.9, 8]
    },
    power: {
      tag: "Power", title: "The bloodstream",
      story: "The grid feed keeps the keep lit, the servers spinning and the pumps running. Generators buy hours, not weeks.",
      carries: "Grid feed, UPS, generator, fuel contract",
      risk: "Grid fault, breaker trip, fuel run-out, a contractor with a digger",
      question: "How many hours does the generator really hold — and who tests it?",
      color: 0xfbbf24, cam: [-12, 7, 10], target: [-4, 1.0, 2]
    },
    water: {
      tag: "Water", title: "Inside and outside the wall",
      story: "The well is resilience; the mains are dependency. One is inside the wall, the other is a trench across the moat.",
      carries: "Mains supply, well, storage, pumps",
      risk: "Contamination, pump failure, a cut main, drought",
      question: "If the mains stopped, how long could you keep the castle running?",
      color: 0x22d3ee, cam: [15, 7, 11], target: [4, 1.0, 4]
    },
    supplies: {
      tag: "Supplies", title: "The road is a control surface",
      story: "Food, parts, people, replacement drives. Every one of them arrives by a road the wall never covers.",
      carries: "Food, spares, people, third-party engineers",
      risk: "Supplier failure, road closure, strike, a bad batch",
      question: "Which supplier could stop you — and do you know their name?",
      color: 0xa3e635, cam: [13, 7, 17], target: [4, 0.8, 9]
    }
  };
  const LIFELINE_IDS = Object.keys(LIFELINES);

  const CHANNELS = {
    phones: {
      tag: "Phones", title: "The voice door",
      story: "The phone is the oldest channel and the fastest way past a password: a convincing voice, a helpdesk reset, a SIM swap.",
      carries: "PSTN, SIP, mobile, voicemail, the helpdesk",
      risk: "vishing, SIM swap, a reset the caller should not have had",
      question: "Who can call the helpdesk and reset a password?",
      cam: [-14, 6, 14], target: [-9, 1.0, 9]
    },
    fax: {
      tag: "Fax", title: "The legacy door",
      story: "A fax line is a modem with a printer attached. It is rarely monitored, rarely encrypted and still legally binding.",
      carries: "Analogue line, printed records, signatures",
      risk: "unmonitored, unencrypted, a live line nobody owns",
      question: "Which fax line is still live — and who watches it?",
      cam: [-11, 6, 13], target: [-6, 1.0, 8]
    },
    cloud: {
      tag: "Cloud", title: "The side door",
      story: "Staff can authorise an app in three clicks. OAuth tokens, APIs and object storage are the new perimeter — and they are inside the castle.",
      carries: "SaaS, OAuth, APIs, object storage, shadow IT",
      risk: "misconfiguration, token theft, an app nobody approved",
      question: "How many apps can your staff authorise without you?",
      cam: [10, 9, 13], target: [0, 6.5, 0]
    },
    datacentre: {
      tag: "Data centre", title: "East-west",
      story: "Once inside, the attacker moves east-west between servers and backups. The wall never sees it; the data centre does.",
      carries: "Servers, backups, replication, management planes",
      risk: "lateral movement, backup encryption, an insider with a login",
      question: "If the core is reached, what stops the east-west?",
      cam: [7, 6, 8], target: [2.5, 1.2, 2]
    },
    bluetooth: {
      tag: "Bluetooth", title: "Within arm's reach",
      story: "Bluetooth, Wi-Fi and peripherals are doors measured in metres, not miles. Default credentials and rogue access points live here.",
      carries: "Wi-Fi, Bluetooth, peripherals, IoT",
      risk: "rogue access point, default credentials, an unpatchable device",
      question: "What wireless can reach your crown jewels?",
      cam: [5, 5, 12], target: [-1, 1.0, 6]
    }
  };
  const CHANNEL_IDS = Object.keys(CHANNELS);

  const TREASURES = {
    data: { tag: "Data", name: "Crown Jewels", control: "Data", short: "Data", sub: "data & IP", tech: "Encryption, backup & DLP", risk: "Data loss", color: 0xffd479, emissive: 0xffb020, halo: 0xffc245, line: "customer data, records, code" },
    gold: { tag: "Gold", name: "Gold Reserve", control: "Bullion", short: "Gold", sub: "bullion & cash", tech: "Vault, insurance & physical access", risk: "Theft", color: 0xffc94a, emissive: 0xff9f1c, halo: 0xffd76a, line: "bullion, cash, bearer assets" },
    oil: { tag: "Oil", name: "Oil & Energy", control: "Energy", short: "Oil", sub: "wells & pipelines", tech: "OT, SCADA & physical security", risk: "Sabotage", color: 0xff8c42, emissive: 0xd9480f, halo: 0xffa86a, line: "wells, pipelines, refining" },
    chips: { tag: "Chips", name: "AI Compute", control: "Compute", short: "Chips", sub: "GPUs & fabs", tech: "Supply chain, export control & IP", risk: "Supply loss", color: 0x34d399, emissive: 0x059669, halo: 0x6ee7b7, line: "GPUs, fabs, allocation" },
    ip: { tag: "IP", name: "The Formula", control: "IP", short: "IP", sub: "patents & secrets", tech: "Trade secrets, patents & R&D", risk: "Leakage", color: 0x818cf8, emissive: 0x4f46e5, halo: 0xa5b4fc, line: "the recipe, the design, the code" }
  };
  const TREASURE_IDS = Object.keys(TREASURES);

  const DEALS = [
    { id: "aerospace-manufacturer", year: 2002, period: "2002–2007", client: "A global aerospace & defence manufacturer", sector: "Aerospace & defence", employer: "Defcom → NetSec → MCI → Verizon", service: "Penetration testing, security audits, managed IDS, secure remote access", security: ["Pen testing", "Security audits", "Managed IDS", "IPsec remote access", "Secure cluster"], value: "£78k (2002) → £244k (2003) → £425k (2004); 17 deals in 2007 (£240,840)", layers: ["windows", "inner", "towers"], lens: "security", status: "closed", source: "CV p.382, 406", note: "Cold call in Jan 2002; grew to £425k a year within 36 months." },
    { id: "global-investment-bank", year: 2005, period: "2005", client: "A global investment bank", sector: "Banking", employer: "MCI", service: "Managed security services — firewall, VPN and intrusion detection", security: ["Managed firewall", "Managed VPN", "Managed IDS", "MSS"], value: "£400k per year; £500k+ in one account", layers: ["drawbridge", "gate", "ips"], lens: "security", status: "closed", source: "CV p.397–399", note: "Won in 2005 and turned into a £400k-a-year client." },
    { id: "uk-high-street-bank", year: 2007, period: "2007", client: "A UK high-street bank", sector: "Banking", employer: "Verizon Business Security", service: "Security services across a 20-deal programme", security: ["Security consulting", "MSS", "PSS", "Compliance"], value: "20 deals within a £1,131,164 year", layers: ["drawbridge", "gate", "ips", "towers"], lens: "security", status: "closed", source: "CV p.372–382", note: "Part of 79 deals across 22 accounts in 2007." },
    { id: "global-law-firm", year: 2007, period: "2007", client: "A global law firm", sector: "Legal", employer: "Verizon Business Security", service: "Security consulting and data protection", security: ["Security consulting", "Data protection", "Risk"], value: "4 deals in 2007", layers: ["vault", "inner"], lens: "compliance", status: "closed", source: "CV p.372", note: "Law firm — confidentiality and data protection were the sale." },
    { id: "transit-identity", year: 2008, period: "2008–2009", client: "A mass-transit operator", sector: "Transport", employer: "Verizon Business Security Solutions", service: "Identity Management (IIM)", security: ["Identity & access", "Authentication", "User lifecycle"], value: "USD$500,000 TCV", layers: ["drawbridge"], lens: "security", status: "closed", source: "CV p.348, 353, 345", note: "Largest identity deal; neither Verizon nor NetSec had IDM before." },
    { id: "transit-risk", year: 2010, period: "2010", client: "A mass-transit operator", sector: "Transport", employer: "Verizon Global Services", service: "Identity & Risk Management project", security: ["Identity", "Risk management", "PSS"], value: "USD$37k MRV; ~USD$425k SOV", layers: ["drawbridge", "inner"], lens: "security", status: "closed", source: "CV p.324–325", note: "The Q1 2010 deal that carried the year." },
    { id: "storage-manufacturer", year: 2008, period: "2008–2011", client: "A global storage manufacturer", sector: "Hardware", employer: "Verizon Business Security Solutions", service: "3-year MSS, PSS and Security CPE", security: ["MSS", "Security CPE", "PSS", "SOC handover"], value: "USD$139,500 NRV / USD$18,100 MRV", layers: ["wall", "drawbridge", "gate", "towers"], lens: "security", status: "closed", source: "CV p.353", note: "PSS installed the devices and handed them to the SOC." },
    { id: "investment-bank-cpe", year: 2008, period: "2008", client: "A bulge-bracket investment bank", sector: "Banking", employer: "Verizon Business Security Solutions", service: "Security CPE", security: ["Firewall", "Security hardware", "Managed security"], value: "USD$1,237,475 NRV", layers: ["wall", "drawbridge"], lens: "security", status: "closed", source: "CV p.350, 353", note: "One of the largest single security CPE orders in APAC." },
    { id: "european-bank-cpe", year: 2008, period: "2008", client: "A European global bank", sector: "Banking", employer: "Verizon Business Security Solutions", service: "Security CPE and forensics platform", security: ["Security CPE", "Forensics", "Managed security"], value: "USD$1,740,502 NRV; forensics platform 10k MRR + 100k NRR", layers: ["wall", "drawbridge", "vault"], lens: "security", status: "closed", source: "CV p.350, 353, 325", note: "Security hardware plus a forensics platform." },
    { id: "philippine-bank-pci", year: 2008, period: "2008–2009", client: "A Philippine retail bank", sector: "Banking — Philippines", employer: "Verizon Business Security Solutions", service: "PCI forensics and remediation", security: ["PCI", "Digital forensics", "Remediation", "PSS"], value: "USD$20,743 MRV; largest PSS deal USD$172,200", layers: ["vault", "inner"], lens: "compliance", status: "closed", source: "CV p.335, 341, 353", note: "Largest PSS deal in North Asia at the time." },
    { id: "ecommerce-platform", year: 2008, period: "2008–2014", client: "A global e-commerce platform", sector: "E-commerce", employer: "Verizon Business Security / Global Services", service: "MSS, CPE, PSS, GRC, Akamai, Internet", security: ["MSS", "GRC", "Forensics", "2FA", "Security CPE"], value: "USD$16k MRV MSS (TCV $384k); $415k services; 84k MRR by 2014", layers: ["gate", "towers", "windows"], lens: "security", status: "closed", source: "CV p.332, 350, 353, 236", note: "The account where multiple security services were bundled under one contract." },
    { id: "global-airline", year: 2008, period: "2008–2010", client: "A global airline", sector: "Airline", employer: "Verizon Business Security Solutions", service: "Firewall monitoring and management; PCI compliance", security: ["Managed firewall", "Realtime monitoring", "PCI", "PSS"], value: "USD$180,090 managed services; USD$180k PCI SOV", layers: ["gate", "towers", "vault"], lens: "compliance", status: "closed", source: "CV p.317, 324, 353", note: "OG standard firewall monitoring plus a PCI programme." },
    { id: "interdealer-broker", year: 2008, period: "2008", client: "A global interdealer broker", sector: "Financial markets", employer: "Verizon Business Security Solutions", service: "Hardened Cisco routers and Smartnet", security: ["Hardened routers", "Smartnet", "Network hardening"], value: "USD$146,997", layers: ["wall", "inner"], lens: "security", status: "closed", source: "CV p.352–353", note: "Security hardening closed a larger MPLS deal." },
    { id: "email-security-portfolio", year: 2008, period: "2008–2009", client: "Seven enterprise email-security clients", sector: "Multi-industry", employer: "Verizon Business Security Solutions", service: "Email and web security", security: ["Email security", "Web security", "Anti-malware"], value: "~USD$2M across 7 clients", layers: ["gate", "windows"], lens: "security", status: "closed", source: "CV p.341–342", note: "Seven enterprise clients across banking, architecture, trading, brewing and retail." },
    { id: "global-bank-ddos", year: 2010, period: "2010", client: "A global banking group", sector: "Banking", employer: "Verizon Global Services", service: "Internet DDoS MSS and DMZ", security: ["DDoS mitigation", "MSS", "DMZ"], value: "USD$50k MSS; DMZ planned at 60k MRR", layers: ["moat", "gate"], lens: "security", status: "closed", source: "CV p.325, 332", note: "DDoS protection for the public estate." },
    { id: "electronics-dlp", year: 2010, period: "2010", client: "A global electronics manufacturer", sector: "Electronics", employer: "Verizon Global Services", service: "Redscan data loss prevention", security: ["DLP", "Data protection"], value: "USD$130k NRR", layers: ["vault"], lens: "security", status: "closed", source: "CV p.317, 324", note: "Data loss prevention sold into a manufacturing group." },
    { id: "luxury-hotel-group", year: 2011, period: "2011", client: "An international luxury hotel group", sector: "Hospitality", employer: "Verizon Global Services", service: "Everything-as-a-Service with security, compliance and governance as the differentiator", security: ["Security", "Compliance", "Governance", "MSS", "Email security", "PCI"], value: "USD$2.3M / 154k MRR, 3 years", layers: ["keep", "vault", "towers"], lens: "governance", status: "closed", source: "CV p.295–297, 236", note: "A hospitality group with zero revenue; the security story won the RFP." },
    { id: "european-bank-outsourcing", year: 2010, period: "2010–2014", client: "A European banking group", sector: "Banking", employer: "Verizon Global Services", service: "Security and Global Services outsourcing", security: ["MSS", "Security CPE", "PSS"], value: "~USD$3M security + $4.5M GS; 190k MRR by 2014", layers: ["drawbridge", "gate", "towers"], lens: "security", status: "closed", source: "CV p.324, 236", note: "The 2010 pipeline became a 190k MRR account." },
    { id: "hotel-group-pss", year: 2014, period: "2014", client: "An international hotel group", sector: "Hospitality", employer: "Verizon Global Services", service: "Strategic PSS and PCI", security: ["PSS", "PCI", "Security consulting"], value: "48k MRR; >USD$500k SOV", layers: ["windows", "vault"], lens: "compliance", status: "closed", source: "CV p.236", note: "A PSS-led security programme." },
    { id: "sportswear-mss", year: 2009, period: "2009", client: "A global sportswear brand", sector: "Sportswear", employer: "Verizon Business Security Solutions", service: "Managed security services", security: ["MSS", "Managed security"], value: "USD$1.6M MSS (pipeline)", layers: ["wall", "gate", "towers"], lens: "security", status: "pipeline", source: "CV p.340, 342", note: "A big play that did not close in 2009." },
    { id: "utility-security", year: 2021, period: "2009–2021", client: "A Hong Kong utility", sector: "Utility", employer: "Verizon Business", service: "Security services", security: ["Security services", "Managed security"], value: "USD$1.1M RFP (2009); USD$16M security pipeline (2021)", layers: ["drawbridge", "gate", "towers"], lens: "risk", status: "pipeline", source: "CV p.93–94, 340", note: "A lighthouse opportunity across a decade." },
    { id: "airline-account", year: 2021, period: "2021", client: "A global airline", sector: "Airline", employer: "Verizon Business", service: "PSS, GRC and PCI", security: ["PSS", "GRC", "PCI"], value: "Account revenue ~USD$300k/month; VMP lost", layers: ["windows", "vault"], lens: "compliance", status: "account", source: "CV p.93", note: "Security account management in the Covid years." },
    { id: "aerospace-2003", year: 2003, period: "2003", client: "A global aerospace & defence manufacturer", sector: "Aerospace & defence", employer: "Defcom Internet Security", service: "Penetration testing and security audits", security: ["Pen testing", "Security audits", "Managed IDS"], value: "£244,000", layers: ["windows", "inner", "towers"], lens: "security", status: "closed", source: "CV p.406", note: "Year two of the account — £244k." },
    { id: "aerospace-2004", year: 2004, period: "2004", client: "A global aerospace & defence manufacturer", sector: "Aerospace & defence", employer: "NetSec UK", service: "Security consulting and managed IDS", security: ["Security consulting", "Managed IDS", "Audits"], value: "£425,000", layers: ["windows", "inner", "towers"], lens: "security", status: "closed", source: "CV p.406", note: "Grew to £425k within 36 months of the cold call." },
    { id: "uk-bank-2006", year: 2006, period: "2006", client: "A UK banking group", sector: "Banking", employer: "Verizon Business Security", service: "Security services and consulting", security: ["Security consulting", "MSS", "PSS"], value: "£137,110", layers: ["drawbridge", "gate", "towers"], lens: "security", status: "closed", source: "CV p.394-395", note: "One of the 22 key accounts carried through the Cybertrust transition." },
    { id: "global-enterprise-2006", year: 2006, period: "2006", client: "An unnamed global enterprise", sector: "Unnamed", employer: "Verizon Business Security", service: "Largest security-related sale globally that quarter", security: ["Security solutions", "PSS", "MSS"], value: "£139,972", layers: ["windows", "towers"], lens: "security", status: "closed", source: "CV p.392-393", note: "Named in the CV only as the largest security sale across the globe." },
    { id: "utility-asoc", year: 2022, period: "2022", client: "A Hong Kong utility", sector: "Utility", employer: "Verizon Business", service: "ASOC review and first service — ASOC / S3 RFP", security: ["ASOC", "MSS", "Security architecture"], value: "First service sold; ~USD$3.5M ASOC/S3 pipeline", layers: ["towers", "keep"], lens: "security", status: "closed", source: "CV p.83-84", note: "First service ever sold into the account; opened the ASOC RFP." },
    { id: "airline-renewal", year: 2022, period: "2022", client: "A global airline", sector: "Airline", employer: "Verizon Business", service: "DDoS and PCI renewal; every security product across the group", security: ["DDoS", "PCI", "PSS", "Security products"], value: "Renewed DDoS & PCI; extended across subsidiaries", layers: ["moat", "vault"], lens: "compliance", status: "closed", source: "CV p.83", note: "Moved the account from a security customer to a network customer too." },
    { id: "partner-campaigns", year: 2022, period: "2022", client: "Two strategic security partners", sector: "Strategic partners", employer: "Verizon Business", service: "Two partner-campaign security deals", security: ["SASE", "Security partner", "Edge"], value: "2 deals closed", layers: ["gate", "windows"], lens: "security", status: "closed", source: "CV p.83", note: "Partner-led security deals across the strategic campaigns." }
  ];

  const CAREER = [
    { from: 2001, to: 2003, company: "Defcom Internet Security", role: "New Business Development Director", security: true, note: "Pen testing, audits, managed IDS; the aerospace cold call." },
    { from: 2003, to: 2005, company: "NetSec UK", role: "Key Account Manager", security: true, note: "Managed security services; MBO." },
    { from: 2005, to: 2006, company: "MCI", role: "Security Sales Executive — Global Accounts", security: true, note: "MSS, firewall, VPN, IDS; a global investment bank." },
    { from: 2006, to: 2007, company: "Verizon Business", role: "Security Client Partner", security: true, note: "#1 security rep in EMEA; 212% of target." },
    { from: 2007, to: 2010, company: "Verizon Business Security Solutions", role: "Security Solutions Consultant — APAC", security: true, note: "Cybertrust integration; Presidents Club 2008." },
    { from: 2010, to: 2011, company: "Verizon Global Services", role: "Security Solutions Consultant", security: true, note: "Security overlay; a transit operator, a global bank and an electronics group." },
    { from: 2011, to: 2012, company: "Verizon Global Services", role: "Information Assurance Business Consultant", security: true, note: "A luxury hotel group; security-led ITS." },
    { from: 2012, to: 2017, company: "Verizon Terremark", role: "Cloud Sales Specialist / Solutions Executive", security: true, note: "Security in every tower; an e-commerce platform, a global bank and a hotel group." },
    { from: 2017, to: 2018, company: "Sabbatical", role: "Travel", security: false, note: "12+ countries; no sales role." },
    { from: 2018, to: 2020, company: "Twilio", role: "Enterprise Sales Manager", security: false, note: "Cloud communications — outside enterprise security." },
    { from: 2020, to: 2026, company: "Verizon Business", role: "Client Partner — strategic security customers", security: true, note: "Security book; a utility, an airline and a hotel group." }
  ];

  const PERFORMANCE = {
    2001: { company: "Defcom Internet Security", role: "New Business Development Director, London", highlights: ["Achieved the highest margin (68% profit) for the contracts division in the first quarter."] },
    2005: { company: "MCI Inc", role: "Security Sales Executive: Global Accounts, Reading", highlights: ["Recorded revenue of £139,972 against a target of £70,000 (200% over target for March).", "Personally sold £672,361 of new revenue across 18 new business clients.", "Hit target in 9 months and achieved 143% against annual revenue targets, earning President's Club membership."] },
    2006: { company: "Verizon Business", role: "Security Client Partner, Reading", highlights: ["Achieved 212% over yearly targets of USD$1.5M (new bookings of GBP 672,361 / HK$12.1M / USD$1.55M).", "Recorded revenue of £139,972 against a target of £70,000 (200% over target for March)."] },
    2007: { company: "Verizon Security Solutions (Cybertrust)", role: "Reading, London", highlights: ["Achieved Number 2 Sales Representative with ~110% over yearly target of £864,000 (brought in USD$2.61M / £1,131,164 in new bookings)."] },
    2008: { company: "Verizon Business Security Solutions (Cybertrust)", role: "Hong Kong", highlights: ["Achieved 505% of annual TCV target of USD$1,985,539 — came 3rd globally.", "Overall blended attainment of 128.94%.", "Grew PSS team by 250% over two years through ecosystem building.", "Ranked 3rd out of 22 global sales overlay reps."] },
    2009: { company: "Verizon Business Security Solutions (Cybertrust)", role: "Hong Kong", highlights: ["Achieved 160% attainment of yearly target — 4th in region, 1st in Hong Kong.", "Overall blended attainment of 111.15% (4th out of 21 reps)."] },
    2010: { company: "Verizon Business Global Services", role: "Hong Kong", highlights: ["Achieved 205% weighted attainment; 202% MRV; 217% NRV.", "Blended attainment of 170% — 1st GS sales rep in APAC.", "210% over target in Q1; overachieved yearly target by 123%."] },
    2011: { company: "Verizon Business Global Services", role: "Hong Kong", highlights: ["MRV 178%; NRV 371%; SVC 269.51%."] },
    2012: { company: "Verizon Business Terremark", role: "Cloud Sales Specialist, Hong Kong", highlights: ["Ranked 1st out of 19 reps in APAC (327% attainment on MRS; 305% on NRS).", "Ranked 8th out of 270 reps globally (only 38 achieved 100%).", "Blended attainment 134%."] },
    2013: { company: "Verizon Business Terremark", role: "Cloud Sales Specialist, Hong Kong", highlights: ["MRV 105.80%; blended attainment 88.63%; ranked 6th out of 15."] },
    2014: { company: "Verizon Business Terremark", role: "Cloud Sales Specialist, Hong Kong", highlights: ["Sold USD$3,423,360 in new business (125.4% over target of USD$2,730,000).", "Overall attainment 186% as individual contributor."] },
    2015: { company: "Verizon Enterprise Business", role: "Solutions Executive Cloud, North Asia", highlights: ["Ranked 1st out of 7 reps in APAC (131% over target of USD$5.1M).", "Contributed 21% of North Asia revenue (USD$313M of USD$1.478Bn)."] },
    2016: { company: "Verizon Enterprise Business", role: "Solutions Executive Cloud, S.E. Asia & India", highlights: ["Achieved 126% attainment (USD$5,173,569 vs. USD$4,092,000 target).", "3rd consecutive year achieving 100% or greater — ranked Top 15 globally."] }
  };

  const DEAL_TYPES = {
    "aerospace-manufacturer": "Manufacturer", "global-investment-bank": "Bank", "uk-high-street-bank": "Bank",
    "global-law-firm": "Law firm", "transit-identity": "Other", "transit-risk": "Other",
    "storage-manufacturer": "Manufacturer", "investment-bank-cpe": "Bank", "european-bank-cpe": "Bank",
    "philippine-bank-pci": "Bank", "ecommerce-platform": "Other", "global-airline": "Airline",
    "interdealer-broker": "Other", "email-security-portfolio": "Other", "global-bank-ddos": "Bank",
    "electronics-dlp": "Manufacturer", "luxury-hotel-group": "Hotel", "european-bank-outsourcing": "Bank",
    "hotel-group-pss": "Hotel", "sportswear-mss": "Manufacturer", "utility-security": "Utility",
    "airline-account": "Airline", "aerospace-2003": "Manufacturer", "aerospace-2004": "Manufacturer",
    "uk-bank-2006": "Bank", "global-enterprise-2006": "Other", "utility-asoc": "Utility",
    "airline-renewal": "Airline", "partner-campaigns": "Other"
  };
  DEALS.forEach(d => { d.type = DEAL_TYPES[d.id] || "Other"; });

  const YEAR_NOTES = {
    2017: "Sabbatical — 12+ countries on a motorbike. No sales role.",
    2018: "Twilio Enterprise Sales Manager — cloud communications, outside enterprise security.",
    2019: "Twilio — 2019 team of 9 AEs across 11 countries; outside enterprise security.",
    2023: "Verizon Client Partner — security customers. The CV records personal and performance notes; no named security deal.",
    2024: "Verizon security book — bookings USD$674,411 against a USD$1.7M target (40%).",
    2025: "Verizon TMA performance year — no named security deal recorded.",
    2026: "Verizon TMA performance year — CV written prospectively; no named security deal recorded."
  };

  // capabilities from the 2007 skills matrix + the 2008 security pyramid
  const SKILL_GROUPS = [
    { id: "grc", name: "Compliance, Risk & Governance", skills: [
      { name: "BSA", g: 38, a: 8 }, { name: "ESA", g: 44, a: 9 }, { name: "QRM", g: 13, a: 0 },
      { name: "PCI", g: 33, a: 7 }, { name: "Project Man.", g: 78, a: 19 }
    ]},
    { id: "iam", name: "Identity & Access Management", skills: [
      { name: "Encryption", g: 54, a: 15 }, { name: "Multi-Factor", g: 45, a: 15 },
      { name: "Strat. Roadmap", g: 30, a: 10 }, { name: "Staff Aug", g: 49, a: 9 }
    ]},
    { id: "tvm", name: "Threat & Vulnerability Management", skills: [
      { name: "AVA", g: 52, a: 7 }, { name: "ASR", g: 40, a: 3 }, { name: "Code Review", g: 25, a: 4 },
      { name: "NVA", g: 74, a: 13 }, { name: "Pen Testing", g: 80, a: 15 }, { name: "Wireless", g: 57, a: 7 },
      { name: "Social Eng.", g: 47, a: 7 }, { name: "Database Security", g: 28, a: 3 }
    ]},
    { id: "for", name: "Forensics", skills: [
      { name: "Forensics", g: 23, a: 4 }, { name: "Incident Response", g: 32, a: 11 }
    ]}
  ];

  const PYRAMID = {
    l1: "Securing the Extended Enterprise",
    issues: [
      { id: "grc", name: "Governance, Risk & Compliance", challenges: ["Measuring Against Risk", "Third-Party Security Due Diligence", "Meeting Multiple Compliance Requirements"] },
      { id: "infra", name: "Securing the Infrastructure", challenges: ["Ongoing Monitoring and Management", "Security Log Data Handling", "Business Continuity", "Consumer/Employee Mobility"] },
      { id: "info", name: "Securing the Information", challenges: ["Application Security", "Data Protection / Data Loss Prevention", "Information Access Control"] }
    ],
    offerings: [
      "Application Security", "Data Discovery and Classification", "Identity & Access Management",
      "Forensics and Incident Response", "Security Operations Services", "Security Architecture Design and Review",
      "Business Continuity", "Risk Management Services", "Security Compliance Services",
      "PCI Assessment and Audit", "Vulnerability Assessment & Penetration Testing",
      "Technology Implementation", "Policy Definition and Review", "Professional Services", "Security Resale Services"
    ]
  };

  const PRODUCTS = [
    { id: "mss", name: "Managed Network Security (MSS)", layers: ["drawbridge", "gate", "ips", "towers"], issue: "Securing the Infrastructure" },
    { id: "cpe", name: "Security CPE / resale", layers: ["wall", "drawbridge"], issue: "Securing the Infrastructure" },
    { id: "iam", name: "Identity & Access Management", layers: ["drawbridge"], issue: "Securing the Information" },
    { id: "pci", name: "PCI Assessment & Audit", layers: ["vault"], issue: "Governance, Risk & Compliance" },
    { id: "forensics", name: "Digital Forensics & Incident Response", layers: ["towers", "vault"], issue: "Securing the Information" },
    { id: "dlp", name: "Data Protection / DLP", layers: ["vault"], issue: "Securing the Information" },
    { id: "ddos", name: "DDoS Mitigation", layers: ["moat"], issue: "Securing the Infrastructure" },
    { id: "email", name: "Email & Web Security", layers: ["gate", "windows"], issue: "Securing the Information" },
    { id: "va", name: "Vulnerability Assessment & Pen Testing", layers: ["windows", "inner"], issue: "Securing the Information" },
    { id: "grc", name: "GRC / Security Management Program", layers: ["keep", "vault"], issue: "Governance, Risk & Compliance" },
    { id: "bcp", name: "Business Continuity", layers: ["keep"], issue: "Securing the Infrastructure" },
    { id: "arch", name: "Security Architecture Design & Review", layers: ["inner", "keep"], issue: "Securing the Infrastructure" }
  ];

  const DEAL_CAPS = {
    "aerospace-manufacturer": { skills: ["Pen Testing", "NVA", "Social Eng.", "Project Man."], products: ["va", "mss", "arch"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Vulnerability Assessment & Penetration Testing" } },
    "global-investment-bank": { skills: ["Encryption", "Multi-Factor", "Project Man."], products: ["mss", "cpe"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "uk-high-street-bank": { skills: ["PCI", "ESA", "Project Man."], products: ["mss", "pci", "grc"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Meeting Multiple Compliance Requirements", offering: "Security Compliance Services" } },
    "global-law-firm": { skills: ["BSA", "ESA", "Encryption"], products: ["dlp", "grc"], pyramid: { issue: "Securing the Information", challenge: "Data Protection / Data Loss Prevention", offering: "Managed Data Security Services" } },
    "transit-identity": { skills: ["Multi-Factor", "Encryption", "Strat. Roadmap"], products: ["iam"], pyramid: { issue: "Securing the Information", challenge: "Information Access Control", offering: "Identity & Access Management" } },
    "transit-risk": { skills: ["QRM", "Strat. Roadmap", "Project Man."], products: ["iam", "grc"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Measuring Against Risk", offering: "Risk Management Services" } },
    "storage-manufacturer": { skills: ["NVA", "Pen Testing", "Project Man."], products: ["mss", "cpe", "va"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "investment-bank-cpe": { skills: ["NVA", "Project Man."], products: ["cpe", "mss"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Technology Implementation" } },
    "european-bank-cpe": { skills: ["NVA", "Forensics"], products: ["cpe", "forensics"], pyramid: { issue: "Securing the Information", challenge: "Data Protection / Data Loss Prevention", offering: "Managed Data Security Services" } },
    "philippine-bank-pci": { skills: ["PCI", "Forensics", "Incident Response"], products: ["pci", "forensics"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Meeting Multiple Compliance Requirements", offering: "PCI Assessment and Audit" } },
    "ecommerce-platform": { skills: ["PCI", "Code Review", "Social Eng.", "Project Man."], products: ["mss", "cpe", "email", "va"], pyramid: { issue: "Securing the Information", challenge: "Application Security", offering: "Managed Application Security Services" } },
    "global-airline": { skills: ["PCI", "NVA", "Project Man."], products: ["mss", "pci"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Meeting Multiple Compliance Requirements", offering: "Security Compliance Services" } },
    "interdealer-broker": { skills: ["NVA", "Wireless"], products: ["cpe", "arch"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Technology Implementation" } },
    "email-security-portfolio": { skills: ["AVA", "ASR", "Social Eng."], products: ["email", "mss"], pyramid: { issue: "Securing the Information", challenge: "Application Security", offering: "Managed Application Security Services" } },
    "global-bank-ddos": { skills: ["AVA", "NVA"], products: ["ddos", "mss"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "electronics-dlp": { skills: ["Database Security", "Encryption"], products: ["dlp"], pyramid: { issue: "Securing the Information", challenge: "Data Protection / Data Loss Prevention", offering: "Managed Data Security Services" } },
    "luxury-hotel-group": { skills: ["BSA", "ESA", "QRM", "PCI", "Project Man."], products: ["grc", "mss", "iam", "arch"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Measuring Against Risk", offering: "Security Management Program" } },
    "european-bank-outsourcing": { skills: ["PCI", "Encryption", "Multi-Factor", "Project Man."], products: ["mss", "cpe", "grc"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "hotel-group-pss": { skills: ["PCI", "ESA", "Project Man."], products: ["pci", "grc"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Meeting Multiple Compliance Requirements", offering: "PCI Assessment and Audit" } },
    "sportswear-mss": { skills: ["NVA", "Project Man."], products: ["mss"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "utility-security": { skills: ["ESA", "NVA", "Project Man."], products: ["mss", "arch"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "airline-account": { skills: ["PCI", "ESA", "Project Man."], products: ["pci", "grc", "forensics"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Meeting Multiple Compliance Requirements", offering: "Security Compliance Services" } },
    "aerospace-2003": { skills: ["Pen Testing", "NVA", "Social Eng."], products: ["va", "mss"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Vulnerability Assessment & Penetration Testing" } },
    "aerospace-2004": { skills: ["Pen Testing", "NVA", "Project Man."], products: ["va", "mss", "arch"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Vulnerability Assessment & Penetration Testing" } },
    "uk-bank-2006": { skills: ["ESA", "PCI", "Project Man."], products: ["mss", "cpe"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "global-enterprise-2006": { skills: ["Pen Testing", "Project Man."], products: ["va", "mss"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Vulnerability Assessment & Penetration Testing" } },
    "utility-asoc": { skills: ["ESA", "NVA", "Project Man."], products: ["mss", "arch"], pyramid: { issue: "Securing the Infrastructure", challenge: "Ongoing Monitoring and Management", offering: "Managed Network Security Services" } },
    "airline-renewal": { skills: ["PCI", "NVA"], products: ["pci", "ddos"], pyramid: { issue: "Governance, Risk & Compliance", challenge: "Meeting Multiple Compliance Requirements", offering: "Security Compliance Services" } },
    "partner-campaigns": { skills: ["AVA", "ASR"], products: ["email", "mss"], pyramid: { issue: "Securing the Information", challenge: "Application Security", offering: "Managed Application Security Services" } }
  };
  DEALS.forEach(d => {
    const c = DEAL_CAPS[d.id];
    if (c) { d.skills = c.skills; d.products = c.products; d.pyramid = c.pyramid; }
  });

  const DEAL_ERAS = [
    { id: "all", label: "All", from: 0, to: 9999 },
    { id: "e1", label: "2001–07", from: 2001, to: 2007 },
    { id: "e2", label: "2008–10", from: 2008, to: 2010 },
    { id: "e3", label: "2011–17", from: 2011, to: 2017 },
    { id: "e4", label: "2020–25", from: 2020, to: 2025 }
  ];

  const state = {
    chapter: 2,
    threat: "ransomware",
    labelMode: "control",
    insider: "insider_hr",
    insiderMode: "threat",
    siege: "siege_breach",
    nist: "identify",
    lifeline: "internet",
    channel: "phones",
    asset: "data",
    deal: "mtrc-iim",
    dealEra: "all",
    dealType: "all",
    dealLabels: false,
    dealYear: null,
    trackTab: "deals",
    capFilter: null,
    dealOverlay: false,
    running: false,
    zt: false,
    ztStep: 0,
    layers: {},
    autoRotate: true,
    idleSince: performance.now(),
    camTween: null
  };
  Object.keys(LAYERS).forEach(id => { state.layers[id] = true; });

  const $ = s => document.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------- three
  const canvas = $("#scene");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, innerWidth < 800 ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x04070d, 0.022);

  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 400);
  camera.position.set(12.9, 14.2, 17.9);

  const controls = new THREE.OrbitControls(camera, canvas);
  controls.target.set(0, 1.6, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 6.5;
  controls.maxDistance = 42;
  controls.minPolarAngle = 0.16;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.autoRotate = !reduced;
  controls.autoRotateSpeed = 0.32;
  controls.enablePan = false;
  controls.update();

  controls.addEventListener("start", () => {
    controls.autoRotate = false;
    state.autoRotate = false;
    state.idleSince = performance.now();
  });
  controls.addEventListener("end", () => { state.idleSince = performance.now(); });

  // composer
  const composer = new THREE.EffectComposer(renderer);
  composer.addPass(new THREE.RenderPass(scene, camera));
  const bloom = new THREE.UnrealBloomPass(
    new THREE.Vector2(innerWidth, innerHeight), 0.62, 0.55, 0.72
  );
  composer.addPass(bloom);

  // ---------------------------------------------------------- helpers
  const V = a => new THREE.Vector3(a[0], a[1], a[2]);
  const clock = new THREE.Clock();
  const effects = [];
  const flashes = [];

  // subtle procedural stone grain (no external assets)
  function stoneTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#e6ebf2"; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5200; i++) {
      const g = 205 + Math.random() * 45;
      x.fillStyle = "rgba(" + (g - 14) + "," + (g - 8) + "," + g + ",0.16)";
      x.fillRect(Math.random() * 256, Math.random() * 256, 2, 1);
    }
    x.strokeStyle = "rgba(110,128,148,0.22)"; x.lineWidth = 1;
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke();
      const off = row % 2 ? 32 : 0;
      for (let cx = off; cx < 256; cx += 64) {
        x.beginPath(); x.moveTo(cx, y); x.lineTo(cx, y + 32); x.stroke();
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 1);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = 4;
    return t;
  }
  const STONE_TEX = stoneTexture();

  function mat(color, opts) {
    return new THREE.MeshStandardMaterial(Object.assign({
      color, roughness: 0.9, metalness: 0.08, map: STONE_TEX
    }, opts || {}));
  }
  const EDGE = 0x2f7fb8;
  function addEdges(mesh, color, opacity) {
    const e = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry, 32),
      new THREE.LineBasicMaterial({ color: color || EDGE, transparent: true, opacity: opacity == null ? 0.55 : opacity })
    );
    mesh.add(e);
    return e;
  }

  function glowTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d").createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(190,230,255,0.75)");
    g.addColorStop(0.6, "rgba(90,170,240,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    const ctx = c.getContext("2d");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  const GLOW = glowTexture();

  function textSprite(text, opts) {
    opts = opts || {};
    const pad = 26, fs = 46;
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    ctx.font = "600 " + fs + "px Inter, system-ui, sans-serif";
    const w = Math.ceil(ctx.measureText(text).width);
    c.width = w + pad * 2; c.height = fs + pad * 1.4;
    const x = c.getContext("2d");
    x.font = "600 " + fs + "px Inter, system-ui, sans-serif";
    x.fillStyle = opts.bg || "rgba(6,12,22,0.72)";
    const r = 10, W = c.width, H = c.height;
    x.beginPath();
    x.moveTo(r, 0); x.lineTo(W - r, 0); x.quadraticCurveTo(W, 0, W, r);
    x.lineTo(W, H - r); x.quadraticCurveTo(W, H, W - r, H);
    x.lineTo(r, H); x.quadraticCurveTo(0, H, 0, H - r);
    x.lineTo(0, r); x.quadraticCurveTo(0, 0, r, 0); x.fill();
    x.strokeStyle = opts.border || "rgba(120,170,220,0.3)";
    x.lineWidth = 2; x.stroke();
    x.fillStyle = opts.color || "#cfe6ff";
    x.textAlign = "center"; x.textBaseline = "middle";
    x.fillText(text, W / 2, H / 2 + 1);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: false, opacity: opts.opacity == null ? 1 : opts.opacity });
    const s = new THREE.Sprite(m);
    const scale = opts.scale || 0.0036;
    s.scale.set(c.width * scale, c.height * scale, 1);
    s.userData.aspect = c.width / c.height;
    s.userData.label = text;
    return s;
  }

  // ---------------------------------------------------------- world
  const world = new THREE.Group();
  scene.add(world);

  // sky
  (function sky() {
    const geo = new THREE.SphereGeometry(150, 32, 24);
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(0x02030a) },
        mid: { value: new THREE.Color(0x061224) },
        low: { value: new THREE.Color(0x0a2138) }
      },
      vertexShader: "varying vec3 vP; void main(){ vec4 wp = modelMatrix*vec4(position,1.0); vP = wp.xyz; gl_Position = projectionMatrix*viewMatrix*wp; }",
      fragmentShader: [
        "uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP;",
        "void main(){",
        "  float h = normalize(vP).y;",
        "  vec3 c = mix(low, mid, smoothstep(-0.05, 0.28, h));",
        "  c = mix(c, top, smoothstep(0.22, 0.9, h));",
        "  float aur = smoothstep(0.06, 0.0, abs(h-0.03)) * 0.35;",
        "  c += vec3(0.02, 0.12, 0.16) * aur;",
        "  gl_FragColor = vec4(c, 1.0);",
        "}"
      ].join("\n")
    });
    world.add(new THREE.Mesh(geo, m));
  })();

  // moon
  (function moonDisc() {
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xbfe0ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    glow.position.set(-44, 34, -54); glow.scale.set(30, 30, 1); scene.add(glow);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.4, 48), new THREE.MeshBasicMaterial({ color: 0xdcecff, fog: false, side: THREE.DoubleSide }));
    disc.position.set(-44, 34, -54); disc.lookAt(0, 0, 0); scene.add(disc);
  })();

  // stars
  (function stars() {
    const n = 900, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 70 + Math.random() * 60;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(Math.random() * 0.95);
      pos[i * 3] = Math.sin(p) * Math.cos(t) * r;
      pos[i * 3 + 1] = Math.abs(Math.cos(p)) * r * 0.9 + 3;
      pos[i * 3 + 2] = Math.sin(p) * Math.sin(t) * r;
      const c = 0.5 + Math.random() * 0.5;
      col[i * 3] = c * 0.8; col[i * 3 + 1] = c * 0.9; col[i * 3 + 2] = c;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    world.add(new THREE.Points(g, new THREE.PointsMaterial({
      size: 0.5, vertexColors: true, transparent: true, opacity: 0.85,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    })));
  })();

  // lights
  const hemi = new THREE.HemisphereLight(0x12283c, 0x01030a, 0.44);
  scene.add(hemi);

  const moon = new THREE.DirectionalLight(0x9dc4f5, 0.72);
  moon.position.set(-16, 20, -14);
  moon.castShadow = true;
  moon.shadow.mapSize.set(1024, 1024);
  moon.shadow.camera.left = -14; moon.shadow.camera.right = 14;
  moon.shadow.camera.top = 14; moon.shadow.camera.bottom = -14;
  moon.shadow.camera.near = 1; moon.shadow.camera.far = 60;
  moon.shadow.bias = -0.0012;
  scene.add(moon);

  const rim = new THREE.DirectionalLight(0x2f7fb8, 0.85);
  rim.position.set(12, 8, -14);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0x2a4a6a, 0.22);
  fill.position.set(10, 6, 14);
  scene.add(fill);

  const hearth = new THREE.PointLight(0xffa860, 0.85, 9, 2);
  hearth.position.set(0.6, 1.4, 2.2);
  scene.add(hearth);

  const torch = new THREE.PointLight(0xffb066, 1.1, 13, 2);
  torch.position.set(0, 2.2, 7.4);
  scene.add(torch);

  // sea
  const waterUniforms = { uTime: { value: 0 } };
  const waterMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    fog: false,
    vertexShader: [
      "uniform float uTime; varying vec2 vUv; varying vec3 vW;",
      "void main(){ vUv = uv; vec3 p = position;",
      " p.z += sin(p.x*0.35 + uTime*0.55)*0.12 + cos(p.y*0.42 + uTime*0.45)*0.10;",
      " vec4 wp = modelMatrix*vec4(p,1.0); vW = wp.xyz;",
      " gl_Position = projectionMatrix*viewMatrix*wp; }"
    ].join("\n"),
    fragmentShader: [
      "uniform float uTime; varying vec2 vUv; varying vec3 vW;",
      "void main(){",
      " vec2 u = vUv*190.0;",
      " float a = sin(u.x*0.17 + uTime*0.75) * sin(u.y*0.21 - uTime*0.55);",
      " float b = sin((u.x+u.y)*0.11 + uTime*1.05);",
      " float r = smoothstep(0.62, 1.0, a*0.55 + b*0.45);",
      " vec3 deep = vec3(0.004,0.012,0.028);",
      " vec3 shal = vec3(0.018,0.085,0.15);",
      " vec3 c = mix(deep, shal, r*0.85);",
      " float d = length(vW.xz);",
      " c *= smoothstep(55.0, 9.0, d)*0.55 + 0.45;",
      " gl_FragColor = vec4(c, 1.0);",
      "}"
    ].join("\n")
  });
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(150, 150, 90, 90), waterMat);
  sea.rotation.x = -Math.PI / 2;
  sea.position.y = -0.62;
  world.add(sea);

  // island base
  (function island() {
    const g = new THREE.CylinderGeometry(7.7, 8.6, 1.65, 10, 1);
    const m = new THREE.Mesh(g, mat(0x070d15, { roughness: 1 }));
    m.position.y = -0.62;
    m.receiveShadow = true;
    world.add(m);
    addEdges(m, 0x1b3a52, 0.35);
    // rocky rim
    for (let i = 0; i < 15; i++) {
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.2;
      const r = 8.05 + Math.random() * 0.4;
      const h = 0.2 + Math.random() * 0.35;
      const rock = new THREE.Mesh(new THREE.ConeGeometry(0.22 + Math.random() * 0.26, h, 5), mat(0x0b121d, { roughness: 1 }));
      rock.position.set(Math.cos(a) * r, -0.62 + h / 2, Math.sin(a) * r);
      rock.rotation.y = Math.random() * 3;
      rock.castShadow = true;
      world.add(rock);
    }
    // plateau
    const p = new THREE.Mesh(new THREE.CircleGeometry(7.55, 10), mat(0x0a1119, { roughness: 1 }));
    p.rotation.x = -Math.PI / 2; p.position.y = 0.02; p.receiveShadow = true;
    world.add(p);
  })();

  // waterline + technical sea grid
  (function waterline() {
    const shore = new THREE.Mesh(new THREE.TorusGeometry(8.28, 0.03, 5, 96),
      new THREE.MeshBasicMaterial({ color: 0x2f8fc4, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    shore.rotation.x = -Math.PI / 2; shore.position.y = -0.5;
    world.add(shore);

    const pts = [];
    [11.5, 15, 19, 23.5, 28].forEach(r => {
      const seg = 96;
      for (let i = 0; i < seg; i++) {
        const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a0) * r, -0.58, Math.sin(a0) * r));
        pts.push(new THREE.Vector3(Math.cos(a1) * r, -0.58, Math.sin(a1) * r));
      }
    });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 9.6, -0.58, Math.sin(a) * 9.6));
      pts.push(new THREE.Vector3(Math.cos(a) * 28, -0.58, Math.sin(a) * 28));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    world.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x1a6a92, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending })));
  })();

  // island halo on the water
  (function halo() {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(34, 34),
      new THREE.MeshBasicMaterial({ map: GLOW, color: 0x2a86b8, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = -0.58;
    world.add(m);
  })();

  // moat ring
  const moatGroup = new THREE.Group();
  (function moat() {
    const moatMat = waterMat.clone();
    moatMat.uniforms = waterUniforms;
    const ring = new THREE.Mesh(new THREE.RingGeometry(6.62, 7.42, 96, 1), moatMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.07;
    moatGroup.add(ring);
    const bank = new THREE.Mesh(new THREE.TorusGeometry(7.46, 0.09, 6, 96), mat(0x1d2b3a));
    bank.rotation.x = -Math.PI / 2; bank.position.y = 0.06;
    moatGroup.add(bank);
    // faint glow line at the water's edge
    const line = new THREE.Mesh(new THREE.TorusGeometry(6.63, 0.012, 5, 96),
      new THREE.MeshBasicMaterial({ color: 0x1f6f9a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending }));
    line.rotation.x = -Math.PI / 2; line.position.y = 0.09;
    moatGroup.add(line);
  })();
  world.add(moatGroup);

  // courtyard
  const court = new THREE.Mesh(new THREE.CircleGeometry(4.18, 8), mat(0x0b131d, { roughness: 1 }));
  court.rotation.x = -Math.PI / 2; court.position.y = 0.05; court.receiveShadow = true;
  world.add(court);

  // ---- wall builder
  function buildWall(radius, height, thickness, color, merlons) {
    const g = new THREE.Group();
    const sides = 8, seg = (Math.PI * 2) / sides, sideLen = 2 * radius * Math.sin(seg / 2);
    const stone = mat(color, { roughness: 0.95 });
    const stone2 = mat(color + 0x030405, { roughness: 0.98 });
    for (let i = 0; i < sides; i++) {
      const a0 = i * seg, a1 = (i + 1) * seg, am = (a0 + a1) / 2;
      const geo = new THREE.BoxGeometry(sideLen * 1.03, height, thickness);
      const side = new THREE.Group();
      side.name = "side-" + i;
      const m = new THREE.Mesh(geo, i % 2 ? stone2 : stone);
      m.position.set(Math.cos(am) * radius * Math.cos(seg / 2), height / 2, Math.sin(am) * radius * Math.cos(seg / 2));
      m.rotation.y = -(am + Math.PI / 2);
      m.castShadow = true; m.receiveShadow = true;
      addEdges(m, 0x2c6d94, 0.22);
      side.add(m);

      const base = new THREE.Mesh(new THREE.BoxGeometry(sideLen * 1.05, 0.22, thickness * 1.18), mat(0x0a1119, { roughness: 1 }));
      base.position.set(Math.cos(am) * radius * Math.cos(seg / 2), 0.11, Math.sin(am) * radius * Math.cos(seg / 2));
      base.rotation.y = -(am + Math.PI / 2);
      side.add(base);

      if (merlons) {
        const tx = -Math.sin(am), tz = Math.cos(am);
        const cx = Math.cos(am) * radius * Math.cos(seg / 2);
        const cz = Math.sin(am) * radius * Math.cos(seg / 2);
        const n = Math.max(3, Math.round(sideLen / 0.62));
        for (let k = 0; k < n; k++) {
          if (k % 2) continue;
          const t = (k / (n - 1) - 0.5) * sideLen * 0.94;
          const mm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, thickness * 0.85), stone);
          mm.position.set(cx + tx * t, height + 0.14, cz + tz * t);
          mm.rotation.y = -(am + Math.PI / 2);
          mm.castShadow = true;
          side.add(mm);
        }
        // walkway lip
        const lip = new THREE.Mesh(new THREE.BoxGeometry(sideLen * 1.02, 0.06, thickness * 1.32), mat(0x101a26));
        lip.position.set(cx, height + 0.03, cz);
        lip.rotation.y = -(am + Math.PI / 2);
        side.add(lip);
      }
      g.add(side);
    }
    return g;
  }

  const wallGroup = buildWall(6.3, 2.0, 0.46, 0x121c28, true);
  world.add(wallGroup);

  const innerGroup = buildWall(4.12, 1.5, 0.36, 0x0f1822, true);
  world.add(innerGroup);

  // ---- towers
  const towersGroup = new THREE.Group();
  (function towers() {
    const stone = mat(0x131d2a);
    const angs = [0, Math.PI / 2, Math.PI, Math.PI * 1.5];
    angs.forEach((a, idx) => {
      if (idx === 1) return; // gate tower built separately
      const x = Math.cos(a) * 6.3, z = Math.sin(a) * 6.3;
      const t = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.7, 3.0, 8), stone);
      body.position.y = 1.5; body.castShadow = true; body.receiveShadow = true;
      addEdges(body, 0x2c6d94, 0.3);
      t.add(body);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 8), mat(0x121d2b));
      cap.position.y = 3.02; t.add(cap);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.74, 0.85, 8), mat(0x0e1723));
      roof.position.y = 3.5; roof.castShadow = true;
      addEdges(roof, 0x2c6d94, 0.3);
      t.add(roof);

      // beacon
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 8), new THREE.MeshBasicMaterial({ color: 0x7fe3ff }));
      b.position.y = 3.96; t.add(b);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0x7fe3ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
      gl.scale.set(0.55, 0.55, 1); gl.position.y = 3.96; t.add(gl);

      t.position.set(x, 0, z);
      towersGroup.add(t);
    });
  })();
  world.add(towersGroup);

  // rotating searchlights
  const searchlights = [];

  // ---- gatehouse (IDS), drawbridge (FW), portcullis (IPS)
  const gateGroup = new THREE.Group();
  const drawbridgeGroup = new THREE.Group();
  const ipsGroup = new THREE.Group();
  const fxGroup = new THREE.Group();
  let bridgePivot, portcullis, fwShield, idsScan;
  const strobes = [];

  (function gatehouse() {
    const stone = mat(0x141f2d);
    const gh = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.05, 1.0), stone);
    gh.position.set(0, 1.025, 6.36); gh.castShadow = true; gh.receiveShadow = true;
    addEdges(gh, 0x2c6d94, 0.3);
    gateGroup.add(gh);

    const cren = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.24, 1.15), mat(0x121d2b));
    cren.position.set(0, 2.17, 6.36);
    gateGroup.add(cren);

    for (let i = -2; i <= 2; i++) {
      const mm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.16), mat(0x121d2b));
      mm.position.set(i * 0.36, 2.42, 6.82);
      gateGroup.add(mm);
    }

    // the arch — the hole the portcullis closes
    const arch = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.15, 0.08), new THREE.MeshBasicMaterial({ color: 0x050a12 }));
    arch.position.set(0, 0.6, 6.87);
    gateGroup.add(arch);

    // lit interior
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.95),
      new THREE.MeshBasicMaterial({ color: 0xffb066, transparent: true, opacity: 0.22 }));
    inner.position.set(0, 0.55, 6.83);
    gateGroup.add(inner);

    // banner
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 5), mat(0x33465e));
    pole.position.set(0.72, 2.95, 6.55);
    gateGroup.add(pole);
    const fc = document.createElement("canvas"); fc.width = 256; fc.height = 168;
    const fx = fc.getContext("2d");
    fx.fillStyle = "#0b1f30"; fx.fillRect(0, 0, 256, 168);
    fx.strokeStyle = "rgba(120,200,255,.55)"; fx.lineWidth = 7; fx.strokeRect(10, 10, 236, 148);
    fx.fillStyle = "#e8f4ff"; fx.font = "600 96px Georgia, serif"; fx.textAlign = "center"; fx.textBaseline = "middle";
    fx.fillText("CR", 128, 88);
    const ftex = new THREE.CanvasTexture(fc); ftex.encoding = THREE.sRGBEncoding;
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.28),
      new THREE.MeshStandardMaterial({ map: ftex, side: THREE.DoubleSide, roughness: 0.9, emissive: 0x0a1a2a, emissiveIntensity: 0.4 }));
    flag.position.set(1.22, 3.06, 6.52);
    flag.name = "banner";
    gateGroup.add(flag);

    // torches
    [-0.78, 0.78].forEach(x => {
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffb066, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
      f.scale.set(0.36, 0.36, 1); f.position.set(x, 1.75, 6.92);
      gateGroup.add(f);
    });

    // IDS inspection bar (in FX group so it never ghosts)
    idsScan = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.045),
      new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    idsScan.position.set(0, 0.9, 6.99);
    fxGroup.add(idsScan);
  })();
  world.add(gateGroup);

  (function drawbridge() {
    bridgePivot = new THREE.Group();
    bridgePivot.position.set(0, 0.15, 6.64);

    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.11, 1.75), mat(0x182534));
    deck.position.set(0, 0, 0.78); deck.receiveShadow = true;
    addEdges(deck, 0x3b5773, 0.4);
    bridgePivot.add(deck);

    for (let i = -1; i <= 1; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.02, 0.1), new THREE.MeshBasicMaterial({ color: 0x3d5470 }));
      plank.position.set(0, 0.06, 0.78 + i * 0.52);
      bridgePivot.add(plank);
    }
    drawbridgeGroup.add(bridgePivot);

    // chains (hidden when the bridge is raised)
    const pts = [];
    [-0.62, 0.62].forEach(x => { pts.push(new THREE.Vector3(x, 2.05, 6.9), new THREE.Vector3(x, 0.28, 8.18)); });
    const cg = new THREE.BufferGeometry().setFromPoints(pts);
    const chains = new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0x486a86, transparent: true, opacity: 0.65 }));
    chains.name = "chains";
    drawbridgeGroup.add(chains);

    // firewall barrier flash
    fwShield = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.0),
      new THREE.MeshBasicMaterial({ color: 0x7fe3ff, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    fwShield.position.set(0, 1.1, 6.98);
    fxGroup.add(fwShield);
  })();
  world.add(drawbridgeGroup);

  (function portcullisBuild() {
    portcullis = new THREE.Group();
    for (let i = -2; i <= 2; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.0, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xc7dcf2 }));
      bar.position.set(i * 0.19, 0.62, 6.93);
      portcullis.add(bar);
    }
    [0.3, 0.9].forEach(y => {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.05),
        new THREE.MeshBasicMaterial({ color: 0xc7dcf2 }));
      h.position.set(0, y, 6.93);
      portcullis.add(h);
    });
    portcullis.position.y = 1.2;
    portcullis.visible = false;
    ipsGroup.add(portcullis);
  })();
  world.add(ipsGroup);

  // SecOps strobes on the towers and gatehouse
  (function secopsStrobes() {
    [[6.3, 4.15, 0], [0, 2.75, 6.5], [-6.3, 4.15, 0], [0, 4.15, -6.3]].forEach(([x, y, z]) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: GLOW, color: 0xff3b4d, transparent: true, opacity: 0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      s.scale.set(1.15, 1.15, 1); s.position.set(x, y, z);
      world.add(s); strobes.push(s);
    });
  })();

  world.add(fxGroup);

  // ---- siege props: breach, garrison, attackers, postern + trap
  const SIEGE = { active: false, busy: false };

  function makeFigure(bodyHex, headHex) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.46, 6),
      new THREE.MeshStandardMaterial({ color: 0x0a1420, emissive: bodyHex, emissiveIntensity: 0.45, roughness: 0.6 }));
    body.position.y = 0.23;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x16222f, emissive: headHex, emissiveIntensity: 0.08, roughness: 0.6 }));
    head.position.y = 0.54;
    g.add(body, head);
    g.scale.set(0.85, 0.85, 0.85);
    return g;
  }

  // breachable outer wall segment (front-left, beside the gate)
  const breachSide = wallGroup.getObjectByName("side-2");
  const breachHome = breachSide ? breachSide.position.y : 0;
  const breachPos = new THREE.Vector3(-2.23, 0.1, 5.4);

  const rubble = new THREE.Group();
  (function makeRubble() {
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 1.9;
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12 + Math.random() * 0.18, 0),
        new THREE.MeshStandardMaterial({ color: 0x1a2634, roughness: 1 }));
      rock.position.set(breachPos.x + Math.cos(a) * r, 0.12 + Math.random() * 0.3, breachPos.z + Math.sin(a) * r);
      rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      rubble.add(rock);
    }
    rubble.visible = false;
    world.add(rubble);
  })();

  // garrison on the wall-walk
  const garrison = [];
  (function makeGarrison() {
    [18, 72, 138, 214, 300].forEach((deg, i) => {
      const g = makeFigure(0x2f6fb8, 0x8fd8ff);
      const a = deg * Math.PI / 180;
      g.position.set(Math.cos(a) * 6.32, 2.02, Math.sin(a) * 6.32);
      g.userData.home = g.position.clone();
      g.userData.a = a;
      world.add(g);
      garrison.push(g);
    });
  })();

  // attackers used in the breach demo
  const attackers = [];
  (function makeAttackers() {
    for (let i = 0; i < 3; i++) {
      const g = makeFigure(0xd92b4a, 0xff9aa8);
      g.visible = false;
      g.userData.offset = i;
      world.add(g);
      attackers.push(g);
    }
  })();

  // the cast: external hacker, insider, internal code
  const siegeCast = { ext: attackers[0], ins: attackers[1], auto: null, labels: {} };
  (function makeCast() {
    [["ext", "EXTERNAL HACKER"], ["ins", "INSIDER"], ["auto", "INTERNAL CODE"]].forEach(([k, text]) => {
      const s = textSprite(text, { color: "#ffd9de", border: "rgba(251,113,133,.5)", scale: 0.0045 });
      s.visible = false;
      world.add(s);
      siegeCast.labels[k] = s;
    });
    const node = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.32),
      new THREE.MeshStandardMaterial({ color: 0x1a2638, emissive: 0xfb7185, emissiveIntensity: 0.8, roughness: 0.4 }));
    box.position.y = 0.16;
    node.add(box);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.16),
      new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.9 }));
    screen.position.set(0, 0.2, 0.17);
    node.add(screen);
    node.visible = false;
    world.add(node);
    siegeCast.auto = node;
  })();

  function showCast(key, x, z) {
    const a = key === "auto" ? siegeCast.auto : siegeCast[key];
    a.visible = true;
    a.position.set(x, key === "auto" ? 0.02 : 0.12, z);
    const l = siegeCast.labels[key];
    l.visible = true;
    l.position.set(x, 1.55, z);
  }

  function hideCast() {
    [siegeCast.ext, siegeCast.ins, siegeCast.auto].forEach(a => { if (a) a.visible = false; });
    Object.values(siegeCast.labels).forEach(l => { l.visible = false; });
  }

  // postern gate + trap on the far side
  const posternPos = new THREE.Vector3(2.5, 0, -6.05);
  const posternGroup = new THREE.Group();
  let trapCage;
  (function makePostern() {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.0),
      new THREE.MeshBasicMaterial({ color: 0x050a12 }));
    door.position.set(posternPos.x * 1.01, 0.5, posternPos.z * 1.01);
    door.lookAt(posternPos.x * 2, 0.5, posternPos.z * 2);
    posternGroup.add(door);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.14, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1a2838, roughness: 0.9 }));
    frame.position.copy(door.position);
    frame.lookAt(posternPos.x * 2, 0.5, posternPos.z * 2);
    frame.position.x *= 1.002; frame.position.z *= 1.002;
    posternGroup.add(frame);

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: 0xffb84a, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    glow.scale.set(1.6, 1.2, 1);
    glow.position.set(posternPos.x * 1.02, 0.7, posternPos.z * 1.02);
    glow.name = "posternGlow";
    posternGroup.add(glow);

    trapCage = new THREE.Group();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.5, 0.035),
        new THREE.MeshBasicMaterial({ color: 0xc7dcf2 }));
      bar.position.set(Math.cos(a) * 0.62, 0.75, Math.sin(a) * 0.62);
      trapCage.add(bar);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 6, 24),
      new THREE.MeshBasicMaterial({ color: 0xc7dcf2 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 1.5;
    trapCage.add(ring);
    trapCage.position.set(posternPos.x * 1.08, 2.0, posternPos.z * 1.08);
    trapCage.visible = false;
    posternGroup.add(trapCage);

    world.add(posternGroup);
  })();

  // a decoy figure for the deception demo
  const decoy = makeFigure(0xffb84a, 0xffe0a0);
  decoy.visible = false;
  world.add(decoy);

  // courtyard rings (technical floor)
  (function floorRings() {
    [[2.0, 0.18], [2.6, 0.12], [3.3, 0.1]].forEach(([r, o]) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.008, 4, 96),
        new THREE.MeshBasicMaterial({ color: 0x2f8fc4, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.071;
      world.add(m);
    });
  })();

  // ---- application blocks (windows)
  const windowsGroup = new THREE.Group();
  (function apps() {
    const angs = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
    angs.forEach((a, i) => {
      const x = Math.cos(a) * 2.95, z = Math.sin(a) * 2.95;
      const h = 0.62 + (i % 2) * 0.22;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.92, h, 0.78), mat(0x101a27));
      b.position.set(x, 0.05 + h / 2, z);
      b.rotation.y = -a;
      b.castShadow = true; b.receiveShadow = true;
      addEdges(b, 0x2f7fb8, 0.32);
      windowsGroup.add(b);

      // lit windows
      for (let k = 0; k < 3; k++) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.12),
          new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0.9 }));
        w.position.set(x + Math.cos(a + 1.57) * (k - 1) * 0.22, 0.05 + h * 0.55, z + Math.sin(a + 1.57) * (k - 1) * 0.22);
        w.rotation.y = -a + Math.PI / 2;
        windowsGroup.add(w);
      }
    });
  })();
  world.add(windowsGroup);

  // ---- stores & well (resilience)
  const stores = new THREE.Group();
  (function makeStores() {
    const timber = mat(0x2a3b50);
    const well = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.29, 0.36, 10), mat(0x1a2634));
    well.position.y = 0.18; stores.add(well);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16),
      new THREE.MeshBasicMaterial({ color: 0x0a2030 }));
    water.rotation.x = -Math.PI / 2; water.position.y = 0.37; stores.add(water);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.06), timber);
    beam.position.y = 0.66; stores.add(beam);
    [-0.26, 0.26].forEach(x => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 0.04), timber);
      post.position.set(x, 0.46, 0); stores.add(post);
    });
    [[0.52, 0.13, 0.16, 0.26], [0.64, 0.11, -0.2, 0.2]].forEach(([x, y, z, s]) => {
      const crate = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(0x1e2b3c));
      crate.position.set(x, y, z); crate.rotation.y = Math.random(); stores.add(crate);
      addEdges(crate, 0x2f7fb8, 0.4);
    });
    stores.position.set(2.5, 0, 0.4);
    world.add(stores);
  })();

  // ---- keep
  const keepGroup = new THREE.Group();
  (function keep() {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.32, 4.85, 8), mat(0x101b28));
    body.position.y = 2.425; body.castShadow = true; body.receiveShadow = true;
    addEdges(body, 0x3a86b0, 0.34);
    keepGroup.add(body);

    // upper rim
    const rimM = new THREE.Mesh(new THREE.TorusGeometry(1.24, 0.07, 8, 8), mat(0x121f2e));
    rimM.rotation.x = Math.PI / 2; rimM.position.y = 4.85;
    keepGroup.add(rimM);

    // buttresses
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.2, 0.26), mat(0x223146));
      b.position.set(Math.cos(a) * 1.16, 1.35, Math.sin(a) * 1.16);
      b.castShadow = true;
      keepGroup.add(b);
    }

    // slits
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.34),
        new THREE.MeshBasicMaterial({ color: 0x8fd8ff, transparent: true, opacity: 0.5 }));
      slit.position.set(Math.cos(a) * 1.27, 3.1, Math.sin(a) * 1.27);
      slit.rotation.y = -a + Math.PI / 2;
      keepGroup.add(slit);
    }

    // doorway
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.78, 0.08), new THREE.MeshBasicMaterial({ color: 0x050a12 }));
    door.position.set(0, 0.5, 1.31);
    keepGroup.add(door);
    const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.62),
      new THREE.MeshBasicMaterial({ color: 0xffb066, transparent: true, opacity: 0.32 }));
    doorGlow.position.set(0, 0.48, 1.315);
    keepGroup.add(doorGlow);

    // ribs
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.6, 0.06), mat(0x121f2e));
      rib.position.set(Math.cos(a) * 1.22, 2.4, Math.sin(a) * 1.22);
      keepGroup.add(rib);
    }

    // machicolation ring
    const mach = new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.24, 0.22, 8), mat(0x101c29));
    mach.position.y = 4.62;
    keepGroup.add(mach);

    // battlements
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const mm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.18), mat(0x18273a));
      mm.position.set(Math.cos(a) * 1.12, 4.98, Math.sin(a) * 1.12);
      mm.rotation.y = -a;
      keepGroup.add(mm);
    }

    // plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.78, 0.16, 8), mat(0x0f1a26));
    plinth.position.y = 0.1; keepGroup.add(plinth);
  })();
  world.add(keepGroup);

  // ---- vault / crown jewels
  const vaultGroup = new THREE.Group();
  let gem, gemLight, gemHalo;
  (function vault() {
    gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0),
      new THREE.MeshStandardMaterial({ color: 0xffd479, emissive: 0xffb020, emissiveIntensity: 1.55, roughness: 0.15, metalness: 0.9 }));
    gem.position.y = 5.35;
    gem.castShadow = true;
    vaultGroup.add(gem);

    gemHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: 0xffc245, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
    gemHalo.scale.set(1.9, 1.9, 1); gemHalo.position.y = 5.35;
    vaultGroup.add(gemHalo);

    gemLight = new THREE.PointLight(0xffb020, 1.7, 11, 2);
    gemLight.position.y = 5.35;
    vaultGroup.add(gemLight);

    // orbiting shards
    for (let i = 0; i < 3; i++) {
      const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0),
        new THREE.MeshBasicMaterial({ color: 0xffd479, transparent: true, opacity: 0.9 }));
      sh.userData.a = i * Math.PI * 2 / 3;
      sh.userData.r = 1.05;
      sh.position.y = 5.35;
      sh.name = "shard" + i;
      vaultGroup.add(sh);
    }

    // beacon: soft vertical glow above the jewels
    const beam = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: 0xffb84a, transparent: true, opacity: 0.32,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    beam.scale.set(1.0, 4.4, 1);
    beam.position.y = 8.2;
    vaultGroup.add(beam);

    // base glow ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.02, 6, 48),
      new THREE.MeshBasicMaterial({ color: 0xffc245, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 4.95;
    vaultGroup.add(ring);
  })();
  world.add(vaultGroup);

  // banners
  (function banners() {
    [[-0.4, 6.9], [0.4, 6.9]].forEach(([x, z]) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 5), mat(0x33465e));
      pole.position.set(x, 0.55, z);
      world.add(pole);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x1d4f78, side: THREE.DoubleSide, roughness: 0.9, emissive: 0x0a2338, emissiveIntensity: 0.5 }));
      flag.position.set(x + 0.18, 0.86, z);
      world.add(flag);
    });
  })();

  // ground mist
  (function mist() {
    const m = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({
        map: GLOW, color: 0x2a6a96, transparent: true, opacity: 0.07,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      }));
      s.scale.set(9, 5, 1);
      s.position.set(Math.cos(a) * (5 + Math.random() * 3), 0.25 + Math.random() * 0.3, Math.sin(a) * (5 + Math.random() * 3));
      m.add(s);
    }
    scene.add(m);
    scene.userData.mist = m;
  })();

  // drifting motes
  (function motes() {
    const n = 220, pos = new Float32Array(n * 3), spd = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 2 + Math.random() * 9;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.random() * 8;
      pos[i * 3 + 2] = Math.sin(a) * r;
      spd.push(0.06 + Math.random() * 0.16);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({
      color: 0x8fd8ff, size: 0.045, transparent: true, opacity: 0.45,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
    }));
    scene.add(p);
    scene.userData.motes = { p, spd, pos };
  })();

  // ---------------------------------------------------------- lens overlays
  const lensGroups = {
    insider: new THREE.Group(),
    governance: new THREE.Group(),
    compliance: new THREE.Group(),
    insurance: new THREE.Group(),
    risk: new THREE.Group(),
    lifelines: new THREE.Group(),
    channels: new THREE.Group(),
    track: new THREE.Group()
  };
  Object.values(lensGroups).forEach(g => { g.visible = false; world.add(g); });

  // lifelines — the pipes and roads that keep the castle alive
  const lifelinePipes = {};
  (function buildLifelines() {
    const g = lensGroups.lifelines;
    const defs = [
      { id: "internet", r: 0.34, pts: [[0, 0.25, 21], [0, 0.3, 14], [0, 0.35, 9.5], [0, 0.4, 7.2]] },
      { id: "power", r: 0.14, pts: [[-19, 0.2, 1], [-12, 0.25, 2], [-6, 0.3, 3], [-3.2, 0.35, 4.2]] },
      { id: "water", r: 0.16, pts: [[16, 0.2, 8], [10, 0.25, 6.4], [5.6, 0.3, 4.6], [3.2, 0.35, 3.6]] },
      { id: "supplies", r: 0, pts: [[11, 0.15, 14], [6.5, 0.18, 10.5], [2.6, 0.22, 7.8], [0.6, 0.3, 6.4]] }
    ];

    defs.forEach(d => {
      const L = LIFELINES[d.id];
      const curve = new THREE.CatmullRomCurve3(d.pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
      const mats = [];

      if (d.id === "supplies") {
        const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(60));
        const line = new THREE.Line(geo, new THREE.LineDashedMaterial({
          color: L.color, dashSize: 0.4, gapSize: 0.28, transparent: true, opacity: 0.85
        }));
        line.computeLineDistances();
        line.userData.partId = "lifeline.supplies";
        g.add(line);
        [0.18, 0.42, 0.66, 0.88].forEach((t, i) => {
          const crate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.22),
            new THREE.MeshStandardMaterial({ color: 0x8a6a3a, emissive: 0x3a2a12, emissiveIntensity: 0.6, roughness: 0.8 }));
          crate.position.copy(curve.getPoint(t)).add(new THREE.Vector3(i % 2 ? 0.2 : -0.2, 0.12, 0));
          g.add(crate);
        });
      } else {
        const tubeMat = new THREE.MeshStandardMaterial({
          color: 0x0b1a26, emissive: L.color, emissiveIntensity: 0.22,
          roughness: 0.35, metalness: 0.7, transparent: true, opacity: 0.96
        });
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, d.r, 12, false), tubeMat);
        tube.userData.partId = "lifeline." + d.id;
        g.add(tube);
        mats.push(tubeMat);

        const coreMat = new THREE.MeshBasicMaterial({
          color: L.color, transparent: true, opacity: d.id === "internet" ? 0.5 : 0.4,
          blending: THREE.AdditiveBlending, depthWrite: false
        });
        const core = new THREE.Mesh(new THREE.TubeGeometry(curve, 72, d.r * 0.38, 8, false), coreMat);
        g.add(core);
        mats.push(coreMat);
      }

      const label = textSprite(L.tag.toUpperCase(), { color: "#e8f1fb", border: "rgba(120,170,220,.35)", scale: 0.005 });
      const lp = d.id === "water" ? 0.62 : d.id === "internet" ? 0.42 : 0.5;
      label.position.copy(curve.getPoint(lp)).add(new THREE.Vector3(0, 0.9, 0));
      g.add(label);

      const dots = [];
      for (let i = 0; i < 3; i++) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6),
          new THREE.MeshBasicMaterial({ color: L.color }));
        g.add(dot);
        dots.push({ mesh: dot, off: i / 3 });
      }
      lifelinePipes[d.id] = { curve, dots, mats };
    });
  })();

  function lifelineFocus(id) {
    const d = LIFELINES[id];
    if (!d) return;
    flyTo(d.cam, d.target, 1100);
    setStatus(d.tag + " — " + d.carries, "#38bdf8");
    log("lifeline", "LIFELINE — " + d.tag + ": " + d.carries, "ok");
    const p = lifelinePipes[id];
    if (p) {
      p.mats.forEach(m => {
        const orig = m.emissiveIntensity;
        m.emissiveIntensity = 2.6;
        setTimeout(() => { m.emissiveIntensity = orig; }, 1200);
      });
    }
  }

  // channels — phones, fax, cloud, data centre, wireless
  const channelObjs = {};
  function addChannelLabel(g, text, x, y, z, border) {
    const t = textSprite(text, { color: "#e8f1fb", border, scale: 0.0045 });
    t.position.set(x, y, z);
    g.add(t);
  }
  (function buildChannels() {
    const g = lensGroups.channels;
    const metal = new THREE.MeshStandardMaterial({ color: 0x8fa3b8, metalness: 0.6, roughness: 0.4 });
    const dash = (a, b, color) => {
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([a, b]),
        new THREE.LineDashedMaterial({ color, dashSize: 0.3, gapSize: 0.22, transparent: true, opacity: 0.65 })
      );
      line.computeLineDistances();
      return line;
    };

    // phones — pole and line
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.8, 8), metal);
    pole.position.set(-11, 1.4, 10); pole.userData.partId = "channel.phones"; g.add(pole);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.06), metal);
    cross.position.set(-11, 2.7, 10); g.add(cross);
    g.add(dash(new THREE.Vector3(-11, 2.65, 10), new THREE.Vector3(3.4, 1.0, 6.6), 0xfbbf24));
    addChannelLabel(g, "PHONES", -11, 3.35, 10, "rgba(251,191,36,.4)");

    // fax — a box and a sheet
    const faxMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, metalness: 0.2, roughness: 0.7 });
    const fax = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.7), faxMat);
    fax.position.set(-6.5, 0.25, 8.5); fax.userData.partId = "channel.fax"; g.add(fax);
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66),
      new THREE.MeshStandardMaterial({ color: 0xe8eef5, emissive: 0x9fb3c8, emissiveIntensity: 0.25, side: THREE.DoubleSide }));
    sheet.position.set(-6.5, 0.58, 8.5); sheet.rotation.x = -Math.PI / 2; g.add(sheet);
    g.add(dash(new THREE.Vector3(-6.5, 0.5, 8.5), new THREE.Vector3(-2.0, 1.0, 6.8), 0xfbbf24));
    addChannelLabel(g, "FAX", -6.5, 1.35, 8.5, "rgba(251,191,36,.4)");

    // cloud — a soft cluster above the keep
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xdfe9f5, emissive: 0x8fb8d8, emissiveIntensity: 0.55, transparent: true, opacity: 0.65, roughness: 0.85 });
    [[0, 0, 0, 1.0], [-0.9, -0.15, 0.1, 0.7], [0.9, -0.1, -0.1, 0.75], [0.1, 0.35, 0.1, 0.65]].forEach(([x, y, z, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat);
      m.position.set(x, y, z);
      const c = new THREE.Group(); c.add(m); c.position.set(0, 7.6, -5);
      if (!g.getObjectByName("cloud-part")) { c.name = "cloud-part"; c.userData.partId = "channel.cloud"; }
      g.add(c);
    });
    g.add(dash(new THREE.Vector3(0, 7.0, -5), new THREE.Vector3(0, 5.6, 0), 0x7dd3fc));
    g.add(dash(new THREE.Vector3(0, 7.0, -5), new THREE.Vector3(2.0, 1.2, -2.0), 0x7dd3fc));
    addChannelLabel(g, "CLOUD", 0, 9.0, -5, "rgba(125,211,252,.4)");

    // data centre — a rack
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.6, 0.8),
      new THREE.MeshStandardMaterial({ color: 0x18283a, metalness: 0.5, roughness: 0.5 }));
    rack.position.set(2.8, 0.8, 2.0); rack.userData.partId = "channel.datacentre"; g.add(rack);
    for (let i = 0; i < 3; i++) {
      const slot = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.08),
        new THREE.MeshBasicMaterial({ color: i === 1 ? 0x34d399 : 0x38bdf8, transparent: true, opacity: 0.85 }));
      slot.position.set(2.8, 0.55 + i * 0.35, 2.41); g.add(slot);
    }
    g.add(dash(new THREE.Vector3(2.8, 1.6, 2.0), new THREE.Vector3(0.6, 1.2, 0), 0x38bdf8));
    addChannelLabel(g, "DATA CENTRE", 2.8, 3.0, 2.0, "rgba(56,189,248,.4)");

    // bluetooth — rings and a handset
    [0.5, 1.0, 1.5].forEach(r => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 4, 48),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(-1.5, 0.12, 6.4); g.add(ring);
    });
    const handset = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.4, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x0f1b28, emissive: 0x38bdf8, emissiveIntensity: 0.5, roughness: 0.5 }));
    handset.position.set(-1.5, 0.55, 6.4); handset.rotation.x = -0.3; handset.userData.partId = "channel.bluetooth"; g.add(handset);
    addChannelLabel(g, "BLUETOOTH", -1.5, 1.5, 6.4, "rgba(125,211,252,.4)");

    channelObjs.phones = new THREE.Vector3(-11, 2.2, 10);
    channelObjs.fax = new THREE.Vector3(-6.5, 0.8, 8.5);
    channelObjs.cloud = new THREE.Vector3(0, 7.5, -5);
    channelObjs.datacentre = new THREE.Vector3(2.8, 1.3, 2.0);
    channelObjs.bluetooth = new THREE.Vector3(-1.5, 0.6, 6.4);
  })();

  function channelFocus(id) {
    const d = CHANNELS[id];
    if (!d) return;
    flyTo(d.cam, d.target, 1100);
    setStatus(d.tag + " — " + d.carries, "#38bdf8");
    log("channel", "CHANNEL — " + d.tag + ": " + d.carries, "ok");
    const p = channelObjs[id];
    if (p) burst(p, 0x38bdf8, 1.1);
  }

  const DEAL_LABELS = {
    "aerospace-manufacturer": "Aerospace manufacturer", "global-investment-bank": "Global investment bank",
    "uk-high-street-bank": "UK high-street bank", "global-law-firm": "Global law firm",
    "transit-identity": "Transit operator", "transit-risk": "Transit operator",
    "storage-manufacturer": "Storage manufacturer", "investment-bank-cpe": "Investment bank",
    "european-bank-cpe": "European bank", "philippine-bank-pci": "Philippine bank",
    "ecommerce-platform": "E-commerce platform", "global-airline": "Global airline",
    "interdealer-broker": "Interdealer broker", "email-security-portfolio": "Email-security portfolio",
    "global-bank-ddos": "Global bank", "electronics-dlp": "Electronics group",
    "luxury-hotel-group": "Luxury hotel group", "european-bank-outsourcing": "European bank",
    "hotel-group-pss": "Hotel group", "sportswear-mss": "Sportswear brand",
    "utility-security": "Hong Kong utility", "airline-account": "Global airline",
    "aerospace-2003": "Aerospace manufacturer", "aerospace-2004": "Aerospace manufacturer",
    "uk-bank-2006": "UK bank", "global-enterprise-2006": "Global enterprise",
    "utility-asoc": "Hong Kong utility", "airline-renewal": "Global airline",
    "partner-campaigns": "Security partners"
  };

  function dealShort(d) {
    return DEAL_LABELS[d.id] || d.client.replace(/^(A|An) /, "");
  }

  // deal markers — the sales history pinned to the rings
  const dealMarkerEls = {};
  const dealHitMeshes = [];
  const dealRay = new THREE.Raycaster();
  const dealPointer = new THREE.Vector2();
  (function buildDealMarkers() {
    const g = lensGroups.track;
    DEALS.forEach((d, i) => {
      const L = LAYERS[d.layers[0]];
      const a = V(L.anchor);
      const m = new THREE.Group();
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0),
        new THREE.MeshStandardMaterial({ color: 0xffd479, emissive: 0xffb020, emissiveIntensity: 1.1, roughness: 0.4 }));
      m.add(gem);
      const label = textSprite(String(d.year), { color: "#ffe6b8", border: "rgba(251,191,36,.45)", scale: 0.0036 });
      label.position.y = 0.42;
      label.visible = false;
      m.add(label);
      const clabel = textSprite(dealShort(d), { color: "#e0f6ff", border: "rgba(56,189,248,.5)", scale: 0.0032 });
      clabel.position.y = 0.62;
      clabel.visible = false;
      m.add(clabel);
      m.userData.label = label;
      m.userData.clabel = clabel;
      m.userData.gem = gem;
      const hit = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      hit.userData.dealId = d.id;
      m.add(hit);
      dealHitMeshes.push(hit);
      m.position.set(
        a.x + ((i % 3) - 1) * 0.32,
        a.y + 0.35 + Math.floor(i / 3) * 0.2,
        a.z + (i % 2 ? 0.28 : -0.28)
      );
      m.scale.setScalar(0.65);
      g.add(m);
      dealMarkerEls[d.id] = m;
    });
  })();

  function renderDealLabels() {
    const host = $("#dealLabels");
    if (!host) return;
    const on = CHAPTERS[state.chapter].lens === "track" && state.dealLabels && state.trackTab === "deals";
    host.style.display = on ? "block" : "none";
    if (!on) { host.innerHTML = ""; return; }
    const list = DEALS.filter(dealMatches);
    host.innerHTML = list.map(d =>
      '<button class="deal-label' + (d.id === state.deal ? " on" : "") + '" data-deal="' + d.id + '">' +
      '<b>' + dealShort(d) + '</b><i>· ' + d.year + '</i></button>'
    ).join("");
    host.querySelectorAll(".deal-label").forEach(b => {
      b.addEventListener("click", () => {
        state.deal = b.dataset.deal;
        renderBrief(CHAPTERS[state.chapter]);
        renderConsole();
        focusDeal(b.dataset.deal, true);
      });
    });
    positionDealLabels();
  }

  function positionDealLabels() {
    const host = $("#dealLabels");
    if (!host || host.style.display === "none") return;
    const w = innerWidth, h = innerHeight;
    const items = [];
    host.querySelectorAll(".deal-label").forEach(el => {
      const m = dealMarkerEls[el.dataset.deal];
      if (!m || !m.visible) { el.style.display = "none"; return; }
      const p = new THREE.Vector3();
      m.getWorldPosition(p);
      p.project(camera);
      if (p.z > 1) { el.style.display = "none"; return; }
      el.style.display = "block";
      const x = (p.x * 0.5 + 0.5) * w;
      const y = (-p.y * 0.5 + 0.5) * h;
      items.push({ el: el, x: x, y: y, w: el.offsetWidth, h: el.offsetHeight });
    });
    items.sort((a, b) => a.y - b.y);
    let lastY = -999;
    items.forEach(it => {
      let y = Math.max(it.y, lastY + it.h + 2);
      y = Math.min(h - it.h - 8, Math.max(8, y));
      let x = it.x + 12;
      if (x + it.w > w - 8) x = it.x - it.w - 12;
      x = Math.max(8, Math.min(w - it.w - 8, x));
      it.el.style.left = x + "px";
      it.el.style.top = y + "px";
      lastY = y;
    });
  }

  function raycastDeal(e) {
    const r = renderer.domElement.getBoundingClientRect();
    dealPointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    dealPointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    dealRay.setFromCamera(dealPointer, camera);
    const hits = dealRay.intersectObjects(dealHitMeshes, false);
    for (const h of hits) {
      let o = h.object, vis = true;
      while (o) { if (!o.visible) { vis = false; break; } o = o.parent; }
      if (vis) return h.object.userData.dealId;
    }
    return null;
  }

  let dealDown = null;
  renderer.domElement.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    dealDown = { x: e.clientX, y: e.clientY, t: Date.now() };
  });
  renderer.domElement.addEventListener("pointerup", e => {
    if (!dealDown || e.button !== 0) return;
    const moved = Math.hypot(e.clientX - dealDown.x, e.clientY - dealDown.y);
    const quick = Date.now() - dealDown.t < 500;
    dealDown = null;
    if (moved > 7 || !quick) return;
    if (CHAPTERS[state.chapter].lens !== "track") return;
    const id = raycastDeal(e);
    if (!id) return;
    state.deal = id;
    renderBrief(CHAPTERS[state.chapter]);
    renderConsole();
    focusDeal(id, true);
  });
  renderer.domElement.addEventListener("pointermove", e => {
    if (CHAPTERS[state.chapter].lens !== "track") return;
    renderer.domElement.style.cursor = raycastDeal(e) ? "pointer" : "";
  });



  function dealInEra(d) {
    const e = DEAL_ERAS.find(x => x.id === state.dealEra) || DEAL_ERAS[0];
    return d.year >= e.from && d.year <= e.to;
  }

  function focusDeal(id, wide) {
    const d = DEALS.find(x => x.id === id);
    if (!d) return false;
    state.deal = id;
    const ti = CHAPTERS.findIndex(c => c.id === "track");
    if (state.chapter !== ti) {
      setChapter(ti);
      setTimeout(() => focusDeal(id), 750);
      return true;
    }
    const primary = LAYERS[d.layers[0]];
    const a = V(primary.anchor);
    if (wide) flyTo(camFit(CHAPTERS[state.chapter].camera), CHAPTERS[state.chapter].target, 1000);
    else flyTo([a.x + 6.5, a.y + 4.6, a.z + 8.5], [a.x, a.y + 0.5, a.z], 1000);
    d.layers.forEach(l => flashLayer(l));
    burst(a, 0x38bdf8, 1.4);
    updateDealPins();
    setStatus("DEAL · " + d.client + " — " + d.value, "#38bdf8");
    log("deal", "DEAL — " + d.client + " · " + d.service, "ok");
    renderBrief(CHAPTERS[state.chapter]);
    renderConsole();
    return true;
  }

  function updateDealPins() {
    if (!lensGroups.track.visible) return;
    const yr = state.dealYear;
    Object.entries(dealMarkerEls).forEach(([id, m]) => {
      const d = DEALS.find(x => x.id === id);
      if (!d) return;
      const inYear = !yr || d.year === yr;
      const sel = id === state.deal;
      m.visible = inYear;
      if (!inYear) return;
      m.scale.setScalar(sel ? 1.55 : (yr ? 0.95 : 0.65));
      m.userData.label.visible = sel && !yr && !state.dealLabels;
      m.userData.clabel.visible = sel && !state.dealLabels;
      m.userData.gem.material.emissiveIntensity = sel ? 2.2 : (yr ? 1.1 : 0.7);
    });
  }

  // insider — red interior zone, lit ward, per-scenario focus
  let wardPool, wardRing, zoneRing, zonePool, zoneLight, zoneLine, wardLight;
  const INSIDER_ZONES = {
    insider_hr:        { x: 1.9, y: 0.16, z: -1.9, s: 1.25 },
    insider_bribe:     { x: 0, y: 0.22, z: 6.55, s: 1.1 },
    insider_wages:     { x: 0, y: 0.18, z: 0.2, s: 1.55 },
    insider_negligent: { x: 2.2, y: 0.16, z: -2.0, s: 1.2 },
    insider_leaver:    { x: 0.2, y: 0.22, z: 5.4, s: 1.6 }
  };

  (function insiderLens() {
    const g = lensGroups.insider;

    wardPool = new THREE.Mesh(new THREE.CircleGeometry(4.05, 64),
      new THREE.MeshBasicMaterial({ color: 0xff3d4e, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }));
    wardPool.rotation.x = -Math.PI / 2; wardPool.position.y = 0.055;
    g.add(wardPool);

    wardRing = new THREE.Mesh(new THREE.TorusGeometry(4.05, 0.028, 6, 96),
      new THREE.MeshBasicMaterial({ color: 0xff3d4e, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
    wardRing.rotation.x = -Math.PI / 2; wardRing.position.y = 0.08;
    g.add(wardRing);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.02, 6, 96),
      new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.09;
    g.add(ring);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      const pip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xff8fa0, transparent: true, opacity: 0.8 }));
      pip.position.set(Math.cos(a) * 3.35, 0.12, Math.sin(a) * 3.35);
      g.add(pip);
    }

    zoneRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 48),
      new THREE.MeshBasicMaterial({ color: 0xff5a66, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
    zoneRing.rotation.x = -Math.PI / 2; zoneRing.position.set(1.9, 0.16, -1.9);
    g.add(zoneRing);

    zonePool = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40),
      new THREE.MeshBasicMaterial({ color: 0xff3d4e, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }));
    zonePool.rotation.x = -Math.PI / 2; zonePool.position.set(1.9, 0.17, -1.9);
    g.add(zonePool);

    zoneLight = new THREE.PointLight(0xff5a66, 1.7, 6.5, 2);
    zoneLight.position.set(1.9, 1.4, -1.9);
    g.add(zoneLight);

    wardLight = new THREE.PointLight(0xffc7a0, 1.5, 13, 2);
    wardLight.position.set(0, 4.8, 0.8);
    g.add(wardLight);

    const lg = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 1.1, 0.5), new THREE.Vector3(0, 1.0, 6.5)
    ]);
    zoneLine = new THREE.Line(lg, new THREE.LineBasicMaterial({
      color: 0xff5a66, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending
    }));
    zoneLine.visible = false;
    g.add(zoneLine);
  })();

  function insiderZone(id) {
    const z = INSIDER_ZONES[id] || INSIDER_ZONES.insider_hr;
    if (!zoneRing) return;
    zoneRing.position.set(z.x, z.y, z.z);
    zoneRing.scale.setScalar(z.s);
    zonePool.position.set(z.x, z.y + 0.005, z.z);
    zonePool.scale.setScalar(z.s);
    zoneLight.position.set(z.x, 1.5, z.z);
    zoneLine.visible = id === "insider_leaver";
  }

  // governance
  (function governance() {
    const roles = [
      { t: "BOARD", a: -0.9, y: 3.35 },
      { t: "RISK COMMITTEE", a: 0.35, y: 2.75 },
      { t: "CISO", a: 1.65, y: 3.55 },
      { t: "INTERNAL AUDIT", a: 2.9, y: 2.85 },
      { t: "REGULATOR", a: 3.55, y: 2.55 }
    ];
    roles.forEach(r => {
      const x = Math.cos(r.a) * 3.95, z = Math.sin(r.a) * 3.95;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x0e2233, emissive: 0x0e7490, emissiveIntensity: 1.1, roughness: 0.4, metalness: 0.4 }));
      slab.position.set(x, r.y, z);
      slab.lookAt(0, r.y, 0);
      lensGroups.governance.add(slab);
      addEdges(slab, 0x67e8f9, 0.8);

      const s = textSprite(r.t, { color: "#a5f3fc", border: "rgba(103,232,249,0.45)", scale: 0.0042 });
      s.position.set(x, r.y + 0.6, z);
      lensGroups.governance.add(s);

      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, r.y, z), new THREE.Vector3(0, 3.2, 0)]);
      lensGroups.governance.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.22 })));
    });
    // accountability ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.95, 0.015, 6, 96),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 3.0;
    lensGroups.governance.add(ring);
  })();

  // compliance
  (function compliance() {
    const fw = [
      { t: "ISO 27001", a: 0.35 }, { t: "SOC 2", a: 1.25 }, { t: "NIST CSF", a: 2.2 },
      { t: "PCI DSS", a: 3.2 }, { t: "GDPR", a: 5.25 }
    ];
    fw.forEach(f => {
      const x = Math.cos(f.a) * 5.35, z = Math.sin(f.a) * 5.35;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.9),
        new THREE.MeshStandardMaterial({ color: 0x08211c, emissive: 0x047857, emissiveIntensity: 0.55, roughness: 0.6 }));
      plate.position.set(x, 1.55, z);
      plate.rotation.y = -f.a;
      lensGroups.compliance.add(plate);
      const s = textSprite(f.t, { color: "#a7f3d0", border: "rgba(52,211,153,0.45)", scale: 0.0046 });
      s.position.set(x, 2.1, z);
      lensGroups.compliance.add(s);
    });
    // audit scan rings
    [0.55, 1.15, 1.75].forEach((y, i) => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(6.55, 0.016, 4, 120),
        new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending }));
      r.rotation.x = -Math.PI / 2; r.position.y = y;
      r.userData.spin = i % 2 ? -0.08 : 0.12;
      lensGroups.compliance.add(r);
      searchlights.push(r);
    });
  })();

  // insurance
  (function insurance() {
    const domeMat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false,
      uniforms: { uColor: { value: new THREE.Color(0x34d399) }, uTime: { value: 0 } },
      vertexShader: [
        "varying vec2 vUv; varying vec3 vN; varying vec3 vV;",
        "void main(){ vUv = uv; vec4 wp = modelMatrix*vec4(position,1.0);",
        " vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - wp.xyz);",
        " gl_Position = projectionMatrix*viewMatrix*wp; }"
      ].join("\n"),
      fragmentShader: [
        "uniform vec3 uColor; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;",
        "void main(){",
        " float lat = step(0.97, fract(vUv.y*14.0));",
        " float lon = step(0.978, fract(vUv.x*26.0));",
        " float line = max(lat, lon);",
        " float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);",
        " float a = line*0.09 + fres*0.08;",
        " gl_FragColor = vec4(uColor, a);",
        "}"
      ].join("\n")
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(10.6, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
    dome.position.y = -0.1;
    lensGroups.insurance.add(dome);
    lensGroups.insurance.userData.domeMat = domeMat;

    // exclusions
    [[0.65, 0.45], [2.4, 0.62], [3.7, 0.34], [5.1, 0.58]].forEach(([a, p]) => {
      const phi = Math.acos(1 - p);
      const r = 10.6;
      const x = Math.sin(phi) * Math.cos(a) * r;
      const z = Math.sin(phi) * Math.sin(a) * r;
      const y = Math.cos(phi) * r - 0.1;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24),
        new THREE.MeshBasicMaterial({ color: 0x04070d, transparent: true, opacity: 0.94, side: THREE.DoubleSide, depthWrite: false }));
      hole.position.set(x, y, z);
      hole.lookAt(x * 2, y * 2, z * 2);
      lensGroups.insurance.add(hole);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.69, 32),
        new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      ring.position.copy(hole.position); ring.lookAt(x * 2, y * 2, z * 2);
      lensGroups.insurance.add(ring);
    });

    // policy limit band
    const band = new THREE.Mesh(new THREE.TorusGeometry(10.6, 0.02, 4, 160),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending }));
    band.rotation.x = -Math.PI / 2; band.position.y = 0.02;
    lensGroups.insurance.add(band);

    const lim = textSprite("POLICY LIMIT", { color: "#a7f3d0", border: "rgba(52,211,153,0.45)", scale: 0.0038 });
    lim.position.set(-6.6, 6.6, 6.2);
    lensGroups.insurance.add(lim);

    // deductible post
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    post.position.set(0, 0.75, 8.35);
    lensGroups.insurance.add(post);
    const ded = textSprite("DEDUCTIBLE", { color: "#fde68a", border: "rgba(251,191,36,0.5)", scale: 0.0038 });
    ded.position.set(0, 1.5, 8.35);
    lensGroups.insurance.add(ded);
  })();

  // risk
  (function risk() {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.03, 6, 64),
      new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = 4.6;
    lensGroups.risk.add(halo);
    lensGroups.risk.userData.halo = halo;

    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(2.1 + i * 0.55, 0.012, 4, 64),
        new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.3 - i * 0.06, blending: THREE.AdditiveBlending }));
      r.rotation.x = -Math.PI / 2; r.position.y = 4.6;
      r.userData.spin = 0.2 + i * 0.1;
      lensGroups.risk.add(r);
      searchlights.push(r);
    }
  })();

  function nistHighlight(id) {
    const d = NIST[id] || NIST[NIST_IDS[0]];
    (d.layers || []).forEach(l => {
      if (!layerGroup[l]) return;
      flashLayer(l);
      burst(V(LAYERS[l].anchor), 0x818cf8, 0.9);
    });
    if (id === "respond") secOpsResponse();
    if (id === "recover") burst(new THREE.Vector3(2.5, 0.3, 0.4), 0x34d399, 1.5);
    setStatus("NIST · " + d.tag, "#818cf8");
    log("nist", d.tag.toUpperCase() + " — " + d.asks, "");
    updateNistBar();
  }

  function updateNistBar() {
    const bar = $("#nistBar");
    if (!bar) return;
    const on = CHAPTERS[state.chapter] && CHAPTERS[state.chapter].lens === "nist";
    bar.classList.toggle("on", !!on);
    bar.querySelectorAll("button").forEach(b => {
      const on = b.dataset.nist === state.nist;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  // Zero Trust — the visible verification layer
  const ztGroup = new THREE.Group();
  let ztDome, ztWire;
  (function zeroTrustVisual() {
    const C = 0x38bdf8;
    ztDome = new THREE.Mesh(
      new THREE.SphereGeometry(4.02, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: C, transparent: true, opacity: 0.045, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ztDome.position.y = 0.05;
    ztGroup.add(ztDome);

    ztWire = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.SphereGeometry(4.02, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2)),
      new THREE.LineBasicMaterial({ color: C, transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ztWire.position.y = 0.05;
    ztGroup.add(ztWire);

    [1.35, 2.15, 2.95, 3.75].forEach(r => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 4, 80),
        new THREE.MeshBasicMaterial({ color: C, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.07;
      ztGroup.add(ring);
    });

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const geo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(Math.cos(a) * 1.1, 0.07, Math.sin(a) * 1.1),
        new THREE.Vector3(Math.cos(a) * 3.92, 0.07, Math.sin(a) * 3.92)
      ]);
      ztGroup.add(new THREE.Line(geo, new THREE.LineBasicMaterial({
        color: C, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending
      })));
    }

    [[0, 5.85], [0, 2.6], [0, 0.9], [2.4, 2.4]].forEach(([x, z]) => {
      const pad = new THREE.Mesh(new THREE.CircleGeometry(0.2, 18),
        new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
      pad.rotation.x = -Math.PI / 2; pad.position.set(x, 0.1, z);
      ztGroup.add(pad);
    });

    ztGroup.visible = false;
    world.add(ztGroup);
  })();

  function setZeroTrust(on) {
    state.zt = on;
    if (on) { const br = $("#breach"); if (br) br.classList.remove("show"); }
    const cb = $("#zt");
    if (cb) cb.checked = on;
    ztGroup.visible = on;

    log("control", on
      ? "Zero Trust on — every request re-verified, even inside the walls"
      : "Zero Trust off — the castle trusts anyone already inside", on ? "ok" : "warn");

    Object.keys(layerGroup).forEach(id => {
      layerGroup[id].traverse(o => {
        if (o.isMesh && o.material && "transparent" in o.material) {
          o.material.transparent = on && (id === "wall" || id === "inner");
          if (on && (id === "wall" || id === "inner")) o.material.opacity = 0.55;
          else o.material.opacity = 1;
          o.material.needsUpdate = true;
        }
      });
    });

    setStatus(on ? "Zero Trust — verify every request" : "Systems nominal", on ? "#38bdf8" : "#34d399");
    if (on) state.ztStep = Math.max(state.ztStep, 2);
    else state.ztStep = Math.min(state.ztStep, 1);
    updateNextStep();
  }

  let focusId = null;
  const ghostSaved = new Map();

  const focusMarker = new THREE.Group();
  (function makeFocusMarker() {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.05, 8, 64),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    focusMarker.add(ring);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: 0x38bdf8, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.scale.set(3.2, 3.2, 1);
    focusMarker.add(halo);
    focusMarker.visible = false;
    world.add(focusMarker);
  })();

  function clearFocus() {
    if (!focusId) return;
    ghostSaved.forEach((v, mat) => {
      mat.opacity = v.opacity;
      mat.transparent = v.transparent;
      mat.depthWrite = v.depthWrite;
      if (v.emissiveIntensity !== undefined) mat.emissiveIntensity = v.emissiveIntensity;
      mat.needsUpdate = true;
    });
    ghostSaved.clear();
    focusId = null;
    focusMarker.visible = false;
    document.querySelectorAll(".hotspot.dim").forEach(el => el.classList.remove("dim"));
    document.querySelectorAll(".layer-chip.dim").forEach(el => el.classList.remove("dim"));
  }

  function applyGhost(keep) {
    clearFocus();
    const keepMats = new Set();
    layerGroup[keep].traverse(o => { if (o.material) keepMats.add(o.material); });

    Object.keys(layerGroup).forEach(id => {
      if (id === keep) return;
      layerGroup[id].traverse(o => {
        if (!o.material || keepMats.has(o.material)) return;
        const mat = o.material;
        if (!ghostSaved.has(mat)) {
          ghostSaved.set(mat, {
            opacity: mat.opacity,
            transparent: mat.transparent,
            depthWrite: mat.depthWrite,
            emissiveIntensity: mat.emissiveIntensity
          });
        }
        const additive = mat.blending === THREE.AdditiveBlending;
        mat.transparent = true;
        mat.opacity = mat.isSpriteMaterial ? 0.02 : additive ? 0.04 : 0.22;
        mat.depthWrite = false;
        if (mat.emissiveIntensity !== undefined) mat.emissiveIntensity *= 0.02;
        mat.needsUpdate = true;
      });
    });

    focusMarker.position.copy(V(LAYERS[keep].anchor)).add(new THREE.Vector3(0, 0.12, 0));
    focusMarker.visible = true;
    Object.entries(hotspotEls).forEach(([id, el]) => el.classList.toggle("dim", id !== keep));
    document.querySelectorAll("#layerHost .layer-chip").forEach(el => el.classList.toggle("dim", el.dataset.layer !== keep));
    focusId = keep;
  }

  function focusLayer(id) {
    const L = LAYERS[id];
    if (!L) return;
    const a = V(L.anchor);
    const base = CHAPTERS[1];
    const baseP = new THREE.Vector3().fromArray(base.camera);
    const baseT = new THREE.Vector3().fromArray(base.target);
    const pos = baseP.clone().lerp(a, 0.32);
    pos.y += 0.5;
    const tgt = baseT.clone().lerp(a, 0.5);
    state.autoRotate = false;
    controls.autoRotate = false;
    flyTo([pos.x, pos.y, pos.z], [tgt.x, tgt.y, tgt.z], 1100);
    flashLayer(id);
    burst(a, 0x38bdf8, 1.1);
    highlight(L.name);
    setStatus(L.name + " — " + L.tech, "#38bdf8");
    log("system", "DEEP LINK — " + L.name + ": " + L.tech, "ok");
    applyGhost(id);
    const chip = document.querySelector('#layerHost [data-layer="' + id + '"]');
    if (chip) {
      chip.classList.add("hl");
      setTimeout(() => chip.classList.remove("hl"), 4000);
    }
  }

  function updateNextStep() {
    const el = $("#nextStep");
    if (!el) return;
    const lens = CHAPTERS[state.chapter].lens;
    const show = lens === "insider" || lens === "security";
    el.style.display = show ? "flex" : "none";
    if (!show) return;
    el.classList.toggle("on", state.zt);
    let txt;
    if (lens === "security") {
      txt = state.zt
        ? "Zero Trust is on — strip a wall and run an attack"
        : "Next · switch on Zero Trust, then strip a wall and run an attack";
    } else if (state.ztStep === 0) {
      txt = "Next · run a scenario, then switch on Zero Trust";
    } else if (state.ztStep === 1) {
      txt = "Next · switch on Zero Trust, then run it again";
    } else if (state.ztStep === 2) {
      txt = "Zero Trust is on — run the scenario again to compare";
    } else {
      txt = "That's the difference: identity, not walls. Try the Security lens next";
    }
    el.textContent = txt;
  }

  // ---------------------------------------------------------- hotspots
  const hotspotEls = {};
  (function hotspots() {
    const host = $("#hotspots");
    const leaderMat = new THREE.LineBasicMaterial({ color: 0x2f6f96, transparent: true, opacity: 0.5 });
    const tickMat = new THREE.MeshBasicMaterial({ color: 0x7fd8ff, transparent: true, opacity: 0.9 });
    Object.entries(LAYERS).forEach(([id, l]) => {
      const el = document.createElement("div");
      el.className = "hotspot";
      el.dataset.id = id;
      el.dataset.partId = "hotspot." + id;
      el.innerHTML = '<span class="pin"></span><span class="txt"><b>' + l.name + '</b><i></i><em class="deal-count"></em></span>';
      host.appendChild(el);
      hotspotEls[id] = el;

      const geo = new THREE.BufferGeometry().setFromPoints([V(l.anchor), V(l.pos)]);
      const line = new THREE.Line(geo, leaderMat);
      world.add(line);
      l.line = line;

      const tick = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), tickMat);
      tick.position.set(l.anchor[0], l.anchor[1], l.anchor[2]);
      world.add(tick);
      l.tick = tick;
    });
  })();

  function updateDealCounts() {
    const show = CHAPTERS[state.chapter].lens === "track" || state.dealOverlay;
    Object.entries(LAYERS).forEach(([id, l]) => {
      const el = hotspotEls[id];
      if (!el) return;
      const c = el.querySelector(".deal-count");
      if (!c) return;
      if (!c.dataset.bound) {
        c.dataset.bound = "1";
        c.addEventListener("click", e => { e.stopPropagation(); filterByRing(el.dataset.id); });
      }
      const n = DEALS.filter(d => d.layers.indexOf(id) > -1).length;
      c.textContent = n ? n + (n === 1 ? " deal" : " deals") : "";
      c.style.display = show && n ? "block" : "none";
    });
    const t = document.getElementById("dealToggle");
    if (t) {
      t.classList.toggle("on", !!state.dealOverlay);
      const i = t.querySelector("i");
      if (i) i.textContent = DEALS.length;
    }
  }

  function filterByRing(layer) {
    if (!LAYERS[layer]) return false;
    state.capFilter = { type: "ring", value: layer };
    state.dealYear = null;
    state.dealEra = "all";
    state.trackTab = "deals";
    setChapter(CHAPTERS.findIndex(c => c.id === "track"));
    const first = DEALS.filter(dealMatches)[0];
    state.deal = first ? first.id : null;
    renderBrief(CHAPTERS[state.chapter]);
    renderConsole();
    if (first) focusDeal(first.id);
    return true;
  }

  function updateHotspotLabels() {
    Object.entries(LAYERS).forEach(([id, l]) => {
      const el = hotspotEls[id];
      const sub = el.querySelector("i");
      if (state.labelMode === "risk") {
        sub.textContent = "Risk · " + l.risk;
        el.classList.add("risk");
      } else {
        sub.textContent = l.control + " · " + l.tech;
        el.classList.remove("risk");
      }
      el.title = l.name + " — " + l.control + ": " + l.tech + ". If it fails: " + l.risk + ".";
    });
  }

  const tmp = new THREE.Vector3();
  function updateHotspots() {
    const w = innerWidth, h = innerHeight;
    Object.entries(LAYERS).forEach(([id, l]) => {
      const el = hotspotEls[id];
      tmp.set(l.pos[0], l.pos[1], l.pos[2]).project(camera);
      const behind = tmp.z > 1;
      const x = (tmp.x * 0.5 + 0.5) * w;
      const y = (-tmp.y * 0.5 + 0.5) * h;
      const off = x < -60 || x > w + 60 || y < -40 || y > h + 40 || behind;
      el.classList.toggle("on", !off);
      el.classList.toggle("offline", !state.layers[id]);
      el.classList.toggle("flip", x > w - 640);
      if (!off) {
        el.style.left = x + "px";
        el.style.top = y + "px";
      }
    });
  }

  // ---------------------------------------------------------- projectiles & effects
  function glyphTexture(kind) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d");
    x.strokeStyle = "#ffffff"; x.fillStyle = "#ffffff";
    x.lineWidth = 9; x.lineCap = "round"; x.lineJoin = "round";
    if (kind === "envelope") {
      x.strokeRect(20, 36, 88, 56);
      x.beginPath(); x.moveTo(22, 40); x.lineTo(64, 74); x.lineTo(106, 40); x.stroke();
    } else if (kind === "lock") {
      x.beginPath(); x.arc(64, 56, 22, Math.PI, 0); x.stroke();
      x.beginPath();
      if (x.roundRect) x.roundRect(34, 58, 60, 48, 9); else x.rect(34, 58, 60, 48);
      x.fill();
      x.fillStyle = "rgba(0,0,0,0.55)";
      x.beginPath(); x.arc(64, 78, 7, 0, Math.PI * 2); x.fill();
      x.fillRect(60, 78, 8, 16);
    } else if (kind === "eye") {
      x.beginPath(); x.ellipse(64, 64, 44, 26, 0, 0, Math.PI * 2); x.stroke();
      x.beginPath(); x.arc(64, 64, 13, 0, Math.PI * 2); x.fill();
    } else if (kind === "storm") {
      [0, 1, 2].forEach(i => {
        const y = 44 + i * 20;
        x.beginPath(); x.moveTo(26, y); x.lineTo(70, y); x.lineTo(52, y + 9); x.stroke();
      });
      x.beginPath(); x.moveTo(86, 38); x.lineTo(106, 64); x.lineTo(86, 90); x.stroke();
    } else if (kind === "ladder") {
      x.beginPath(); x.moveTo(44, 24); x.lineTo(44, 104); x.moveTo(84, 24); x.lineTo(84, 104); x.stroke();
      [36, 52, 68, 84].forEach(y => { x.beginPath(); x.moveTo(44, y); x.lineTo(84, y); x.stroke(); });
    } else if (kind === "pick") {
      x.beginPath(); x.moveTo(38, 96); x.lineTo(84, 40); x.stroke();
      x.beginPath(); x.arc(84, 40, 26, Math.PI * 0.95, Math.PI * 1.65); x.stroke();
    } else if (kind === "cannon") {
      x.beginPath(); x.moveTo(30, 58); x.lineTo(96, 58); x.lineTo(96, 78); x.lineTo(30, 78); x.closePath(); x.fill();
      x.beginPath(); x.arc(46, 92, 14, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(82, 92, 10, 0, Math.PI * 2); x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }
  const GLYPHS = {
    envelope: glyphTexture("envelope"),
    lock: glyphTexture("lock"),
    eye: glyphTexture("eye"),
    storm: glyphTexture("storm"),
    ladder: glyphTexture("ladder"),
    pick: glyphTexture("pick"),
    cannon: glyphTexture("cannon")
  };

  const projectile = new THREE.Group();
  let projGlyph, projGlow;
  (function makeProjectile() {
    projGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: 0xffffff, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    projGlow.scale.set(1.3, 1.3, 1);
    projGlyph = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLYPHS.envelope, color: 0xffffff, transparent: true, depthWrite: false, toneMapped: false
    }));
    projGlyph.scale.set(0.55, 0.55, 1);
    projectile.add(projGlow, projGlyph);
    projectile.visible = false;
    world.add(projectile);
  })();

  // insider token — a person inside the walls
  const insiderToken = new THREE.Group();
  (function makeToken() {
    const bodyM = new THREE.MeshStandardMaterial({ color: 0x2a0a12, emissive: 0xff3b4d, emissiveIntensity: 1.5, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 8), bodyM);
    body.position.y = 0.36;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0xffc7cf, emissive: 0xff6b7d, emissiveIntensity: 0.7, roughness: 0.6 }));
    head.position.y = 0.82;
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: 0xff3b4d, transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.scale.set(1.15, 1.15, 1); halo.position.y = 0.55;
    const lab = textSprite("INSIDER", { color: "#ffc2cb", border: "rgba(251,113,133,0.55)", scale: 0.0038 });
    lab.position.y = 1.3;
    insiderToken.add(body, head, halo, lab);
    insiderToken.visible = false;
    insiderToken.userData.body = bodyM;
    world.add(insiderToken);
  })();

  const insiderAsset = new THREE.Group();
  (function makeAsset() {
    const m = new THREE.MeshStandardMaterial({ color: 0x3a1a0a, emissive: 0xffb020, emissiveIntensity: 1.8, roughness: 0.4, metalness: 0.6 });
    [[0, 0, 0], [0.16, 0.1, 0.05], [-0.12, 0.16, -0.06]].forEach(([x, y, z]) => {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), m);
      c.position.set(x, y, z);
      insiderAsset.add(c);
    });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: 0xffb020, transparent: true, opacity: 0.45,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    glow.scale.set(0.65, 0.65, 1);
    insiderAsset.add(glow);
    insiderAsset.position.set(0, 1.0, 0);
    insiderAsset.visible = false;
    insiderToken.add(insiderAsset);
  })();

  const trailGeo = new THREE.BufferGeometry();
  const TRAIL_N = 16;
  const trailPos = new Float32Array(TRAIL_N * 3);
  trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPos, 3));
  const trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({
    color: 0x9fe8ff, size: 0.11, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
  }));
  trail.frustumCulled = false;
  world.add(trail);
  const trailHist = [];

  function setProjectileVisual(t) {
    projGlyph.material.map = GLYPHS[t.icon] || GLYPHS.envelope;
    projGlyph.material.color.setHex(t.color);
    projGlyph.material.needsUpdate = true;
    projGlow.material.color.setHex(t.color);
    trail.material.color.setHex(t.color);
  }

  function explode(pos, color) {
    const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.26, 40), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(pos); ring.position.y = 0.12;
    world.add(ring);
    effects.push({ obj: ring, t: 0, dur: 0.95, kind: "ring" });

    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }));
    flash.position.copy(pos);
    flash.scale.set(1.2, 1.2, 1);
    world.add(flash);
    effects.push({ obj: flash, t: 0, dur: 0.55, kind: "flash" });

    for (let i = 0; i < 15; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 5), new THREE.MeshBasicMaterial({ color }));
      s.position.copy(pos);
      s.userData.v = new THREE.Vector3((Math.random() - 0.5) * 3, Math.random() * 2.2, (Math.random() - 0.5) * 3);
      world.add(s);
      effects.push({ obj: s, t: 0, dur: 0.7 + Math.random() * 0.3, kind: "shard" });
    }
  }

  let netBomb = null;
  function armNetBomb(pos) {
    if (lensGroups.lifelines.visible) {
      Object.values(lifelinePipes).forEach(p => {
        p.dots.forEach(dot => {
          const k = (t * 0.00006 + dot.off) % 1;
          dot.mesh.position.copy(p.curve.getPoint(k));
        });
      });
    }
    if (lensGroups.track.visible) {
      Object.values(dealMarkerEls).forEach(m => { m.rotation.y += 0.008; });
      const sel = dealMarkerEls[state.deal];
      if (sel) sel.scale.setScalar(1.55 + Math.sin(t / 320) * 0.1);
      const labelTick = Math.floor(t / 80);
      if (state.dealLabels && labelTick !== animate.lastLabelTick) {
        animate.lastLabelTick = labelTick;
        positionDealLabels();
      }
    }
    if (netBomb) { world.remove(netBomb); netBomb = null; }
    const g = new THREE.Group();
    const wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.5, 1)),
      new THREE.LineBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending })
    );
    g.add(wire);
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08),
        new THREE.MeshBasicMaterial({ color: 0xff8fa0 }));
      const a = (i / 6) * Math.PI * 2;
      c.position.set(Math.cos(a) * 0.72, i % 2 ? 0.3 : -0.3, Math.sin(a) * 0.72);
      g.add(c);
    }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color: 0xfb7185, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    glow.scale.set(1.5, 1.5, 1);
    g.add(glow);
    g.position.copy(pos);
    world.add(g);
    netBomb = g;
  }

  function siphon() {
    const from = new THREE.Vector3(0, 5.35, 0);
    const to = new THREE.Vector3(0, 16.5, 0);
    const geo = new THREE.BufferGeometry().setFromPoints([from, to]);
    const mat = new THREE.LineBasicMaterial({
      color: 0xfbbf24, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const line = new THREE.Line(geo, mat);
    world.add(line);
    const orig = gem.material.emissiveIntensity;
    gem.material.emissiveIntensity = 0.1;
    burst(from, 0xfbbf24, 1.6);
    const t0 = performance.now();
    (function fade() {
      const k = Math.min(1, (performance.now() - t0) / 2600);
      mat.opacity = 0.9 * (1 - k);
      if (k < 1) requestAnimationFrame(fade);
      else { world.remove(line); geo.dispose(); mat.dispose(); gem.material.emissiveIntensity = orig; }
    })();
  }

  function flashLayer(id) {
    const grp = layerGroup[id];
    if (!grp) return;
    const ms = [];
    grp.traverse(o => {
      if (o.isMesh && o.material && o.material.emissive) {
        ms.push({ m: o.material, base: o.material.emissiveIntensity || 0 });
      }
    });
    ms.forEach(x => { x.m.emissiveIntensity = x.base + 2.2; });
    flashes.push({ ms, t: 0 });
  }

  function hitLayer(id) {
    const grp = layerGroup[id];
    if (!grp) return;
    grp.traverse(o => {
      if (o.isMesh && o.material && o.material.emissive) {
        o.material.emissive.setHex(0x7a1f2a);
        o.material.emissiveIntensity = 1.4;
      }
    });
    setTimeout(() => restoreLayerMaterials(id), 1200);
  }

  const layerBase = {};
  function cacheLayerMaterials() {
    Object.keys(layerGroup).forEach(id => {
      const arr = [];
      layerGroup[id].traverse(o => {
        if (!o.material) return;
        const m = o.material;
        if (m.userData._cached) return;
        m.userData._cached = true;
        arr.push({
          m,
          e: m.emissive ? m.emissive.getHex() : null,
          i: m.emissiveIntensity == null ? 0 : m.emissiveIntensity,
          o: m.opacity, t: m.transparent, d: m.depthWrite
        });
      });
      layerBase[id] = arr;
    });
  }
  function restoreLayerMaterials(id) {
    (layerBase[id] || []).forEach(x => {
      if (x.e !== null) { x.m.emissive.setHex(x.e); x.m.emissiveIntensity = x.i; }
    });
    if (!state.layers[id]) setLayer(id, false);
  }

  const layerGroup = {
    moat: moatGroup, wall: wallGroup, drawbridge: drawbridgeGroup, gate: gateGroup,
    ips: ipsGroup, towers: towersGroup, inner: innerGroup, windows: windowsGroup,
    keep: keepGroup, vault: vaultGroup
  };
  cacheLayerMaterials();

  // ---------------------------------------------------------- attack engine
  const project = { running: false };

  function tweenPos(obj, target, dur) {
    return new Promise(resolve => {
      const start = obj.position.clone();
      const t0 = performance.now();
      function step(t) {
        const p = Math.min(1, (t - t0) / dur);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        obj.position.lerpVectors(start, target, e);
        if (p < 1) requestAnimationFrame(step); else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  // ---------------------------------------------------------- defence FX
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  function tween(dur, fn) {
    return new Promise(res => {
      const t0 = performance.now();
      function step(t) {
        const p = Math.min(1, (t - t0) / dur);
        fn(p);
        if (p < 1) requestAnimationFrame(step); else res();
      }
      requestAnimationFrame(step);
    });
  }

  function defenceBeam(from, to, color) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    if (len < 0.05) return;

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.07, 1, 6, 1, true),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    beam.position.copy(from).add(to).multiplyScalar(0.5);
    beam.scale.y = len;
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    world.add(beam);
    effects.push({ obj: beam, t: 0, dur: 0.7, kind: "beam" });

    const flash = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    flash.position.copy(to); flash.scale.set(1.3, 1.3, 1);
    world.add(flash);
    effects.push({ obj: flash, t: 0, dur: 0.32, kind: "flash" });
  }

  function burst(pos, color, size) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.18, 32),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pos.x, 0.14, pos.z);
    world.add(ring);
    effects.push({ obj: ring, t: 0, dur: 0.7, kind: "ring" });
    const f = new THREE.Sprite(new THREE.SpriteMaterial({
      map: GLOW, color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    f.position.copy(pos); f.scale.set(size, size, 1);
    world.add(f);
    effects.push({ obj: f, t: 0, dur: 0.5, kind: "flash" });
  }

  async function scanGate() {
    idsScan.visible = true;
    idsScan.material.opacity = 0.9;
    await tween(560, p => { idsScan.position.y = 0.3 + Math.sin(p * Math.PI) * 1.65; });
    idsScan.material.opacity = 0;
  }

  async function raiseBridge() {
    const from = bridgePivot.rotation.x;
    await tween(380, p => { bridgePivot.rotation.x = from + (-1.18 - from) * easeOut(p); });
    const chains = drawbridgeGroup.getObjectByName("chains");
    if (chains) chains.material.opacity = 0.08;
    fwShield.material.opacity = 0.55;
    await tween(340, p => { fwShield.material.opacity = 0.55 * (1 - p); });
  }

  async function inspectBridge() {
    await tween(260, p => { bridgePivot.rotation.x = -0.78 * easeOut(p); });
    fwShield.material.opacity = 0.5;
    await wait(140);
    await tween(300, p => {
      bridgePivot.rotation.x = -0.78 * (1 - easeOut(p));
      fwShield.material.opacity = 0.5 * (1 - p);
    });
    const chains = drawbridgeGroup.getObjectByName("chains");
    if (chains) chains.material.opacity = 0.65;
  }

  async function dropPortcullis() {
    portcullis.visible = true;
    portcullis.position.y = 1.2;
    burst(new THREE.Vector3(0, 0.75, 6.95), 0x9fe8ff, 0.9);
    await tween(150, p => { portcullis.position.y = 1.2 * (1 - p * p); });
    burst(new THREE.Vector3(0, 0.18, 6.95), 0x9fe8ff, 2.2);
    shake(0.22);
    await wait(140);
  }

  async function secOpsResponse() {
    const cols = [0xff3b4d, 0x4da3ff];
    for (let k = 0; k < 6; k++) {
      strobes.forEach((s, i) => {
        s.material.color.setHex(cols[(k + i) % 2]);
        s.material.opacity = 0.95;
      });
      await wait(110);
    }
    strobes.forEach(s => { s.material.opacity = 0; });
  }

  async function playDefence(id, ok, target, beamColor) {
    if (!ok) {
      burst(V(LAYERS[id].anchor), 0xfb7185, 0.8);
      await wait(180);
      return;
    }
    if (target) defenceBeam(V(LAYERS[id].anchor), target, beamColor || 0x38bdf8);
    if (id === "drawbridge") await raiseBridge();
    else if (id === "gate") await scanGate();
    else if (id === "ips") await dropPortcullis();
    else if (id === "towers") await secOpsResponse();
    else {
      burst(V(LAYERS[id].anchor), 0x38bdf8, 1.0);
      flashLayer(id);
      await wait(240);
    }
  }

  function resetDefences(delay) {
    const run = () => {
      if (bridgePivot) bridgePivot.rotation.x = 0;
      if (portcullis) { portcullis.visible = false; portcullis.position.y = 1.2; }
      if (idsScan) idsScan.material.opacity = 0;
      if (fwShield) fwShield.material.opacity = 0;
      strobes.forEach(s => { s.material.opacity = 0; });
      const chains = drawbridgeGroup.getObjectByName("chains");
      if (chains) chains.material.opacity = 0.65;
    };
    if (delay) setTimeout(run, delay); else run();
  }

  // ---------------------------------------------------------- attack engine
  const logLines = $("#logLines");
  const logCount = $("#logCount");
  let events = 0;
  function ts() {
    const d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => String(n).padStart(2, "0")).join(":");
  }
  function log(kind, msg, cls) {
    events++;
    logCount.textContent = events + " event" + (events === 1 ? "" : "s");
    const el = document.createElement("div");
    el.className = "log-line " + (cls || "");
    el.innerHTML = '<span class="t">' + ts() + "</span><span class=\"m\">" + msg + "</span>";
    logLines.insertBefore(el, logLines.firstChild);
    while (logLines.children.length > 4) logLines.removeChild(logLines.lastChild);
  }

  const statusEl = $("#status");
  const launchBtn = $("#launch");

  function setStatus(txt, color) {
    statusEl.textContent = txt;
    statusEl.style.color = color || "";
    statusEl.classList.toggle("alert", /BREACH|OUTAGE/i.test(txt));
  }

  let statusTimer = null;
  const INTERIOR = ["inner", "windows", "keep", "vault"];

  let camFocusGate = false;
  let camSaved = null;
  let camRestoreTimer = null;
  function focusGate() {
    if (camFocusGate) return false;
    camFocusGate = true;
    camSaved = { p: camera.position.clone(), t: controls.target.clone() };
    flyTo([7.4, 5.4, 14.2], [0, 1.5, 6.6], 700);
    return true;
  }
  function restoreCam(delay) {
    if (camRestoreTimer) { clearTimeout(camRestoreTimer); camRestoreTimer = null; }
    if (!camFocusGate) return;
    const go = () => {
      camFocusGate = false;
      if (camSaved) flyTo(camSaved.p.toArray(), camSaved.t.toArray(), 850);
    };
    if (delay) camRestoreTimer = setTimeout(go, delay); else go();
  }

  async function runAttack() {
    if (project.running) return;
    if (statusTimer) { clearTimeout(statusTimer); statusTimer = null; }
    if (camRestoreTimer) { clearTimeout(camRestoreTimer); camRestoreTimer = null; }
    resetDefences(0);
    clearFocus();
    project.running = true;
    state.running = true;
    state.detected = false;
    launchBtn.disabled = true;
    $("#zt").disabled = true;
    setStatus("Attack in progress", "#fbbf24");

    const t = THREATS[state.threat];
    const isInsider = !!t.insider;
    const forced = isInsider && state.insiderMode === "threat" && !state.zt;

    if (state.threat === "ransomware") armNetBomb(new THREE.Vector3(2.45, 1.25, -2.45));

    if (state.threat === "phishing") {
      await runPhish();
      burst(new THREE.Vector3(2.45, 1.2, -2.45), 0xfbbf24, 1.0);
      setStatus("Click landed — a session opens at the apps", "#fbbf24");
      log("detect", "The click opened a session at the app estate", "warn");
    }
    const mover = isInsider ? insiderToken : projectile;
    const pts = t.path.map(V);

    projectile.visible = false;
    trailHist.length = 0;
    if (isInsider) {
      insiderToken.userData.body.emissive.setHex(t.color);
      insiderToken.position.copy(pts[0]);
      insiderToken.visible = true;
    } else {
      setProjectileVisual(t);
      projectile.position.copy(pts[0]);
      projectile.visible = true;
    }
    log("inbound", isInsider ? "INSIDER — " + t.label + " using legitimate access"
      : state.threat === "phishing" ? "INBOUND — an email arrives for Chris"
      : state.threat === "ransomware" ? "INSIDE — payload lands on an app server"
      : state.threat === "apt" ? "INSIDE — a quiet implant on the app estate"
      : "INBOUND — " + t.label + " approaching the fortress", "warn");

    for (let i = 1; i < pts.length; i++) {
      await tweenPos(mover, pts[i], 700);
      if (!project.running) break;

      const check = t.checks[i - 1];
      if (!check) continue;
      const layer = LAYERS[check.layer];
      const on = state.layers[check.layer];
      const ztBlock = state.zt && t.identity && (isInsider || INTERIOR.indexOf(check.layer) > -1);

      // move the camera in to show the gate chain, out for everything else
      const atGate = !isInsider && ["drawbridge", "gate", "ips"].indexOf(check.layer) > -1;
      if (atGate) { if (focusGate()) await wait(640); }
      else restoreCam();

      // FW: inspects every session; it only blocks what it has a signature for
      if (check.kind === "inspect") {
        if (on) {
          setStatus("FW inspecting — drawbridge raised", "#38bdf8");
          await inspectBridge();
          log("inspect", "FW · " + layer.name + " — " + check.block, "ok");
        } else {
          setStatus("FW offline — no inspection", "#fb7185");
          await playDefence(check.layer, false);
          log("inspect", "FW · " + layer.name + " OFFLINE — " + check.pass, "warn");
        }
        continue;
      }

      // IDS: sees, logs, alerts — never blocks by itself
      if (check.kind === "detect") {
        if (on) {
          setStatus("IDS inspection — alerting SecOps", "#fbbf24");
          await playDefence(check.layer, true, mover.position.clone(), 0xfbbf24);
          state.detected = true;
          log("detect", layer.control + " · " + layer.name + " — " + check.block, "warn");
        } else {
          log("detect", "IDS · " + layer.name + " OFFLINE — " + check.pass, "warn");
        }
        continue;
      }

      // SecOps: responds only to a signal
      if (check.kind === "respond") {
        if (!forced && on && state.detected) {
          setStatus("SecOps responding — isolating the host", "#34d399");
          await playDefence(check.layer, true, mover.position.clone(), 0x34d399);
          explode(mover.position, 0x34d399);
          log("defence", "SecOps · " + layer.name + " — " + check.block, "ok");
          mover.visible = false;
          if (isInsider) { state.ztStep = state.zt ? 3 : Math.max(state.ztStep, 1); updateNextStep(); }
          finish(t.label + " contained by SecOps", false);
          return;
        }
        log("defence", on
          ? "SecOps · " + layer.name + " — no detection signal, nothing to action"
          : "SecOps · " + layer.name + " OFFLINE — no response", "warn");
        continue;
      }

      // threat mode: the controls fail, and the insider continues
      if (forced) {
        setStatus(layer.control + " failed to stop it", "#fb7185");
        await playDefence(check.layer, false);
        log("defence", layer.control + " · " + layer.name + " — " + check.pass, "warn");
        hitLayer(check.layer);
        continue;
      }

      // blocking controls
      if (on || ztBlock) {
        const msg = ztBlock ? "identity re-verified at the boundary — movement denied without a wall" : check.block;
        setStatus(ztBlock ? "Zero Trust engaged" : layer.control + " engaged", ztBlock ? "#34d399" : "#38bdf8");
        await playDefence(check.layer, true, mover.position.clone(), ztBlock ? 0x34d399 : 0x38bdf8);
        if (ztBlock) burst(mover.position, 0x34d399, 1.4);
        else explode(mover.position, t.color);
        log("defence", (ztBlock ? "ZERO TRUST" : layer.control + " · " + layer.name) + " — " + msg, "ok");
        flashLayer(check.layer);
        highlight(layer.name);
        mover.visible = false;
        if (ztBlock) { state.ztStep = 3; updateNextStep(); }
        else if (isInsider) { state.ztStep = state.zt ? 3 : Math.max(state.ztStep, 1); updateNextStep(); }
        finish(t.label + " stopped at " + layer.name, false);
        if (ztBlock) {
          setStatus("Zero Trust engaged — identity, not walls", "#34d399");
          setTimeout(() => { if (!project.running) setStatus("Systems nominal", "#34d399"); }, 6000);
        }
        return;
      }

      setStatus(layer.control + " offline", "#fb7185");
      await playDefence(check.layer, false);
      log("defence", layer.control + " · " + layer.name + " OFFLINE — " + check.pass, "warn");
      hitLayer(check.layer);
    }

    if (!project.running) { mover.visible = false; return; }

    if (isInsider && forced) {
      await insiderOutcome(t, mover);
      return;
    }

    if (isInsider) { state.ztStep = state.zt ? 3 : Math.max(state.ztStep, 1); updateNextStep(); }

    if (state.threat === "ransomware" && netBomb) burst(netBomb.position, 0xfb7185, 2.2);
    if (state.threat === "apt") siphon();

    // breach
    const b = $("#breach");
    $(".breach .stamp").textContent = t.breachLabel;
    $("#breachSub").textContent = t.breachSub;
    b.classList.add("show");
    log("breach", t.breachLabel + " — " + t.breachSub, "bad");
    setStatus(t.breachStatus || "BREACH — crown jewels reached", "#fb7185");
    explode(mover.position, 0xfb7185);
    mover.visible = false;
    shake(0.9);
    setTimeout(() => b.classList.remove("show"), 2600);
    finish(t.label + " reached the crown jewels", true);
  }

  async function runPhish() {
    const card = $("#phish"), link = $("#phishLink"), url = $("#phishUrl"), cur = $("#phishCursor");
    document.body.classList.add("phish-open");
    card.classList.add("show");
    card.removeAttribute("aria-hidden");
    link.classList.remove("clicked");
    url.classList.remove("show");
    cur.classList.remove("down");
    cur.style.opacity = "0";
    cur.style.left = "74%";
    cur.style.top = "86%";

    setStatus("Phishing — an email lands", "#fbbf24");
    log("detect", "PHISH — right name, wrong domain: sarah.lim@people-ops.co", "warn");
    await wait(1400);

    const cr = card.getBoundingClientRect(), lr = link.getBoundingClientRect();
    cur.style.opacity = "1";
    cur.style.left = (lr.left - cr.left + lr.width * 0.55) + "px";
    cur.style.top = (lr.top - cr.top + lr.height * 0.55) + "px";
    await wait(900);

    link.classList.add("clicked");
    cur.classList.add("down");
    await wait(420);

    url.classList.add("show");
    log("detect", "CLICKED — people-ops.co opened a credential harvester", "warn");
    await wait(1600);

    card.classList.remove("show");
    card.setAttribute("aria-hidden", "true");
    document.body.classList.remove("phish-open");
    await wait(380);
  }

  async function insiderOutcome(t, mover) {
    state.ztStep = 1;
    updateNextStep();
    insiderAsset.visible = true;
    insiderAsset.position.set(0, 1.0, 0);
    setStatus("Threat materialising", "#fb7185");
    log("outcome", "The threat materialises — " + t.breachSub, "bad");

    let cam = null;
    if (state.threat === "insider_leaver") {
      cam = { p: camera.position.clone(), t: controls.target.clone() };
      flyTo([9.5, 5.8, 13.8], [0, 1.1, 7.4], 900);
      await wait(500);
      await tweenPos(mover, new THREE.Vector3(3.6, 0.9, 10.6), 2200);
      log("outcome", "The insider walks out through the gate — no one stops them", "bad");
      await wait(600);
    } else {
      await tween(900, p => { insiderAsset.position.y = 1.0 + p * 1.2; });
    }

    burst(mover.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xfb7185, 1.4);
    insiderAsset.visible = false;
    mover.visible = false;
    shake(0.35);

    const b = $("#breach");
    $(".breach .stamp").textContent = t.outcome || "MATERIALISED";
    $("#breachSub").textContent = t.breachSub;
    b.classList.add("show");
    setTimeout(() => b.classList.remove("show"), 2800);

    setStatus((t.outcome || "MATERIALISED") + " — threat materialised", "#fb7185");
    log("outcome", (t.outcome || "MATERIALISED") + " — " + t.breachSub, "bad");
    if (cam) setTimeout(() => flyTo(cam.p.toArray(), cam.t.toArray(), 900), 3200);
    finish(t.label + " — " + (t.outcome || "materialised"), true);
  }

  function finish(msg, isBreach) {
    project.running = false;
    state.running = false;
    launchBtn.disabled = false;
    $("#zt").disabled = false;
    document.body.classList.remove("phish-open");
    if (netBomb) { world.remove(netBomb); netBomb = null; }
    resetDefences(isBreach ? 3200 : 2600);
    insiderAsset.visible = false;
    insiderAsset.position.set(0, 1.0, 0);
    restoreCam(isBreach ? 2600 : 1800);
    if (CHAPTERS[state.chapter].lens === "insider") {
      insiderToken.position.set(1.9, 0.02, 3.0);
      insiderToken.visible = true;
    } else {
      insiderToken.visible = false;
    }
    if (isBreach) {
      const bt = THREATS[state.threat];
      setStatus(bt && bt.breachStatus ? bt.breachStatus : "BREACH — crown jewels reached", "#fb7185");
      statusTimer = setTimeout(() => { if (!project.running) setStatus("Systems nominal", "#34d399"); }, 3200);
    } else {
      setStatus("Systems nominal", "#34d399");
    }
  }

  function highlight(name) {
    Object.entries(hotspotEls).forEach(([id, el]) => {
      el.classList.toggle("hl", LAYERS[id].name === name);
      if (LAYERS[id].name === name) setTimeout(() => el.classList.remove("hl"), 1600);
    });
  }
  function clearHighlights() {
    Object.values(hotspotEls).forEach(el => el.classList.remove("hl"));
  }

  let shakeT = 0, shakeMag = 0;
  function shake(mag) { shakeT = performance.now(); shakeMag = mag; }

  // ---------------------------------------------------------- layer controls
  const layerChips = {};
  const WALK = {
    moat: "absorbs volume before it reaches the wall",
    wall: "encrypts and segments the network edge",
    drawbridge: "FW — raises to deny traffic that has no business crossing",
    gate: "IDS — sees, logs and alerts; it stops nothing",
    ips: "IPS — drops the connection the IDS flagged",
    towers: "SecOps — investigates and isolates; needs a signal to act",
    inner: "limits lateral movement after entry",
    windows: "closes the application entry points",
    keep: "hardened core and cloud configuration",
    vault: "encryption, backup and DLP around the data"
  };

  async function walkDefences() {
    if (project.running) return;
    clearFocus();
    project.running = true;
    launchBtn.disabled = true;
    setStatus("Walking the defences", "#38bdf8");
    log("walk", "WALK — outside in, one control at a time", "ok");
    for (const id of Object.keys(LAYERS)) {
      highlight(LAYERS[id].name);
      flashLayer(id);
      burst(V(LAYERS[id].anchor), 0x38bdf8, 0.9);
      log("walk", LAYERS[id].control + " · " + LAYERS[id].name + " — " + WALK[id], "");
      const atGate = ["drawbridge", "gate", "ips"].indexOf(id) > -1;
      if (atGate) { if (focusGate()) await wait(700); }
      else restoreCam();
      if (id === "drawbridge") await raiseBridge();
      else if (id === "gate") await scanGate();
      else if (id === "ips") await dropPortcullis();
      else if (id === "towers") await secOpsResponse();
      await wait(430);
    }
    resetDefences(800);
    restoreCam(700);
    project.running = false;
    launchBtn.disabled = false;
    setStatus("Systems nominal", "#34d399");
    log("walk", "That is the chain. Now take one link out and launch an attack.", "ok");
  }

  function buildLayerControls(host) {
    const walk = document.createElement("button");
    walk.className = "walk-btn";
    walk.innerHTML = '<span class="tri">▶</span> Walk the defences — see each control act';
    walk.addEventListener("click", walkDefences);
    host.appendChild(walk);

    const wrap = document.createElement("div");
    wrap.className = "layer-grid";
    Object.entries(LAYERS).forEach(([id, l]) => {
      const b = document.createElement("button");
      b.className = "layer-chip on";
      b.dataset.layer = id;
      b.innerHTML = '<span class="dot"></span><span class="nm">' + l.short + "</span>";
      b.title = l.name + " — " + l.control + ": " + l.sub;
      b.addEventListener("click", () => toggleLayer(id));
      wrap.appendChild(b);
      layerChips[id] = b;
    });
    host.appendChild(wrap);

    const row = document.createElement("div");
    row.className = "layer-actions";
    row.innerHTML = '<button data-act="all">All defences on</button><button data-act="none">Strip all defences</button>';
    row.addEventListener("click", e => {
      const act = e.target.dataset.act;
      if (!act) return;
      clearFocus();
      Object.keys(LAYERS).forEach(id => setLayer(id, act === "all"));
      log("control", act === "all" ? "All defences restored" : "All defences disabled — the castle is open", act === "all" ? "ok" : "warn");
    });
    host.appendChild(row);

    const legend = document.createElement("div");
    legend.className = "layer-legend";
    legend.innerHTML = "<b>FW</b> firewall · <b>IDS</b> detection · <b>IPS</b> blocking · <b>SecOps</b> response";
    host.appendChild(legend);


  }

  function setLayer(id, on) {
    state.layers[id] = on;
    (layerBase[id] || []).forEach(x => {
      const m = x.m;
      if (on) {
        m.opacity = x.o; m.transparent = x.t; m.depthWrite = x.d;
        if (x.e !== null) { m.emissive.setHex(x.e); m.emissiveIntensity = x.i; }
      } else {
        m.transparent = true;
        m.opacity = m.isSpriteMaterial ? 0.06 : 0.14;
        m.depthWrite = false;
        if (x.e !== null) { m.emissive.setHex(0x2a0a10); m.emissiveIntensity = 0; }
      }
      m.needsUpdate = true;
    });
    layerGroup[id].traverse(o => {
      if (o.isLight) {
        if (o.userData._baseInt == null) o.userData._baseInt = o.intensity;
        o.intensity = on ? o.userData._baseInt : 0;
      }
    });
    if (LAYERS[id].line) LAYERS[id].line.visible = !cleanMode;
    if (LAYERS[id].tick) LAYERS[id].tick.visible = on && !cleanMode;
    if (layerChips[id]) {
      layerChips[id].classList.toggle("on", on);
      layerChips[id].classList.toggle("off", !on);
    }
  }
  function toggleLayer(id) {
    clearFocus();
    setLayer(id, !state.layers[id]);
    log("control", LAYERS[id].name + (state.layers[id] ? " restored" : " removed — gap in the defence"), state.layers[id] ? "ok" : "warn");
  }

  // ---------------------------------------------------------- risk / insurance controls
  const riskState = { L: 3, I: 12, maturity: 55, limit: 8, deductible: 0.5 };

  function modelRisk() {
    const inherent = riskState.I * (riskState.L / 3);
    const control = 0.68 * (riskState.maturity / 100);
    const residual = inherent * (1 - control);
    const covered = Math.min(riskState.limit, residual * 0.9);
    const retained = residual - covered + riskState.deductible;
    return { inherent, residual, covered, retained };
  }

  function barsHTML(r) {
    const max = Math.max(r.inherent, 1);
    const pct = v => Math.max(3, Math.min(100, (v / max) * 100)).toFixed(1) + "%";
    const cell = (label, val, cls) =>
      '<div class="bcell"><div class="bl"><span>' + label + '</span><b>£' + val.toFixed(1) + 'm</b></div>' +
      '<div class="bt"><div class="bf ' + cls + '" style="width:' + pct(val) + '"></div></div></div>';
    return '<div class="bars2">' +
      cell("Inherent", r.inherent, "f-inherent") +
      cell("Residual", r.residual, "f-residual") +
      cell("Transferred", r.covered, "f-transfer") +
      cell("Retained", r.retained, "f-retained") +
      '</div>';
  }

  function riskControlsHTML(mode) {
    const r = modelRisk();
    if (mode === "risk") {
      return '<h3>The numbers</h3><div class="controls">' +
        '<div class="ctrl"><label>Likelihood <b>' + ["", "Rare", "Unlikely", "Possible", "Likely", "Almost certain"][riskState.L] + '</b></label><input type="range" min="1" max="5" step="1" value="' + riskState.L + '" data-k="L"></div>' +
        '<div class="ctrl"><label>Impact <b>£' + riskState.I + 'm</b></label><input type="range" min="2" max="25" step="1" value="' + riskState.I + '" data-k="I"></div>' +
        '<div class="ctrl"><label>Control maturity <b>' + riskState.maturity + '%</b></label><input type="range" min="0" max="100" step="5" value="' + riskState.maturity + '" data-k="maturity"></div>' +
        '</div>' + barsHTML(r) + '<div class="micro-note">Illustrative only — substitute your own loss data. Residual is what you still own after controls.</div>';
    }
    return '<h3>The transfer</h3>' + barsHTML(r) + '<div class="controls" style="margin-top:14px">' +
      '<div class="ctrl"><label>Policy limit <b>£' + riskState.limit + 'm</b></label><input type="range" min="0" max="20" step="0.5" value="' + riskState.limit + '" data-k="limit"></div>' +
      '<div class="ctrl"><label>Deductible <b>£' + riskState.deductible.toFixed(1) + 'm</b></label><input type="range" min="0" max="3" step="0.1" value="' + riskState.deductible + '" data-k="deductible"></div>' +
      '</div><div class="micro-note">Illustrative only — cover pays after the deductible, inside the limit, and only for what is included.</div>';
  }

  function bindRiskControls() {
    document.querySelectorAll("#briefBody input[type=range]").forEach(inp => {
      inp.addEventListener("input", () => {
        const k = inp.dataset.k;
        riskState[k] = parseFloat(inp.value);
        const r = modelRisk();
        const bars = document.querySelector("#briefBody .bars2");
        if (bars) bars.outerHTML = barsHTML(r);
        const label = inp.closest(".ctrl").querySelector("label b");
        if (k === "L") label.textContent = ["", "Rare", "Unlikely", "Possible", "Likely", "Almost certain"][riskState.L];
        if (k === "I") label.textContent = "£" + riskState.I + "m";
        if (k === "maturity") label.textContent = riskState.maturity + "%";
        if (k === "limit") label.textContent = "£" + riskState.limit + "m";
        if (k === "deductible") label.textContent = "£" + riskState.deductible.toFixed(1) + "m";
        // re-bind: outerHTML replaced the bars but inputs are untouched
      });
    });
  }

  // ---------------------------------------------------------- siege demos
  let siegeCam = null;

  function focusSiege(cam, target) {
    if (siegeCam) return;
    siegeCam = { p: camera.position.clone(), t: controls.target.clone() };
    flyTo(cam, target, 750);
  }

  function restoreSiege(delay) {
    if (!siegeCam) return;
    const go = () => {
      if (!siegeCam) return;
      flyTo(siegeCam.p.toArray(), siegeCam.t.toArray(), 850);
      siegeCam = null;
    };
    if (delay) setTimeout(go, delay); else go();
  }

  function resetSiege() {
    if (breachSide) breachSide.position.y = breachHome;
    if (rubble) rubble.visible = false;
    attackers.forEach(a => { a.visible = false; });
    hideCast();
    garrison.forEach(g => { g.visible = true; g.position.copy(g.userData.home); });
    const glow = posternGroup.getObjectByName("posternGlow");
    if (glow) glow.material.opacity = 0;
    if (trapCage) { trapCage.visible = false; trapCage.position.y = 2.0; }
    if (decoy) decoy.visible = false;
    if (projectile) { projectile.visible = false; trail.visible = false; }
  }

  async function sinkWall() {
    if (!breachSide) return;
    const from = breachSide.position.y;
    await tween(620, p => { breachSide.position.y = from - 2.15 * easeOut(p); });
    rubble.visible = true;
    shake(0.4);
    burst(breachPos, 0xfb7185, 2.4);
  }

  async function raiseWall() {
    if (!breachSide) return;
    const from = breachSide.position.y;
    await tween(700, p => { breachSide.position.y = from + (breachHome - from) * easeOut(p); });
    rubble.visible = false;
  }

  function spawnAttackers() {
    attackers.forEach((a, i) => {
      a.visible = true;
      a.position.set(breachPos.x + (i - 1) * 0.55, 0.1, breachPos.z + 0.55 + i * 0.25);
    });
  }

  async function moveAttackers(targets, dur) {
    await Promise.all(attackers.map((a, i) => tweenPos(a, V(targets[i]), dur)));
  }

  async function guardsToBreach() {
    const spots = [
      [-3.4, 0.15, 6.0], [-1.2, 0.15, 6.5], [-2.6, 0.15, 4.6],
      [0.1, 0.15, 5.7], [-4.1, 0.15, 4.9]
    ];
    await Promise.all(garrison.map((g, i) => tweenPos(g, V(spots[i]), 650 + i * 70)));
  }

  async function guardsHome() {
    await Promise.all(garrison.map(g => tweenPos(g, g.userData.home, 800)));
  }

  async function siegeWave(icon, from, to, color) {
    projectile.visible = true;
    projGlyph.material.map = GLYPHS[icon];
    projGlyph.material.color.setHex(color);
    projGlyph.material.needsUpdate = true;
    projGlow.material.color.setHex(color);
    projectile.position.copy(from);
    trailHist.length = 0;
    await tweenPos(projectile, to, 900);
    projectile.visible = false;
    trail.visible = false;
  }

  async function demoBreach() {
    await focusSiege([3.2, 5.4, 12.6], [-1.8, 1.4, 5.1]);
    await wait(450);
    log("siege", "SIEGE — the outer wall is struck", "warn");
    await sinkWall();
    log("siege", "Outer wall lost — assuming breach", "bad");
    setStatus("Breach — inner layers holding", "#fbbf24");
    spawnAttackers();
    await moveAttackers([[-1.1, 0.1, 4.5], [-2.5, 0.1, 3.9], [0.2, 0.1, 4.8]], 1100);
    flashLayer("inner");
    burst(new THREE.Vector3(-1.3, 0.2, 4.6), 0x38bdf8, 2.2);
    log("siege", "Attackers in the lists — the inner wall holds", "ok");
    await wait(650);
    setStatus("Breach contained", "#34d399");
    log("siege", "Assume breach: inner wall, segmentation and DLP still hold", "ok");
    await wait(500);
  }

  async function demoHuman() {
    await focusSiege([3.2, 5.4, 12.6], [-1.8, 1.4, 5.1]);
    await wait(450);
    garrison.forEach(g => { g.visible = false; });
    log("siege", "Garrison stands down — stone only", "warn");
    await sinkWall();
    spawnAttackers();
    await moveAttackers([[-1.1, 0.1, 4.5], [-2.5, 0.1, 3.9], [0.2, 0.1, 4.8]], 1000);
    log("siege", "No one on the wall — the breach stays open", "bad");
    await wait(650);

    garrison.forEach(g => { g.visible = true; });
    log("siege", "Garrison musters — the human layer", "ok");
    setStatus("Garrison responding", "#38bdf8");
    await guardsToBreach();
    await wait(200);
    await raiseWall();
    attackers.forEach(a => { a.visible = false; });
    burst(breachPos, 0x34d399, 2.0);
    log("siege", "Wall repaired, attackers pushed back", "ok");
    setStatus("Wall repaired", "#34d399");
    log("siege", "Controls are static. Operations are adaptive. You need both.", "ok");
    await guardsHome();
  }

  async function demoAdapt() {
    await focusSiege([7.0, 7.5, 16.0], [-0.5, 1.4, 4.2]);
    await wait(400);

    // wave 1 — the external hacker
    showCast("ext", -4.2, 7.8);
    log("siege", "Wave 1 — an external hacker with a ladder", "warn");
    await wait(250);
    await siegeWave("ladder", new THREE.Vector3(-7.5, 0.8, 8.8), new THREE.Vector3(-2.3, 1.3, 5.4), 0xfb7185);
    burst(new THREE.Vector3(-2.3, 1.3, 5.4), 0xfb7185, 1.5);
    log("siege", "The wall holds; the ladders are too short", "ok");
    hideCast();
    await wait(450);

    // wave 2 — the insider with a badge
    showCast("ins", -2.2, 3.6);
    log("siege", "Wave 2 — the insider. No ladder needed; they have a badge", "warn");
    await wait(300);
    await siegeWave("pick", new THREE.Vector3(-2.2, 0.5, 3.6), new THREE.Vector3(-2.3, 0.4, 5.4), 0xfbbf24);
    await sinkWall();
    log("siege", "Mining from inside — the wall that stopped ladders is undermined", "bad");
    hideCast();
    await wait(500);

    // wave 3 — internal code / automation
    showCast("auto", 1.2, 1.6);
    log("siege", "Wave 3 — your own automation. The attacker is internal code", "warn");
    await wait(300);
    await siegeWave("cannon", new THREE.Vector3(1.2, 1.2, 1.6), new THREE.Vector3(-2.3, 1.5, 5.4), 0xf97316);
    burst(new THREE.Vector3(-2.3, 1.2, 5.4), 0xf97316, 3.0);
    shake(0.55);
    log("siege", "The pipeline builds the cannon — a compromised tool inside the wall", "bad");
    setStatus("The wall is obsolete", "#fb7185");
    log("siege", "The wall only answers the first. Identity answers the second; code answers the third.", "warn");
    await wait(700);
  }

  async function demoFlood() {
    state.threat = "ddos";
    log("siege", "SIEGE — the flood: volume, not a gap", "warn");
    setStatus("Flood — volume at the wall", "#38bdf8");
    flyTo([12.5, 7.5, 15.5], [0, 1.8, 5.2], 900);
    await wait(500);
    await runAttack();
  }

  async function demoDeception() {
    await focusSiege([9.5, 5.5, -2.0], [2.4, 1.3, -5.9]);
    await wait(450);
    const glow = posternGroup.getObjectByName("posternGlow");
    decoy.visible = true;
    decoy.position.set(1.4, 0.12, -4.6);

    log("siege", "A postern — small, quiet, apparently unguarded", "warn");
    if (glow) await tween(500, p => { glow.material.opacity = 0.55 * p; });

    const a = attackers[0];
    a.visible = true;
    a.position.set(6.6, 0.12, -9.6);
    await tweenPos(a, new THREE.Vector3(2.7, 0.12, -6.5), 1300);
    log("siege", "The attacker takes the easy gate", "warn");

    trapCage.visible = true;
    trapCage.position.y = 2.0;
    await tween(180, p => { trapCage.position.y = 2.0 * (1 - p); });
    burst(new THREE.Vector3(2.7, 0.2, -6.5), 0x34d399, 2.0);
    secOpsResponse();
    log("siege", "Trap closed — the real gate was never touched", "ok");
    setStatus("Deception successful", "#34d399");
    log("siege", "Deception is architecture, not a product", "ok");
    await wait(600);
  }

  async function runSiege(id) {
    if (SIEGE.busy || project.running) return;
    SIEGE.busy = true;
    launchBtn.disabled = true;
    resetSiege();
    setStatus("Running the siege", "#fbbf24");
    try {
      if (id === "siege_flood") await demoFlood();
      else if (id === "siege_breach") await demoBreach();
      else if (id === "siege_human") await demoHuman();
      else if (id === "siege_adapt") await demoAdapt();
      else await demoDeception();
    } finally {
      SIEGE.busy = false;
      launchBtn.disabled = false;
      restoreSiege(1200);
      setTimeout(() => { if (!SIEGE.busy) resetSiege(); }, 3400);
      setTimeout(() => { if (!SIEGE.busy) setStatus("Systems nominal", "#34d399"); }, 2600);
    }
  }

  // ---------------------------------------------------------- chapters / UI
  const rail = $("#rail");
  CHAPTERS.forEach((c, i) => {
    const b = document.createElement("button");
    b.className = "rail-item" + (i === 0 ? " active" : "") + (c.sub ? " sub" : "");
    b.dataset.partId = "lens." + c.id;
    b.innerHTML = '<span class="num">' + c.num + "</span><span class=\"lab\">" + c.label + '</span><span class="dot"></span>';
    b.addEventListener("click", () => setChapter(i));
    rail.appendChild(b);
  });

  const brief = $("#brief");
  const briefKicker = $("#briefKicker");
  const briefTitle = $("#briefTitle");
  const briefThesis = $("#briefThesis");
  const briefBody = $("#briefBody");

  function insiderCardHTML(id) {
    const d = INSIDER[id] || INSIDER[INSIDER_IDS[0]];
    let chips = "";
    d.catches.forEach(x => { chips += "<i>" + x + "</i>"; });
    return '<div class="ins-card">' +
      '<div class="ins-card-head"><span>' + d.tag + ' · insider</span><h4>' + d.title + '</h4></div>' +
      '<p class="ins-story">' + d.story + '</p>' +
      '<div class="ins-facts">' +
        '<div><span>Motive</span><p>' + d.motive + '</p></div>' +
        '<div><span>Access</span><p>' + d.access + '</p></div>' +
        '<div><span>They take</span><p>' + d.target + '</p></div>' +
      '</div>' +
      '<div class="ins-catches"><span>What catches them</span><div class="ins-chips">' + chips + '</div></div>' +
      '<p class="ins-insight">“' + d.insight + '”</p>' +
      '<div class="ins-mode">' +
        '<span>Outcome</span>' +
        '<button data-mode="threat" class="' + (state.insiderMode === "threat" ? "on" : "") + '">Threat materialises</button>' +
        '<button data-mode="control" class="' + (state.insiderMode === "control" ? "on" : "") + '">Test controls</button>' +
      '</div>' +
      '<button class="ins-run" data-run="' + id + '">Run this scenario →</button>' +
    '</div>';
  }

  function nistCardHTML(id) {
    const d = NIST[id] || NIST[NIST_IDS[0]];
    return '<div class="ins-card nist-card">' +
      '<div class="ins-card-head"><span>NIST CSF · ' + d.tag + '</span><h4>' + d.title + '</h4></div>' +
      '<p class="ins-story">' + d.asks + '</p>' +
      '<div class="ins-facts">' +
        '<div><span>Lives in</span><p>' + d.lives + '</p></div>' +
      '</div>' +
      '<p class="ins-insight">“' + d.question + '”</p>' +
      '<button class="ins-run" data-run="' + id + '">Show in the castle →</button>' +
    '</div>';
  }

  function channelCardHTML(id) {
    const d = CHANNELS[id] || CHANNELS.phones;
    return '<div class="ins-card">' +
      '<div class="ins-card-head"><span>CHANNEL · ' + d.tag + '</span><h4>' + d.title + '</h4></div>' +
      '<p class="ins-story">' + d.story + '</p>' +
      '<div class="ins-facts">' +
        '<div><span>Carries</span><p>' + d.carries + '</p></div>' +
        '<div><span>Fails when</span><p>' + d.risk + '</p></div>' +
      '</div>' +
      '<p class="ins-insight">“' + d.question + '”</p>' +
      '<button class="ins-run" data-run="' + id + '">Trace this channel →</button>' +
    '</div>';
  }

  function capLabel(id) {
    const p = PRODUCTS.find(x => x.id === id);
    return p ? p.name : id;
  }

  function yearRole(y) {
    const roles = CAREER.filter(r => y >= r.from && y <= r.to);
    roles.sort((a, b) => b.from - a.from);
    return roles[0] || null;
  }

  function dealMatches(d) {
    if (state.dealType !== "all" && d.type !== state.dealType) return false;
    if (state.dealYear && d.year !== state.dealYear) return false;
    if (!dealInEra(d)) return false;
    const f = state.capFilter;
    if (!f) return true;
    if (f.type === "ring") return (d.layers || []).indexOf(f.value) > -1;
    if (f.type === "skill") return (d.skills || []).indexOf(f.value) > -1;
    if (f.type === "product") return (d.products || []).indexOf(f.value) > -1;
    if (f.type === "issue") return d.pyramid && d.pyramid.issue === f.value;
    if (f.type === "challenge") return d.pyramid && d.pyramid.challenge === f.value;
    if (f.type === "offering") return d.pyramid && d.pyramid.offering === f.value;
    return true;
  }

  function dealFilterLabel() {
    const f = state.capFilter;
    if (!f) return "";
    if (f.type === "skill") return "Skill · " + f.value;
    if (f.type === "product") return "Offering · " + capLabel(f.value);
    if (f.type === "ring") return "Ring · " + LAYERS[f.value].name;
    return f.value;
  }

  function skillsHTML() {
    let h = '<h3>Skills matrix · August 2007</h3><p class="cap-note">Resources at level 3+ — global / APAC.</p>';
    SKILL_GROUPS.forEach(g => {
      h += '<div class="skill-group"><b>' + g.name + '</b><div class="skill-chips">';
      g.skills.forEach(sk => {
        h += '<button class="skill-chip" data-cap-type="skill" data-cap-value="' + sk.name + '">' + sk.name + ' <i>' + sk.g + ' / ' + sk.a + '</i></button>';
      });
      h += '</div></div>';
    });
    return h;
  }

  function productsHTML() {
    let h = '<h3>Products & offerings</h3><p class="cap-note">Verizon Business Security Solutions pyramid, 2008.</p>';
    PRODUCTS.forEach(p => {
      h += '<button class="prod-item" data-cap-type="product" data-cap-value="' + p.id + '">' +
        '<b>' + p.name + '</b><small>' + p.issue + ' · ' + p.layers.map(l => LAYERS[l].name).join(" · ") + '</small></button>';
    });
    return h;
  }

  function pyramidHTML() {
    let h = '<h3>The security pyramid</h3><p class="cap-note">Four levels: from the enterprise story to the service sold.</p>';
    h += '<div class="pyr-row l1"><span>L1</span><b>Securing the Extended Enterprise</b></div>';
    PYRAMID.issues.forEach(issue => {
      h += '<div class="pyr-issue"><button class="pyr-issue-name" data-cap-type="issue" data-cap-value="' + issue.name + '">' + issue.name + '</button><div class="pyr-challenges">';
      issue.challenges.forEach(ch => {
        h += '<button class="pyr-chip" data-cap-type="challenge" data-cap-value="' + ch + '">' + ch + '</button>';
      });
      h += '</div></div>';
    });
    h += '<div class="pyr-offerings"><b>Offerings</b><div class="skill-chips">';
    PYRAMID.offerings.forEach(o => {
      h += '<button class="pyr-chip" data-cap-type="offering" data-cap-value="' + o + '">' + o + '</button>';
    });
    h += '</div></div>';
    return h;
  }

  function yearCardHTML(y) {
    const r = yearRole(y);
    const n = DEALS.filter(d => d.year === y).length;
    return '<div class="ins-card year-card">' +
      '<div class="ins-card-head"><span>' + y + ' · ' + (r && r.security ? "security" : "career") + '</span><h4>' + (r ? r.company : "—") + '</h4></div>' +
      '<p class="ins-story">' + (r ? r.role : "") + '</p>' +
      (PERFORMANCE[y] ? '<div class="year-proof"><span>Performance</span><ul>' + PERFORMANCE[y].highlights.map(h => '<li>' + h + '</li>').join("") + '</ul></div>' : '') +
      (r ? '<p class="ins-insight">“' + r.note + '”</p>' : '') +
      '<p class="deal-source">' + (YEAR_NOTES[y] || (n ? n + " security deal(s) recorded." : "No named security deal recorded in the CV for this year.")) + '</p>' +
    '</div>';
  }

  function ringCountsHTML() {
    const rows = Object.keys(LAYERS).map(id => {
      const n = DEALS.filter(d => d.layers.indexOf(id) > -1).length;
      return { id: id, n: n };
    }).filter(r => r.n).sort((a, b) => b.n - a.n);
    let h = '<div class="ring-counts">';
    rows.forEach(r => {
      h += '<button class="ring-count" data-ring="' + r.id + '">' + LAYERS[r.id].name.replace(/^The /, "") + ' <b>' + r.n + '</b></button>';
    });
    return h + '</div>';
  }

  function dealPanelHTML() {
    let h = '<div class="track-tabs">';
    [["deals", "Deals"], ["skills", "Skills"], ["products", "Products"], ["pyramid", "Pyramid"]].forEach(([id, label]) => {
      h += '<button class="track-tab' + (state.trackTab === id ? " on" : "") + '" data-ttab="' + id + '">' + label + '</button>';
    });
    h += '</div>';

    if (state.trackTab === "skills") return h + skillsHTML();
    if (state.trackTab === "products") return h + productsHTML();
    if (state.trackTab === "pyramid") return h + pyramidHTML();

    h += '<div class="year-strip">';
    h += '<button class="year-btn all' + (!state.dealYear ? " on" : "") + '" data-year="all">All</button>';
    for (let y = 2002; y <= 2026; y++) {
      const n = DEALS.filter(d => d.year === y).length;
      h += '<button class="year-btn' + (n ? " has" : "") + (state.dealYear === y ? " on" : "") + '" data-year="' + y + '" aria-pressed="' + (state.dealYear === y) + '">' + y + '</button>';
    }
    h += '</div>';

    h += '<div class="track-links"><a href="https://www.chrisransford.com/#achievements" target="_blank" rel="noopener">Performance proof ↗</a><a href="evidence" target="_blank" rel="noopener">Print evidence ↗</a><button class="track-copy" data-copy-link="1">Copy view link</button></div>';
    h += '<div class="type-strip"><button class="type-btn' + (state.dealType === "all" ? " on" : "") + '" data-type="all">All types</button>';
    ["Bank", "Hotel", "Airline", "Utility", "Manufacturer", "Law firm", "Other"].forEach(t => {
      const n = DEALS.filter(d => d.type === t).length;
      h += '<button class="type-btn' + (state.dealType === t ? " on" : "") + '" data-type="' + t + '" aria-pressed="' + (state.dealType === t) + '">' + t + ' <i>' + n + '</i></button>';
    });
    h += '</div>';
    h += '<div class="deal-tools"><button class="labels-toggle' + (state.dealLabels ? " on" : "") + '" data-labels="1" aria-pressed="' + state.dealLabels + '">Labels ' + (state.dealLabels ? "on" : "off") + '</button><span>show every matched deal</span></div>';
    h += '<p class="cap-note">Ring counts overlay the deals per control — click one to filter. Pick a year to pin its deals, then click a gold pin on the castle to open it.</p>';
    h += ringCountsHTML();
    h += '<div class="ins-tabs deal-eras">';
    DEAL_ERAS.forEach(e => {
      h += '<button class="ins-tab' + (e.id === state.dealEra ? " active" : "") + '" data-era="' + e.id + '">' + e.label + '</button>';
    });
    h += '</div>';
    if (state.capFilter) {
      h += '<div class="cap-filter"><span>' + dealFilterLabel() + '</span><button class="cap-clear" data-cap-clear="1">× clear</button></div>';
    }

    const list = DEALS.filter(dealMatches);
    const d = DEALS.find(x => x.id === state.deal && dealMatches(x)) || list[0] || null;

    if (state.dealYear) {
      const r = yearRole(state.dealYear);
      if (r) h += '<p class="year-role"><b>' + state.dealYear + '</b> ' + r.company + ' — ' + r.role + '</p>';
      const p = PERFORMANCE[state.dealYear];
      if (p) h += '<p class="year-proof-line">' + p.highlights[0] + '</p>';
    }

    h += '<div class="deal-list">';
    list.forEach(x => {
      h += '<button class="deal-item' + (d && x.id === d.id ? " on" : "") + '" data-deal="' + x.id + '">' +
        '<span class="di-year">' + x.year + '</span>' +
        '<span class="di-client">' + x.client + '</span>' +
        '<span class="di-value">' + x.value + '</span></button>';
    });
    if (!list.length) {
      h += '<p class="cap-empty">No security deal recorded for this combination.</p>';
      h += '<button class="clear-filters" data-clear-all="1">Clear filters</button>';
    }
    h += '</div>';

    if (!d) {
      h += state.dealYear ? yearCardHTML(state.dealYear) : '';
      return h;
    }

    h += '<div class="ins-card deal-card">' +
      '<div class="ins-card-head"><span>' + d.sector + ' · ' + d.status + '</span><h4>' + d.client + '</h4></div>' +
      '<p class="ins-story">' + d.service + '</p>' +
      '<div class="ins-facts">' +
        '<div><span>Value</span><p>' + d.value + '</p></div>' +
        '<div><span>Security</span><p>' + d.security.join(" · ") + '</p></div>' +
      '</div>' +
      '<div class="deal-caps"><span>Skills</span><p>' + (d.skills || []).join(" · ") + '</p></div>' +
      '<div class="deal-caps"><span>Offerings</span><p>' + (d.products || []).map(capLabel).join(" · ") + '</p></div>' +
      '<p class="deal-pyramid">' + d.pyramid.issue + ' → ' + d.pyramid.challenge + ' → ' + d.pyramid.offering + '</p>' +
      '<div class="deal-map">' + d.layers.map(l => '<span class="deal-chip">' + LAYERS[l].name + '</span>').join("") + '</div>' +
      '<p class="ins-insight">“' + d.note + '”</p>' +
      '<p class="deal-source">' + d.period + ' · ' + d.employer + ' · ' + d.source + '</p>' +
      '<button class="ins-run" data-run="' + d.id + '">Show in the castle →</button>' +
    '</div>';
    return h;
  }

  function lifelineCardHTML(id) {
    const d = LIFELINES[id] || LIFELINES.internet;
    return '<div class="ins-card">' +
      '<div class="ins-card-head"><span>LIFELINE · ' + d.tag + '</span><h4>' + d.title + '</h4></div>' +
      '<p class="ins-story">' + d.story + '</p>' +
      '<div class="ins-facts">' +
        '<div><span>Carries</span><p>' + d.carries + '</p></div>' +
        '<div><span>Fails when</span><p>' + d.risk + '</p></div>' +
      '</div>' +
      '<p class="ins-insight">“' + d.question + '”</p>' +
      '<button class="ins-run" data-run="' + id + '">Trace this lifeline →</button>' +
    '</div>';
  }

  function siegeCardHTML(id) {
    const d = SIEGE_DEMOS[id] || SIEGE_DEMOS[SIEGE_IDS[0]];
    return '<div class="ins-card siege-card">' +
      '<div class="ins-card-head"><span>' + d.full + ' · siege</span><h4>' + d.title + '</h4></div>' +
      '<p class="ins-story">' + d.story + '</p>' +
      '<div class="ins-facts">' +
        '<div><span>Changes</span><p>' + d.changes + '</p></div>' +
        '<div><span>Lesson</span><p>' + d.lesson + '</p></div>' +
      '</div>' +
      '<p class="ins-insight">“' + d.question + '”</p>' +
      '<button class="ins-run" data-run="' + id + '">Run this demo →</button>' +
    '</div>';
  }

  function renderBrief(c) {
    briefKicker.textContent = c.kicker;
    briefTitle.textContent = c.title;
    briefThesis.textContent = c.thesis;

    let html = "";
    if (c.controls === "nist") {
      html += nistCardHTML(state.nist);
    } else if (c.controls === "siege") {
      html += '<h3>Five siege lessons</h3><div class="ins-tabs siege-tabs">';
      SIEGE_IDS.forEach(id => {
        html += '<button class="ins-tab' + (id === state.siege ? " active" : "") + '" data-ins="' + id + '">' + SIEGE_DEMOS[id].tag + '</button>';
      });
      html += '</div>' + siegeCardHTML(state.siege);
    } else if (c.controls === "insider") {
      html += '<h3>Five insiders</h3><div class="ins-tabs">';
      INSIDER_IDS.forEach(id => {
        html += '<button class="ins-tab' + (id === state.insider ? " active" : "") + '" data-ins="' + id + '">' + INSIDER[id].tag + '</button>';
      });
      html += '</div>' + insiderCardHTML(state.insider);
    } else if (c.controls === "lifelines") {
      html += '<h3>Four lifelines</h3><div class="ins-tabs">';
      LIFELINE_IDS.forEach(id => {
        html += '<button class="ins-tab' + (id === state.lifeline ? " active" : "") + '" data-ins="' + id + '">' + LIFELINES[id].tag + '</button>';
      });
      html += '</div>' + lifelineCardHTML(state.lifeline);
    } else if (c.controls === "track") {
      html += dealPanelHTML();
    } else if (c.controls === "channels") {
      html += '<h3>Five channels</h3><div class="ins-tabs">';
      CHANNEL_IDS.forEach(id => {
        html += '<button class="ins-tab' + (id === state.channel ? " active" : "") + '" data-ins="' + id + '">' + CHANNELS[id].tag + '</button>';
      });
      html += '</div>' + channelCardHTML(state.channel);
    } else {
      html += '<h3>Three things that matter</h3><ul class="points">';
      c.points.forEach(p => { html += "<li>" + p + "</li>"; });
      html += "</ul>";
    }
    if (c.id === "fortress") html += assetHTML();
    if (c.controls !== "siege" && c.controls !== "nist") {
      html += '<div class="board-q"><span>The board question</span><p>' + c.boardQ + "</p></div>";
    }

    if (c.controls === "risk") {
      html += '<a class="case-link" href="cases.html">Real breach costs — the evidence <span>→</span></a>';
    }
    if (c.controls === "risk" || c.controls === "insurance") {
      html += riskControlsHTML(c.controls);
    }
    if (c.controls === "layers") {
      html += '<h3>Defences</h3><div id="layerHost"></div>';
    }
    if (c.controls !== "insider") {
      html += '<div class="proof"><div class="seal">CR</div><div>' + c.proof + "</div></div>";
    }
    briefBody.innerHTML = html;

    if (c.controls === "layers") buildLayerControls($("#layerHost"));
    if (c.controls === "risk" || c.controls === "insurance") bindRiskControls();
    if (c.id === "fortress") {
      document.querySelectorAll(".ab-chip").forEach(b => {
        b.addEventListener("click", () => setAsset(b.dataset.asset));
      });
    }
    if (c.controls === "nist") {
      document.querySelectorAll(".ins-run").forEach(b => {
        b.addEventListener("click", () => nistHighlight(b.dataset.run));
      });
    }
    if (c.controls === "lifelines") {
      document.querySelectorAll(".ins-tab").forEach(b => {
        b.addEventListener("click", () => {
          state.lifeline = b.dataset.ins;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          lifelineFocus(state.lifeline);
        });
      });
      document.querySelectorAll(".ins-run").forEach(b => {
        b.addEventListener("click", () => lifelineFocus(b.dataset.run));
      });
    }
    if (c.controls === "track") {
      document.querySelectorAll(".track-tab").forEach(b => {
        b.addEventListener("click", () => {
          state.trackTab = b.dataset.ttab;
          renderBrief(CHAPTERS[state.chapter]);
          if (b.dataset.ttab !== "deals") {
            const c = CHAPTERS[state.chapter];
            flyTo(camFit(c.camera), c.target, 900);
          }
        });
      });
      document.querySelectorAll("[data-cap-type]").forEach(b => {
        b.addEventListener("click", () => {
          state.capFilter = { type: b.dataset.capType, value: b.dataset.capValue };
          state.trackTab = "deals";
          const first = DEALS.filter(dealMatches)[0];
          if (first) state.deal = first.id;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          if (first) focusDeal(first.id);
        });
      });
      document.querySelectorAll(".cap-clear").forEach(b => {
        b.addEventListener("click", () => {
          state.capFilter = null;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
        });
      });
      document.querySelectorAll(".ring-count").forEach(b => {
        b.addEventListener("click", () => filterByRing(b.dataset.ring));
      });
      document.querySelectorAll("[data-clear-all]").forEach(b => {
        b.addEventListener("click", () => {
          state.dealType = "all";
          state.dealYear = null;
          state.dealEra = "all";
          state.capFilter = null;
          state.deal = DEALS[0] ? DEALS[0].id : null;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          if (state.deal) focusDeal(state.deal, true);
        });
      });
      document.querySelectorAll("[data-copy-link]").forEach(b => {
        b.addEventListener("click", async () => {
          const u = new URL(location.href);
          const p = new URLSearchParams();
          p.set("lens", "track");
          if (state.dealType !== "all") p.set("type", state.dealType);
          if (state.dealYear) p.set("year", state.dealYear);
          if (state.capFilter && state.capFilter.type === "ring") p.set("ring", state.capFilter.value);
          if (state.dealLabels) p.set("labels", "1");
          u.search = p.toString();
          const link = u.toString();
          try {
            await navigator.clipboard.writeText(link);
            setStatus("Link copied — filtered view", "#38bdf8");
          } catch (e) {
            prompt("Copy this link", link);
          }
          log("deals", "Filtered view link copied", "ok");
        });
      });
      document.querySelectorAll(".labels-toggle").forEach(b => {
        b.addEventListener("click", () => {
          state.dealLabels = !state.dealLabels;
          renderBrief(CHAPTERS[state.chapter]);
          renderDealLabels();
          if (state.dealLabels && innerWidth <= 980) brief.classList.remove("open");
          setStatus(state.dealLabels ? "Deal labels on — every matched deal" : "Deal labels off", "#fbbf24");
        });
      });
      document.querySelectorAll(".type-btn").forEach(b => {
        b.addEventListener("click", () => {
          state.dealType = b.dataset.type;
          const first = DEALS.filter(dealMatches)[0];
          state.deal = first ? first.id : null;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          if (first) focusDeal(first.id, true);
        });
      });
      document.querySelectorAll(".year-btn").forEach(b => {
        b.addEventListener("click", () => {
          state.dealYear = b.dataset.year === "all" ? null : Number(b.dataset.year);
          state.dealEra = "all";
          state.capFilter = null;
          const first = DEALS.filter(dealMatches)[0];
          state.deal = first ? first.id : null;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          if (first) focusDeal(first.id, true);
          else {
            setStatus("YEAR · " + b.dataset.year + " — career record", "#38bdf8");
            Object.values(dealMarkerEls).forEach(m => { m.scale.setScalar(0.65); m.userData.label.visible = false; });
            const c = CHAPTERS[state.chapter];
            flyTo(camFit(c.camera), c.target, 900);
          }
        });
      });
      document.querySelectorAll(".deal-eras .ins-tab").forEach(b => {
        b.addEventListener("click", () => {
          state.dealEra = b.dataset.era;
          state.dealYear = null;
          const first = DEALS.filter(dealMatches)[0];
          if (first) state.deal = first.id;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          if (state.deal) focusDeal(state.deal);
        });
      });
      document.querySelectorAll(".deal-item").forEach(b => {
        b.addEventListener("click", () => {
          state.deal = b.dataset.deal;
          renderBrief(CHAPTERS[state.chapter]);
          focusDeal(state.deal);
        });
      });
      document.querySelectorAll(".ins-run").forEach(b => {
        b.addEventListener("click", () => focusDeal(b.dataset.run));
      });
    }
    if (c.controls === "channels") {
      document.querySelectorAll(".ins-tab").forEach(b => {
        b.addEventListener("click", () => {
          state.channel = b.dataset.ins;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          channelFocus(state.channel);
        });
      });
      document.querySelectorAll(".ins-run").forEach(b => {
        b.addEventListener("click", () => channelFocus(b.dataset.run));
      });
    }
    if (c.controls === "siege") {
      document.querySelectorAll(".ins-tab").forEach(b => {
        b.addEventListener("click", () => {
          if (SIEGE.busy || project.running) { setStatus("Demo running — one moment", "#fbbf24"); return; }
          state.siege = b.dataset.ins;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
        });
      });
      document.querySelectorAll(".ins-run").forEach(b => {
        b.addEventListener("click", () => runSiege(b.dataset.run));
      });
    }
    if (c.controls === "insider") {
      document.querySelectorAll(".ins-tab").forEach(b => {
        b.addEventListener("click", () => {
          state.insider = b.dataset.ins;
          state.threat = b.dataset.ins;
          renderBrief(CHAPTERS[state.chapter]);
          renderConsole();
          insiderZone(state.insider);
          state.ztStep = state.zt ? 2 : 0;
          updateNextStep();
        });
      });
      document.querySelectorAll(".ins-run").forEach(b => {
        b.addEventListener("click", () => {
          state.threat = b.dataset.run;
          state.insider = b.dataset.run;
          renderConsole();
          runAttack();
        });
      });
      document.querySelectorAll(".ins-mode button").forEach(b => {
        b.addEventListener("click", () => {
          state.insiderMode = b.dataset.mode;
          document.querySelectorAll(".ins-mode button").forEach(x => x.classList.toggle("on", x === b));
        });
      });
    }
    renderDealLabels();
  }

  function setChapter(i) {
    state.chapter = i;
    const c = CHAPTERS[i];
    camFocusGate = false;
    camSaved = null;
    siegeCam = null;
    if (!SIEGE.busy) resetSiege();

    document.querySelectorAll(".rail-item").forEach((el, k) => el.classList.toggle("active", k === i));
    renderBrief(c);
    brief.scrollTop = 0;
    const srAnnounce = document.getElementById("srAnnounce");
    if (srAnnounce) srAnnounce.textContent = "Chapter " + (i + 1) + " of " + CHAPTERS.length + ": " + c.title;

    // lens overlays
    Object.entries(lensGroups).forEach(([k, g]) => { g.visible = k === c.lens; });

    clearFocus();
    // the insider token lives in the courtyard when the lens is open
    updateNistBar();
    updateNextStep();
    updateLensMenu();
    const lm = $("#lensMenu"); if (lm) lm.classList.remove("on");
    const lb = $("#lensBtn"); if (lb) lb.setAttribute("aria-expanded", "false");
    if (c.lens === "insider") {
      insiderToken.position.set(1.9, 0.02, 3.0);
      insiderToken.visible = true;
      wardLight.intensity = 1.7;
      zoneLight.intensity = 1.7;
      court.material.emissive.setHex(0x24313f);
      court.material.emissiveIntensity = 0.55;
      insiderZone(state.insider);
    } else {
      if (!state.running) insiderToken.visible = false;
      wardLight.intensity = 0;
      zoneLight.intensity = 0;
      court.material.emissive.setHex(0x000000);
      court.material.emissiveIntensity = 0;
    }
    renderConsole();
    updateDealCounts();
    updateDealPins();

    // gem state
    if (c.lens === "risk") {
      gem.material.color.setHex(0xff8fa0);
      gem.material.emissive.setHex(0xe11d48);
      gemLight.color.setHex(0xff5470);
      gemLight.intensity = 2.2;
      gemHalo.material.color.setHex(0xff7a90);
    } else {
      applyTreasure();
    }

    // camera (pull back on portrait screens where horizontal FOV is narrow)
    flyTo(camFit(c.camera), c.target, reduced || !booted ? 0 : 1250);

    // mobile: keep the model visible; the brief is opened on demand
    if (innerWidth <= 980 && booted) brief.classList.remove("open");

    log("lens", "Lens: " + c.title, "");
  }

  function camFit(p) {
    const a = innerWidth / innerHeight;
    const k = a < 0.8 ? 1.8 : a < 1.05 ? 1.35 : 1;
    return [p[0] * k, p[1] * k, p[2] * k];
  }

  function flyTo(pos, target, dur) {
    const p0 = camera.position.clone(), p1 = V(pos);
    const t0 = controls.target.clone(), t1 = V(target);
    if (!dur) { camera.position.copy(p1); controls.target.copy(t1); controls.update(); return; }
    const start = performance.now();
    controls.autoRotate = false;
    state.autoRotate = false;
    state.camTween = true;
    function step(t) {
      const p = Math.min(1, (t - start) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      camera.position.lerpVectors(p0, p1, e);
      controls.target.lerpVectors(t0, t1, e);
      controls.update();
      if (p < 1) requestAnimationFrame(step);
      else { state.camTween = false; state.idleSince = performance.now() + 6000; }
    }
    requestAnimationFrame(step);
  }

  // threats UI (context-aware: standard threats, or insider scenarios)
  const threatHost = $("#threats");
  const STANDARD_IDS = Object.keys(THREATS).filter(id => !THREATS[id].insider && id !== "ddos");
  function renderConsole() {
    const lens = CHAPTERS[state.chapter].lens;
    const isIns = lens === "insider";
    const isSiege = lens === "siege";
    const isNist = lens === "nist";
    const isLife = lens === "lifelines";
    const isChannel = lens === "channels";
    const isTrack = lens === "track";
    const list = isTrack ? DEAL_ERAS.map(e => e.id) : isChannel ? CHANNEL_IDS : isLife ? LIFELINE_IDS : isNist ? NIST_IDS : isSiege ? SIEGE_IDS : isIns ? INSIDER_IDS : STANDARD_IDS;
    const sel = isTrack ? state.dealEra : isChannel ? state.channel : isLife ? state.lifeline : isNist ? state.nist : isSiege ? state.siege : state.threat;
    if (list.indexOf(sel) === -1) {
      if (isTrack) state.dealEra = list[0];
      else if (isChannel) state.channel = list[0];
      else if (isLife) state.lifeline = list[0];
      else if (isNist) state.nist = list[0];
      else if (isSiege) state.siege = list[0];
      else state.threat = list.indexOf("ransomware") > -1 ? "ransomware" : list[0];
    }
    threatHost.innerHTML = "";
    list.forEach(id => {
      const label = isTrack ? (DEAL_ERAS.find(e => e.id === id) || {}).label : isChannel ? CHANNELS[id].tag : isLife ? LIFELINES[id].tag : isNist ? NIST[id].tag : isSiege ? SIEGE_DEMOS[id].tag : THREATS[id].label;
      const b = document.createElement("button");
      b.className = "threat" + (id === (isTrack ? sel : isChannel ? state.channel : isLife ? state.lifeline : isNist ? state.nist : isSiege ? state.siege : state.threat) ? " sel" : "");
      b.dataset.id = id;
      b.dataset.partId = isChannel ? "channel." + id : isLife ? "lifeline." + id : isNist ? "nist." + id : isSiege ? "siege." + id.replace(/^siege_/, "") : isIns ? "insider." + id.replace(/^insider_/, "") : "threat." + id;
      b.textContent = label;
      b.addEventListener("click", () => {
        if (project.running || SIEGE.busy) return;
        if (isTrack) {
          state.dealEra = id;
          const first = DEALS.filter(dealInEra)[0];
          if (first) state.deal = first.id;
          renderBrief(CHAPTERS[state.chapter]);
          if (state.deal) focusDeal(state.deal);
        } else if (isChannel) {
          state.channel = id;
          renderBrief(CHAPTERS[state.chapter]);
          channelFocus(id);
        } else if (isLife) {
          state.lifeline = id;
          renderBrief(CHAPTERS[state.chapter]);
          lifelineFocus(id);
        } else if (isNist) {
          state.nist = id;
          renderBrief(CHAPTERS[state.chapter]);
          nistHighlight(id);
        } else if (isSiege) {
          state.siege = id;
          renderBrief(CHAPTERS[state.chapter]);
        } else {
          state.threat = id;
          if (THREATS[id].insider) {
            state.insider = id;
            renderBrief(CHAPTERS[state.chapter]);
            insiderZone(id);
            state.ztStep = state.zt ? 2 : 0;
            updateNextStep();
          }
        }
        renderConsole();
        const tactic = !isNist && !isSiege && !isLife && !isChannel && !isTrack && THREATS[id] && THREATS[id].tactic ? " — " + THREATS[id].tactic : "";
        if (tactic) setStatus(THREATS[id].label + " — " + THREATS[id].tactic, "#fbbf24");
        log("select", (isNist ? "NIST function: " : isSiege ? "Siege demo: " : THREATS[id].insider ? "Insider scenario: " : "Threat selected: ") + label + tactic, "");
      });
      threatHost.appendChild(b);
    });
    launchBtn.textContent = isTrack ? "Show this deal" : isChannel ? "Trace the channel" : isLife ? "Trace the lifeline" : isNist ? "Show in the castle" : isSiege ? "Run the siege" : isIns ? "Run scenario" : "Launch attack";
    const tag = document.querySelector(".console-head .tag");
    if (tag) tag.textContent = isTrack ? "Security deals" : isChannel ? "Comms & IT channels" : isLife ? "Lifelines" : isNist ? "NIST CSF cycle" : isSiege ? "Siege demos" : isIns ? "Insider scenarios" : "Attack console";
  }

  launchBtn.addEventListener("click", () => {
    const lens = CHAPTERS[state.chapter].lens;
    if (lens === "track") focusDeal(state.deal);
    else if (lens === "channels") channelFocus(state.channel);
    else if (lens === "lifelines") lifelineFocus(state.lifeline);
    else if (lens === "nist") nistHighlight(state.nist);
    else if (lens === "siege") runSiege(state.siege);
    else runAttack();
  });
  $("#zt").addEventListener("change", e => setZeroTrust(e.target.checked));

  // NIST top bar
  document.querySelectorAll("#nistBar button").forEach(b => {
    b.addEventListener("click", () => {
      if (CHAPTERS[state.chapter].lens !== "nist") return;
      state.nist = b.dataset.nist;
      renderBrief(CHAPTERS[state.chapter]);
      renderConsole();
      nistHighlight(state.nist);
    });
  });

  // enterprise lens menu
  const ENTERPRISE_LENSES = [
    { idx: 1, num: "02", title: "Security", line: "The chain: FW → IDS → IPS → SecOps", c: "#38bdf8" },
    { idx: 7, num: "03", title: "Risk", line: "What failure costs — inherent vs residual", c: "#fb7185" },
    { idx: 8, num: "04", title: "Governance", line: "Who decides, who owns, who can stop it", c: "#22d3ee" },
    { idx: 9, num: "05", title: "Compliance", line: "Prove what you said — not that you are safe", c: "#818cf8" },
    { idx: 10, num: "06", title: "Insurance", line: "Transfer what you cannot survive", c: "#fbbf24" },
    { idx: 11, num: "07", title: "Track record", line: "29 security deals, 2002–2022", c: "#fb923c" }
  ];
  (function buildLensMenu() {
    const grid = $("#lmGrid"), menu = $("#lensMenu"), btn = $("#lensBtn");
    if (!grid || !menu || !btn) return;
    ENTERPRISE_LENSES.forEach(l => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lm-tile";
      b.dataset.idx = l.idx;
      b.dataset.partId = "lens." + CHAPTERS[l.idx].id;
      b.style.setProperty("--c", l.c);
      b.innerHTML = '<span class="lm-num">' + l.num + '</span><span class="lm-title">' + l.title + '</span><span class="lm-line">' + l.line + '</span>';
      b.addEventListener("click", () => {
        setChapter(l.idx);
        menu.classList.remove("on");
        btn.setAttribute("aria-expanded", "false");
      });
      grid.appendChild(b);
    });
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const on = menu.classList.toggle("on");
      btn.setAttribute("aria-expanded", on ? "true" : "false");
    });
    document.addEventListener("click", e => {
      if (!menu.classList.contains("on")) return;
      if (menu.contains(e.target) || btn.contains(e.target)) return;
      menu.classList.remove("on");
      btn.setAttribute("aria-expanded", "false");
    });
    addEventListener("keydown", e => {
      if (e.key !== "Escape" || !menu.classList.contains("on")) return;
      menu.classList.remove("on");
      btn.setAttribute("aria-expanded", "false");
      btn.focus();
    });
  })();

  function updateLensMenu() {
    document.querySelectorAll(".lm-tile").forEach(t => {
      t.classList.toggle("on", Number(t.dataset.idx) === state.chapter);
    });
  }

  // ring label mode
  document.querySelectorAll("#labelmode button").forEach(b => {
    b.addEventListener("click", () => {
      state.labelMode = b.dataset.mode;
      document.querySelectorAll("#labelmode button").forEach(x => {
        x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      updateHotspotLabels();
      log("view", state.labelMode === "risk"
        ? "Ring labels: the risk each ring carries"
        : "Ring labels: the technology each ring is", "");
    });
  });

  const dealToggle = document.getElementById("dealToggle");
  if (dealToggle) {
    dealToggle.addEventListener("click", () => {
      state.dealOverlay = !state.dealOverlay;
      updateDealCounts();
      setStatus(state.dealOverlay ? "Deal overlay on — counts on every ring" : "Deal overlay off", "#fbbf24");
      log("deals", state.dealOverlay ? "CV deal overlay on" : "CV deal overlay off", "ok");
    });
  }

  // keyboard
  addEventListener("keydown", e => {
    // Never steal browser shortcuts (Cmd/Ctrl+A, Cmd/Ctrl+F …), never fire while
    // typing into a field, and stay out of the way while the lens menu is open.
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
    const lensMenuEl = $("#lensMenu");
    if (lensMenuEl && lensMenuEl.classList.contains("on")) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= CHAPTERS.length) setChapter(n - 1);
    if (e.key === "a" || e.key === "A") {
      const lens = CHAPTERS[state.chapter].lens;
      if (lens === "nist") nistHighlight(state.nist);
      else if (lens === "siege") runSiege(state.siege);
      else runAttack();
    }
    if (e.key === "h" || e.key === "H") setClean(!cleanMode);
    if (e.key === "Escape") clearFocus();
    if (e.key === "f" || e.key === "F") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
      else document.exitFullscreen && document.exitFullscreen();
    }
  });

  // mobile brief toggle
  const briefToggleBtn = $("#briefToggle");
  briefToggleBtn.addEventListener("click", () => {
    const open = brief.classList.toggle("open");
    briefToggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  $("#briefClose").addEventListener("click", () => brief.classList.remove("open"));

  // ---------------------------------------------------------- loop
  let t0 = performance.now();
  function animate() {
    requestAnimationFrame(animate);
    const t = performance.now();
    const dt = Math.min(0.05, (t - t0) / 1000);
    t0 = t;

    waterUniforms.uTime.value += dt;
    if (searchlights.length) {
      searchlights.forEach((s, i) => { if (s.userData.spin) s.rotation.z += s.userData.spin * dt; });
    }

    // mist drift
    const mist = scene.userData.mist;
    if (mist) mist.children.forEach((c, i) => { c.position.x += Math.sin(t / 4000 + i) * 0.0008; });

    // motes drift
    const mo = scene.userData.motes;
    if (mo) {
      for (let i = 0; i < mo.spd.length; i++) {
        mo.pos[i * 3 + 1] += mo.spd[i] * dt;
        if (mo.pos[i * 3 + 1] > 8.5) mo.pos[i * 3 + 1] = 0.2;
      }
      mo.p.geometry.attributes.position.needsUpdate = true;
    }

    // banner
    const banner = gateGroup.getObjectByName("banner");
    if (banner) banner.rotation.y = -0.25 + Math.sin(t / 900) * 0.18;

    // gem orbit
    if (gem) {
      gem.rotation.y += dt * 0.6;
      gem.rotation.x = Math.sin(t / 2200) * 0.15;
      gem.position.y = 5.35 + Math.sin(t / 1400) * 0.05;
      gemHalo.position.y = gem.position.y;
      gemHalo.material.opacity = 0.55 + Math.sin(t / 700) * 0.1;
      gemLight.intensity = (state.chapter === 2 ? 2.2 : 1.5) + Math.sin(t / 600) * 0.18;
      vaultGroup.children.forEach(ch => {
        if (ch.name && ch.name.indexOf("shard") === 0) {
          const a = ch.userData.a + t / 2600;
          ch.position.set(Math.cos(a) * ch.userData.r, gem.position.y + Math.sin(a * 2) * 0.14, Math.sin(a) * ch.userData.r);
          ch.rotation.y += dt * 2;
        }
      });
    }

    // lens animations
    if (lensGroups.risk.visible && lensGroups.risk.userData.halo) {
      const h = lensGroups.risk.userData.halo;
      const s = 1 + Math.sin(t / 420) * 0.07;
      h.scale.set(s, s, s);
      h.material.opacity = 0.55 + Math.sin(t / 420) * 0.25;
    }
    if (netBomb) {
      netBomb.rotation.y += 0.012;
      const s = 1 + Math.sin(t / 180) * 0.1;
      netBomb.scale.set(s, s, s);
    }
    if (focusMarker.visible) {
      const s = 1 + Math.sin(t / 420) * 0.06;
      focusMarker.scale.set(s, 1, s);
      focusMarker.children[0].material.opacity = 0.55 + Math.sin(t / 420) * 0.25;
    }
    if (ztGroup.visible) {
      ztDome.material.opacity = 0.045 + Math.sin(t / 900) * 0.012;
      ztWire.material.opacity = 0.11 + Math.sin(t / 900 + 1) * 0.025;
    }
    if (lensGroups.insider.visible) {
      const pulse = 0.82 + Math.sin(t / 650) * 0.18;
      wardPool.material.opacity = 0.13 * pulse;
      wardRing.material.opacity = 0.4 * pulse;
      zoneRing.material.opacity = 0.6 * pulse;
      zonePool.material.opacity = 0.22 * pulse;
    }
    if (lensGroups.insurance.visible && lensGroups.insurance.userData.domeMat) {
      lensGroups.insurance.userData.domeMat.uniforms.uTime.value = t / 1000;
    }

    // projectile trail
    if (projectile.visible) {
      trailHist.unshift(projectile.position.clone());
      if (trailHist.length > TRAIL_N) trailHist.pop();
      for (let i = 0; i < TRAIL_N; i++) {
        const p = trailHist[Math.min(i, trailHist.length - 1)] || projectile.position;
        trailPos[i * 3] = p.x; trailPos[i * 3 + 1] = p.y; trailPos[i * 3 + 2] = p.z;
      }
      trailGeo.attributes.position.needsUpdate = true;
      trail.visible = true;
    } else { trail.visible = false; }

    // effects
    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i];
      e.t += dt;
      const p = Math.min(1, e.t / e.dur);
      if (e.kind === "ring") {
        const s = 1 + p * 11;
        e.obj.scale.set(s, s, s);
        e.obj.material.opacity = 0.95 * (1 - p);
      } else if (e.kind === "flash") {
        const s = 1.2 + p * 3.2;
        e.obj.scale.set(s, s, 1);
        e.obj.material.opacity = 0.8 * (1 - p);
      } else if (e.kind === "beam") {
        e.obj.material.opacity = 0.8 * (1 - p);
      } else if (e.kind === "shard") {
        e.obj.position.addScaledVector(e.obj.userData.v, dt);
        e.obj.userData.v.y -= dt * 3.2;
        e.obj.material.opacity = 1 - p;
        e.obj.material.transparent = true;
      }
      if (p >= 1) {
        world.remove(e.obj);
        if (e.obj.geometry) e.obj.geometry.dispose();
        if (e.obj.material) e.obj.material.dispose();
        effects.splice(i, 1);
      }
    }

    // flashes decay
    for (let i = flashes.length - 1; i >= 0; i--) {
      const f = flashes[i];
      f.t += dt;
      const k = Math.max(0, 1 - f.t / 0.55);
      f.ms.forEach(x => { x.m.emissiveIntensity = x.base + 2.2 * k; });
      if (f.t > 0.55) { f.ms.forEach(x => { x.m.emissiveIntensity = x.base; }); flashes.splice(i, 1); }
    }

    // idle auto-rotate resume
    if (!state.camTween && performance.now() - state.idleSince > 22000 && !state.running) {
      controls.autoRotate = !reduced;
    }

    controls.update();
    updateHotspots();

    // camera shake (applied only for the render, so the orbit never drifts)
    let shx = 0, shy = 0;
    if (shakeMag > 0) {
      const e = (performance.now() - shakeT) / 900;
      if (e >= 1) { shakeMag = 0; }
      else {
        const k = shakeMag * (1 - e) * 0.2;
        shx = (Math.random() - 0.5) * k;
        shy = (Math.random() - 0.5) * k;
        camera.position.x += shx; camera.position.y += shy;
      }
    }
    composer.render();
    camera.position.x -= shx; camera.position.y -= shy;
  }

  // ---------------------------------------------------------- resize
  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    const c = CHAPTERS[state.chapter];
    if (c) flyTo(camFit(c.camera), c.target, 0);
    renderer.setSize(innerWidth, innerHeight);
    composer.setSize(innerWidth, innerHeight);
    bloom.setSize(innerWidth, innerHeight);
  });

  // ---------------------------------------------------------- part ids / spec api
  const partIndex = new Map();
  const SPEC_VERSION = "2026-11-29";
  const SPEC_BUILD = "v29.11";

  function slugPart(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "part";
  }

  function assignPartIds() {
    const seeds = [
      [court, "castle.court"],
      [breachSide, "castle.breach-wall"],
      [rubble, "castle.rubble"],
      [posternGroup, "castle.postern"],
      [stores, "castle.stores"],
      [decoy, "castle.decoy"],
      [trapCage, "castle.trap"],
      [insiderToken, "castle.insider-token"],
      [ztGroup, "layer.zero-trust"],
      [focusMarker, "ui.focus-marker"]
    ];
    seeds.forEach(([o, id]) => { if (o) o.userData.partId = id; });
    garrison.forEach((g, i) => { g.userData.partId = "castle.garrison." + (i + 1); });
    attackers.forEach((g, i) => { g.userData.partId = "castle.attacker." + (i + 1); });
    Object.entries(layerGroup).forEach(([id, g]) => { g.userData.partId = "layer." + id; });
    Object.entries(lensGroups).forEach(([id, g]) => { g.userData.partId = "lens." + id; });

    const walk = (o, parent) => {
      let id = o.userData.partId;
      if (!id) {
        const idx = o.parent ? o.parent.children.indexOf(o) : 0;
        const base = o.name ? slugPart(o.name) : o.type.toLowerCase();
        id = parent + "/" + base + "-" + idx;
      }
      let uniq = id, n = 2;
      while (partIndex.has(uniq)) uniq = id + "-" + n++;
      o.userData.partId = uniq;
      partIndex.set(uniq, o);
      o.children.forEach(c => walk(c, uniq));
    };
    walk(world, "world");
    world.updateMatrixWorld(true);
  }

  function partChapterIndex(id) {
    if (!id) return null;
    if (id.indexOf("lens.") === 0) {
      const i = CHAPTERS.findIndex(c => c.id === id.slice(5));
      return i >= 0 ? i : null;
    }
    if (id.indexOf("layer.") === 0) return CHAPTERS.findIndex(c => c.id === "security");
    if (id.indexOf("lifeline.") === 0) return CHAPTERS.findIndex(c => c.id === "lifelines");
    if (id.indexOf("channel.") === 0) return CHAPTERS.findIndex(c => c.id === "channels");
    if (id.indexOf("insider.") === 0) return CHAPTERS.findIndex(c => c.id === "insider");
    if (id.indexOf("siege.") === 0) return CHAPTERS.findIndex(c => c.id === "siege");
    if (id.indexOf("nist.") === 0) return CHAPTERS.findIndex(c => c.id === "nist");
    if (id.indexOf("threat.") === 0) {
      const k = id.slice(7);
      if (THREATS[k] && THREATS[k].insider) return CHAPTERS.findIndex(c => c.id === "insider");
      return CHAPTERS.findIndex(c => c.id === "security");
    }
    if (id.indexOf("hotspot.") === 0) return CHAPTERS.findIndex(c => c.id === "security");
    if (id.indexOf("asset.") === 0) return CHAPTERS.findIndex(c => c.id === "fortress");
    if (id.indexOf("deal.") === 0) return CHAPTERS.findIndex(c => c.id === "track");
    if (id.indexOf("capability.") === 0) return CHAPTERS.findIndex(c => c.id === "track");
    if (/^castle\.(garrison|attacker|breach|rubble|postern|decoy|trap)/.test(id)) return CHAPTERS.findIndex(c => c.id === "siege");
    if (id.indexOf("castle.insider") === 0) return CHAPTERS.findIndex(c => c.id === "insider");
    return null;
  }

  function applyTreasure() {
    const t = TREASURES[state.asset] || TREASURES.data;
    if (CHAPTERS[state.chapter].lens === "risk") return;
    gem.material.color.setHex(t.color);
    gem.material.emissive.setHex(t.emissive);
    gemLight.color.setHex(t.emissive);
    gemLight.intensity = 1.5;
    gemHalo.material.color.setHex(t.halo);
  }

  function setAsset(key) {
    const t = TREASURES[key];
    if (!t) return false;
    state.asset = key;
    LAYERS.vault.name = t.name;
    LAYERS.vault.control = t.control;
    LAYERS.vault.short = t.short;
    LAYERS.vault.sub = t.sub;
    LAYERS.vault.tech = t.tech;
    LAYERS.vault.risk = t.risk;
    const el = hotspotEls.vault;
    if (el) {
      const b = el.querySelector("b");
      if (b) b.textContent = t.name;
    }
    updateHotspotLabels();
    applyTreasure();
    renderBrief(CHAPTERS[state.chapter]);
    renderConsole();
    setStatus("The asset — " + t.name, "#fbbf24");
    log("asset", "Asset → " + t.name + " · " + t.tech, "ok");
    return true;
  }

  function assetHTML() {
    let h = '<div class="asset-box"><div class="ab-head">The asset <span>what the jewel is</span></div><div class="ab-row">';
    TREASURE_IDS.forEach(id => {
      h += '<button class="ab-chip' + (id === state.asset ? " on" : "") + '" data-asset="' + id + '">' + TREASURES[id].tag + '</button>';
    });
    h += '</div><p class="ab-note">Data, gold, oil, chips, the formula — the jewel is whatever the business cannot lose. Pick one and the label, colour and vault copy change.</p></div>';
    return h;
  }

  function focusEntity(id) {
    const dot = id.indexOf(".");
    const kind = dot > -1 ? id.slice(0, dot) : id;
    const key = dot > -1 ? id.slice(dot + 1) : "";
    const at = lid => CHAPTERS.findIndex(c => c.id === lid);
    const done = (label, color) => {
      setStatus(label, color || "#38bdf8");
      log("part", "FOCUS — " + id, "ok");
      try { history.replaceState(null, "", "?part=" + encodeURIComponent(id)); } catch (e) {}
      return true;
    };

    if (kind === "lens") {
      const i = at(key);
      if (i < 0) return false;
      setChapter(i);
      return done("LENS · " + key);
    }
    if (kind === "hotspot") {
      if (!LAYERS[key]) return false;
      setChapter(at("security"));
      focusLayer(key);
      return done("RING · " + key);
    }
    if (kind === "threat") {
      if (!THREATS[key]) return false;
      if (THREATS[key].insider) {
        setChapter(at("insider"));
        state.insider = key; state.threat = key;
        renderBrief(CHAPTERS[state.chapter]); renderConsole(); insiderZone(key);
      } else {
        setChapter(at("security"));
        state.threat = key;
        renderBrief(CHAPTERS[state.chapter]); renderConsole();
      }
      return done("THREAT · " + key);
    }
    if (kind === "insider") {
      const k = "insider_" + key;
      if (!INSIDER[k]) return false;
      setChapter(at("insider"));
      state.insider = k; state.threat = k;
      renderBrief(CHAPTERS[state.chapter]); renderConsole(); insiderZone(k);
      return done("INSIDER · " + key);
    }
    if (kind === "siege") {
      const k = "siege_" + key;
      if (!SIEGE_DEMOS[k]) return false;
      setChapter(at("siege"));
      state.siege = k;
      renderBrief(CHAPTERS[state.chapter]); renderConsole();
      return done("SIEGE · " + key);
    }
    if (kind === "nist") {
      if (!NIST[key]) return false;
      setChapter(at("nist"));
      state.nist = key;
      renderBrief(CHAPTERS[state.chapter]); renderConsole(); nistHighlight(key);
      return done("NIST · " + key);
    }
    if (kind === "lifeline") {
      if (!LIFELINES[key]) return false;
      setChapter(at("lifelines"));
      state.lifeline = key;
      renderBrief(CHAPTERS[state.chapter]); renderConsole(); lifelineFocus(key);
      return done("LIFELINE · " + key);
    }
    if (kind === "capability") {
      const rest = id.slice("capability.".length);
      const dot = rest.indexOf(".");
      const sub = dot > -1 ? rest.slice(0, dot) : rest;
      const val = dot > -1 ? rest.slice(dot + 1) : "";
      let filter = null;
      if (sub === "skill") {
        const all = SKILL_GROUPS.reduce((a, g) => a.concat(g.skills), []);
        const hit = all.find(sk => slugPart(sk.name) === val);
        if (hit) filter = { type: "skill", value: hit.name };
      } else if (sub === "product") {
        if (PRODUCTS.find(p => p.id === val)) filter = { type: "product", value: val };
      } else if (sub === "issue") {
        const hit = PYRAMID.issues.find(i => i.id === val);
        if (hit) filter = { type: "issue", value: hit.name };
      } else if (sub === "offering") {
        const hit = PYRAMID.offerings.find(o => slugPart(o) === val);
        if (hit) filter = { type: "offering", value: hit };
      }
      if (!filter) return false;
      state.capFilter = filter;
      state.trackTab = "deals";
      setChapter(at("track"));
      const first = DEALS.filter(dealMatches)[0];
      if (first) state.deal = first.id;
      renderBrief(CHAPTERS[state.chapter]); renderConsole();
      if (first) focusDeal(first.id);
      return true;
    }
    if (kind === "deal") {
      if (!DEALS.find(x => x.id === key)) return false;
      state.deal = key;
      setChapter(at("track"));
      renderBrief(CHAPTERS[state.chapter]); renderConsole();
      focusDeal(key);
      return true;
    }
    if (kind === "asset") {
      if (!TREASURES[key]) return false;
      setChapter(at("fortress"));
      setAsset(key);
      return done("ASSET · " + key);
    }
    if (kind === "channel") {
      if (!CHANNELS[key]) return false;
      setChapter(at("channels"));
      state.channel = key;
      renderBrief(CHAPTERS[state.chapter]); renderConsole(); channelFocus(key);
      return done("CHANNEL · " + key);
    }
    log("part", "PART not found — " + id, "warn");
    return false;
  }

  function focusPart(id) {
    const o = partIndex.get(id);
    if (!o) return focusEntity(id);
    const idx = partChapterIndex(id);
    const run = () => {
      world.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(o);
      const c = new THREE.Vector3();
      if (box.isEmpty()) o.getWorldPosition(c); else box.getCenter(c);
      const size = box.isEmpty() ? 1 : box.getSize(new THREE.Vector3()).length();
      const d = Math.max(3.2, size * 1.7);
      const dir = new THREE.Vector3(0.62, 0.45, 1).normalize();
      flyTo([c.x + dir.x * d, c.y + dir.y * d, c.z + dir.z * d], [c.x, c.y, c.z], 1000);
      burst(c, 0x38bdf8, Math.min(2.4, 0.8 + size * 0.12));
      setStatus("PART · " + id, "#38bdf8");
      log("part", "FOCUS — " + id, "ok");
      try { history.replaceState(null, "", "?part=" + encodeURIComponent(id)); } catch (e) {}
    };
    if (idx != null && state.chapter !== idx) {
      setChapter(idx);
      setTimeout(run, 750);
    } else {
      run();
    }
    return true;
  }

  function simpleParams(p) {
    const out = {};
    Object.entries(p || {}).forEach(([k, v]) => {
      if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") out[k] = v;
      else if (Array.isArray(v) && v.every(x => typeof x === "number")) out[k] = v;
    });
    return out;
  }

  function materialSpec(m) {
    if (!m) return null;
    if (Array.isArray(m)) return m.map(materialSpec);
    const o = { type: m.type };
    if (m.color) o.color = "#" + m.color.getHexString();
    if (m.emissive) o.emissive = "#" + m.emissive.getHexString();
    ["emissiveIntensity", "opacity", "roughness", "metalness", "transparent", "side", "blending", "depthWrite", "wireframe"].forEach(k => {
      if (m[k] !== undefined) o[k] = m[k];
    });
    if (m.map) o.map = m.map.type === "CanvasTexture" ? "CanvasTexture" : (m.map.name || m.map.type);
    if (m.type === "ShaderMaterial") o.uniforms = Object.keys(m.uniforms || {});
    return o;
  }

  const GEOM_TYPES = ["BoxGeometry", "SphereGeometry", "CylinderGeometry", "ConeGeometry", "PlaneGeometry", "CircleGeometry", "TorusGeometry", "OctahedronGeometry", "IcosahedronGeometry", "RingGeometry", "DodecahedronGeometry"];

  function serializeObject(o) {
    const out = {
      id: o.userData.partId || null,
      type: o.type,
      name: o.name || null,
      visible: o.visible,
      position: o.position.toArray(),
      rotation: [o.rotation.x, o.rotation.y, o.rotation.z],
      scale: o.scale.toArray()
    };
    if (o.parent && o.parent.userData.partId) out.parent = o.parent.userData.partId;
    if (o.userData.label) out.label = o.userData.label;
    if (o.geometry) {
      out.geometry = {
        type: o.geometry.type,
        count: o.geometry.attributes && o.geometry.attributes.position ? o.geometry.attributes.position.count : null
      };
      if (GEOM_TYPES.indexOf(o.geometry.type) > -1 && o.geometry.parameters) out.geometry.params = simpleParams(o.geometry.parameters);
    }
    if (o.material) out.material = materialSpec(o.material);
    if (o.isLight) {
      out.light = {
        type: o.type,
        color: "#" + o.color.getHexString(),
        intensity: o.intensity,
        distance: o.distance
      };
    }
    if (o.isSprite) {
      out.sprite = true;
      out.label = o.userData.label || null;
    }
    out.children = (o.children || []).map(serializeObject);
    return out;
  }

  function semanticSpec() {
    return {
      lenses: CHAPTERS.map((c, i) => ({
        id: "lens." + c.id, index: i, key: c.id, num: c.num, label: c.label,
        kicker: c.kicker, title: c.title, thesis: c.thesis, boardQ: c.boardQ,
        proof: c.proof, camera: c.camera, target: c.target,
        deepLink: "?lens=" + c.id
      })),
      layers: Object.entries(LAYERS).map(([id, l]) => ({
        id: "layer." + id, key: id, name: l.name, control: l.control, tech: l.tech,
        risk: l.risk, short: l.short, sub: l.sub, anchor: l.anchor, pos: l.pos,
        deepLink: "?layer=" + id
      })),
      threats: Object.entries(THREATS).map(([id, t]) => Object.assign({ id: "threat." + id, key: id }, t)),
      insider: Object.entries(INSIDER).map(([id, d]) => Object.assign({ id: "insider." + id.replace(/^insider_/, ""), key: id }, d)),
      siege: Object.entries(SIEGE_DEMOS).map(([id, d]) => Object.assign({ id: "siege." + id.replace(/^siege_/, ""), key: id }, d)),
      nist: Object.entries(NIST).map(([id, d]) => Object.assign({ id: "nist." + id, key: id }, d)),
      lifelines: Object.entries(LIFELINES).map(([id, d]) => Object.assign({ id: "lifeline." + id, key: id }, d)),
      channels: Object.entries(CHANNELS).map(([id, d]) => Object.assign({ id: "channel." + id, key: id }, d)),
      assets: Object.entries(TREASURES).map(([id, d]) => Object.assign({ id: "asset." + id, key: id }, d)),
      deals: DEALS.map(d => Object.assign({ id: "deal." + d.id, key: d.id, label: DEAL_LABELS[d.id] || d.client }, d)),
      career: CAREER.map(r => Object.assign({ id: "career." + r.from + "-" + r.to + "-" + slugPart(r.company) }, r)),
      performance: PERFORMANCE,
      yearNotes: YEAR_NOTES,
      capabilities: {
        skills: SKILL_GROUPS.map(g => ({ id: "capability.group." + g.id, name: g.name, skills: g.skills.map(sk => ({ id: "capability.skill." + slugPart(sk.name), name: sk.name, global: sk.g, apac: sk.a })) })),
        products: PRODUCTS.map(p => Object.assign({ id: "capability.product." + p.id }, p)),
        pyramid: {
          l1: PYRAMID.l1,
          issues: PYRAMID.issues.map(i => Object.assign({ id: "capability.issue." + i.id }, i)),
          offerings: PYRAMID.offerings.map(o => ({ id: "capability.offering." + slugPart(o), name: o }))
        }
      },
      hotspots: Object.keys(LAYERS).map(id => ({ id: "hotspot." + id, layer: "layer." + id }))
    };
  }

  function partsList() {
    const out = [];
    partIndex.forEach((o, id) => {
      out.push({
        id: id,
        type: o.type,
        name: o.name || null,
        parent: o.parent && o.parent.userData.partId ? o.parent.userData.partId : null,
        position: o.position.toArray(),
        visible: o.visible
      });
    });
    return out;
  }

  const CastleAPI = {
    version: SPEC_VERSION,
    build: SPEC_BUILD,
    parts: partsList,
    get: id => partIndex.get(id) || null,
    find: q => Array.from(partIndex.keys()).filter(k => k.toLowerCase().indexOf(String(q).toLowerCase()) > -1),
    focus: focusPart,
    entities: () => { const e = semanticSpec(); return [].concat(e.lenses, e.layers, e.threats, e.insider, e.siege, e.nist, e.lifelines, e.channels, e.hotspots); },
    link: id => location.origin + location.pathname + "?part=" + encodeURIComponent(id),
    spec: () => ({
      meta: {
        name: "The Cyber Castle",
        version: SPEC_VERSION,
        build: SPEC_BUILD,
        units: "metres",
        up: "Y",
        handedness: "right",
        generatedAt: new Date().toISOString(),
        partCount: partIndex.size
      },
      semantic: semanticSpec(),
      parts: partsList(),
      scene: serializeObject(world)
    }),
    export: () => JSON.stringify(CastleAPI.spec(), null, 2),
    download: () => {
      const blob = new Blob([CastleAPI.export()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "castle-spec.json";
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
  };
  window.CastleAPI = CastleAPI;

  // ---------------------------------------------------------- boot
  let cleanMode = false;
  function setClean(on) {
    cleanMode = on;
    document.body.classList.toggle("clean", on);
    Object.keys(LAYERS).forEach(id => {
      if (LAYERS[id].line) LAYERS[id].line.visible = !on;
      if (LAYERS[id].tick) LAYERS[id].tick.visible = !on && state.layers[id];
    });
  }
  function boot() {
    updateHotspotLabels();
    updateDealCounts();
    assignPartIds();

    const params = new URLSearchParams(location.search);
    const deep = params.get("layer");
    const valid = deep && LAYERS[deep] ? deep : null;
    const part = params.get("part");
    const lensParam = params.get("lens");
    const assetParam = params.get("asset");
    const typeParam = params.get("type");
    const yearParam = params.get("year");
    const ringParam = params.get("ring");
    const ringHit = ringParam && LAYERS[ringParam] ? ringParam : null;
    const labelsParam = params.get("labels");
    const typeHit = typeParam ? ["Bank", "Hotel", "Airline", "Utility", "Manufacturer", "Law firm", "Other"].find(t => t.toLowerCase() === typeParam.toLowerCase()) : null;
    const yearHit = yearParam && /^\d{4}$/.test(yearParam) ? Number(yearParam) : null;
    let start = valid ? 1 : 2;
    if (lensParam) {
      const i = CHAPTERS.findIndex(c => c.id === lensParam);
      if (i >= 0) start = i;
    }
    if (part) {
      const i = partChapterIndex(part);
      if (i != null) start = i;
    }
    if (!part && !lensParam && !valid && (typeHit || ringHit || labelsParam === "1" || (yearHit && yearHit >= 2002 && yearHit <= 2026))) {
      start = CHAPTERS.findIndex(c => c.id === "track");
    }
    if (typeHit) state.dealType = typeHit;
    if (yearHit && yearHit >= 2002 && yearHit <= 2026) state.dealYear = yearHit;
    if (ringHit) state.capFilter = { type: "ring", value: ringHit };
    if (labelsParam === "1") state.dealLabels = true;

    renderBrief(CHAPTERS[start]);
    setChapter(start);
    booted = true;
    animate();

    // intro log
    log("system", "Castle online — 10 controls, 5 lenses", "ok");
    if (assetParam && TREASURES[assetParam]) setTimeout(() => setAsset(assetParam), 350);
    if (part) {
      setTimeout(() => focusPart(part), 950);
    } else if (valid) {
      setTimeout(() => focusLayer(valid), 850);
    } else {
      log("hint", "Start with HR, then switch on Zero Trust — the same insider, stopped", "");
    }
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot);
  } else {
    boot();
  }
})();
