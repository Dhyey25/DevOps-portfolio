import { useState, useEffect, useRef } from "react";

const C = {
  bg: "#0a0e17", surface: "#111827", border: "#1e2d45",
  green: "#00e5a0", cyan: "#22d3ee", amber: "#f59e0b",
  text: "#e2e8f0", muted: "#64748b", bright: "#f8fafc",
};

const useTyping = (text, speed = 40, delay = 0) => {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    let i = 0, t;
    const start = setTimeout(() => {
      t = setInterval(() => {
        i++;
        setDisplayed(text.slice(0, i));
        if (i >= text.length) { clearInterval(t); setDone(true); }
      }, speed);
    }, delay);
    return () => { clearTimeout(start); clearInterval(t); };
  }, []);
  return { displayed, done };
};

const Cursor = () => (
  <span style={{
    display: "inline-block", width: 9, height: "1.1em",
    background: C.green, marginLeft: 2, verticalAlign: "middle",
    animation: "blink 1s step-end infinite",
  }} />
);

const GridBG = () => (
  <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }}>
    <div style={{
      position: "absolute", inset: 0,
      backgroundImage: `linear-gradient(${C.border}33 1px,transparent 1px),linear-gradient(90deg,${C.border}33 1px,transparent 1px)`,
      backgroundSize: "60px 60px", opacity: 0.5,
    }} />
    <div style={{
      position: "absolute", top: "8%", left: "15%", width: 500, height: 500, borderRadius: "50%",
      background: `radial-gradient(circle,${C.green}08,transparent 70%)`,
    }} />
    <div style={{
      position: "absolute", bottom: "10%", right: "10%", width: 600, height: 600, borderRadius: "50%",
      background: `radial-gradient(circle,${C.cyan}06,transparent 70%)`,
    }} />
  </div>
);

/* ─── Scroll detection ─── */
const useInView = (threshold = 0.2) => {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, inView];
};

/* ─── Project Data ─── */
const PROJECTS = [
  {
    id: 1,
    name: "URL Shortener — AWS Platform",
    desc: "Production-style AWS infrastructure for a containerized URL shortener. Terraform IaC across VPC, ECS Fargate, RDS Postgres, ElastiCache Redis, and ALB. Keyless CI/CD via GitHub Actions + OIDC federation. Multi-stage Docker build reduced image size by ~75%.",
    tech: ["Terraform", "AWS ECS", "RDS", "ElastiCache", "GitHub Actions", "Docker", "Trivy"],
    github: "https://github.com/Dhyey25/urlshort-aws-platform",
    status: "deployed",
    pipeline: ["Lint", "Validate", "Scan", "Build", "Deploy"],
    highlight: "~$81/mo staging • p95 latency 99ms • 0.02% error rate",
  },
  {
    id: 2,
    name: "Jenkins CI/CD → Kubernetes",
    desc: "End-to-end CI/CD pipeline automating the full delivery lifecycle for a Java Spring Boot app — from commit to Kubernetes deployment. Jenkins orchestrates build, test, SonarQube analysis, and Docker push. ArgoCD handles GitOps-based deployment to K8s.",
    tech: ["Jenkins", "SonarQube", "Docker", "ArgoCD", "Kubernetes", "Maven", "AWS EC2"],
    github: "https://github.com/Dhyey25/Jenkins-Zero-To-Hero",
    status: "deployed",
    pipeline: ["Build", "Test", "Scan", "Push", "GitOps"],
    highlight: "GitOps methodology • SonarQube quality gates • ArgoCD auto-sync",
  },
  {
    id: 3,
    name: "Microservices Voting App — EKS",
    desc: "Cloud-native microservices app on Amazon EKS with a React frontend, Go REST API, and 3-node MongoDB replica set. StatefulSets with dynamic EBS provisioning via CSI driver, Headless Services for stable pod DNS, and Load Balancer-based traffic routing across EC2 worker nodes.",
    tech: ["Amazon EKS", "MongoDB", "StatefulSets", "EBS CSI", "React", "Go", "IAM OIDC"],
    github: "https://github.com/Dhyey25/K8s-Voting-App",
    status: "deployed",
    pipeline: ["Provision", "Deploy", "Bind", "Replicate", "Expose"],
    highlight: "3-node MongoDB replica set • Dynamic EBS volumes • HA across EC2 nodes",
  },
];

/* ─── Status Badge ─── */
const StatusBadge = ({ status }) => {
  const color = status === "deployed" ? C.green : status === "building" ? C.amber : C.muted;
  const label = status === "deployed" ? "live" : status;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      fontSize: 10, fontFamily: "'IBM Plex Mono',monospace",
      textTransform: "uppercase", letterSpacing: 1.5, color,
      background: color + "15", padding: "4px 10px", borderRadius: 4,
      border: `1px solid ${color}40`,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%", background: color,
        boxShadow: `0 0 8px ${color}`, animation: "pulse-dot 2s ease infinite",
      }} />
      {label}
    </span>
  );
};

/* ─── Pipeline Visualizer ─── */
const Pipeline = ({ steps, animate }) => {
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const iv = setInterval(() => setActive(a => a < steps.length - 1 ? a + 1 : a), 550);
    return () => clearInterval(iv);
  }, [animate, steps.length]);

  return (
    <div style={{ display: "flex", alignItems: "center", margin: "16px 0 12px", flexWrap: "wrap", gap: "4px 0" }}>
      {steps.map((s, i) => {
        const done = i <= active && animate;
        const current = i === active && animate && active < steps.length - 1;
        return (
          <div key={s} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{
                width: 30, height: 30, borderRadius: 6,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 700, fontFamily: "'IBM Plex Mono',monospace",
                border: `2px solid ${done ? C.green : C.border}`,
                background: done ? C.green + "20" : "transparent",
                color: done ? C.green : C.muted,
                transition: "all .4s",
                boxShadow: current ? `0 0 12px ${C.green}55` : "none",
              }}>
                {done ? "✓" : i + 1}
              </div>
              <span style={{
                fontSize: 9, fontFamily: "'IBM Plex Mono',monospace",
                textTransform: "uppercase", letterSpacing: 1,
                color: done ? C.green : C.muted, transition: "color .4s",
              }}>{s}</span>
            </div>
            {i < steps.length - 1 && (
              <div style={{
                width: 24, height: 2, margin: "0 3px", marginBottom: 18,
                background: done && i < active ? C.green : C.border,
                transition: "background .4s", borderRadius: 1,
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ─── Project Card ─── */
const ProjectCard = ({ project, index }) => {
  const [ref, inView] = useInView(0.12);
  const isComingSoon = project.status === "building";
  return (
    <div ref={ref} style={{
      background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
      padding: "26px 26px 22px",
      opacity: inView ? 1 : 0,
      transform: inView ? "translateY(0)" : "translateY(28px)",
      transition: `all .6s cubic-bezier(.22,1,.36,1) ${index * 0.15}s`,
      position: "relative", overflow: "hidden",
    }}>
      {/* corner glow */}
      <div style={{
        position: "absolute", top: -40, right: -40, width: 120, height: 120, borderRadius: "50%",
        background: `radial-gradient(circle,${isComingSoon ? C.amber : C.green}0d,transparent 70%)`,
        pointerEvents: "none",
      }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
        <h3 style={{
          fontFamily: "'Space Grotesk',sans-serif", fontSize: 19, fontWeight: 700,
          color: C.bright, margin: 0,
        }}>{project.name}</h3>
        <StatusBadge status={project.status} />
      </div>

      <Pipeline steps={project.pipeline} animate={inView} />

      <p style={{
        fontFamily: "'IBM Plex Sans',sans-serif", fontSize: 13.5, lineHeight: 1.65,
        color: C.muted, margin: "10px 0 14px",
      }}>{project.desc}</p>

      {project.highlight && (
        <div style={{
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: C.cyan,
          background: C.cyan + "0a", border: `1px solid ${C.cyan}22`,
          padding: "6px 12px", borderRadius: 5, marginBottom: 14, display: "inline-block",
        }}>
          {project.highlight}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
        {project.tech.map(t => (
          <span key={t} style={{
            fontFamily: "'IBM Plex Mono',monospace", fontSize: 11,
            padding: "3px 9px", borderRadius: 4,
            background: "#151d2e", border: `1px solid ${C.border}`,
            color: C.cyan, letterSpacing: .5,
          }}>{t}</span>
        ))}
      </div>

      {!isComingSoon ? (
        <a href={project.github} target="_blank" rel="noopener noreferrer" style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 12, color: C.green,
          textDecoration: "none", padding: "6px 14px", borderRadius: 5,
          border: `1px solid ${C.green}44`, background: C.green + "0a",
          transition: "all .25s", cursor: "pointer",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = C.green + "22"; e.currentTarget.style.borderColor = C.green + "88"; }}
          onMouseLeave={e => { e.currentTarget.style.background = C.green + "0a"; e.currentTarget.style.borderColor = C.green + "44"; }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
          </svg>
          View Repository →
        </a>
      ) : (
        <span style={{
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 12, color: C.amber,
          opacity: 0.7,
        }}>⟳ In progress...</span>
      )}
    </div>
  );
};

/* ─── Section Header ─── */
const SectionHeader = ({ subtitle, title }) => (
  <div style={{ marginBottom: 36 }}>
    <span style={{
      fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: C.green,
      textTransform: "uppercase", letterSpacing: 3,
    }}>{subtitle}</span>
    <h2 style={{
      fontFamily: "'Space Grotesk',sans-serif",
      fontSize: "clamp(24px,4vw,34px)", fontWeight: 700,
      color: C.bright, margin: "8px 0 0",
    }}>{title}</h2>
    <div style={{
      width: 50, height: 3, borderRadius: 2, marginTop: 12,
      background: `linear-gradient(90deg,${C.green},${C.cyan})`,
    }} />
  </div>
);

/* ─── Skills Data ─── */
const SKILL_CATEGORIES = [
  {
    label: "Cloud & Infrastructure",
    icon: "☁",
    skills: [
      { name: "AWS (ECS, EKS, EC2, ELB, EBS)", level: 85 },
      { name: "Terraform", level: 80 },
      { name: "Networking (VPC, Subnets, NAT)", level: 78 },
      { name: "IAM & Secrets Manager", level: 82 },
    ],
  },
  {
    label: "Containers & Orchestration",
    icon: "⎈",
    skills: [
      { name: "Docker", level: 90 },
      { name: "Kubernetes", level: 82 },
      { name: "Helm", level: 70 },
      { name: "ECS Fargate", level: 78 },
    ],
  },
  {
    label: "CI/CD & Automation",
    icon: "⟳",
    skills: [
      { name: "GitHub Actions", level: 88 },
      { name: "Jenkins", level: 80 },
      { name: "ArgoCD / GitOps", level: 75 },
      { name: "SonarQube / Trivy", level: 72 },
    ],
  },
  {
    label: "Languages & Tools",
    icon: ">_",
    skills: [
      { name: "Linux / Bash", level: 90 },
      { name: "Git", level: 92 },
      { name: "Python", level: 78 },
      { name: "SQL / Databases", level: 80 },
    ],
  },
];

/* ─── Animated Skill Bar ─── */
const SkillBar = ({ name, level, delay, animate }) => {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setWidth(level), delay);
    return () => clearTimeout(t);
  }, [animate, level, delay]);

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: 6,
      }}>
        <span style={{
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 12,
          color: C.text, letterSpacing: 0.3,
        }}>{name}</span>
        <span style={{
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 11,
          color: width > 0 ? C.green : C.muted,
          transition: "color .6s",
          minWidth: 36, textAlign: "right",
        }}>{width}%</span>
      </div>
      <div style={{
        height: 6, borderRadius: 3, overflow: "hidden",
        background: "#151d2e", border: `1px solid ${C.border}`,
      }}>
        <div style={{
          width: `${width}%`, height: "100%", borderRadius: 3,
          background: `linear-gradient(90deg,${C.green},${C.cyan})`,
          boxShadow: width > 0 ? `0 0 10px ${C.green}33` : "none",
          transition: "width 1s cubic-bezier(.22,1,.36,1)",
        }} />
      </div>
    </div>
  );
};

/* ─── Skill Category Panel ─── */
const SkillPanel = ({ category, index }) => {
  const [ref, inView] = useInView(0.15);
  return (
    <div ref={ref} style={{
      background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
      padding: "22px 24px 18px",
      opacity: inView ? 1 : 0,
      transform: inView ? "translateY(0)" : "translateY(24px)",
      transition: `all .6s cubic-bezier(.22,1,.36,1) ${index * 0.12}s`,
      position: "relative", overflow: "hidden",
    }}>
      {/* top accent line */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 2,
        background: `linear-gradient(90deg,${C.green}00,${C.green}66,${C.cyan}66,${C.cyan}00)`,
      }} />

      {/* header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10, marginBottom: 20,
      }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: C.green + "12", border: `1px solid ${C.green}30`,
          fontSize: 15, color: C.green,
          fontFamily: "'IBM Plex Mono',monospace", fontWeight: 700,
        }}>{category.icon}</div>
        <span style={{
          fontFamily: "'Space Grotesk',sans-serif", fontSize: 15, fontWeight: 600,
          color: C.bright,
        }}>{category.label}</span>
      </div>

      {/* bars */}
      {category.skills.map((s, i) => (
        <SkillBar
          key={s.name} name={s.name} level={s.level}
          delay={200 + i * 150} animate={inView}
        />
      ))}
    </div>
  );
};

/* ─── Tools Ticker (marquee of tool icons) ─── */
const TOOL_NAMES = [
  "Docker", "Kubernetes", "Terraform", "AWS", "Jenkins", "GitHub Actions",
  "ArgoCD", "SonarQube", "Trivy", "Helm", "ECS", "EKS", "MongoDB",
  "PostgreSQL", "Redis", "Linux", "Bash", "Git", "Python", "Go",
];
const ToolsTicker = () => (
  <div style={{
    overflow: "hidden", padding: "20px 0", position: "relative",
  }}>
    {/* fade edges */}
    <div style={{
      position: "absolute", top: 0, left: 0, bottom: 0, width: 60, zIndex: 2,
      background: `linear-gradient(90deg,${C.bg},transparent)`, pointerEvents: "none",
    }} />
    <div style={{
      position: "absolute", top: 0, right: 0, bottom: 0, width: 60, zIndex: 2,
      background: `linear-gradient(270deg,${C.bg},transparent)`, pointerEvents: "none",
    }} />
    <div style={{
      display: "flex", gap: 16, width: "max-content",
      animation: "ticker 30s linear infinite",
    }}>
      {[...TOOL_NAMES, ...TOOL_NAMES].map((t, i) => (
        <span key={i} style={{
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 11,
          padding: "5px 14px", borderRadius: 20,
          background: "#151d2e", border: `1px solid ${C.border}`,
          color: C.muted, letterSpacing: 0.5, whiteSpace: "nowrap",
          transition: "all .3s",
        }}>{t}</span>
      ))}
    </div>
  </div>
);

const DeployLog = () => {
  const lines = [
    { t: "10:42:01", m: "Initializing portfolio deployment...", c: C.muted },
    { t: "10:42:02", m: "✓ Dependencies resolved", c: C.green },
    { t: "10:42:03", m: "✓ Assets compiled (0 errors)", c: C.green },
    { t: "10:42:04", m: "✓ Image built: dhyey/portfolio:latest", c: C.green },
    { t: "10:42:05", m: "⟳ Deploying to production cluster...", c: C.amber },
    { t: "10:42:07", m: "✓ Health check passed — site is live!", c: C.green },
  ];
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setShown(s => s < lines.length ? s + 1 : s), 500);
    return () => clearInterval(iv);
  }, []);
  return (
    <div style={{
      fontFamily: "'IBM Plex Mono',monospace", fontSize: 12, lineHeight: 2.1,
      padding: "14px 18px", background: "#080c14", borderRadius: 8,
      border: `1px solid ${C.border}`, maxWidth: 500,
    }}>
      {lines.slice(0, shown).map((l, i) => (
        <div key={i} style={{ animation: "fadeUp .35s ease" }}>
          <span style={{ color: C.muted }}>[{l.t}] </span>
          <span style={{ color: l.c }}>{l.m}</span>
        </div>
      ))}
      {shown < lines.length && <Cursor />}
    </div>
  );
};

const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "0 clamp(20px,5vw,60px)", height: 56,
      background: scrolled ? C.bg + "ee" : "transparent",
      backdropFilter: scrolled ? "blur(12px)" : "none",
      borderBottom: scrolled ? `1px solid ${C.border}` : "1px solid transparent",
      transition: "all .3s", fontFamily: "'IBM Plex Mono',monospace",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 8, height: 8, borderRadius: "50%", background: C.green,
          boxShadow: `0 0 8px ${C.green}88`, animation: "pulse-dot 2s ease infinite",
        }} />
        <span style={{ color: C.green, fontSize: 14, fontWeight: 700, letterSpacing: 1 }}>
          ~/dhyey-solanki
        </span>
      </div>
      <div style={{ display: "flex", gap: 28 }}>
        {["Projects", "Skills", "Contact"].map(s => (
          <span key={s} onClick={() => {
            const el = document.getElementById(s.toLowerCase());
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          }} style={{
            color: C.muted, textDecoration: "none", fontSize: 12,
            letterSpacing: 1, textTransform: "uppercase", transition: "color .2s",
            cursor: "pointer",
          }}
            onMouseEnter={e => e.currentTarget.style.color = C.green}
            onMouseLeave={e => e.currentTarget.style.color = C.muted}
          >{s}</span>
        ))}
      </div>
    </nav>
  );
};

export default function Portfolio() {
  const line1 = useTyping("dhyey@devops:~$ whoami", 45, 400);
  const line2 = useTyping("DevOps Engineer — Toronto, CA", 35, 1800);

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100vh", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;700&family=IBM+Plex+Sans:wght@400;500;600&family=Space+Grotesk:wght@400;600;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        html{scroll-behavior:smooth} body{background:${C.bg}}
        ::selection{background:${C.green}33;color:${C.bright}}
        @keyframes blink{50%{opacity:0}}
        @keyframes pulse-dot{0%,100%{opacity:1}50%{opacity:.4}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
        @keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
      `}</style>

      <GridBG />
      <Nav />

      <header style={{
        position: "relative", zIndex: 1,
        display: "flex", flexDirection: "column", justifyContent: "center",
        minHeight: "100vh", padding: "0 clamp(20px,5vw,60px)",
        maxWidth: 960, margin: "0 auto",
      }}>
        {/* floating infra nodes */}
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none"
          style={{ position: "absolute", top: "16%", right: "10%", animation: "float 4s ease infinite", pointerEvents: "none" }}>
          <rect x="4" y="4" width="40" height="40" rx="8" stroke={C.green} strokeWidth="1.2" opacity=".2" />
          <circle cx="24" cy="24" r="5" fill={C.green} opacity=".12" />
        </svg>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none"
          style={{ position: "absolute", bottom: "25%", right: "22%", animation: "float 5s ease infinite 1s", pointerEvents: "none" }}>
          <polygon points="16,2 30,26 2,26" stroke={C.cyan} strokeWidth="1.2" opacity=".18" />
        </svg>

        <div style={{
          fontFamily: "'IBM Plex Mono',monospace",
          fontSize: "clamp(13px,1.8vw,16px)", color: C.muted,
          marginBottom: 10, letterSpacing: 1,
        }}>
          {line1.displayed}{!line1.done && <Cursor />}
        </div>

        <h1 style={{
          fontFamily: "'Space Grotesk',sans-serif",
          fontSize: "clamp(40px,8vw,72px)", fontWeight: 700,
          color: C.bright, lineHeight: 1.05, margin: "4px 0 14px",
        }}>
          Dhyey Solanki
        </h1>

        <div style={{
          fontFamily: "'IBM Plex Mono',monospace",
          fontSize: "clamp(14px,2.2vw,20px)", color: C.green, minHeight: 28,
        }}>
          {line1.done && <>{line2.displayed}{!line2.done && <Cursor />}</>}
        </div>

        <p style={{
          fontFamily: "'IBM Plex Sans',sans-serif",
          fontSize: "clamp(14px,1.6vw,17px)", lineHeight: 1.7,
          color: C.muted, maxWidth: 520, marginTop: 24,
          opacity: line2.done ? 1 : 0,
          transform: line2.done ? "translateY(0)" : "translateY(10px)",
          transition: "all .8s ease .2s",
        }}>
          I build and automate infrastructure, craft CI/CD pipelines, and keep
          production environments reliable. Passionate about containers, cloud,
          and everything in between.
        </p>

        {line2.done && (
          <div style={{ marginTop: 32, animation: "fadeUp .6s ease" }}>
            <DeployLog />
          </div>
        )}

        <div style={{
          position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)",
          display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
          animation: "float 3s ease infinite",
        }}>
          <span style={{
            fontFamily: "'IBM Plex Mono',monospace", fontSize: 10,
            color: C.muted, letterSpacing: 2, textTransform: "uppercase",
          }}>scroll</span>
          <svg width="14" height="20" viewBox="0 0 14 20" fill="none">
            <rect x="1" y="1" width="12" height="18" rx="6" stroke={C.muted} strokeWidth="1.5" />
            <circle cx="7" cy="6" r="1.5" fill={C.green}>
              <animate attributeName="cy" values="6;13;6" dur="2s" repeatCount="indefinite" />
            </circle>
          </svg>
        </div>
      </header>

      {/* ─── PROJECTS ─── */}
      <section id="projects" style={{
        position: "relative", zIndex: 1,
        padding: "80px clamp(20px,5vw,60px)",
        maxWidth: 960, margin: "0 auto",
      }}>
        <SectionHeader subtitle="// deployments" title="Projects" />
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {PROJECTS.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
        </div>
      </section>
      {/* ─── SKILLS ─── */}
      <section id="skills" style={{
        position: "relative", zIndex: 1,
        padding: "80px clamp(20px,5vw,60px)",
        maxWidth: 960, margin: "0 auto",
      }}>
        <SectionHeader subtitle="// system resources" title="Skills & Tools" />

        {/* category panels — 2x2 grid */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 20, marginBottom: 32,
        }}>
          {SKILL_CATEGORIES.map((cat, i) => (
            <SkillPanel key={cat.label} category={cat} index={i} />
          ))}
        </div>

        {/* scrolling tools ticker */}
        <ToolsTicker />
      </section>
      {/* ─── CONTACT ─── */}
      <section id="contact" style={{
        position: "relative", zIndex: 1,
        padding: "80px clamp(20px,5vw,60px) 40px",
        maxWidth: 960, margin: "0 auto",
      }}>
        <SectionHeader subtitle="// open connection" title="Get In Touch" />

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: 20,
        }}>
          {/* terminal-style message */}
          <div style={{
            background: "#080c14", border: `1px solid ${C.border}`, borderRadius: 10,
            padding: "24px 24px 20px", gridColumn: "1 / -1",
          }}>
            {/* fake terminal bar */}
            <div style={{
              display: "flex", alignItems: "center", gap: 6, marginBottom: 16,
            }}>
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444" }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.amber }} />
              <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.green }} />
              <span style={{
                fontFamily: "'IBM Plex Mono',monospace", fontSize: 11,
                color: C.muted, marginLeft: 8,
              }}>~/dhyey-solanki/contact</span>
            </div>
            <div style={{
              fontFamily: "'IBM Plex Mono',monospace", fontSize: 13, lineHeight: 2, color: C.text,
            }}>
              <span style={{ color: C.green }}>dhyey@devops</span>
              <span style={{ color: C.muted }}>:</span>
              <span style={{ color: C.cyan }}>~</span>
              <span style={{ color: C.muted }}>$ </span>
              <span style={{ color: C.text }}>cat ./about-me.txt</span>
              <br />
              <span style={{ color: C.muted }}>
                DevOps Engineer based in Toronto, looking for opportunities to build
                and automate cloud infrastructure. Open to roles in DevOps, Cloud Engineering,
                and Platform Engineering. Let's connect!
              </span>
            </div>
          </div>

          {/* Email card */}
          <a href="mailto:dhyeysolanki.0901@gmail.com" target="_blank" rel="noopener noreferrer" style={{
            background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
            padding: "22px 24px", textDecoration: "none",
            display: "flex", alignItems: "center", gap: 16,
            transition: "all .3s", cursor: "pointer", gridColumn: "1 / -1",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.green + "88"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: C.green + "12", border: `1px solid ${C.green}30`, flexShrink: 0,
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M22 4L12 13L2 4" />
              </svg>
            </div>
            <div>
              <div style={{
                fontFamily: "'IBM Plex Mono',monospace", fontSize: 10,
                color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4,
              }}>Email</div>
              <div style={{
                fontFamily: "'IBM Plex Sans',sans-serif", fontSize: 14, color: C.bright,
              }}>dhyeysolanki.0901@gmail.com</div>
            </div>
          </a>

          {/* LinkedIn card */}
          <a href="https://linkedin.com/in/dhyey-solanki" target="_blank" rel="noopener noreferrer" style={{
            background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
            padding: "22px 24px", textDecoration: "none",
            display: "flex", alignItems: "center", gap: 16,
            transition: "all .3s", cursor: "pointer", gridColumn: "1 / -1",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.cyan + "88"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: C.cyan + "12", border: `1px solid ${C.cyan}30`, flexShrink: 0,
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill={C.cyan}>
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </div>
            <div>
              <div style={{
                fontFamily: "'IBM Plex Mono',monospace", fontSize: 10,
                color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4,
              }}>LinkedIn</div>
              <div style={{
                fontFamily: "'IBM Plex Sans',sans-serif", fontSize: 14, color: C.bright,
              }}>dhyey-solanki</div>
            </div>
          </a>

          {/* GitHub card */}
          <a href="https://github.com/Dhyey25" target="_blank" rel="noopener noreferrer" style={{
            background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10,
            padding: "22px 24px", textDecoration: "none",
            display: "flex", alignItems: "center", gap: 16,
            transition: "all .3s", cursor: "pointer", gridColumn: "1 / -1",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = C.bright + "44"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "translateY(0)"; }}
          >
            <div style={{
              width: 42, height: 42, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: C.bright + "0a", border: `1px solid ${C.bright}20`, flexShrink: 0,
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill={C.bright}>
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
            </div>
            <div>
              <div style={{
                fontFamily: "'IBM Plex Mono',monospace", fontSize: 10,
                color: C.muted, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 4,
              }}>GitHub</div>
              <div style={{
                fontFamily: "'IBM Plex Sans',sans-serif", fontSize: 14, color: C.bright,
              }}>github.com/Dhyey25</div>
            </div>
          </a>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{
        position: "relative", zIndex: 1,
        borderTop: `1px solid ${C.border}`,
        padding: "28px clamp(20px,5vw,60px)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 12,
        maxWidth: 960, margin: "0 auto",
      }}>
        <span style={{
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 12, color: C.muted,
        }}>
          © 2026 Dhyey Solanki
        </span>
        <span style={{
          fontFamily: "'IBM Plex Mono',monospace", fontSize: 11, color: C.muted,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: "50%", background: C.green,
            boxShadow: `0 0 6px ${C.green}88`, animation: "pulse-dot 2s ease infinite",
          }} />
          All systems operational
        </span>
      </footer>
    </div>
  );
}
