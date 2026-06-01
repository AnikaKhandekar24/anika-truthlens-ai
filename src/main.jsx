import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlertTriangle,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Clipboard,
  Eraser,
  FileSearch,
  History,
  Loader2,
  Radar,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Wand2
} from "lucide-react";
import "./styles.css";

const categories = [
  "Advertisement",
  "Influencer Post",
  "Course Promotion",
  "Job Offer",
  "Product Claim",
  "Investment Message",
  "Other"
];

const tones = ["Professional", "Simple", "Student-friendly", "Short and direct"];

const sampleText =
  "Limited time only! Join our secret method today and earn INR 50,000 in 2 days with zero skills required. Our students get guaranteed results, 100% success, and massive income from home. Only few spots left and everyone is joining. No effort needed, risk-free, life-changing overnight transformation!";

const redFlagLibrary = [
  "guaranteed results",
  "instant success",
  "no effort needed",
  "risk-free",
  "limited time only",
  "secret method",
  "100% success",
  "earn fast",
  "life-changing overnight",
  "only few spots left",
  "everyone is joining",
  "zero skills required",
  "massive income",
  "unrealistic promise"
];

const techniqueRules = [
  {
    name: "Urgency pressure",
    terms: ["limited time", "only few spots", "join now", "today", "last chance"],
    detail: "Pushes the reader to act quickly before checking facts."
  },
  {
    name: "Fear of missing out",
    terms: ["everyone is joining", "missing out", "spots left", "exclusive"],
    detail: "Suggests the opportunity is socially popular or scarce."
  },
  {
    name: "False guarantee",
    terms: ["guaranteed", "100% success", "risk-free", "sure profit"],
    detail: "Promises outcomes that usually depend on effort, skill, market conditions, or risk."
  },
  {
    name: "Unrealistic income claim",
    terms: ["earn", "income", "profit", "INR", "$", "lakh", "massive income"],
    detail: "Highlights fast financial outcomes without enough evidence."
  },
  {
    name: "Vague proof",
    terms: ["secret", "method", "students", "experts", "proven"],
    detail: "Uses credibility words without showing verifiable evidence."
  },
  {
    name: "Emotional pressure",
    terms: ["life-changing", "dream life", "transform", "escape", "overnight"],
    detail: "Appeals to insecurity, hope, or pressure instead of balanced information."
  },
  {
    name: "Social pressure",
    terms: ["everyone", "thousands", "viral", "people are joining"],
    detail: "Uses crowd behavior as a shortcut for trust."
  },
  {
    name: "Authority without evidence",
    terms: ["expert", "certified", "doctor", "guru", "industry leader"],
    detail: "Invokes authority without enough source details."
  },
  {
    name: "Hidden risks",
    terms: ["risk-free", "no risk", "no loss", "safe investment"],
    detail: "Minimizes possible downsides or conditions."
  },
  {
    name: "Exaggerated benefits",
    terms: ["instant", "overnight", "massive", "unlimited", "miracle"],
    detail: "Makes benefits sound unusually large or easy."
  }
];

function normalize(text) {
  return text.toLowerCase();
}

function detectRedFlags(text) {
  const lower = normalize(text);
  return redFlagLibrary.filter((phrase) => lower.includes(phrase));
}

function detectTechniques(text) {
  const lower = normalize(text);
  return techniqueRules
    .filter((rule) => rule.terms.some((term) => lower.includes(term)))
    .map(({ name, detail }) => ({ name, detail }));
}

function splitClaims(text) {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((claim) => claim.trim())
    .filter(Boolean)
    .slice(0, 7);
}

function getRisk(score) {
  if (score >= 80) return { label: "Low Risk", tone: "text-emerald-200 bg-emerald-400/15 border-emerald-300/30" };
  if (score >= 60) return { label: "Medium Risk", tone: "text-amber-200 bg-amber-400/15 border-amber-300/30" };
  if (score >= 20) return { label: "High Risk", tone: "text-orange-200 bg-orange-400/15 border-orange-300/30" };
  return { label: "Extreme Risk", tone: "text-rose-200 bg-rose-400/15 border-rose-300/30" };
}

function scoreMeaning(score) {
  if (score >= 80) return "Mostly trustworthy";
  if (score >= 60) return "Slight exaggeration";
  if (score >= 40) return "Needs caution";
  if (score >= 20) return "Very suspicious";
  return "Likely misleading";
}

function inferAudience(text, category) {
  const lower = normalize(text);
  const audiences = new Set();
  if (/(student|college|campus|beginner|zero skills)/.test(lower)) audiences.add("students and beginners");
  if (/(job|hiring|salary|career|work from home)/.test(lower)) audiences.add("job seekers");
  if (/(earn|income|profit|investment|trading|money|inr|\$)/.test(lower)) audiences.add("people looking for quick money");
  if (/(beauty|weight|skin|health|confidence|insecure)/.test(lower)) audiences.add("people looking for health or beauty solutions");
  if (/(course|training|mentor|secret method)/.test(lower) || category === "Course Promotion") audiences.add("learners seeking shortcuts");
  return [...audiences].slice(0, 4);
}

function evidenceCheck(text) {
  const lower = normalize(text);
  return [
    { label: "Clear proof", ok: /(case study|portfolio|demo|sample|proof|evidence)/.test(lower) },
    { label: "Real statistics", ok: /(\d+%|\d+\s*out of\s*\d+|survey|study|data)/.test(lower) },
    { label: "Trusted sources", ok: /(source|research|verified|published|certified by|independent)/.test(lower) },
    { label: "Balanced information", ok: /(depends|may vary|not guaranteed|limitations|eligibility)/.test(lower) },
    { label: "Risk warnings", ok: /(risk|loss|side effects|conditions|caution)/.test(lower) },
    { label: "Terms and conditions", ok: /(terms|refund|policy|conditions|contract)/.test(lower) }
  ];
}

function buildClaimBreakdown(claims, flags) {
  return claims.map((claim) => {
    const lower = normalize(claim);
    let issue = "Needs verification";
    let why = "The claim should be checked against independent proof, source details, and any conditions that affect the result.";

    if (/(earn|income|profit|inr|\$|lakh|salary)/.test(lower) && /(\d|fast|days|overnight|massive)/.test(lower)) {
      issue = "Unrealistic income claim";
      why = "It promises fast or large financial results without explaining skill, effort, proof, market conditions, or risk.";
    } else if (/(guaranteed|100%|risk-free|no risk)/.test(lower)) {
      issue = "Overconfident guarantee";
      why = "The wording removes uncertainty even though real outcomes usually depend on many conditions.";
    } else if (/(limited time|only few|last chance|join now)/.test(lower)) {
      issue = "Urgency pressure";
      why = "It may pressure the reader to act before reviewing evidence, price, refund rules, or source credibility.";
    } else if (/(secret|method|proven|expert|guru)/.test(lower)) {
      issue = "Vague authority or proof";
      why = "The text uses impressive language but does not provide enough verifiable details.";
    } else if (flags.some((flag) => lower.includes(flag))) {
      issue = "Suspicious promotional phrase";
      why = "The phrasing appears exaggerated and should be supported with clear evidence.";
    }

    return { claim, issue, why };
  });
}

function rewriteText(text, tone) {
  const base =
    "This offer may teach useful skills or provide a service, but results can vary based on effort, experience, cost, eligibility, market conditions, and personal circumstances. Review the evidence, terms, refund policy, and independent feedback before deciding.";

  if (tone === "Simple") {
    return "This may be helpful, but results are not guaranteed. Check proof, costs, rules, reviews, and risks before you pay or share personal details.";
  }
  if (tone === "Student-friendly") {
    return "This opportunity might help you learn, but quick success is not promised. Ask for real proof, compare reviews, understand the fees, and avoid rushing into payment.";
  }
  if (tone === "Short and direct") {
    return "Results vary. Verify proof, costs, terms, reviews, and risks before trusting this claim.";
  }
  return base;
}

function analyzeText(text, category, tone) {
  const flags = detectRedFlags(text);
  const techniques = detectTechniques(text);
  const claims = splitClaims(text);
  const evidence = evidenceCheck(text);
  const evidenceMissing = evidence.filter((item) => !item.ok).length;
  const hypeWords = (text.match(/guaranteed|instant|secret|massive|risk-free|overnight|100%|limited|no effort|zero skills/gi) || []).length;
  const score = Math.max(4, Math.min(96, 92 - flags.length * 8 - techniques.length * 5 - evidenceMissing * 4 - hypeWords * 3));
  const risk = getRisk(score);
  const topFlags = flags.length ? flags.slice(0, 5) : ["No exact library red flags found"];

  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toLocaleString(),
    originalText: text,
    category,
    tone,
    truthScore: score,
    scoreMeaning: scoreMeaning(score),
    risk,
    redFlags: topFlags,
    techniques: techniques.length
      ? techniques
      : [{ name: "No strong manipulation pattern detected", detail: "The text still deserves normal source and evidence checks." }],
    claimBreakdown: buildClaimBreakdown(claims.length ? claims : [text], flags),
    evidence,
    targetAudience: inferAudience(text, category),
    honestRewrite: rewriteText(text, tone),
    safetyAdvice: [
      "Check independent reviews from more than one source.",
      "Do not trust guaranteed income, health, or success claims without strong proof.",
      "Look for refund policies, terms, limitations, and hidden costs.",
      "Verify the source before sharing payment or personal details.",
      "Ask for evidence, examples, and realistic timelines before trusting the claim."
    ],
    finalWarning:
      score < 40
        ? "This text appears highly promotional and may be misleading unless strong evidence is provided."
        : score < 70
          ? "Some claims need verification before the message should be trusted."
          : "The text looks relatively safer, but key claims should still be verified."
  };
}

function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}

function Card({ children, className = "" }) {
  return <section className={cx("rounded-2xl border border-line bg-white/[0.055] p-5 shadow-card backdrop-blur", className)}>{children}</section>;
}

function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
        <Icon size={20} />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-slate-50">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-slate-400">{subtitle}</p> : null}
      </div>
    </div>
  );
}

function BrandLogo() {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-cyan-200/30 bg-cyan-200/10 shadow-glow">
        <img src={`${import.meta.env.BASE_URL}truthlens-logo.svg`} alt="TruthLens AI logo" className="h-11 w-11 rounded-xl" />
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-300 shadow-[0_0_18px_rgba(110,231,183,0.9)]" />
      </div>
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-cyan-100">TruthLens AI</p>
        <p className="text-xs text-slate-500">Overpromise Detector</p>
      </div>
    </div>
  );
}

function App() {
  const [input, setInput] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [tone, setTone] = useState(tones[0]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [copied, setCopied] = useState(false);

  const canAnalyze = input.trim().length > 0 && !loading;

  const highlightedInput = useMemo(() => {
    if (!result || !input) return null;
    const phrases = result.redFlags.filter((flag) => flag !== "No exact library red flags found");
    if (!phrases.length) return input;
    const pattern = new RegExp(`(${phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    return input.split(pattern).map((part, index) =>
      phrases.some((phrase) => phrase.toLowerCase() === part.toLowerCase()) ? (
        <mark key={`${part}-${index}`} className="rounded bg-amber-300/25 px-1 py-0.5 text-amber-100">
          {part}
        </mark>
      ) : (
        <React.Fragment key={`${part}-${index}`}>{part}</React.Fragment>
      )
    );
  }, [input, result]);

  function handleAnalyze() {
    if (!canAnalyze) return;
    setLoading(true);
    setCopied(false);
    window.setTimeout(() => {
      const next = analyzeText(input, category, tone);
      setResult(next);
      setHistory((items) => [next, ...items].slice(0, 6));
      setLoading(false);
    }, 850);
  }

  function clearAll() {
    setInput("");
    setResult(null);
    setCopied(false);
  }

  async function copyReport() {
    if (!result) return;
    const report = [
      `TruthLens AI Report`,
      `Truth Score: ${result.truthScore}/100 (${result.scoreMeaning})`,
      `Risk Level: ${result.risk.label}`,
      `Red Flags: ${result.redFlags.join(", ")}`,
      `Final Warning: ${result.finalWarning}`,
      `Honest Rewrite: ${result.honestRewrite}`,
      `Safety Advice: ${result.safetyAdvice.join(" ")}`
    ].join("\n");
    await navigator.clipboard.writeText(report);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-ink text-slate-100">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_18%_12%,rgba(45,212,191,0.22),transparent_34%),radial-gradient(circle_at_82%_8%,rgba(99,102,241,0.18),transparent_32%),linear-gradient(180deg,#071019_0%,#0b1320_48%,#071019_100%)]" />
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <header className="grid gap-6 rounded-3xl border border-line bg-white/[0.045] p-5 shadow-glow backdrop-blur lg:grid-cols-[1.15fr_0.85fr] lg:p-8">
          <div className="flex flex-col justify-between gap-6">
            <div>
              <BrandLogo />
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-3 py-1 text-sm text-cyan-100">
                <Radar size={16} />
                AI media-literacy and consumer-safety assistant
              </div>
              <h1 className="max-w-4xl text-4xl font-bold tracking-normal text-white sm:text-6xl">TruthLens AI</h1>
              <p className="mt-3 text-xl text-slate-300">Spot exaggerated claims before they fool you.</p>
            </div>
            <p className="max-w-3xl text-sm leading-6 text-slate-400">
              Paste an ad, caption, course pitch, job offer, product claim, or investment message. TruthLens checks for overpromising,
              pressure tactics, missing evidence, hidden risks, and too-good-to-be-true language.
            </p>
          </div>

          <div className="relative min-h-56 overflow-hidden rounded-2xl border border-line bg-slate-950/70 p-5">
            <div className="absolute inset-x-0 top-12 h-px animate-scan bg-gradient-to-r from-transparent via-cyan-200 to-transparent" />
            <div className="grid h-full content-between gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-300/15 text-cyan-100">
                    <ShieldAlert size={24} />
                  </div>
                  <div>
                    <p className="font-semibold text-white">Safety scan ready</p>
                    <p className="text-sm text-slate-400">Transparent, cautious, evidence-first</p>
                  </div>
                </div>
                <Sparkles className="animate-float text-cyan-200" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                {["Claims", "Evidence", "Pressure"].map((item) => (
                  <div key={item} className="rounded-xl border border-line bg-white/[0.045] p-3">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{item}</p>
                    <div className="mt-3 h-2 rounded-full bg-slate-800">
                      <div className="h-2 rounded-full bg-cyan-300" style={{ width: item === "Evidence" ? "46%" : "72%" }} />
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs leading-5 text-slate-500">
                Guidance only. TruthLens does not provide final legal, financial, medical, or professional advice.
              </p>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section className="space-y-6">
            <Card>
              <SectionTitle icon={FileSearch} title="Analyze Text" subtitle="Choose context and paste the message you want to inspect." />
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">Category</span>
                  <select value={category} onChange={(event) => setCategory(event.target.value)} className="control">
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-slate-300">Rewrite tone</span>
                  <select value={tone} onChange={(event) => setTone(event.target.value)} className="control">
                    {tones.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Paste suspicious or promotional text here..."
                className="mt-4 min-h-64 w-full resize-y rounded-2xl border border-line bg-slate-950/70 p-4 text-base leading-7 text-slate-100 outline-none transition focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-300/10"
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={handleAnalyze} disabled={!canAnalyze} className="primary-button">
                  {loading ? <Loader2 className="animate-spin" size={19} /> : <BrainCircuit size={19} />}
                  Analyze Text
                </button>
                <button onClick={() => setInput(sampleText)} className="secondary-button">
                  <Wand2 size={18} />
                  Example Text
                </button>
                <button onClick={clearAll} className="secondary-button">
                  <Eraser size={18} />
                  Clear Text
                </button>
              </div>
            </Card>

            {loading ? (
              <Card className="animate-rise">
                <div className="flex min-h-48 flex-col items-center justify-center gap-4 text-center">
                  <Loader2 className="animate-spin text-cyan-200" size={34} />
                  <div>
                    <p className="font-semibold text-white">Scanning persuasion signals...</p>
                    <p className="mt-1 text-sm text-slate-400">Checking claims, pressure tactics, evidence gaps, and risk language.</p>
                  </div>
                </div>
              </Card>
            ) : null}

            {result ? (
              <ResultsDashboard result={result} highlightedInput={highlightedInput} copyReport={copyReport} copied={copied} />
            ) : null}
          </section>

          <aside className="space-y-6">
            <ShareCard result={result} />
            <HistoryPanel
              history={history}
              loadResult={(item) => {
                setResult(item);
                setInput(item.originalText);
                setCategory(item.category);
                setTone(item.tone);
              }}
            />
          </aside>
        </div>
      </div>
    </main>
  );
}

function ResultsDashboard({ result, highlightedInput, copyReport, copied }) {
  return (
    <div className="animate-rise space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <SectionTitle icon={BarChart3} title="Truth Score" />
          <div className="flex items-end gap-3">
            <span className="text-6xl font-bold text-white">{result.truthScore}</span>
            <span className="pb-2 text-xl text-slate-400">/100</span>
          </div>
          <p className="mt-3 text-slate-300">{result.scoreMeaning}</p>
          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-300" style={{ width: `${result.truthScore}%` }} />
          </div>
        </Card>
        <Card>
          <SectionTitle icon={AlertTriangle} title="Risk Level" />
          <span className={cx("inline-flex rounded-full border px-4 py-2 text-lg font-semibold", result.risk.tone)}>{result.risk.label}</span>
          <p className="mt-5 text-sm leading-6 text-slate-400">{result.finalWarning}</p>
          <button onClick={copyReport} className="secondary-button mt-5">
            <Clipboard size={18} />
            {copied ? "Copied" : "Copy Report"}
          </button>
        </Card>
      </div>

      <Card>
        <SectionTitle icon={Target} title="Red Flag Highlights" subtitle="Suspicious phrases are highlighted in context where detected." />
        <div className="rounded-2xl border border-line bg-slate-950/70 p-4 text-sm leading-7 text-slate-300">{highlightedInput}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {result.redFlags.map((flag) => (
            <span key={flag} className="rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-sm text-amber-100">
              {flag}
            </span>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionTitle icon={BrainCircuit} title="Manipulation Techniques" />
          <div className="space-y-3">
            {result.techniques.map((technique) => (
              <div key={technique.name} className="rounded-xl border border-line bg-white/[0.04] p-4">
                <p className="font-semibold text-slate-100">{technique.name}</p>
                <p className="mt-1 text-sm leading-6 text-slate-400">{technique.detail}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <SectionTitle icon={CheckCircle2} title="Evidence Check" />
          <div className="grid gap-3">
            {result.evidence.map((item) => (
              <div key={item.label} className="flex items-center justify-between rounded-xl border border-line bg-white/[0.04] p-3">
                <span className="text-sm text-slate-300">{item.label}</span>
                <span className={cx("rounded-full px-2.5 py-1 text-xs font-semibold", item.ok ? "bg-emerald-300/15 text-emerald-200" : "bg-rose-300/15 text-rose-200")}>
                  {item.ok ? "Present" : "Missing"}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <SectionTitle icon={FileSearch} title="Claim Breakdown" subtitle="Each claim is evaluated cautiously, without making unsupported accusations." />
        <div className="space-y-3">
          {result.claimBreakdown.map((item, index) => (
            <article key={`${item.claim}-${index}`} className="rounded-xl border border-line bg-slate-950/55 p-4">
              <p className="text-sm text-slate-400">Claim</p>
              <p className="mt-1 font-medium text-slate-100">"{item.claim}"</p>
              <p className="mt-3 text-sm text-amber-100">Issue: {item.issue}</p>
              <p className="mt-1 text-sm leading-6 text-slate-400">Why it is risky: {item.why}</p>
            </article>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionTitle icon={RotateCcw} title="Honest Rewrite" />
          <p className="rounded-xl border border-emerald-300/15 bg-emerald-300/10 p-4 leading-7 text-emerald-50">{result.honestRewrite}</p>
        </Card>

        <Card>
          <SectionTitle icon={ShieldAlert} title="Safety Advice" />
          <ul className="space-y-3">
            {result.safetyAdvice.map((tip) => (
              <li key={tip} className="flex gap-3 text-sm leading-6 text-slate-300">
                <CheckCircle2 className="mt-0.5 shrink-0 text-cyan-200" size={18} />
                {tip}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <SectionTitle icon={Target} title="Target Audience Warning" />
        <div className="flex flex-wrap gap-2">
          {(result.targetAudience.length ? result.targetAudience : ["general consumers"]).map((audience) => (
            <span key={audience} className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-sm text-cyan-100">
              {audience}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}

function ShareCard({ result }) {
  return (
    <Card className="sticky top-6">
      <SectionTitle icon={Sparkles} title="Shareable Summary" />
      {result ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-slate-950/70 p-4">
            <p className="text-sm text-slate-400">Truth Score</p>
            <p className="mt-1 text-4xl font-bold text-white">{result.truthScore}/100</p>
          </div>
          <div className={cx("rounded-2xl border p-4", result.risk.tone)}>
            <p className="text-sm opacity-80">Risk Level</p>
            <p className="mt-1 text-2xl font-bold">{result.risk.label}</p>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-300">Top 3 red flags</p>
            <div className="space-y-2">
              {result.redFlags.slice(0, 3).map((flag) => (
                <p key={flag} className="rounded-xl bg-white/[0.05] px-3 py-2 text-sm text-slate-300">
                  {flag}
                </p>
              ))}
            </div>
          </div>
          <p className="rounded-xl border border-line bg-white/[0.04] p-3 text-sm leading-6 text-slate-300">{result.finalWarning}</p>
        </div>
      ) : (
        <p className="text-sm leading-6 text-slate-400">Run an analysis to generate a compact summary card for sharing or review.</p>
      )}
    </Card>
  );
}

function HistoryPanel({ history, loadResult }) {
  return (
    <Card>
      <SectionTitle icon={History} title="Recent Analyses" />
      {history.length ? (
        <div className="space-y-3">
          {history.map((item) => (
            <button
              key={item.id}
              onClick={() => loadResult(item)}
              className="w-full rounded-xl border border-line bg-white/[0.04] p-3 text-left transition hover:border-cyan-300/35 hover:bg-cyan-300/10"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-slate-100">{item.category}</span>
                <span className="text-xs text-slate-500">{item.truthScore}/100</span>
              </div>
              <p className="mt-1 truncate text-xs text-slate-400">{item.createdAt}</p>
            </button>
          ))}
        </div>
      ) : (
        <p className="text-sm leading-6 text-slate-400">Recent scans will appear here during this session.</p>
      )}
    </Card>
  );
}

createRoot(document.getElementById("root")).render(<App />);
