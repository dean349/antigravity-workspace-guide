'use client'
import { useEffect, useRef, useState } from 'react'

const INFRA = ['using-superpowers','workspace-setup','accidental-data-loss-prevention','no-popup','memory-cleanup','api-fallback-handler','claude-opus-48','opus-implement','intelligent-router','handoff','verification-before-completion','skill-creator','skill-repair','context-engineering']
const PROCESS = ['writing-plans','executing-plans','systematic-debugging','test-driven-development','dispatching-parallel-agents','using-git-worktrees','finishing-a-development-branch','receiving-code-review','requesting-code-review','managing-python-dependencies']
const DOMAIN = ['brainstorming','doc-coauthoring','writing-skills','drmax','frontend-design','ui-ux-pro-max','site-architecture','pdf']

const ACCORDIONS = [
  {id:'ma',cls:'pool-act',pool:'Active',title:'Marketing & Ads',count:4,note:'Core marketing skills — pre-checked for Marketing/Growth projects.',badges:['cold-email','marketing-psychology','paid-ads','seo-competitor-pages']},
  {id:'gcp',cls:'pool-act',pool:'Active',title:'GCP Data Engineering',count:13,badges:['gcp-data-pipelines','dataform-bigquery','dbt-bigquery','data-autocleaning','developing-with-bigquery','discovering-gcp-data-assets','bigquery-data-transfer-service','gcp-dataflow','gcp-spark','gcp-pipeline-orchestration','gcp-pipeline-resource-provisioning','gcp-composer-troubleshooting','gcloud-auth-verification']},
  {id:'ml',cls:'pool-act',pool:'Active',title:'Data Science & ML',count:3,badges:['ml-best-practices','building-data-apps','notebook-guidance']},
  {id:'fp',cls:'pool-act',pool:'Active',title:'Files & Productivity',count:2,badges:['gmail','notebooklm-mcp-skill']},
  {id:'fe',cls:'pool-act',pool:'Active',title:'Frontend & Design Extended',count:6,note:'Core frontend skills (frontend-design, ui-ux-pro-max, site-architecture) are always-on.',badges:['canvas-design','web-artifacts-builder','vercel-landing-page','remotion-video','fix-infographic','website-builder-setup']},
  {id:'mg',cls:'pool-arch',pool:'Archived',title:'Marketing & Growth',count:17,note:'cold-email, marketing-psychology, paid-ads, seo-competitor-pages promoted to active Marketing & Ads.',badges:['ad-creative','analytics-tracking','competitor-alternatives','content-strategy','copywriting','email-sequence','form-cro','free-tool-strategy','launch-strategy','marketing-ideas','onboarding-cro','page-cro','paywall-upgrade-cro','pricing-strategy','product-marketing-context','sales-enablement','social-content']},
  {id:'seo',cls:'pool-arch',pool:'Archived',title:'SEO',count:10,badges:['ai-seo','schema-markup','seo','seo-audit','seo-content','seo-geo','seo-images','seo-local','seo-page','seo-technical']},
  {id:'inact',cls:'pool-inact',pool:'Archived',title:'Inactive Skills',count:8,note:'Available but not actively maintained.',badges:['ab-test-setup','churn-prevention','copy-editing','docx','referral-program','xlsx','popup-cro','seo-hreflang']},
  {id:'bak',cls:'pool-bak',pool:'Backup',title:'Backup / Experimental',count:1,note:'website-builder-setup rewritten and promoted to active.',badges:['enrich-report']},
]

export default function Home() {
  const [openAcc, setOpenAcc] = useState({})
  const [barAnim, setBarAnim] = useState(false)
  const savingsRef = useRef(null)

  useEffect(() => {
    const obs = new IntersectionObserver(e => { if (e[0].isIntersecting) setBarAnim(true) }, {threshold:0.3})
    if (savingsRef.current) obs.observe(savingsRef.current)
    return () => obs.disconnect()
  }, [])

  useEffect(() => {
    const sections = document.querySelectorAll('section[id]')
    const links = document.querySelectorAll('nav a[href^="#"]')
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.remove('active'))
          const a = document.querySelector(`nav a[href="#${e.target.id}"]`)
          if (a) a.classList.add('active')
        }
      })
    }, {rootMargin:'-20% 0px -70% 0px'})
    sections.forEach(s => obs.observe(s))
    return () => obs.disconnect()
  }, [])

  const toggle = id => setOpenAcc(p => ({...p, [id]: !p[id]}))
  const expandAll = () => { const o = {}; ACCORDIONS.forEach(a => o[a.id]=true); setOpenAcc(o) }
  const collapseAll = () => setOpenAcc({})

  return (
    <>
      <div className="page">
        <aside className="sidebar">
          <div className="sidebar-logo">
            <h2><div className="logo-mark">⚡</div>Workspace Setup</h2>
            <span>Antigravity User Guide &middot; v2.0</span>
          </div>
          <nav>
            <div className="nav-section">Overview</div>
            <a href="#what-it-does">What It Does</a>
            <a href="#two-modes">The Two Modes</a>
            <div className="nav-section">The Wizard</div>
            <a href="#wizard">5-Screen Wizard</a>
            <a href="#banner">Configured Banner</a>
            <div className="nav-section">Safety</div>
            <a href="#safeguard">Legal Safeguard <span className="nav-badge">NEW</span></a>
            <div className="nav-section">Reference</div>
            <a href="#commands">Slash Commands</a>
            <a href="#library">Skill Library</a>
            <a href="#always-on">Always-On Skills <span className="nav-badge">32</span></a>
            <a href="#selectable">Selectable Skills <span className="nav-badge">72</span></a>
            <a href="#savings">Context Savings</a>
            <a href="#files">File Locations</a>
            <a href="#cheatsheet">Cheat Sheet</a>
          </nav>
        </aside>

        <main className="content">
          <section className="hero" id="top">
            <div style={{marginBottom:'20px'}}>
              <div className="hero-badge"><span></span>Live in Antigravity IDE &amp; Agent Manager v2.1.4</div>
              <div className="version-badge">v2.0</div>
            </div>
            <h1>Antigravity Workspace Setup Guide</h1>
            <p>The intelligent skill selection system. <strong style={{color:'var(--text)'}}>32 always-on skills</strong> across three layers, auto-configured per workspace.</p>
            <div className="stat-bar">
              <div className="stat-item"><div className="stat-num">104</div><div className="stat-lbl">Total Skills</div></div>
              <div className="stat-item"><div className="stat-num pink">32</div><div className="stat-lbl">Always-On Core</div></div>
              <div className="stat-item"><div className="stat-num">72</div><div className="stat-lbl">In Library</div></div>
              <div className="stat-item"><div className="stat-num green">66%+</div><div className="stat-lbl">Context Reduction</div></div>
            </div>
          </section>

          <hr className="divider" />

          <section id="what-it-does">
            <div className="section-label">Overview</div>
            <h2>What It Does</h2>
            <p>Previously, every Antigravity session loaded all 94+ skills blindly. The workspace setup system loads only what your project actually needs.</p>
            <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'12px',marginTop:'20px'}}>
              {[['128270','Auto-Detects','Checks for .gemini/workspace.json on every session start'],['129695','Runs Wizard','5-screen setup selects library skills on top of 32 always-on'],['9889','Materialises','Copies selected skills into active pool. Restart to apply.']].map(([e,t,d])=>(
                <div key={t} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--r)',padding:'20px'}}>
                  <div style={{fontSize:'24px',marginBottom:'10px'}}>{String.fromCodePoint(parseInt(e,16))}</div>
                  <div style={{fontSize:'13px',fontWeight:600,marginBottom:'6px',color:'var(--text)'}}>{t}</div>
                  <div style={{fontSize:'12px',color:'var(--text2)'}}>{d}</div>
                </div>
              ))}
            </div>
          </section>

          <hr className="divider" />

          <section id="two-modes">
            <div className="section-label">Behaviour</div>
            <h2>The Two Modes</h2>
            <div className="mode-grid">
              <div className="mode-card new">
                <div className="mode-num">Mode 1</div>
                <h3>New Workspace</h3>
                <p>No <code>.gemini/workspace.json</code> found. Wizard fires automatically on your first message. Takes ~60 seconds.</p>
              </div>
              <div className="mode-card configured">
                <div className="mode-num">Mode 2</div>
                <h3>Configured Workspace</h3>
                <p>Both config files exist. Prints one banner line and stays out of your way. Zero interruption.</p>
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section id="wizard">
            <div className="section-label">The Wizard</div>
            <h2>5-Screen Setup Flow</h2>
            <p>The wizard intercepts your first message and guides you through 5 screens. The 32 always-on skills load regardless &mdash; the wizard only selects <em>additional</em> library skills.</p>
            <div className="wizard-steps">
              {[
                {n:1,t:'Project Identity',d:'Project name, type (8 options), and a one-line description.',sub:'Project type drives pre-checks. Description drives keyword-matching on Screen 3.'},
                {n:2,t:'Category Selection',d:'Multi-select from library categories. Software Dev, Writing & Research, and core Frontend are now always-on.'},
                {n:3,t:'Skill Drill-Down',d:'For each selected category, one multi-select screen. Pre-ticked based on description keywords.'},
                {n:4,t:'MCP Servers',d:'12 available MCP servers. Pre-checked by project type. No re-authentication required.'},
                {n:5,t:'Confirm & Apply',d:'Review: 32 always-on + N selected = total. Writes workspace.json → skills.lock.json → runs materialisation → restart.',sub:''},
              ].map(s=>(
                <div className="step" key={s.n}>
                  <div className="step-num">{s.n}</div>
                  <div className="step-body">
                    <h4>{s.t}</h4>
                    <p>{s.d}</p>
                    {s.sub && <p style={{color:'var(--text3)',fontSize:'12px',marginTop:'8px'}}>{s.sub}</p>}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <hr className="divider" />

          <section id="banner">
            <div className="section-label">Return Sessions</div>
            <h2>Configured Workspace Banner</h2>
            <p>On every return session, one banner line prints &mdash; then the skill stays silent.</p>
            <div className="banner-demo">🎯 Loaded 37 skills (5 selected + 32 always-on). Run /skills-plan to review.</div>
            <div className="callout" style={{marginTop:'16px'}}><span className="callout-icon">💡</span><span>Type <strong>/skills-sync</strong> at any time to re-run the wizard.</span></div>
          </section>

          <hr className="divider" />

          <section id="safeguard">
            <div className="section-label">Safety &mdash; v2.0</div>
            <h2>⚖️ Legal Jurisdiction Safeguard</h2>
            <p>Loading a skill written for the wrong jurisdiction into a legal workspace could cause incorrect legal references. This safeguard is mandatory and cannot be bypassed.</p>
            <div className="safeguard-box">
              <h3>⚠️ Triggers on these keywords</h3>
              <div className="keyword-grid">
                {['legal','litigation','tax','jurisdiction','court','claim','statute','CPR','negligence','UK','US','Spain','HMRC','AEAT','VAT','CGT','IHT','IR35','Modelo','FTCR','solicitor','barrister','counsel','claimant','defendant','plaintiff'].map(k=><span key={k} className="kw">{k}</span>)}
              </div>
              <ol className="safeguard-steps">
                {['Agent stops before loading or materialising the skill','Displays jurisdiction confirmation prompt','Requires explicit written confirmation from the user','On mismatch → refuses to load: "🚫 Jurisdiction mismatch. Skill not loaded."','Logs the decision to .gemini/workspace.json under jurisdiction_checks'].map((s,i)=>(
                  <li key={i}><span className="num">{i+1}</span><span>{s}</span></li>
                ))}
              </ol>
            </div>
            <div className="callout callout-warn" style={{marginTop:'16px'}}><span className="callout-icon">🔒</span><span><strong>Cross-workspace isolation:</strong> Legal and tax skills from one workspace are never materialised into another. Enforced by <code>skills.lock.json</code>.</span></div>
          </section>

          <hr className="divider" />

          <section id="commands">
            <div className="section-label">Commands</div>
            <h2>Slash Commands</h2>
            <div className="cmd-grid">
              {[
                ['/skills-plan','Dry-run. Shows what is loaded vs. available. No changes applied.'],
                ['/skills-sync','Re-run the full wizard from Screen 1. Reconfigure at any time.'],
                ['/skill add <name>','Add a single skill from any pool. Triggers jurisdiction safeguard if applicable.'],
                ['/skill remove <name>','Remove a single skill. Always-on skills (32) cannot be removed.'],
                ['/skills-dashboard','Open the visual dashboard — all pools, toggles, workspace selector.'],
                ['/skills-explain <name>','Explain why a skill is or is not loaded — pool, status, and how to activate.'],
              ].map(([cmd,desc])=>(
                <div key={cmd} className="cmd-card">
                  <div className="cmd-chip">{cmd}</div>
                  <div className="cmd-desc">{desc}</div>
                </div>
              ))}
            </div>
          </section>

          <hr className="divider" />

          <section id="library">
            <div className="section-label">Skill Library</div>
            <h2>The 5 Pools</h2>
            <p>The library lives at <code>config/skills-library/</code>. Any skill from any pool can be added via <strong>/skill add</strong> or the wizard.</p>
            <div className="pool-grid">
              {[
                {cls:'pool-active',icon:'▎',count:29,name:'Active',desc:'Production-ready',color:'var(--green)'},
                {cls:'pool-inactive',icon:'⚫',count:0,name:'Inactive',desc:'Empty — all promoted',color:'var(--amber)'},
                {cls:'pool-archived',icon:'📦',count:42,name:'Archived',desc:'Stable, deprioritised',color:'var(--gray)'},
                {cls:'pool-backup',icon:'💾',count:1,name:'Backup',desc:'Experimental',color:'var(--blue)'},
                {cls:'pool-velyon',icon:'⚖️',count:0,name:'Velyon',desc:'Legal/tax — in progress',color:'var(--purple)'},
              ].map(p=>(
                <div key={p.name} className={`pool-card ${p.cls}`}>
                  <div className="pool-icon">{p.icon}</div>
                  <div className="pool-count" style={{color:p.color}}>{p.count}</div>
                  <div className="pool-name" style={{color:p.color}}>{p.name}</div>
                  <div className="pool-desc">{p.desc}</div>
                </div>
              ))}
            </div>
          </section>

          <hr className="divider" />

          <section id="always-on">
            <div className="section-label">Core Skills &mdash; v2.0</div>
            <h2>Always-On Skills <span style={{fontSize:'16px',color:'var(--text3)',fontWeight:400}}>&mdash; 32 total</span></h2>
            <p>These 32 skills load in every workspace regardless of your selection.</p>
            <div className="layer-grid">
              <div className="layer-card infra">
                <div className="layer-header"><div className="layer-dot"></div><div><div className="layer-title">Infrastructure</div><div className="layer-count">14 skills</div></div></div>
                <div className="layer-badges">{INFRA.map(b=><span key={b} className="lbadge">{b}</span>)}</div>
              </div>
              <div className="layer-card process">
                <div className="layer-header"><div className="layer-dot"></div><div><div className="layer-title">Meta-Process</div><div className="layer-count">10 skills</div></div></div>
                <div className="layer-badges">{PROCESS.map(b=><span key={b} className="lbadge">{b}</span>)}</div>
              </div>
              <div className="layer-card domain">
                <div className="layer-header"><div className="layer-dot"></div><div><div className="layer-title">Universal Domain</div><div className="layer-count">8 skills</div></div></div>
                <div className="layer-badges">{DOMAIN.map(b=><span key={b} className="lbadge">{b}</span>)}</div>
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section id="selectable">
            <div className="section-label">Skills Available to Select</div>
            <h2>Selectable Library Skills <span style={{fontSize:'16px',color:'var(--text3)',fontWeight:400}}>&mdash; 72 total</span></h2>
            <p>These skills load <em>in addition to</em> your 32 always-on skills.</p>
            <div className="callout" style={{marginBottom:'16px'}}><span className="callout-icon">ℹ️</span><span><strong>72 skills across 9 categories.</strong> Colour indicates the library pool.</span></div>
            <div className="acc-controls">
              <button className="acc-btn" onClick={expandAll}>Expand All</button>
              <button className="acc-btn" onClick={collapseAll}>Collapse All</button>
            </div>
            <div className="accordion-wrap">
              {ACCORDIONS.map(acc=>(
                <div key={acc.id} className={`acc-item ${acc.cls}`}>
                  <div className="acc-header" onClick={()=>toggle(acc.id)}>
                    <div className="acc-left">
                      <div className="acc-dot"></div>
                      <span className="acc-title">{acc.title}</span>
                      <div className="acc-meta">
                        <span className="acc-pool">{acc.pool}</span>
                        <span className="acc-count">&middot; {acc.count} skill{acc.count!==1?'s':''}</span>
                      </div>
                    </div>
                    <span className="acc-chevron" style={{transform:openAcc[acc.id]?'rotate(180deg)':''}}>▼</span>
                  </div>
                  <div className="acc-body" style={{display:openAcc[acc.id]?'block':'none'}}>
                    {acc.note && <div className="acc-note">{acc.note}</div>}
                    <div className="acc-badges">{acc.badges.map(b=><span key={b} className="acc-badge">{b}</span>)}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <hr className="divider" />

          <section id="savings" ref={savingsRef}>
            <div className="section-label">Performance</div>
            <h2>Context Savings</h2>
            <p>Every skill loaded costs tokens on every message. The workspace system ensures only relevant skills consume context.</p>
            <div className="savings-wrap">
              <div className="savings-row"><span className="savings-label">Before &mdash; all skills, every session</span><span>94+ skills</span></div>
              <div className="bar-track"><div className="bar-fill bar-before" style={{width:barAnim?'100%':'0'}}></div></div>
              <div className="savings-row"><span className="savings-label">After &mdash; minimum load (32 always-on only)</span><span>32 skills</span></div>
              <div className="bar-track"><div className="bar-fill bar-after" style={{width:barAnim?'34%':'0',transitionDelay:barAnim?'0.3s':'0s'}}></div></div>
              <div style={{fontSize:'12px',color:'var(--text3)',marginTop:'8px'}}>Example: 32 always-on + 5 selected = 37 total skills loaded.</div>
              <div className="savings-nums">
                <div>
                  <div style={{fontSize:'13px',color:'var(--text2)'}}>Minimum context reduction</div>
                  <div style={{fontSize:'13px',color:'var(--text3)',marginTop:'4px'}}>32 always-on &mdash; down from 94+ unfiltered</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div className="savings-big">66%<span> min</span></div>
                  <div style={{fontSize:'13px',color:'var(--text3)'}}>62 skills excluded at minimum load</div>
                </div>
              </div>
            </div>
          </section>

          <hr className="divider" />

          <section id="files">
            <div className="section-label">Reference</div>
            <h2>Key File Locations</h2>
            <table>
              <thead><tr><th>File</th><th>Location</th></tr></thead>
              <tbody>
                {[['Skill instructions','config/skills/workspace-setup/SKILL.md'],['Skill library','config/skills-library/'],['Active skills (loaded)','config/skills/'],['Central registry','config/skills-registry.json'],['Materialisation script','config/materialize-skills.ps1'],['Visual dashboard','config/skills-dashboard.html'],['Workspace identity','YOUR-PROJECT/.gemini/workspace.json'],['Workspace lockfile','YOUR-PROJECT/.gemini/skills.lock.json']].map(([f,l])=>(
                  <tr key={f}><td>{f}</td><td><code>{l}</code></td></tr>
                ))}
              </tbody>
            </table>
            <div className="callout" style={{marginTop:'20px'}}><span className="callout-icon">⚠️</span><span>After any skill change, <strong>restart Antigravity</strong> for changes to take effect.</span></div>
          </section>

          <hr className="divider" />

          <section id="cheatsheet">
            <div className="section-label">Quick Reference</div>
            <h2>Cheat Sheet</h2>
            <div className="code-block" style={{color:'#a5b4fc',whiteSpace:'pre-wrap'}}>
{`── FIRST SESSION IN A NEW WORKSPACE ──────────────────────
1. Open workspace in Antigravity IDE or Agent Manager
2. Send any message → wizard auto-launches
3. Complete 5 screens (~60 seconds)
4. Restart Antigravity
5. Banner: "🎯 Loaded X skills (N selected + 32 always-on)"

── MANAGE SKILLS AT ANY TIME ───────────────────────────
/skills-plan          → See what’s loaded vs available
/skills-sync          → Re-run the full wizard
/skill add <name>     → Add one skill from library
/skill remove <name>  → Remove one skill
/skills-dashboard     → Open visual UI

── CONTEXT SAVINGS ──────────────────────────────────────
Before: 94+ skills loaded on every message
After:  32+ always-on minimum
Min:    66% context reduction guaranteed`}
            </div>
          </section>

        </main>
      </div>

      <footer>
        <span>Antigravity Workspace Setup Guide &middot; v2.0 &middot; June 2026</span>
        <span>Built with Antigravity &middot; IDE + Agent Manager v2.1.4</span>
      </footer>
    </>
  )
}