import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flag,
  FlaskConical,
  FolderCheck,
  HelpCircle,
  Layers3,
  LockKeyhole,
  Map,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { donors, levels, readinessItems, REVIEW_NOTICE } from "./curriculum";
import {
  award,
  canCheck,
  complete,
  freshProgress,
  isCorrect,
  LocalProgressRepository,
  unlocked,
  xp,
} from "./progress";
import type { Progress, Selection } from "./progress";
import "./styles.css";
import type { User } from "@supabase/supabase-js";
import type { CloudProgressRepository } from "./lib/cloudProgress";
import { supabase } from "./lib/supabase";
import { AuthShell } from "./AuthShell";
import { AccountPanel } from "./AccountPanel";
const repository = new LocalProgressRepository();
const icons: LucideIcon[] = [
  Compass,
  FlaskConical,
  Search,
  BookOpen,
  Layers3,
  ShieldCheck,
  Target,
  Flag,
  FolderCheck,
  Trophy,
];
function Mark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}
function Wordmark() {
  return (
    <div className="wordmark">
      <Mark />
      Grant<span>Flex</span>
    </div>
  );
}
function Rings({ className = "" }: { className?: string }) {
  return (
    <div className={`rings ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <i key={i} />
      ))}
    </div>
  );
}
function Illustration() {
  return (
    <svg
      className="illustration"
      viewBox="0 0 520 450"
      role="img"
      aria-label="An illustrated path connecting a project idea, a funding opportunity and meaningful impact"
    >
      <circle cx="268" cy="231" r="181" fill="#ECEFFF" />
      <g fill="none" stroke="#D3DCFF">
        {[60, 91, 122, 153, 184].map((r) => (
          <circle key={r} cx="268" cy="231" r={r} />
        ))}
      </g>
      <path
        d="M122 304C84 249 127 209 202 222S369 295 394 198"
        fill="none"
        stroke="#0033FF"
        strokeWidth="3"
        strokeDasharray="7 9"
      />
      <g transform="translate(117 100) rotate(-9 85 109)">
        <rect x="0" y="9" width="179" height="219" rx="17" fill="#01033E" />
        <rect
          width="179"
          height="219"
          rx="17"
          fill="white"
          stroke="#01033E"
          strokeWidth="2"
        />
        <rect x="22" y="26" width="48" height="7" rx="3" fill="#0033FF" />
        <rect x="22" y="48" width="114" height="12" rx="4" fill="#01033E" />
        <rect x="22" y="70" width="85" height="7" rx="3" fill="#DDE3FF" />
        {[105, 139, 173].map((y) => (
          <g key={y}>
            <rect x="22" y={y} width="17" height="17" rx="4" fill="#E9FFF0" />
            <path
              d={`M26 ${y + 8}l3 3 6-7`}
              fill="none"
              stroke="#147732"
              strokeWidth="2"
            />
            <rect
              x="51"
              y={y + 3}
              width="99"
              height="6"
              rx="3"
              fill="#DBDFF0"
            />
            <rect
              x="51"
              y={y + 14}
              width="72"
              height="4"
              rx="2"
              fill="#EBEDF5"
            />
          </g>
        ))}
      </g>
      <g transform="translate(287 200) rotate(8)">
        <rect y="8" width="139" height="116" rx="16" fill="#01033E" />
        <rect width="139" height="116" rx="16" fill="#0033FF" />
        <path
          d="M32 54l35-23 36 23M39 56v28m20-28v28m19-28v28m20-28v28M31 89h76"
          stroke="white"
          strokeWidth="5"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="111" cy="20" r="20" fill="#21EE55" />
        <path
          d="M103 20l6 6 10-12"
          fill="none"
          stroke="#01033E"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <g transform="translate(333 92)">
        <circle
          cx="30"
          cy="30"
          r="31"
          fill="white"
          stroke="#CBD4FF"
          strokeWidth="2"
        />
        <path
          d="M30 10v40M10 30h40M16 16l28 28M16 44l28-28"
          stroke="#0033FF"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <circle cx="105" cy="345" r="11" fill="#21EE55" />
      <circle cx="395" cy="348" r="6" fill="#0033FF" />
      <path
        d="M62 184h15m-7-7v14M424 148h15m-7-7v14"
        stroke="#0033FF"
        strokeWidth="2"
      />
    </svg>
  );
}
function Button({
  children,
  secondary = false,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { secondary?: boolean }) {
  return (
    <button className={secondary ? "button secondary" : "button"} {...props}>
      {children}
    </button>
  );
}
function Modal({
  title,
  children,
  confirm,
  onConfirm,
  onClose,
  danger = false,
}: {
  title: string;
  children: React.ReactNode;
  confirm: string;
  onConfirm: () => void;
  onClose: () => void;
  danger?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef(document.activeElement as HTMLElement);
  useEffect(() => {
    ref.current?.showModal();
    return () => trigger.current?.focus();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-labelledby="dialog-title"
    >
      <button
        className="icon-button modal-close"
        aria-label="Close dialog"
        onClick={onClose}
      >
        <X size={20} />
      </button>
      <h2 id="dialog-title">{title}</h2>
      <p>{children}</p>
      <div className="dialog-actions">
        <Button secondary onClick={onClose}>
          Keep learning
        </Button>
        <button
          className={`button ${danger ? "danger" : ""}`}
          onClick={onConfirm}
        >
          {confirm}
        </button>
      </div>
    </dialog>
  );
}
function App({
  user,
  cloud,
}: {
  user: User | null;
  cloud: CloudProgressRepository | null;
}) {
  const [progress, setProgress] = useState<Progress>(() =>
    cloud ? freshProgress() : repository.load(),
  );
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<"signin" | "signup">("signin");
  const [cloudReady, setCloudReady] = useState(!cloud);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const [cloudError, setCloudError] = useState("");
  const [syncStatus, setSyncStatus] = useState("Loading account progress…");
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const saveGeneration = useRef(0);
  async function loadCloud() {
    if (!cloud) return;
    setCloudError("");
    setSyncStatus("Loading account progress…");
    try {
      const p = await cloud.load();
      setProgress(p);
      setView("welcome");
      setCloudReady(true);
      setSyncStatus("Account progress loaded");
    } catch (error) {
      setCloudError(
        error instanceof Error
          ? error.message
          : "Cloud progress could not be loaded.",
      );
    }
  }
  useEffect(() => {
    let active = true;
    if (!cloud) return;
    cloud
      .load()
      .then((p) => {
        if (active) {
          setProgress(p);
          setView("welcome");
          setCloudReady(true);
          setSyncStatus("Account progress loaded");
        }
      })
      .catch((e) => {
        if (active) setCloudError(e.message);
      });
    return () => {
      active = false;
      clearTimeout(saveTimer.current);
    };
  }, [cloud]);
  async function cloudAction(action: () => Promise<Progress>) {
    if (busyRef.current) return;
    clearTimeout(saveTimer.current);
    saveGeneration.current++;
    busyRef.current = true;
    setBusy(true);
    setCloudError("");
    try {
      setProgress(await action());
      setSyncStatus("Saved to your account");
    } catch (error) {
      setCloudError(
        error instanceof Error
          ? error.message
          : "Cloud request failed. Please retry.",
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  const [view, setView] = useState<"welcome" | "path" | "session" | "progress">(
    () => "welcome",
  );
  const [exitTarget, setExitTarget] = useState<"welcome" | "path" | "progress">(
    "path",
  );
  const [dialog, setDialog] = useState<"exit" | "reset" | null>(null);
  const [storageOk, setStorageOk] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const main = useRef<HTMLElement>(null);
  const s = progress.session;
  const level = s ? levels[s.level] : levels[0];
  const q = level.questions?.[s?.index || 0];
  const unfinished = view === "session" && s?.stage !== "results";
  useEffect(() => {
    if (!cloud) {
      setStorageOk(repository.save(progress));
      return;
    }
    if (!cloudReady) return;
    const generation = ++saveGeneration.current;
    setSyncStatus("Saving account progress…");
    saveTimer.current = setTimeout(() => {
      cloud
        .save(progress)
        .then(() => {
          if (generation === saveGeneration.current) {
            setSyncStatus("Saved to your account");
            setCloudError("");
          }
        })
        .catch((e) => {
          if (generation === saveGeneration.current) setCloudError(e.message);
        });
    }, 400);
    return () => clearTimeout(saveTimer.current);
  }, [progress, cloud, cloudReady]);
  useEffect(() => {
    if (!unfinished) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [unfinished]);
  useEffect(() => {
    heading.current?.focus();
    window.scrollTo(0, 0);
  }, [view, s?.stage, s?.index]);
  function begin(index: number) {
    if (!unlocked(progress, index)) return;
    setProgress((p) => ({
      ...p,
      started: true,
      session: {
        level: index,
        stage: "learn",
        index: 0,
        selection: "",
        checked: null,
        earned: 0,
      },
    }));
    setView("session");
  }
  function navigate(target: "welcome" | "path" | "progress") {
    if (unfinished) {
      setExitTarget(target);
      setDialog("exit");
    } else setView(target);
  }
  function goPath() {
    navigate("path");
  }
  function updateSession(changes: Partial<NonNullable<Progress["session"]>>) {
    setProgress((p) => ({
      ...p,
      session: p.session ? { ...p.session, ...changes } : null,
    }));
  }
  function check() {
    if (!s || !q || s.checked || !canCheck(q, s.selection)) return;
    if (cloud) {
      void cloudAction(() => cloud.submit(progress, q.id, s.selection));
      return;
    }
    if (isCorrect(q, s.selection)) setProgress((p) => award(p, q, s.selection));
    else updateSession({ checked: "incorrect" });
  }
  function next() {
    if (!s) return;
    if (s.index < 4)
      updateSession({ index: s.index + 1, selection: "", checked: null });
    else if (s.level === 1) updateSession({ stage: "prove" });
    else finishLesson();
  }
  function finishLesson() {
    if (cloud) void cloudAction(() => cloud.complete(progress));
    else setProgress((p) => complete(p));
  }
  function select(selection: Selection) {
    updateSession({ selection, checked: null });
  }
  const nextLevel = levels
    .slice(0, 3)
    .findIndex((l) => !progress.completed.includes(l.id));
  const completedCount = progress.completed.length;
  const saved = s && s.stage !== "results";
  return (
    <>
      {cloud && (
        <div
          className={`cloud-banner ${cloudError ? "cloud-error" : ""}`}
          role={cloudError ? "alert" : "status"}
        >
          <span>{cloudError || syncStatus}</span>
          {cloudError && (
            <button
              className="text-button"
              onClick={() =>
                cloudReady
                  ? void cloudAction(() => cloud.save(progressRef.current))
                  : void loadCloud()
              }
            >
              Retry {cloudReady ? "save" : "loading"}
            </button>
          )}
          {!cloudReady && (
            <button
              className="text-button"
              onClick={() => {
                setAccountMode("signin");
                setAccountOpen(true);
              }}
            >
              Account options
            </button>
          )}
        </div>
      )}
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {busy && (
        <div className="cloud-banner" role="status">
          Checking with the server…
        </div>
      )}
      <aside className="sidebar" inert={busy || !cloudReady}>
        <button
          className="brand-button"
          onClick={() => navigate("welcome")}
          aria-label="GrantFlex welcome"
        >
          <Wordmark />
        </button>
        <div className="sidebar-credit">BY BEYONDAID</div>
        <nav aria-label="Main navigation">
          <button
            className={
              view === "path" || view === "session"
                ? "nav-item active"
                : "nav-item"
            }
            onClick={goPath}
          >
            <Map size={21} />
            Learning path
          </button>
          <button
            className={view === "progress" ? "nav-item active" : "nav-item"}
            onClick={() => navigate("progress")}
          >
            <Trophy size={21} />
            My progress
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="guest">
            <span className="avatar">
              {user?.email?.[0]?.toUpperCase() || "G"}
            </span>
            <div>
              <strong>{user ? "Signed in" : "Guest learner"}</strong>
              <span>{user ? user.email : "Learning at your pace"}</span>
            </div>
          </div>
          {!cloud && (
            <button className="reset" onClick={() => setDialog("reset")}>
              <RotateCcw size={15} />
              Reset demo progress
            </button>
          )}
          <p>
            By BeyondAid
            <br />
            Impact Consulting
          </p>
        </div>
      </aside>
      <div className="app" inert={busy || !cloudReady}>
        <header className="topbar">
          <span className="top-label">YOUR NEXT CHAPTER STARTS HERE</span>
          <button
            className="mobile-wordmark"
            aria-label="GrantFlex home"
            onClick={() => navigate("welcome")}
          >
            <Wordmark />
          </button>
          <div className="top-right">
            <button
              className="account-button"
              onClick={() => {
                setAccountMode("signin");
                setAccountOpen(true);
              }}
            >
              {user ? "My account" : "Sign in"}
            </button>
            {!user && (
              <button
                className="account-button signup-button"
                onClick={() => {
                  setAccountMode("signup");
                  setAccountOpen(true);
                }}
              >
                Sign up
              </button>
            )}
            <span className="xp">
              <Zap size={17} fill="currentColor" />
              {xp(progress)} XP
            </span>
            <span className="avatar small">
              {user?.email?.[0]?.toUpperCase() || "G"}
            </span>
          </div>
        </header>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <button
            onClick={goPath}
            className={view === "path" || view === "session" ? "active" : ""}
          >
            <Map size={17} />
            Learn
          </button>
          <button
            onClick={() => navigate("progress")}
            className={view === "progress" ? "active" : ""}
          >
            <Trophy size={17} />
            Progress
          </button>
          {!cloud && (
            <button onClick={() => setDialog("reset")}>
              <RotateCcw size={16} />
              Reset demo
            </button>
          )}
        </nav>
        <main id="main" ref={main}>
          {!storageOk && (
            <div className="storage-warning" role="alert">
              Your browser could not save progress. Keep this tab open; progress
              may be lost after a refresh.
            </div>
          )}
          {view === "welcome" && (
            <div className="welcome">
              <div className="welcome-hero">
                <div className="hero-copy">
                  <span className="eyebrow">
                    <span className="mini-line" />
                    SMALL LESSONS. MEANINGFUL IMPACT.
                  </span>
                  <h1 ref={heading} tabIndex={-1}>
                    {user ? "Welcome to" : "Big ideas deserve"}
                    <br />
                    <span>{user ? "GrantFlex." : "better funding."}</span>
                  </h1>
                  <p className="lead">
                    {user
                      ? "Your account is ready. Learn the essentials, practise realistic funding decisions, and reflect on your organisation’s readiness. Start when you’re ready."
                      : "Build the skills to turn your organisation’s ambition into a stronger funding case. One practical mission at a time."}
                  </p>
                  <div className="hero-actions">
                    <Button
                      onClick={() => {
                        setProgress((p) => ({ ...p, started: true }));
                        setView(saved ? "session" : "path");
                      }}
                    >
                      {progress.started
                        ? "Continue learning"
                        : user
                          ? "Start now"
                          : "Start learning"}
                      <Play size={17} fill="currentColor" />
                    </Button>
                    {progress.started && (
                      <button
                        className="text-button"
                        onClick={() => setView("path")}
                      >
                        Explore the path
                      </button>
                    )}
                  </div>
                  <div className="hero-note">
                    <ShieldCheck size={17} />
                    {user
                      ? "About 6–7 minutes per level. No timer, no hearts—just practice."
                      : "Free to explore. No account needed."}
                  </div>
                  <div className="brand-credit">
                    By <strong>BeyondAid Impact Consulting</strong>
                  </div>
                </div>
                <div className="hero-art">
                  <Illustration />
                  <div className="art-caption">
                    <span className="tiny-square" />
                    BUILD SKILLS. FUND IMPACT.
                  </div>
                </div>
              </div>
              <div className="welcome-bottom">
                <div className="section-title">
                  <span className="eyebrow">LEARN BY DOING</span>
                  <h2>
                    A little practice.
                    <br /> A stronger foundation.
                  </h2>
                </div>
                <div className="method">
                  <span className="method-icon">
                    <BookOpen size={24} />
                  </span>
                  <h3>Learn the essentials</h3>
                  <p>Clear, bite-sized lessons grounded in NGO work.</p>
                </div>
                <div className="method">
                  <span className="method-icon">
                    <Target size={24} />
                  </span>
                  <h3>Play through decisions</h3>
                  <p>Realistic scenarios. Room to try, reflect and retry.</p>
                </div>
                <div className="method">
                  <span className="method-icon green">
                    <CheckCircle2 size={24} />
                  </span>
                  <h3>Prove your readiness</h3>
                  <p>Turn what you learn into a practical next step.</p>
                </div>
              </div>
              <div className="welcome-footer">
                <span>Designed for African NGO professionals.</span>
                <span>{REVIEW_NOTICE}</span>
              </div>
            </div>
          )}
          {view === "path" && (
            <div className="path-page">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">LEARN. PLAY. PROVE.</span>
                  <h1 ref={heading} tabIndex={-1}>
                    Your path to greater impact.
                  </h1>
                  <p>
                    Build your grant-writing confidence, one mission at a time.
                  </p>
                </div>
                <div className="completion-pill">
                  <CheckCircle2 size={19} />
                  {completedCount} of 3 playable levels complete
                </div>
              </div>
              {(saved || nextLevel >= 0) && (
                <section
                  className="continue-card"
                  aria-label="Recommended next lesson"
                >
                  <div className="continue-symbol">
                    <BookOpen size={24} />
                  </div>
                  <div>
                    <span className="eyebrow">
                      {saved ? "PICK UP WHERE YOU LEFT OFF" : "YOUR NEXT STEP"}
                    </span>
                    <h2>{levels[saved ? s.level : nextLevel].title}</h2>
                    <p>
                      {saved
                        ? `${s.stage === "learn" ? "Short lesson" : s.stage === "prove" ? "Readiness reflection" : `Exercise ${s.index + 1} of 5`} · ${cloud ? "Saves to your account" : "Saved on this browser"}.`
                        : "A short lesson, five decisions and a useful takeaway."}
                    </p>
                  </div>
                  <Button
                    onClick={() =>
                      saved ? setView("session") : begin(nextLevel)
                    }
                  >
                    {saved ? "Resume lesson" : "Begin lesson"}
                    <Play size={16} />
                  </Button>
                </section>
              )}
              <div className="path-layout">
                <section className="path-main" aria-label="Curriculum levels">
                  <div className="unit-header">
                    <div>
                      <span className="eyebrow">UNIT 01 · THE FOUNDATIONS</span>
                      <h2>Start with a stronger foundation.</h2>
                      <p>Understand the landscape. Get ready. Find your fit.</p>
                    </div>
                    <Rings />
                  </div>
                  <div className="level-list">
                    {levels.map((l, i) => {
                      const Icon = icons[i],
                        done = progress.completed.includes(l.id),
                        available = unlocked(progress, i),
                        current = available && !done;
                      return (
                        <React.Fragment key={l.id}>
                          {i === 3 && (
                            <div className="next-unit">
                              <span className="eyebrow">
                                YOUR NEXT CHAPTERS
                              </span>
                              <h2>From a strong idea to a strong proposal.</h2>
                              <p>Seven more levels are on the horizon.</p>
                            </div>
                          )}
                          <div
                            className={`level-row ${current ? "current" : ""} ${done ? "done" : ""} ${!available ? "locked" : ""}`}
                          >
                            <div className="level-node">
                              <span className="node-number">
                                {String(i + 1).padStart(2, "0")}
                              </span>
                              <span className="node-icon">
                                {done ? (
                                  <Check size={25} />
                                ) : (
                                  <Icon size={25} />
                                )}
                              </span>
                            </div>
                            <div className="level-copy">
                              <span className="level-meta">
                                LEVEL {i + 1}
                                {i < 3 ? ` · ${l.minutes} MIN · 100 XP` : ""}
                              </span>
                              <h3>{l.title}</h3>
                              <p>{l.subtitle}</p>
                              {i < 3 && (
                                <span className="level-status">
                                  {done
                                    ? "Completed"
                                    : available
                                      ? saved && s?.level === i
                                        ? "In progress"
                                        : "Ready when you are"
                                      : "Complete the previous level to unlock"}
                                </span>
                              )}
                            </div>
                            {i >= 3 ? (
                              <span className="coming">
                                <LockKeyhole size={14} />
                                Coming soon
                              </span>
                            ) : available ? (
                              <button
                                aria-label={`${saved && s?.level === i ? "Resume" : done ? "Replay" : "Start"} ${l.title}`}
                                className={`level-action ${done ? "replay" : ""}`}
                                onClick={() =>
                                  saved && s?.level === i
                                    ? setView("session")
                                    : begin(i)
                                }
                              >
                                {done ? (
                                  <RotateCcw size={18} />
                                ) : (
                                  <Play size={18} fill="currentColor" />
                                )}
                                <span>
                                  {saved && s?.level === i
                                    ? "Resume"
                                    : done
                                      ? "Replay"
                                      : "Start"}
                                </span>
                              </button>
                            ) : (
                              <LockKeyhole className="lock" size={21} />
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </section>
                <aside className="path-aside">
                  <div className="progress-card">
                    <span className="eyebrow">YOUR MOMENTUM</span>
                    <div className="xp-total">
                      <Zap size={25} />
                      <strong>{xp(progress)}</strong>
                      <span>XP earned</span>
                    </div>
                    <div
                      className="track"
                      role="progressbar"
                      aria-label="Exercises completed"
                      aria-valuemin={0}
                      aria-valuemax={15}
                      aria-valuenow={progress.awarded.length}
                    >
                      <span
                        style={{
                          width: `${(progress.awarded.length / 15) * 100}%`,
                        }}
                      />
                    </div>
                    <p>{progress.awarded.length} of 15 exercises completed</p>
                    <div className="divider" />
                    <h3>Every good decision counts.</h3>
                    <p>
                      Earn 20 XP for each new exercise you complete correctly.
                      Take your time and retry as often as you need.
                    </p>
                  </div>
                  <div className="tip-card">
                    <span className="tip-icon">
                      <Sparkles size={20} />
                    </span>
                    <h3>Start with fit, not funding.</h3>
                    <p>
                      The best opportunity connects your mission with a donor’s
                      priorities. A bigger grant isn’t always a better match.
                    </p>
                  </div>
                  <p className="review-note">
                    {REVIEW_NOTICE}. All training situations and donors are
                    fictional.
                  </p>
                </aside>
              </div>
            </div>
          )}
          {view === "session" && s && (
            <div className="learning-page">
              <div className="lesson-top">
                <button className="text-button" onClick={goPath}>
                  <X size={18} />
                  Exit lesson
                </button>
                <span>
                  LEVEL {s.level + 1} · {level.title}
                </span>
                <span className="lesson-xp">
                  <Zap size={16} />
                  {s.earned} XP this visit
                </span>
              </div>
              <div className="steps" aria-label="Lesson stages">
                {[
                  "Learn",
                  "Play",
                  ...(s.level === 1 ? ["Prove"] : []),
                  "Complete",
                ].map((name, i) => {
                  const idx =
                    s.stage === "learn"
                      ? 0
                      : s.stage === "play"
                        ? 1
                        : s.stage === "prove"
                          ? 2
                          : 3;
                  return (
                    <span
                      key={name}
                      className={i <= idx ? "step reached" : "step"}
                    >
                      <i>{i < idx ? <Check size={12} /> : i + 1}</i>
                      {name}
                    </span>
                  );
                })}
              </div>
              {s.stage === "learn" && (
                <section className="lesson-content">
                  <span className="eyebrow">
                    A SMALL LESSON. A STRONGER START.
                  </span>
                  <h1 ref={heading} tabIndex={-1}>
                    {level.title}
                  </h1>
                  <p className="lesson-intro">{level.intro}</p>
                  <div className="teaching-points">
                    {level.points?.map((point, i) => (
                      <div className="teaching-point" key={point.title}>
                        <span>0{i + 1}</span>
                        <div>
                          <h2>{point.title}</h2>
                          <p>{point.body}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="example">
                    <span className="eyebrow">IN PRACTICE</span>
                    <p>{level.example}</p>
                  </div>
                  <div className="lesson-bottom">
                    <span>
                      <Target size={17} />5 exercises · Go at your own pace
                    </span>
                    <Button onClick={() => updateSession({ stage: "play" })}>
                      Start mission
                      <Play size={16} fill="currentColor" />
                    </Button>
                  </div>
                </section>
              )}
              {s.stage === "play" && q && (
                <section className="exercise-content">
                  <div className="exercise-progress">
                    <div className="track">
                      <span style={{ width: `${(s.index / 5) * 100}%` }} />
                    </div>
                    <span>{s.index + 1} of 5</span>
                  </div>
                  <div className="exercise-label">
                    <span className="eyebrow">
                      {q.type === "match"
                        ? "MATCHING PAIRS"
                        : q.type === "eligibility"
                          ? "ELIGIBILITY CHECK"
                          : "MAKE A DECISION"}
                    </span>
                    <span className="fictional-label">
                      Fictional training scenario
                    </span>
                  </div>
                  <h1 ref={heading} tabIndex={-1}>
                    {q.title}
                  </h1>
                  <p className="question-context">{q.context}</p>
                  {s.level === 2 && [0, 2].includes(s.index) && (
                    <div
                      className="donor-grid"
                      aria-label="Fictional donor profiles"
                    >
                      {donors.map((d, i) => (
                        <article className="donor-card" key={d.name}>
                          <span>DONOR {"ABC"[i]} · FICTIONAL</span>
                          <h3>{d.name}</h3>
                          <p>
                            {d.focus} · {d.country}
                          </p>
                          <dl>
                            <div>
                              <dt>Maximum grant</dt>
                              <dd>{d.amount}</dd>
                            </div>
                            <div>
                              <dt>Registration</dt>
                              <dd>At least {d.years}</dd>
                            </div>
                          </dl>
                        </article>
                      ))}
                    </div>
                  )}
                  {q.type === "match" ? (
                    <div className="matching">
                      <p className="matching-help">
                        Choose a match for each item. Each answer is used once.
                      </p>
                      {q.pairs?.map((pair) => (
                        <div className="match-row" key={pair.id}>
                          <label htmlFor={pair.id}>{pair.text}</label>
                          <select
                            id={pair.id}
                            disabled={!!s.checked}
                            value={
                              typeof s.selection === "object"
                                ? s.selection[pair.id] || ""
                                : ""
                            }
                            onChange={(e) =>
                              select({
                                ...(typeof s.selection === "object"
                                  ? s.selection
                                  : {}),
                                [pair.id]: e.target.value,
                              })
                            }
                          >
                            <option value="">Choose a match</option>
                            {q.targets?.map((target) => (
                              <option key={target.id} value={target.id}>
                                {target.text}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <fieldset className="choices">
                      <legend className="sr-only">Select one answer</legend>
                      {q.options?.map((option, i) => (
                        <label
                          key={option.id}
                          className={`choice ${s.selection === option.id ? "selected" : ""}`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            value={option.id}
                            checked={s.selection === option.id}
                            disabled={!!s.checked}
                            onChange={() => select(option.id)}
                          />
                          <span className="choice-letter">{"ABC"[i]}</span>
                          <span>{option.text}</span>
                          <span className="choice-radio">
                            {s.selection === option.id && <span />}
                          </span>
                        </label>
                      ))}
                    </fieldset>
                  )}
                  {s.checked && (
                    <div className={`feedback ${s.checked}`} role="status">
                      <div className="feedback-icon">
                        {s.checked === "correct" ? (
                          <CheckCircle2 size={23} />
                        ) : (
                          <HelpCircle size={23} />
                        )}
                      </div>
                      <div>
                        <h2>
                          {s.checked === "correct"
                            ? "That’s right. Well reasoned."
                            : "Not quite. Let’s look again."}
                        </h2>
                        <p>
                          {s.checked === "correct"
                            ? q.explanation
                            : q.type === "match"
                              ? `Review your matches. ${q.explanation} Use this guidance to try again.`
                              : q.options?.find((o) => o.id === s.selection)
                                  ?.feedback}
                        </p>
                        {s.checked === "correct" && (
                          <span className="feedback-xp">
                            {progress.awarded.includes(q.id)
                              ? "Exercise complete · 20 XP maximum per exercise"
                              : ""}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="exercise-footer">
                    <span>
                      <ShieldCheck size={16} />
                      {s.checked === "correct"
                        ? "Progress saved as you learn"
                        : "No timer. Take a moment to think."}
                    </span>
                    {s.checked === "incorrect" ? (
                      <Button onClick={() => updateSession({ checked: null })}>
                        Try again
                        <RotateCcw size={16} />
                      </Button>
                    ) : s.checked === "correct" ? (
                      <Button onClick={next}>
                        {s.index === 4
                          ? s.level === 1
                            ? "Continue to Prove"
                            : "See results"
                          : "Continue"}
                        <ChevronRight size={18} />
                      </Button>
                    ) : (
                      <Button
                        disabled={!canCheck(q, s.selection)}
                        onClick={check}
                      >
                        Check answer
                        <Check size={18} />
                      </Button>
                    )}
                  </div>
                </section>
              )}
              {s.stage === "prove" && (
                <section className="lesson-content prove-content">
                  <span className="eyebrow">
                    PROVE · LEARNING SELF-ASSESSMENT
                  </span>
                  <h1 ref={heading} tabIndex={-1}>
                    How ready is your organisation?
                  </h1>
                  <p className="lesson-intro">
                    Reflect on five building blocks. There are no points for
                    these responses: an honest gap is a useful starting point.
                  </p>
                  <div className="assessment-note">
                    <ShieldCheck size={20} />
                    <p>
                      This is a learning self-assessment, not a certification or
                      a funding prediction. Check each real donor’s mandatory
                      requirements separately.
                    </p>
                  </div>
                  {readinessItems.map((item) => (
                    <fieldset className="readiness-item" key={item.id}>
                      <legend>{item.title}</legend>
                      <p>{item.detail}</p>
                      <div className="readiness-options">
                        {[
                          ["ready", "In place"],
                          ["building", "Needs work"],
                          ["unsure", "Not sure"],
                        ].map(([value, label]) => (
                          <label
                            className={
                              progress.readiness[item.id] === value
                                ? "selected"
                                : ""
                            }
                            key={value}
                          >
                            <input
                              type="radio"
                              name={item.id}
                              value={value}
                              checked={progress.readiness[item.id] === value}
                              onChange={() =>
                                setProgress((p) => ({
                                  ...p,
                                  readiness: {
                                    ...p.readiness,
                                    [item.id]: value,
                                  },
                                }))
                              }
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  ))}
                  <label className="note-label" htmlFor="action-note">
                    Your next action <span>(optional)</span>
                  </label>
                  <p className="muted">
                    Add an owner or a practical step. This writing is saved for
                    you and is not automatically assessed.
                  </p>
                  <textarea
                    id="action-note"
                    maxLength={1000}
                    placeholder="For example: ask our finance lead to review the accounts this month."
                    value={progress.note}
                    onChange={(e) =>
                      setProgress((p) => ({ ...p, note: e.target.value }))
                    }
                  />
                  <div className="lesson-bottom">
                    <span>{cloud ? syncStatus : "Saved on this browser"}</span>
                    <Button
                      disabled={
                        !readinessItems.every((i) => !!progress.readiness[i.id])
                      }
                      onClick={finishLesson}
                    >
                      View my summary
                      <CheckCircle2 size={18} />
                    </Button>
                  </div>
                </section>
              )}
              {s.stage === "results" && (
                <section className="results">
                  <div className="reward-icon">
                    <Trophy size={40} />
                    <span className="reward-spark one" />
                    <span className="reward-spark two" />
                  </div>
                  <span className="eyebrow">LEVEL COMPLETE</span>
                  <h1 ref={heading} tabIndex={-1}>
                    A stronger foundation.
                    <br />
                    One mission at a time.
                  </h1>
                  <p>
                    You’ve completed <strong>{level.title}</strong>. Keep the
                    learning moving.
                  </p>
                  <div className="result-stats">
                    <div>
                      <Zap size={22} />
                      <strong>+{s.earned} XP</strong>
                      <span>Earned this visit</span>
                    </div>
                    <div>
                      <CheckCircle2 size={22} />
                      <strong>5 of 5</strong>
                      <span>Exercises completed</span>
                    </div>
                  </div>
                  {s.earned === 0 && (
                    <p className="replay-note">
                      Great practice. Replay keeps your skills fresh; XP is
                      earned once per exercise.
                    </p>
                  )}
                  <div className="takeaway">
                    <span className="eyebrow">TAKE THIS WITH YOU</span>
                    <p>{level.takeaway}</p>
                  </div>
                  {s.level === 1 && <ReadinessSummary progress={progress} />}
                  <div className="results-actions">
                    <Button
                      onClick={() =>
                        s.level < 2 ? begin(s.level + 1) : setView("path")
                      }
                    >
                      {s.level < 2
                        ? `Next: ${levels[s.level + 1].title}`
                        : "Back to learning path"}
                    </Button>
                    <Button secondary onClick={() => begin(s.level)}>
                      Replay lesson
                    </Button>
                  </div>
                  <p className="review-note">
                    Learning progress reflects completed practice. It does not
                    predict real funding success.
                  </p>
                </section>
              )}
              <p className="learning-disclaimer">{REVIEW_NOTICE}</p>
            </div>
          )}
          {view === "progress" && (
            <div className="progress-page">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">YOUR LEARNING, AT A GLANCE</span>
                  <h1 ref={heading} tabIndex={-1}>
                    Small steps. Real progress.
                  </h1>
                  <p>Your practice is adding up. Pick up where you left off.</p>
                </div>
              </div>
              <div className="progress-overview">
                <div>
                  <Zap size={24} />
                  <strong>{xp(progress)} XP</strong>
                  <span>Earned through practice</span>
                </div>
                <div>
                  <CheckCircle2 size={24} />
                  <strong>{completedCount} of 3</strong>
                  <span>Playable levels complete</span>
                </div>
                <div>
                  <Target size={24} />
                  <strong>{progress.awarded.length} of 15</strong>
                  <span>Exercises completed</span>
                </div>
              </div>
              <h2>Your completed levels</h2>
              {completedCount === 0 ? (
                <div className="empty-state">
                  <Compass size={33} />
                  <h3>Your first milestone is waiting.</h3>
                  <p>
                    Complete Funding Landscape to start building your progress.
                  </p>
                  <Button
                    onClick={() => (saved ? setView("session") : begin(0))}
                  >
                    {saved ? "Resume lesson" : "Start Funding Landscape"}
                  </Button>
                </div>
              ) : (
                levels
                  .slice(0, 3)
                  .filter((l) => progress.completed.includes(l.id))
                  .map((l) => (
                    <div className="completed-level" key={l.id}>
                      <CheckCircle2 />
                      <div>
                        <h3>{l.title}</h3>
                        <p>5 exercises complete · 100 XP earned</p>
                      </div>
                      <Button
                        secondary
                        onClick={() => begin(levels.indexOf(l))}
                      >
                        Replay
                      </Button>
                    </div>
                  ))
              )}
              {progress.completed.includes("readiness") && (
                <ReadinessSummary progress={progress} />
              )}
              <div className="progress-next">
                <div>
                  <h3>
                    {nextLevel < 0
                      ? "You’ve completed the playable path."
                      : "Ready for your next step?"}
                  </h3>
                  <p>
                    {nextLevel < 0
                      ? "Revisit a lesson while the next seven levels are in development."
                      : levels[nextLevel].title + " is your next milestone."}
                  </p>
                </div>
                <Button onClick={() => setView("path")}>
                  View learning path
                </Button>
              </div>
              <p className="review-note">
                {cloud
                  ? "Saved to your learning account."
                  : "Saved on this browser only."}{" "}
                XP measures practice completed, not real-world funding
                prospects.
              </p>
            </div>
          )}
        </main>
      </div>
      {accountOpen && (
        <AccountPanel
          initialMode={accountMode}
          user={user}
          onClose={() => setAccountOpen(false)}
          onSignOut={async () => {
            clearTimeout(saveTimer.current);
            if (cloud && cloudReady) await cloud.save(progressRef.current);
            const result = await supabase?.auth.signOut({ scope: "local" });
            if (result?.error) throw result.error;
          }}
        />
      )}
      {dialog === "exit" && (
        <Modal
          title="Pause this mission?"
          confirm="Save and exit"
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null);
            setView(exitTarget);
          }}
        >
          {cloud
            ? "Your account progress saves while you learn. Check the save status before closing this tab."
            : "Your current exercise and answers are saved on this browser."}{" "}
          You can resume from the learning path.
        </Modal>
      )}
      {dialog === "reset" && (
        <Modal
          title="Reset demo progress?"
          confirm="Reset all progress"
          danger
          onClose={() => setDialog(null)}
          onConfirm={() => {
            const ok = repository.reset();
            setProgress(freshProgress());
            setStorageOk(ok);
            setView("welcome");
            setDialog(null);
          }}
        >
          This removes earned XP, completed levels, exercise progress and
          readiness responses from this browser. This action cannot be undone.
        </Modal>
      )}
    </>
  );
}
function ReadinessSummary({ progress }: { progress: Progress }) {
  const ready = readinessItems.filter(
    (i) => progress.readiness[i.id] === "ready",
  ).length;
  const gaps = readinessItems.filter(
    (i) => progress.readiness[i.id] !== "ready",
  );
  return (
    <div className="readiness-summary">
      <span className="eyebrow">YOUR READINESS REFLECTION</span>
      <h2>{ready} of 5 areas reported in place</h2>
      <p>
        Based only on your self-reported responses. Documents and organisational
        quality have not been verified.
      </p>
      <ul>
        {readinessItems.map((i) => (
          <li key={i.id}>
            <span>
              {progress.readiness[i.id] === "ready" ? (
                <CheckCircle2 size={17} />
              ) : (
                <HelpCircle size={17} />
              )}
              <strong>{i.title}</strong>
            </span>
            <span>
              {progress.readiness[i.id] === "ready"
                ? "In place"
                : progress.readiness[i.id] === "building"
                  ? "Needs work"
                  : "Not sure"}
            </span>
          </li>
        ))}
      </ul>
      <h3>Suggested next steps</h3>
      {gaps.length ? (
        <ul className="next-steps">
          {gaps.map((i) => (
            <li key={i.id}>{i.action}</li>
          ))}
        </ul>
      ) : (
        <p>
          Keep your documents current, review responsibilities with the team,
          and check each donor’s full requirements.
        </p>
      )}
      {progress.note && (
        <div className="saved-note">
          <strong>Your next action</strong>
          <p>{progress.note}</p>
          <span>Saved reflection · Not automatically assessed</span>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthShell>
      {(user, cloud) => (
        <App key={user?.id || "guest"} user={user} cloud={cloud} />
      )}
    </AuthShell>
  </React.StrictMode>,
);
