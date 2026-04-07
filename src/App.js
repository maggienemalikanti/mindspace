import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase";

const MOODS = [
  { label: "Calm", color: "#5bb89a", bg: "#e6f7f2", emoji: "◯" },
  { label: "Happy", color: "#f0a500", bg: "#fff8e1", emoji: "◎" },
  { label: "Anxious", color: "#a78bfa", bg: "#f0ebff", emoji: "◈" },
  { label: "Sad", color: "#60a5e0", bg: "#e8f3fc", emoji: "◐" },
  { label: "Overwhelmed", color: "#e07aab", bg: "#fdeef6", emoji: "◉" },
  { label: "Numb", color: "#94a3b8", bg: "#f1f5f9", emoji: "◻" },
  { label: "Hopeful", color: "#f97316", bg: "#fff0e6", emoji: "◑" },
  { label: "Angry", color: "#ef5350", bg: "#fdecea", emoji: "◆" },
];

const TAGS = ["anxiety", "school", "relationships", "family", "work", "sleep", "identity", "grief", "recovery", "self-worth"];

const REACTIONS = [
  { id: "felt_this", label: "I felt this too", icon: "♡" },
  { id: "warmth", label: "Sending warmth", icon: "✧" },
  { id: "not_alone", label: "You are not alone", icon: "◯" },
];

const CRISIS_RESOURCES = [
  { name: "988 Suicide & Crisis Lifeline", detail: "Call or text 988 — available 24/7", link: "https://988lifeline.org" },
  { name: "Crisis Text Line", detail: "Text HOME to 741741", link: "https://crisistextline.org" },
  { name: "NAMI Helpline", detail: "1-800-950-6264 — Mon–Fri, 10am–10pm ET", link: "https://nami.org/help" },
  { name: "Trevor Project", detail: "1-866-488-7386 — LGBTQ+ youth support", link: "https://thetrevorproject.org" },
  { name: "Teen Line", detail: "Text TEEN to 839863", link: "https://teenline.org" },
];

const LEARN_TOPICS = [
  { title: "What is anxiety?", body: "Anxiety is your body's natural response to stress. It's a feeling of fear or apprehension about what's coming. For many people it becomes persistent — but it's manageable with the right support." },
  { title: "Understanding depression", body: "Depression is more than sadness. It's a persistent low mood that affects how you think, feel, and handle daily activities. It is extremely common and very treatable." },
  { title: "Why talking helps", body: "Sharing your experience — even anonymously — can reduce the weight of carrying it alone. Research shows that naming emotions decreases their intensity." },
  { title: "You are not your diagnosis", body: "A mental health condition is something you have, not something you are. Many people live full, rich lives alongside their mental health challenges." },
];

const QUOTES = [
  { text: "You don't have to be positive all the time. It's perfectly okay to feel sad, angry, annoyed, frustrated, scared, or anxious.", author: "Lori Deschene" },
  { text: "There is hope, even when your brain tells you there isn't.", author: "John Green" },
  { text: "You are allowed to be both a masterpiece and a work in progress simultaneously.", author: "Sophia Bush" },
  { text: "Healing is not linear.", author: "Unknown" },
  { text: "Your feelings are valid. You don't need a reason to feel what you feel.", author: "Unknown" },
  { text: "Be gentle with yourself. You are a child of the universe, no less than the trees and the stars.", author: "Max Ehrmann" },
  { text: "Sometimes the bravest thing you can do is ask for help.", author: "Unknown" },
  { text: "Recovery is not one and done. It is a lifelong journey that takes place one day, one step at a time.", author: "Unknown" },
  { text: "You are not alone in this. You never were.", author: "Unknown" },
  { text: "What makes you vulnerable makes you beautiful.", author: "Brene Brown" },
  { text: "Owning our story can be hard but not nearly as difficult as spending our lives running from it.", author: "Brene Brown" },
  { text: "You don't have to see the whole staircase, just take the first step.", author: "Martin Luther King Jr." },
  { text: "Out of your vulnerabilities will come your strength.", author: "Sigmund Freud" },
  { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { text: "The most beautiful people we have known are those who have known defeat, known suffering, known struggle.", author: "Elisabeth Kubler-Ross" },
];

const fonts = `@import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;1,400&family=DM+Sans:wght@300;400;500&display=swap');`;

const css = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; background: linear-gradient(135deg, #fef6fb 0%, #f0f7ff 50%, #f6fff0 100%); background-attachment: fixed; color: #2c2c2c; min-height: 100vh; }
  .app { max-width: 900px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; position: relative; }
  .header { padding: 28px 40px 0; display: flex; align-items: center; justify-content: space-between; }
  .header-wordmark { font-family: 'Lora', serif; font-size: 26px; font-weight: 400; color: #2c2c2c; letter-spacing: -0.3px; }
  .header-sub { font-size: 13px; color: #9a9a9a; margin-top: 2px; font-weight: 300; }
  .signout-btn { font-size: 12px; color: #aaa; background: none; border: none; cursor: pointer; font-family: 'DM Sans', sans-serif; }
  .signout-btn:hover { color: #555; }
  .nav { display: flex; gap: 4px; padding: 20px 40px 0; }
  .nav-btn { flex: 1; padding: 10px 4px; border: none; background: none; border-radius: 12px; font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 400; color: #888; cursor: pointer; transition: all 0.18s; }
  .nav-btn.active { background: #fff; color: #2c2c2c; font-weight: 500; box-shadow: 0 1px 6px rgba(0,0,0,0.07); }
  .content { flex: 1; padding: 24px 40px 100px; overflow-y: auto; }
  .section-title { font-family: 'Lora', serif; font-size: 18px; font-weight: 400; color: #2c2c2c; margin-bottom: 4px; }
  .section-sub { font-size: 13px; color: #9a9a9a; margin-bottom: 20px; font-weight: 300; }

  .auth-wrap { max-width: 520px; margin: 0 auto; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; padding: 40px 24px; }
  .auth-title { font-family: 'Lora', serif; font-size: 28px; font-weight: 400; color: #2c2c2c; margin-bottom: 6px; }
  .auth-sub { font-size: 14px; color: #9a9a9a; margin-bottom: 32px; line-height: 1.6; }
  .input { width: 100%; padding: 13px 16px; border: 1.5px solid #e8e4de; border-radius: 12px; font-family: 'DM Sans', sans-serif; font-size: 15px; color: #2c2c2c; background: #fff; outline: none; transition: border-color 0.15s; margin-bottom: 12px; }
  .input:focus { border-color: #b8b0a5; }
  .auth-toggle { text-align: center; margin-top: 16px; font-size: 13px; color: #888; }
  .auth-toggle button { background: none; border: none; color: #9b8ec4; cursor: pointer; font-family: 'DM Sans', sans-serif; font-size: 13px; text-decoration: underline; }
  .auth-error { font-size: 13px; color: #c47a6b; margin-bottom: 12px; padding: 10px 14px; background: #f5edeb; border-radius: 10px; }

  .mood-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 20px; }
  .mood-chip { border: 2px solid transparent; border-radius: 12px; padding: 10px 4px; text-align: center; cursor: pointer; transition: all 0.15s; background: #fff; }
  .mood-chip:hover { transform: translateY(-1px); }
  .mood-chip.selected { border-color: currentColor; }
  .mood-icon { font-size: 18px; display: block; margin-bottom: 4px; }
  .mood-label { font-size: 10px; font-weight: 500; }

  .tags-row { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 20px; }
  .tag-chip { padding: 5px 12px; border-radius: 20px; border: 1.5px solid #e0dcd5; background: #fff; font-size: 12px; color: #666; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
  .tag-chip.selected { background: #2c2c2c; color: #fff; border-color: #2c2c2c; }

  .textarea { width: 100%; border: 1.5px solid #e8e4de; border-radius: 14px; padding: 14px; font-family: 'DM Sans', sans-serif; font-size: 15px; line-height: 1.6; color: #2c2c2c; background: #fff; resize: none; min-height: 160px; outline: none; transition: border-color 0.15s; }
  .textarea:focus { border-color: #b8b0a5; }
  .textarea::placeholder { color: #c0bbb5; }

  .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 20px; border-radius: 12px; border: none; font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; transition: all 0.18s; }
  .btn-primary { background: #2c2c2c; color: #fff; width: 100%; margin-top: 12px; }
  .btn-primary:hover { background: #1a1a1a; }
  .btn-primary:disabled { background: #ccc; cursor: not-allowed; }
  .btn-outline { background: #fff; color: #2c2c2c; border: 1.5px solid #e0dcd5; }
  .btn-outline:hover { border-color: #b0aba5; }
  .btn-share { background: #f0ede8; color: #2c2c2c; margin-top: 8px; width: 100%; }
  .btn-share:hover { background: #e5e0d8; }

  .card { background: #fff; border-radius: 16px; padding: 18px; border: 1.5px solid #f0ece6; }
  .card-mood-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 6px; }
  .card-meta { display: flex; align-items: center; font-size: 12px; color: #9a9a9a; margin-bottom: 10px; }
  .card-body { font-size: 14px; line-height: 1.7; color: #3a3a3a; margin-bottom: 12px; }
  .card-tags { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 12px; }
  .card-tag { font-size: 11px; padding: 3px 8px; background: #f5f2ee; border-radius: 10px; color: #777; }
  .card-actions { display: flex; gap: 8px; flex-wrap: wrap; }
  .reaction-btn { padding: 5px 10px; border-radius: 20px; border: 1.5px solid #e8e4de; background: #fff; font-size: 12px; color: #666; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; display: flex; align-items: center; gap: 4px; }
  .reaction-btn.reacted { background: #f0ede8; border-color: #c8c0b5; color: #2c2c2c; }
  .bookmark-btn { margin-left: auto; padding: 5px 10px; border-radius: 20px; border: 1.5px solid #e8e4de; background: #fff; font-size: 12px; color: #888; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; }
  .bookmark-btn.saved { background: #fdf6e3; border-color: #d4a847; color: #b8891f; }

  .entries-list { margin-top: 8px; display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 12px; }
  .entry-card { background: #fff; border-radius: 14px; padding: 16px; border: 1.5px solid #f0ece6; cursor: pointer; transition: all 0.15s; }
  .entry-card:hover { border-color: #d8d4ce; }
  .entry-preview { font-size: 14px; color: #555; line-height: 1.5; margin: 8px 0; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .entry-published-badge { font-size: 11px; background: #eef5ed; color: #5a9060; padding: 2px 8px; border-radius: 10px; margin-left: auto; }

  .new-entry-btn { width: 100%; padding: 14px; border-radius: 14px; border: 2px dashed #d8d4ce; background: none; font-family: 'DM Sans', sans-serif; font-size: 14px; color: #888; cursor: pointer; transition: all 0.15s; margin-bottom: 16px; }
  .new-entry-btn:hover { border-color: #b0aba5; color: #555; }

  .feed-filters { display: flex; gap: 8px; margin-bottom: 16px; overflow-x: auto; padding-bottom: 4px; }
  .feed-filter { padding: 6px 14px; border-radius: 20px; border: 1.5px solid #e0dcd5; background: #fff; font-size: 12px; color: #666; cursor: pointer; white-space: nowrap; font-family: 'DM Sans', sans-serif; transition: all 0.15s; }
  .feed-filter.active { background: #2c2c2c; color: #fff; border-color: #2c2c2c; }
  .feed-view-toggle { display: flex; gap: 4px; background: #f0ece6; border-radius: 10px; padding: 3px; margin-bottom: 16px; }
  .feed-view-btn { flex: 1; padding: 7px; border: none; background: none; border-radius: 8px; font-size: 12px; font-family: 'DM Sans', sans-serif; color: #888; cursor: pointer; transition: all 0.15s; font-weight: 400; }
  .feed-view-btn.active { background: #fff; color: #2c2c2c; font-weight: 500; }

  .empty-state { text-align: center; padding: 48px 24px; }
  .empty-icon { font-size: 32px; margin-bottom: 12px; }
  .empty-title { font-family: 'Lora', serif; font-size: 17px; color: #555; margin-bottom: 6px; }
  .empty-body { font-size: 13px; color: #9a9a9a; line-height: 1.6; }

  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.35); display: flex; align-items: flex-end; justify-content: center; z-index: 100; }
  .modal { background: #fff; border-radius: 24px 24px 0 0; padding: 28px 24px 40px; width: 100%; max-width: 480px; max-height: 85vh; overflow-y: auto; }
  .modal-handle { width: 36px; height: 4px; background: #d8d4ce; border-radius: 2px; margin: 0 auto 20px; }
  .modal-title { font-family: 'Lora', serif; font-size: 20px; margin-bottom: 8px; }
  .modal-body-text { font-size: 14px; color: #555; line-height: 1.7; margin-bottom: 20px; }

  .crisis-card { background: #fff; border-radius: 14px; padding: 16px; margin-bottom: 10px; border: 1.5px solid #f0ece6; display: flex; align-items: flex-start; gap: 12px; }
  .crisis-icon { width: 36px; height: 36px; border-radius: 10px; background: #f5ecf1; display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
  .crisis-name { font-size: 14px; font-weight: 500; color: #2c2c2c; margin-bottom: 3px; }
  .crisis-detail { font-size: 12px; color: #888; }
  .crisis-link { font-size: 11px; color: #9b8ec4; margin-top: 4px; display: block; text-decoration: none; }

  .learn-card { background: #fff; border-radius: 14px; padding: 16px; margin-bottom: 10px; border: 1.5px solid #f0ece6; }
  .learn-title { font-size: 14px; font-weight: 500; color: #2c2c2c; margin-bottom: 6px; }
  .learn-body { font-size: 13px; color: #666; line-height: 1.65; }

  .screening-state { text-align: center; padding: 32px 20px; }
  .screening-spinner { width: 32px; height: 32px; border: 3px solid #f0ece6; border-top-color: #9b8ec4; border-radius: 50%; animation: spin 0.9s linear infinite; margin: 0 auto 16px; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .screening-text { font-family: 'Lora', serif; font-size: 16px; color: #555; margin-bottom: 6px; }
  .screening-sub { font-size: 13px; color: #9a9a9a; }

  .blocked-state { background: #fdf0e8; border-radius: 14px; padding: 20px; margin-bottom: 16px; border: 1.5px solid #e8cdb5; }
  .blocked-title { font-family: 'Lora', serif; font-size: 17px; color: #b06030; margin-bottom: 8px; }
  .blocked-body { font-size: 14px; color: #7a5040; line-height: 1.65; margin-bottom: 14px; }

  .label { font-size: 12px; font-weight: 500; color: #888; margin-bottom: 8px; display: block; text-transform: uppercase; letter-spacing: 0.5px; }
  .mt8 { margin-top: 8px; }
  .mt16 { margin-top: 16px; }
  .mt20 { margin-top: 20px; }
  .divider { height: 1px; background: #f0ece6; margin: 20px 0; }
  .relative-time-label { font-size: 11px; color: #bbb; }
  .quote-card { background: linear-gradient(135deg, #fce4f3, #e8f4fd); border-radius: 18px; padding: 24px 28px; margin-bottom: 20px; border: none; position: relative; overflow: hidden; }
  .quote-card::before { content: ""; position: absolute; top: -20px; right: -10px; width: 80px; height: 80px; background: rgba(255,255,255,0.3); border-radius: 50%; }
  .quote-mark { font-family: 'Lora', serif; font-size: 48px; color: rgba(180,120,200,0.25); line-height: 1; margin-bottom: -10px; display: block; }
  .quote-text { font-family: 'Lora', serif; font-size: 15px; font-style: italic; color: #4a3060; line-height: 1.7; margin-bottom: 10px; }
  .quote-author { font-size: 12px; color: #9a7ab0; font-weight: 500; }
  .quote-label { font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #c0a0d0; margin-bottom: 8px; display: block; }
  .feed-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(340px, 1fr)); gap: 12px; }
  .trends-btn { display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; padding: 11px; border-radius: 14px; border: 1.5px solid #e0dcd5; background: #fff; font-family: 'DM Sans', sans-serif; font-size: 13px; color: #666; cursor: pointer; margin-bottom: 16px; transition: all 0.15s; }
  .trends-btn:hover { border-color: #b0aba5; color: #333; }
  .trends-panel { background: #fff; border-radius: 16px; padding: 20px; margin-bottom: 16px; border: 1.5px solid #f0ece6; }
  .trends-range-toggle { display: flex; gap: 4px; background: #f0ece6; border-radius: 10px; padding: 3px; margin-bottom: 20px; }
  .trends-range-btn { flex: 1; padding: 6px; border: none; background: none; border-radius: 8px; font-size: 12px; font-family: 'DM Sans', sans-serif; color: #888; cursor: pointer; transition: all 0.15s; }
  .trends-range-btn.active { background: #fff; color: #2c2c2c; font-weight: 500; }
  .trends-bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
  .trends-bar-label { font-size: 12px; color: #666; width: 80px; flex-shrink: 0; }
  .trends-bar-track { flex: 1; height: 10px; background: #f5f2ee; border-radius: 10px; overflow: hidden; }
  .trends-bar-fill { height: 100%; border-radius: 10px; transition: width 0.4s ease; }
  .trends-bar-count { font-size: 11px; color: #aaa; width: 20px; text-align: right; flex-shrink: 0; }
  .trends-summary { margin-top: 16px; padding-top: 16px; border-top: 1px solid #f0ece6; font-size: 13px; color: #666; line-height: 1.6; }
  .trends-summary strong { color: #2c2c2c; font-weight: 500; }
  .trends-empty { text-align: center; padding: 24px; font-size: 13px; color: #aaa; }
`;

function timeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function getMood(label) {
  return MOODS.find(m => m.label === label) || MOODS[0];
}

function AuthScreen({ onAuth }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit() {
    setLoading(true);
    setError("");
    setMessage("");
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setError(error.message);
      else setMessage("Check your email to confirm your account, then sign in.");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
      else onAuth(data.user);
    }
    setLoading(false);
  }

  return (
    <div className="auth-wrap">
      <div className="header-wordmark" style={{ marginBottom: 8 }}>mindspace</div>
      <div className="auth-title">{isSignUp ? "Create your space" : "Welcome back"}</div>
      <div className="auth-sub">{isSignUp ? "A private, safe place to track your mental health journey and connect with others anonymously." : "Your diary is waiting for you."}</div>
      {error && <div className="auth-error">{error}</div>}
      {message && <div style={{ fontSize: 13, color: "#5a9060", marginBottom: 12, padding: "10px 14px", background: "#eef5ed", borderRadius: 10 }}>{message}</div>}
      <input className="input" type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} />
      <input className="input" type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
      <button className="btn btn-primary" onClick={handleSubmit} disabled={loading || !email || !password}>
        {loading ? "Please wait..." : isSignUp ? "Create account" : "Sign in"}
      </button>
      <div className="auth-toggle">
        {isSignUp ? "Already have an account?" : "New here?"}{" "}
        <button onClick={() => { setIsSignUp(!isSignUp); setError(""); setMessage(""); }}>
          {isSignUp ? "Sign in" : "Create an account"}
        </button>
      </div>
    </div>
  );
}

function QuoteOfDay() {
  const quote = QUOTES[new Date().getDate() % QUOTES.length];
  return (
    <div className="quote-card">
      <span className="quote-label">Quote of the day</span>
      <span className="quote-mark">"</span>
      <div className="quote-text">{quote.text}</div>
      <div className="quote-author">— {quote.author}</div>
    </div>
  );
}

function MoodTrends({ entries, show, onToggle, range, onRangeChange }) {
  const ranges = [
    { id: "week", label: "Week", days: 7 },
    { id: "month", label: "Month", days: 30 },
    { id: "year", label: "Year", days: 365 },
    { id: "all", label: "All time", days: Infinity },
  ];

  const cutoff = ranges.find(r => r.id === range);
  const cutoffDate = cutoff.days === Infinity ? new Date(0) : new Date(Date.now() - cutoff.days * 86400000);

  const filtered = entries.filter(e => new Date(e.created_at) >= cutoffDate);

  const counts = {};
  MOODS.forEach(m => { counts[m.label] = 0; });
  filtered.forEach(e => { if (e.mood && counts[e.mood] !== undefined) counts[e.mood]++; });

  const total = filtered.length;
  const max = Math.max(...Object.values(counts), 1);
  const topMood = total > 0 ? Object.entries(counts).sort((a, b) => b[1] - a[1])[0] : null;
  const topMoodData = topMood ? MOODS.find(m => m.label === topMood[0]) : null;

  const recentMoods = filtered.slice(0, 7).map(e => MOODS.find(m => m.label === e.mood)).filter(Boolean);

  function getSummary() {
    if (total === 0) return null;
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const top = sorted[0];
    const pct = Math.round((top[1] / total) * 100);
    const publishedCount = filtered.filter(e => e.published).length;
    const parts = [];
    parts.push(`You wrote <strong>${total} ${total === 1 ? "entry" : "entries"}</strong> ${cutoff.days === Infinity ? "in total" : `in the past ${cutoff.label.toLowerCase()}`}.`);
    if (top[1] > 0) parts.push(`Your most common mood was <strong>${top[0]}</strong> (${pct}% of entries).`);
    if (publishedCount > 0) parts.push(`You shared <strong>${publishedCount}</strong> ${publishedCount === 1 ? "entry" : "entries"} with the community.`);
    return parts.join(" ");
  }

  const summary = getSummary();

  return (
    <>
      <button className="trends-btn" onClick={onToggle}>
        <span style={{ fontSize: 14 }}>◎</span>
        {show ? "Hide mood trends" : "View mood trends"}
        <span style={{ marginLeft: "auto", fontSize: 11, color: "#bbb" }}>{show ? "▲" : "▼"}</span>
      </button>
      {show && (
        <div className="trends-panel">
          <div className="trends-range-toggle">
            {ranges.map(r => (
              <button key={r.id} className={`trends-range-btn${range === r.id ? " active" : ""}`} onClick={() => onRangeChange(r.id)}>{r.label}</button>
            ))}
          </div>

          {total === 0 ? (
            <div className="trends-empty">No entries in this time range yet.</div>
          ) : (
            <>
              {recentMoods.length > 0 && (
                <div style={{ marginBottom: 18 }}>
                  <div className="label" style={{ marginBottom: 8 }}>Recent mood trail</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {recentMoods.map((m, i) => (
                      <div key={i} title={m.label} style={{ width: 28, height: 28, borderRadius: "50%", background: m.bg, border: `2px solid ${m.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: m.color }}>{m.emoji}</div>
                    ))}
                  </div>
                </div>
              )}

              <div className="label" style={{ marginBottom: 10 }}>Breakdown</div>
              {MOODS.map(m => {
                const count = counts[m.label];
                if (count === 0) return null;
                const pct = Math.round((count / max) * 100);
                return (
                  <div key={m.label} className="trends-bar-row">
                    <div className="trends-bar-label" style={{ color: m.color }}>{m.label}</div>
                    <div className="trends-bar-track">
                      <div className="trends-bar-fill" style={{ width: pct + "%", background: m.color, opacity: 0.7 }} />
                    </div>
                    <div className="trends-bar-count">{count}</div>
                  </div>
                );
              })}

              {summary && (
                <div className="trends-summary" dangerouslySetInnerHTML={{ __html: summary }} />
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState("diary");
  const [entries, setEntries] = useState([]);
  const [feedPosts, setFeedPosts] = useState([]);
  const [editingEntry, setEditingEntry] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [feedView, setFeedView] = useState("recent");
  const [feedFilter, setFeedFilter] = useState("all");
  const [showShareModal, setShowShareModal] = useState(null);
  const [screeningState, setScreeningState] = useState(null);
  const [blockedMessage, setBlockedMessage] = useState("");
  const [userReactions, setUserReactions] = useState({});
  const [bookmarks, setBookmarks] = useState({});
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showTrends, setShowTrends] = useState(false);
  const [trendsRange, setTrendsRange] = useState("week");

  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = fonts + css;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      loadEntries();
      loadFeed();
      loadReactions();
      loadBookmarks();
    }
  }, [user]);

  async function loadEntries() {
    const { data } = await supabase.from("entries").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (data) setEntries(data);
  }

  async function loadFeed() {
    const { data } = await supabase.from("entries").select("*").eq("published", true).order("created_at", { ascending: false });
    if (data) setFeedPosts(data);
  }

  async function loadReactions() {
    const { data } = await supabase.from("reactions").select("*").eq("user_id", user.id);
    if (data) {
      const map = {};
      data.forEach(r => { map[`${r.post_id}_${r.reaction_type}`] = true; });
      setUserReactions(map);
    }
  }

  async function loadBookmarks() {
    const { data } = await supabase.from("bookmarks").select("*").eq("user_id", user.id);
    if (data) {
      const map = {};
      data.forEach(b => { map[b.post_id] = true; });
      setBookmarks(map);
    }
  }

  async function saveEntry() {
    if (!editingEntry.body.trim() || !editingEntry.mood) return;
    setIsSaving(true);
    setShowShareModal("saving");
    setScreeningState("screening");
    const bodyToScreen = editingEntry.body;
    const payload = { mood: editingEntry.mood, body: editingEntry.body, tags: editingEntry.tags.join(","), published: editingEntry.published || false, user_id: user.id };
    if (editingEntry.id && entries.find(e => e.id === editingEntry.id)) {
      await supabase.from("entries").update(payload).eq("id", editingEntry.id);
    } else {
      await supabase.from("entries").insert(payload);
    }
    await loadEntries();
    try {
      const response = await fetch("http://localhost:3001/api/screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 400,
          system: `You are a compassionate content safety reviewer for a mental health app for teens and young adults. Screen this private journal entry for acute crisis signals: active suicidal ideation with intent or plan, active self-harm intent, or imminent danger to self or others.

Respond ONLY with valid JSON:
{"safe": true}
OR
{"safe": false, "message": "A warm, compassionate 2-3 sentence message written directly to the person. Acknowledge what they shared, gently let them know you are concerned, and encourage them to reach out for support. Do not be clinical. Speak with kindness to a young person."}`,
          messages: [{ role: "user", content: "Journal entry: " + bodyToScreen }]
        })
      });
      const data = await response.json();
      console.log("Screening API response:", JSON.stringify(data));
      if (data.error) throw new Error("API error: " + data.error.message);
      const raw = data.content?.find(b => b.type === "text")?.text;
      if (!raw) throw new Error("No content in response");
      const result = JSON.parse(raw.replace(/```json|```/g, "").trim());
      if (result.safe !== true) {
        setBlockedMessage(result.message || "We noticed something in what you wrote that concerns us. You do not have to go through this alone — please reach out for support.");
        setScreeningState("crisis-save");
        setIsSaving(false);
        setShowEditor(false);
        setEditingEntry(null);
        return;
      }
      // Only reach here if explicitly safe === true
      setShowShareModal(null);
      setScreeningState(null);
      setIsSaving(false);
      setShowEditor(false);
      setEditingEntry(null);
    } catch (err) {
      console.error("Screening error:", err);
      // API failed — block by default, show generic message
      setBlockedMessage("We were not able to review your entry right now. Your words have been saved privately. If you are going through something difficult, please reach out for support.");
      setScreeningState("crisis-save");
      setIsSaving(false);
      setShowEditor(false);
      setEditingEntry(null);
    }
  }

  async function deleteEntry(entryId) {
    if (!window.confirm("Are you sure you want to delete this entry? This can't be undone.")) return;
    await supabase.from("entries").delete().eq("id", entryId);
    await loadEntries();
    await loadFeed();
    setShowEditor(false);
    setEditingEntry(null);
  }

  async function unshareEntry(entryId) {
    await supabase.from("entries").update({ published: false }).eq("id", entryId);
    await loadEntries();
    await loadFeed();
    setEditingEntry(e => ({ ...e, published: false }));
  }

  async function handleShare(entry) {
    setShowShareModal(entry);
    setScreeningState("screening");
    try {
      const response = await fetch("http://localhost:3001/api/screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 400,
          system: `You are a compassionate content safety reviewer for a mental health app for teens and young adults. Your job is to screen journal entries before they are published to an anonymous community feed.

Evaluate whether the entry contains acute crisis signals such as: active suicidal ideation with intent or plan, active self-harm intent, descriptions of abuse currently happening, or imminent danger to self or others.

Respond ONLY with valid JSON in this exact format:
{"safe": true} 
OR
{"safe": false, "message": "A warm, compassionate 2-3 sentence message explaining that this post won't be shared right now, and gently encouraging the person to reach out for support. Do not be clinical. Do not lecture. Speak directly to a young person with kindness."}`,
          messages: [{ role: "user", content: `Journal entry to screen:\n\n"${entry.body}"` }]
        })
      });
      const data = await response.json();
      const text = data.content?.find(b => b.type === "text")?.text;
      if (!text) throw new Error("No response from screening");
      const result = JSON.parse(text.replace(/```json|```/g, "").trim());
      if (result.safe === true) {
        setScreeningState("approved");
        await supabase.from("entries").update({ published: true }).eq("id", entry.id);
        await loadEntries();
        await loadFeed();
        setTimeout(() => { setShowShareModal(null); setScreeningState(null); }, 1500);
      } else {
        setBlockedMessage(result.message || "We're not able to share this post right now. Please reach out for support.");
        setScreeningState("blocked");
      }
    } catch {
      setBlockedMessage("We weren't able to review your post right now. Please try again in a moment. If you're going through something hard, the Support tab has resources that can help.");
      setScreeningState("blocked");
    }
  }

  async function toggleReaction(postId, reactionId) {
    const key = `${postId}_${reactionId}`;
    const already = userReactions[key];
    setUserReactions(r => ({ ...r, [key]: !already }));
    if (already) {
      await supabase.from("reactions").delete().eq("post_id", postId).eq("user_id", user.id).eq("reaction_type", reactionId);
    } else {
      await supabase.from("reactions").insert({ post_id: postId, user_id: user.id, reaction_type: reactionId });
    }
  }

  async function toggleBookmark(postId) {
    const already = bookmarks[postId];
    setBookmarks(b => ({ ...b, [postId]: !already }));
    if (already) {
      await supabase.from("bookmarks").delete().eq("post_id", postId).eq("user_id", user.id);
    } else {
      await supabase.from("bookmarks").insert({ post_id: postId, user_id: user.id });
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setEntries([]);
    setFeedPosts([]);
  }

  function getReactionCount(post, reactionId) {
    return feedPosts.find(p => p.id === post.id)?.[`reaction_${reactionId}`] || 0;
  }

  if (!authReady) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", fontFamily: "DM Sans, sans-serif", color: "#aaa", fontSize: 14 }}>Loading...</div>;
  if (!user) return <AuthScreen onAuth={setUser} />;

  const filteredPosts = feedPosts.filter(p => {
    if (showBookmarksOnly && !bookmarks[p.id]) return false;
    if (feedFilter !== "all" && !p.tags?.split(",").includes(feedFilter)) return false;
    return true;
  });

  const sortedPosts = feedView === "recent"
    ? [...filteredPosts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    : [...filteredPosts];

  return (
    <div className="app">
      <div className="header">
        <div>
          <div className="header-wordmark">mindspace</div>
          <div className="header-sub">a safe place for your thoughts</div>
        </div>
        <button className="signout-btn" onClick={handleSignOut}>Sign out</button>
      </div>

      <div className="nav">
        {[["diary", "My Diary"], ["feed", "Community"], ["help", "Support"]].map(([id, label]) => (
          <button key={id} className={`nav-btn${tab === id ? " active" : ""}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      <div className="content">
        {tab === "diary" && (
          <>
            {!showEditor ? (
              <>
                <QuoteOfDay />
                <div className="section-title">Your diary</div>
                <div className="section-sub">Private by default. Share when you're ready.</div>
                <button className="new-entry-btn" onClick={() => { setEditingEntry({ mood: null, tags: [], body: "", published: false }); setShowEditor(true); }}>+ Write something today</button>
                <MoodTrends entries={entries} show={showTrends} onToggle={() => setShowTrends(s => !s)} range={trendsRange} onRangeChange={setTrendsRange} />
                <div className="entries-list">
                  {entries.length === 0 && (
                    <div className="empty-state">
                      <div className="empty-icon">◯</div>
                      <div className="empty-title">Your diary is empty</div>
                      <div className="empty-body">Start writing. It doesn't have to be perfect.<br />This space is just for you.</div>
                    </div>
                  )}
                  {entries.map(entry => {
                    const mood = getMood(entry.mood);
                    return (
                      <div key={entry.id} className="entry-card" onClick={() => { setEditingEntry({ ...entry, tags: entry.tags ? entry.tags.split(",") : [] }); setShowEditor(true); }}>
                        <div className="card-meta">
                          <span className="card-mood-dot" style={{ background: mood.color }} />
                          <span>{entry.mood}</span>
                          <span style={{ margin: "0 6px", color: "#ddd" }}>·</span>
                          <span className="relative-time-label">{timeAgo(entry.created_at)}</span>
                          {entry.published && <span className="entry-published-badge">shared</span>}
                        </div>
                        <div className="entry-preview">{entry.body}</div>
                        <div className="card-tags">{(entry.tags ? entry.tags.split(",") : []).map(t => <span key={t} className="card-tag">{t}</span>)}</div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <button className="btn btn-outline" style={{ padding: "8px 14px", fontSize: 13 }} onClick={() => { setShowEditor(false); setEditingEntry(null); }}>← Back</button>
                  <span className="section-title" style={{ marginBottom: 0 }}>{editingEntry.id ? "Edit entry" : "New entry"}</span>
                </div>
                <span className="label">How are you feeling?</span>
                <div className="mood-grid">
                  {MOODS.map(m => (
                    <div key={m.label} className={`mood-chip${editingEntry.mood === m.label ? " selected" : ""}`}
                      style={{ backgroundColor: m.bg, color: m.color }}
                      onClick={() => setEditingEntry(e => ({ ...e, mood: m.label }))}>
                      <span className="mood-icon">{m.emoji}</span>
                      <span className="mood-label" style={{ color: m.color }}>{m.label}</span>
                    </div>
                  ))}
                </div>
                <span className="label mt16">What's this about?</span>
                <div className="tags-row">
                  {TAGS.map(t => (
                    <div key={t} className={`tag-chip${editingEntry.tags?.includes(t) ? " selected" : ""}`}
                      onClick={() => setEditingEntry(e => ({ ...e, tags: e.tags?.includes(t) ? e.tags.filter(x => x !== t) : [...(e.tags || []), t] }))}>
                      {t}
                    </div>
                  ))}
                </div>
                <span className="label">Write it out</span>
                <textarea className="textarea" placeholder="What's on your mind today? There's no right way to do this." value={editingEntry.body}
                  onChange={e => setEditingEntry(en => ({ ...en, body: e.target.value }))} />
                <button className="btn btn-primary" disabled={!editingEntry.body.trim() || !editingEntry.mood || isSaving} onClick={saveEntry}>{isSaving ? "Saving..." : "Save entry"}</button>
                {editingEntry.body.trim() && editingEntry.mood && !editingEntry.published && (
                  <button className="btn btn-share" onClick={() => { saveEntry(); handleShare(editingEntry); }}>Share anonymously to community</button>
                )}
                {editingEntry.published && (
                  <>
                    <div style={{ textAlign: "center", marginTop: 10, fontSize: 13, color: "#5a9060" }}>✓ This entry has been shared to the community</div>
                    <button className="btn btn-outline mt8" style={{ width: "100%", fontSize: 13 }} onClick={() => unshareEntry(editingEntry.id)}>Remove from community feed</button>
                  </>
                )}
                {editingEntry.id && (
                  <button className="btn mt8" style={{ width: "100%", fontSize: 13, color: "#c47a6b", background: "#f5edeb", border: "none" }} onClick={() => deleteEntry(editingEntry.id)}>Delete this entry</button>
                )}
              </>
            )}
          </>
        )}

        {tab === "feed" && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
              <div className="section-title">Community stories</div>
              <button className={`bookmark-btn${showBookmarksOnly ? " saved" : ""}`} onClick={() => setShowBookmarksOnly(b => !b)}>
                {showBookmarksOnly ? "✦ Saved" : "✧ Saved"}
              </button>
            </div>
            <div className="section-sub">Anonymous experiences shared to reduce stigma.</div>
            <div className="feed-view-toggle">
              <button className={`feed-view-btn${feedView === "recent" ? " active" : ""}`} onClick={() => setFeedView("recent")}>Most recent</button>
              <button className={`feed-view-btn${feedView === "resonating" ? " active" : ""}`} onClick={() => setFeedView("resonating")}>Most resonating</button>
            </div>
            <div className="feed-filters">
              <button className={`feed-filter${feedFilter === "all" ? " active" : ""}`} onClick={() => setFeedFilter("all")}>All</button>
              {TAGS.map(t => (
                <button key={t} className={`feed-filter${feedFilter === t ? " active" : ""}`} onClick={() => setFeedFilter(feedFilter === t ? "all" : t)}>{t}</button>
              ))}
            </div>
            {sortedPosts.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">✧</div>
                <div className="empty-title">{showBookmarksOnly ? "No saved posts yet" : "Nothing here yet"}</div>
                <div className="empty-body">{showBookmarksOnly ? "Bookmark posts from the feed to save them here." : "Be the first to share something."}</div>
              </div>
            )}
            <div className="feed-grid">
            {sortedPosts.map(post => {
              const mood = getMood(post.mood);
              const postTags = post.tags ? post.tags.split(",").filter(Boolean) : [];
              return (
                <div key={post.id} className="card">
                  <div className="card-meta">
                    <span className="card-mood-dot" style={{ background: mood.color }} />
                    <span>{post.mood}</span>
                    <span style={{ margin: "0 6px", color: "#ddd" }}>·</span>
                    <span className="relative-time-label">{timeAgo(post.created_at)}</span>
                  </div>
                  <div className="card-body">{post.body}</div>
                  <div className="card-tags">{postTags.map(t => <span key={t} className="card-tag">{t}</span>)}</div>
                  <div className="card-actions">
                    {REACTIONS.map(r => {
                      const key = `${post.id}_${r.id}`;
                      const reacted = userReactions[key];
                      return (
                        <button key={r.id} className={`reaction-btn${reacted ? " reacted" : ""}`} onClick={() => toggleReaction(post.id, r.id)}>
                          {r.icon} {r.label}
                        </button>
                      );
                    })}
                    <button className={`bookmark-btn${bookmarks[post.id] ? " saved" : ""}`} onClick={() => toggleBookmark(post.id)}>
                      {bookmarks[post.id] ? "✦" : "✧"}
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          </>
        )}

        {tab === "help" && (
          <>
            <div className="section-title">You are not alone</div>
            <div className="section-sub">Real support, available right now.</div>
            <div className="blocked-state" style={{ background: "#e6f7f0", borderColor: "#7ecfb0" }}>
              <div className="blocked-title" style={{ color: "#3a6a3a" }}>If you're in crisis right now</div>
              <div className="blocked-body" style={{ color: "#3a5a3a", marginBottom: 0 }}>Please reach out to one of the resources below. You deserve support, and people are ready to listen. You don't have to explain everything — just reaching out is enough.</div>
            </div>
            <span className="label mt8">Crisis support</span>
            {CRISIS_RESOURCES.map(r => (
              <div key={r.name} className="crisis-card">
                <div className="crisis-icon">◯</div>
                <div>
                  <div className="crisis-name">{r.name}</div>
                  <div className="crisis-detail">{r.detail}</div>
                  <a className="crisis-link" href={r.link} target="_blank" rel="noreferrer">{r.link.replace("https://", "")} →</a>
                </div>
              </div>
            ))}
            <div className="divider" />
            <span className="label">Learn and understand</span>
            {LEARN_TOPICS.map(t => (
              <div key={t.title} className="learn-card">
                <div className="learn-title">{t.title}</div>
                <div className="learn-body">{t.body}</div>
              </div>
            ))}
          </>
        )}
      </div>

      {showShareModal && (
        <div className="modal-overlay" onClick={() => { if (screeningState !== "screening" && screeningState !== "crisis-save" && screeningState !== "screening") { setShowShareModal(null); setScreeningState(null); } }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-handle" />
            {screeningState === "crisis-save" && (
              <>
                <div className="modal-title">We want to check in with you</div>
                <div className="modal-body-text">{blockedMessage}</div>
                <div className="blocked-state">
                  <div className="blocked-title">Reach out right now</div>
                  <div className="blocked-body" style={{ marginBottom: 0 }}>Call or text 988 — free, confidential, 24/7. You can also text HOME to 741741.</div>
                </div>
                <button className="btn btn-primary mt16" onClick={() => { setShowShareModal(null); setScreeningState(null); setTab("help"); }}>See all support resources</button>
                <button className="btn btn-outline mt8" style={{ width: "100%" }} onClick={() => { setShowShareModal(null); setScreeningState(null); }}>Close</button>
              </>
            )}
            {screeningState === "screening" && (
              <div className="screening-state">
                <div className="screening-spinner" />
                <div className="screening-text">Taking a moment to review...</div>
                <div className="screening-sub">We read every post with care before it goes live.</div>
              </div>
            )}
            {screeningState === "approved" && (
              <div className="screening-state">
                <div style={{ fontSize: 36, marginBottom: 12 }}>✧</div>
                <div className="screening-text">Your story is being shared</div>
                <div className="screening-sub">Thank you for helping others feel less alone.</div>
              </div>
            )}
            {screeningState === "blocked" && (
              <>
                <div className="modal-title">We want to check in with you</div>
                <div className="modal-body-text">{blockedMessage}</div>
                <div className="blocked-state">
                  <div className="blocked-title">Reach out right now</div>
                  <div className="blocked-body" style={{ marginBottom: 0 }}>Call or text 988 — free, confidential, 24/7. You can also text HOME to 741741.</div>
                </div>
                <button className="btn btn-primary mt16" onClick={() => { setShowShareModal(null); setScreeningState(null); setTab("help"); }}>See all support resources</button>
                <button className="btn btn-outline mt8" style={{ width: "100%" }} onClick={() => { setShowShareModal(null); setScreeningState(null); }}>Go back to my diary</button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}