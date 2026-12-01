import Link from 'next/link';

const features = [
  ['01','WhatsApp Connection','Connect an approved WhatsApp Business account and manage sender details securely.'],
  ['02','Business Projects','Organize properties, programs, offers or services in one tenant workspace.'],
  ['03','Smart Automations','Create welcome, keyword and business-hours replies without coding.'],
  ['04','Opted-in Contacts','Import and manage customers while keeping consent status visible.'],
  ['05','Template Campaigns','Prepare Meta-approved campaigns with clear recipient and delivery controls.'],
  ['06','Actionable Reports','Track contacts, projects, automations and campaign activity.'],
];

export default function Home() {
  return <>
    <header className="shell nav">
      <Link className="brand" href="/">GENZ<span>.</span> API</Link>
      <nav className="navlinks"><Link href="#features">Features</Link><Link href="#how">How it works</Link><Link href="#pricing">Pricing</Link></nav>
      <div className="navactions"><Link className="navlogin" href="/login">Sign in</Link><Link className="btn" href="/signup">Get Started</Link></div>
    </header>
    <main className="shell">
      <section className="hero">
        <div>
          <span className="eyebrow">● WHATSAPP BUSINESS PLATFORM</span>
          <h1>WhatsApp Marketing <em>Made Simple</em></h1>
          <p className="lead">Connect your WhatsApp Business account, manage projects, automate customer conversations and run marketing campaigns from one professional platform.</p>
          <div className="actions"><Link className="btn" href="/signup">Get Started →</Link><Link className="btn secondary" href="/dashboard">Open dashboard</Link></div>
          <p className="muted smalltext" style={{marginTop:18}}>Built for GEN Z STUDIO &amp; ACADEMY · Learn • Create • Grow</p>
        </div>
        <div className="preview">
          <div className="previewtop"><span>GENZ / WORKSPACE</span><span className="pill">LIVE FOUNDATION</span></div>
          <div className="statgrid"><div className="stat"><small>Projects</small><strong>24</strong><small>Organized</small></div><div className="stat"><small>Contacts</small><strong>856</strong><small>Opt-in records</small></div><div className="stat"><small>Automations</small><strong>08</strong><small>Active workflows</small></div><div className="stat"><small>Campaigns</small><strong>12</strong><small>Template drafts</small></div></div>
          <div className="bars"><i style={{height:'36%'}}/><i style={{height:'52%'}}/><i style={{height:'44%'}}/><i style={{height:'69%'}}/><i style={{height:'58%'}}/><i style={{height:'83%'}}/><i style={{height:'72%'}}/><i style={{height:'96%'}}/></div>
        </div>
      </section>
      <section className="section" id="features"><span className="eyebrow">EVERYTHING IN ONE PLACE</span><h2>A workspace built for real customer growth.</h2><p className="sectionlead">Move from scattered chats and spreadsheets to a clear, consent-focused WhatsApp operating system.</p><div className="cards">{features.map(([number,title,desc])=><article className="feature" key={title}><span className="muted smalltext">{number}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
      <section className="section" id="how"><span className="eyebrow">GET STARTED</span><h2>Four simple steps.</h2><div className="cards"><article className="feature"><h3>1. Create workspace</h3><p>Sign up and receive a secure, private workspace automatically.</p></article><article className="feature"><h3>2. Connect WhatsApp</h3><p>Use Meta Embedded Signup after Meta app onboarding and approval.</p></article><article className="feature"><h3>3. Add contacts and projects</h3><p>Organize opted-in customers and the offers or services you promote.</p></article></div></section>
      <section className="section" id="pricing"><div className="notice"><strong>Flexible pricing</strong><br/>Choose a subscription plan when billing is enabled for your deployment. Platform messaging fees may still apply through Meta.</div></section>
      <section className="section" id="safety"><div className="notice"><strong>Messaging compliance matters.</strong> Send permission-based messages, use approved templates where required and respect customer opt-outs. This platform does not bypass Meta approval or messaging limits.</div></section>
    </main>
    <footer className="shell footer">© {new Date().getFullYear()} GEN Z STUDIO &amp; ACADEMY · GENZ API <span style={{float:'right'}}>Learn • Create • Grow</span></footer>
  </>;
}
