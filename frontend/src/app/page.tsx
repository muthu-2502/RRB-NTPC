'use client';
import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import ProFeaturesPanel from '../components/ProFeaturesPanel';
import AnalogClock from '../components/AnalogClock';
import QuizPanel from '../components/QuizPanel';
import QuizImportCard from '../components/QuizImportCard';
import DbStatsCard from '../components/DbStatsCard';
import MockTestPanel from '../components/MockTestPanel';
import ExamPatternAnnouncementModal from '../components/ExamPatternAnnouncementModal';
import StudyAgentChat from '../components/StudyAgentChat';
import AdminVideoUrlsTab from '../components/AdminVideoUrlsTab';

const SECTIONS = [
  {
    id: 'maths',
    title: '2. Maths – Topic Checklist',
    items: [
      { name: 'Number System', searchQuery: 'RRB NTPC Number System Learn with Vignesh', isImportant: true, studyOrder: 1 },
      { name: 'Divisibility rules', searchQuery: 'RRB NTPC Divisibility rules Learn with Vignesh', isImportant: true, studyOrder: 2 },
      { name: 'Factors and multiples', searchQuery: 'RRB NTPC Factors multiples Learn with Vignesh' },
      { name: 'Remainder', searchQuery: 'RRB NTPC Remainder theorem Learn with Vignesh' },
      { name: 'LCM and HCF', searchQuery: 'RRB NTPC LCM HCF Learn with Vignesh', isImportant: true, studyOrder: 3 },
      { name: 'Simplification / BODMAS', searchQuery: 'RRB NTPC Simplification BODMAS Learn with Vignesh' },
      { name: 'Fractions and decimals', searchQuery: 'RRB NTPC Fractions decimals Learn with Vignesh' },
      { name: 'Squares, cubes and roots', searchQuery: 'RRB NTPC Squares cubes roots Learn with Vignesh' },
      { name: 'Percentage', searchQuery: 'RRB NTPC Percentage Learn with Vignesh', isImportant: true, studyOrder: 5 },
      { name: 'Ratio and Proportion', searchQuery: 'RRB NTPC Ratio Proportion Learn with Vignesh', isImportant: true, studyOrder: 4 },
      { name: 'Average', searchQuery: 'RRB NTPC Average Learn with Vignesh', isImportant: true, studyOrder: 6 },
      { name: 'Profit, Loss and Discount', searchQuery: 'RRB NTPC Profit Loss Discount Learn with Vignesh', isImportant: true, studyOrder: 7 },
      { name: 'Simple Interest and Compound Interest', searchQuery: 'RRB NTPC Simple Compound Interest Learn with Vignesh', isImportant: true, studyOrder: 10 },
      { name: 'Time and Work', searchQuery: 'RRB NTPC Time Work Learn with Vignesh', isImportant: true, studyOrder: 8 },
      { name: 'Pipes and Cisterns', searchQuery: 'RRB NTPC Pipes Cisterns Learn with Vignesh' },
      { name: 'Speed, Time and Distance', searchQuery: 'RRB NTPC Speed Time Distance Feel Free to Learn', isImportant: true, studyOrder: 9 },
      { name: 'Trains; Boats and Streams', searchQuery: 'RRB NTPC Trains Boats Streams Feel Free to Learn' },
      { name: 'Partnership', searchQuery: 'RRB NTPC Partnership Learn with Vignesh' },
      { name: 'Mixture and Alligation', searchQuery: 'RRB NTPC Mixture Alligation Learn with Vignesh' },
      { name: 'Problems on Ages', searchQuery: 'RRB NTPC Problems on Ages Learn with Vignesh' },
      { name: 'Algebra', searchQuery: 'RRB NTPC Algebra Learn with Vignesh' },
      { name: 'Geometry', searchQuery: 'RRB NTPC Geometry Learn with Vignesh' },
      { name: 'Mensuration – 2D and 3D', searchQuery: 'RRB NTPC Mensuration Learn with Vignesh' },
      { name: 'Trigonometry', searchQuery: 'RRB NTPC Trigonometry Learn with Vignesh' },
      { name: 'Statistics', searchQuery: 'RRB NTPC Statistics Learn with Vignesh' },
      { name: 'Data Interpretation', searchQuery: 'RRB NTPC Data Interpretation Learn with Vignesh' },
    ],
  },
  {
    id: 'reasoning',
    title: '3. Reasoning – Topic Checklist',
    items: [
      { name: 'Analogy and Classification', searchQuery: 'RRB NTPC Analogy Classification Learn with Vignesh', isImportant: true, studyOrder: 2 },
      { name: 'Number / Alphabet / Mixed Series', searchQuery: 'RRB NTPC Series Learn with Vignesh', isImportant: true, studyOrder: 1 },
      { name: 'Coding and Decoding', searchQuery: 'RRB NTPC Coding Decoding Learn with Vignesh', isImportant: true, studyOrder: 3 },
      { name: 'Mathematical Operations', searchQuery: 'RRB NTPC Mathematical Operations Learn with Vignesh' },
      { name: 'Blood Relations', searchQuery: 'RRB NTPC Blood Relations Learn with Vignesh', isImportant: true, studyOrder: 4 },
      { name: 'Direction Sense', searchQuery: 'RRB NTPC Direction Sense Learn with Vignesh', isImportant: true, studyOrder: 5 },
      { name: 'Order and Ranking', searchQuery: 'RRB NTPC Order Ranking Learn with Vignesh' },
      { name: 'Syllogism', searchQuery: 'RRB NTPC Syllogism Learn with Vignesh', isImportant: true, studyOrder: 6 },
      { name: 'Venn Diagrams', searchQuery: 'RRB NTPC Venn Diagrams Learn with Vignesh', isImportant: true, studyOrder: 7 },
      { name: 'Statement and Conclusion', searchQuery: 'RRB NTPC Statement Conclusion Learn with Vignesh' },
      { name: 'Assumption and Argument', searchQuery: 'RRB NTPC Assumption Argument Learn with Vignesh' },
      { name: 'Seating Arrangement', searchQuery: 'RRB NTPC Seating Arrangement Learn with Vignesh' },
      { name: 'Puzzles', searchQuery: 'RRB NTPC Puzzles Learn with Vignesh', isImportant: true, studyOrder: 9 },
      { name: 'Calendar and Clock', searchQuery: 'RRB NTPC Calendar Clock Learn with Vignesh', isImportant: true, studyOrder: 10 },
      { name: 'Mirror and Water Images', searchQuery: 'RRB NTPC Mirror Water Images Learn with Vignesh' },
      { name: 'Paper Folding and Embedded Figures', searchQuery: 'RRB NTPC Paper Folding Learn with Vignesh' },
      { name: 'Cubes and Dice', searchQuery: 'RRB NTPC Cubes Dice Learn with Vignesh' },
    ],
  },
  {
    id: 'ga',
    title: '4. General Awareness – Topic Checklist',
    items: [
      { name: 'History – Ancient, Medieval, Modern India and National Movement', searchQuery: 'RRB NTPC History Learn with Vignesh', isImportant: true },
      { name: 'Geography – India, world basics, rivers, climate, agriculture, minerals', searchQuery: 'RRB NTPC Geography Learn with Vignesh', isImportant: true },
      { name: 'Polity – Constitution, Rights, Duties, DPSP, Parliament, President, Courts, constitutional bodies', searchQuery: 'RRB NTPC Polity Learn with Vignesh', isImportant: true },
      { name: 'Economy – GDP, inflation, budget, taxation, banking, schemes', searchQuery: 'RRB NTPC Economy Learn with Vignesh', isImportant: true },
      { name: 'Physics – motion, force, work, energy, electricity, light', searchQuery: 'RRB NTPC Physics Learn with Vignesh', isImportant: true },
      { name: 'Chemistry – atoms, elements, acids/bases, metals, everyday chemistry', searchQuery: 'RRB NTPC Chemistry Learn with Vignesh', isImportant: true },
      { name: 'Biology – cells, human body, nutrition, diseases, plants', searchQuery: 'RRB NTPC Biology Learn with Vignesh', isImportant: true },
      { name: 'Static GK – days, awards, books, sports, organisations, Railways', searchQuery: 'RRB NTPC Static GK Learn with Vignesh', isImportant: true },
      { name: 'Current Affairs – regular revision', searchQuery: 'RRB NTPC Current Affairs Learn with Vignesh', isImportant: true },
      { name: 'Computer – fundamentals, hardware/software, internet, email, MS Office, cyber safety', searchQuery: 'RRB NTPC Computer Learn with Vignesh', isImportant: true },
    ],
  },
];

export default function DashboardPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [err, setErr] = useState('');
  const [tab, setTab] = useState('dashboard');
  const [subTab, setSubTab] = useState('all');
  const [userRole, setUserRole] = useState('ADMIN');
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [videoWatch, setVideoWatch] = useState<Record<string, string>>({});
  const [topicYoutubeUrls, setTopicYoutubeUrls] = useState<Record<string, string>>({});
  const [schedule, setSchedule] = useState<any[]>([]);
  const [player, setPlayer] = useState<{ url: string; title: string; min: boolean; topicKey?: string; editingUrl?: boolean } | null>(null);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [settingsSubTab, setSettingsSubTab] = useState('profile');
  const [users, setUsers] = useState<any[]>([]);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('');
  const [profile, setProfile] = useState({
    name: '',
    age: '',
    qualification: '',
    picture: '',
    examRegNo: '',
    category: 'General',
    gender: 'Male',
    dob: '',
    phone: '',
    education: '',
    examCenter: '',
    preparationLevel: 'Beginner',
    targetScore: '80',
    studyStartDate: '',
    prevAttempts: '0',
    weakAreas: '',
    dailyStudyHours: '4',
    notifications: true
  });
  const [darkMode, setDarkMode] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [studyTime, setStudyTime] = useState<Record<string, number>>({});
  const [showNotes, setShowNotes] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<{ key: string; title: string } | null>(null);
  const [studyInterval, setStudyInterval] = useState<NodeJS.Timeout | null>(null);
  const [quizMode, setQuizMode] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState('');
  const [quizScore, setQuizScore] = useState(0);
  const [showPyqPreview, setShowPyqPreview] = useState(false);
  const [pomodoroTime, setPomodoroTime] = useState(25);
  const [pomodoroActive, setPomodoroActive] = useState(false);
  const [pomodoroInterval, setPomodoroInterval] = useState<NodeJS.Timeout | null>(null);
  const [mockTestTime, setMockTestTime] = useState(90);
  const [mockTestActive, setMockTestActive] = useState(false);
  const [mockTestInterval, setMockTestInterval] = useState<NodeJS.Timeout | null>(null);

  // RBAC permissions
  const canRead = userRole === 'ADMIN' || userRole === 'EDITOR' || userRole === 'VIEWER';
  const canWrite = userRole === 'ADMIN' || userRole === 'EDITOR';
  const canEdit = userRole === 'ADMIN' || userRole === 'EDITOR';
  const canDelete = userRole === 'ADMIN';
  const [newSchedule, setNewSchedule] = useState({ title: '', date: '', time: '', topic: '' });
  const [dailyGoal, setDailyGoal] = useState(5);
  const [examDate, setExamDate] = useState('2025-03-15');
  const [performanceScore, setPerformanceScore] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [achievements, setAchievements] = useState([
    { id: 1, name: 'First Step', icon: '🎯', desc: 'Complete first topic', condition: false },
    { id: 2, name: 'Math Master', icon: '📐', desc: 'Complete all Maths topics', condition: false },
    { id: 3, name: 'Reasoning Pro', icon: '🧠', desc: 'Complete all Reasoning topics', condition: false },
    { id: 4, name: 'GA Expert', icon: '🌍', desc: 'Complete all GA topics', condition: false },
    { id: 5, name: 'Perfect Score', icon: '💯', desc: '100% completion', condition: false },
  ]);

  // Auto sign-out after 30 minutes of inactivity (no cursor/keyboard/scroll/touch)
  // DISABLED: Commented out to prevent auto sign-out on refresh
  /*
  useEffect(() => {
    if (!unlocked) return;
    const IDLE_MS = 30 * 60 * 1000;
    let timer: ReturnType<typeof setTimeout>;

    const signOutIdle = () => {
      localStorage.removeItem('rrb_ntpc_unlocked');
      localStorage.removeItem('rrb_ntpc_email');
      localStorage.removeItem('rrb_ntpc_role');
      setUnlocked(false);
    };

    const resetTimer = () => {
      clearTimeout(timer);
      timer = setTimeout(signOutIdle, IDLE_MS);
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [unlocked]);
  */

  useEffect(() => {
    const isUnlocked = localStorage.getItem('rrb_ntpc_unlocked') === '1';
    const hasEmail = localStorage.getItem('rrb_ntpc_email');
    if (isUnlocked && hasEmail) {
      setUnlocked(true);
    }
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    document.body.setAttribute('data-theme', savedDarkMode ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', savedDarkMode);

    const savedRole = localStorage.getItem('rrb_ntpc_role') || 'ADMIN';
    setUserRole(savedRole);

    const announcementSeen = localStorage.getItem('rrb_ntpc_announcement_seen');
    if (announcementSeen === 'true') {
      setShowAnnouncement(false);
    }

    try {
      const pathTab = window.location.pathname.replace(/^\/+/, '').split('/')[0];
      const urlTab = new URLSearchParams(window.location.search).get('tab') || pathTab;
      if (urlTab && ['dashboard', 'syllabus', 'schedule', 'formulas', 'favorites', 'quiz', 'mock', 'pyq', 'settings', 'users'].includes(urlTab)) {
        if (urlTab === 'users') {
          setTab('settings');
          setSettingsSubTab('users');
        } else {
          setTab(urlTab);
        }
      }
    } catch {}
    
    const userEmailKey = (localStorage.getItem('rrb_ntpc_email') || 'default').trim().toLowerCase();
    const savedProfile = localStorage.getItem(`rrb_ntpc_profile_${userEmailKey}`);
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {}
    }
    
    const savedFavorites = localStorage.getItem('rrb_ntpc_favorites');
    if (savedFavorites) {
      try {
        setFavorites(new Set(JSON.parse(savedFavorites)));
      } catch (e) {}
    }
    
    const savedNotes = localStorage.getItem('rrb_ntpc_notes');
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {}
    }
    
    const savedStudyTime = localStorage.getItem('rrb_ntpc_study_time');
    if (savedStudyTime) {
      try {
        setStudyTime(JSON.parse(savedStudyTime));
      } catch (e) {}
    }
    
    const userEmail = localStorage.getItem('rrb_ntpc_email');
    fetch('/api/study', {
      headers: { 'x-user-email': userEmail || '' }
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.syllabus_progress) setProgress(data.syllabus_progress);
        if (data?.video_watch) setVideoWatch(data.video_watch);
        if (data?.topic_youtube_urls) setTopicYoutubeUrls(data.topic_youtube_urls);
        if (Array.isArray(data?.daily_schedule)) setSchedule(data.daily_schedule);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (tab === 'settings' && settingsSubTab === 'users') {
      loadUsers();
    }
  }, [tab, settingsSubTab]);

  const sync = (nextProg = progress, nextVid = videoWatch, nextSched = schedule, nextUrls = topicYoutubeUrls) => {
    const userEmail = localStorage.getItem('rrb_ntpc_email');
    fetch('/api/study', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': userEmail || ''
      },
      body: JSON.stringify({ syllabus_progress: nextProg, video_watch: nextVid, daily_schedule: nextSched, topic_youtube_urls: nextUrls }),
    }).catch(() => {});
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    try {
      const res = await fetch('/api/study/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!data.ok) {
        const msg = typeof data.error === 'string' ? data.error : (data.error?.message || 'Login failed');
        setErr(msg);
        return;
      }
      localStorage.setItem('rrb_ntpc_unlocked', '1');
      localStorage.setItem('rrb_ntpc_email', data.email);
      localStorage.setItem('rrb_ntpc_role', data.role || 'ADMIN');
      setUserRole(data.role || 'ADMIN');
      setUnlocked(true);
      
      // Load user-specific data after login
      fetch('/api/study', {
        headers: { 'x-user-email': data.email }
      })
        .then((r) => r.json())
        .then((loginData) => {
          if (loginData?.syllabus_progress) setProgress(loginData.syllabus_progress);
          if (loginData?.video_watch) setVideoWatch(loginData.video_watch);
          if (loginData?.daily_schedule?.length) setSchedule(loginData.daily_schedule);
        })
        .catch(() => {});
    } catch {
      setErr('Backend unreachable');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/study/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: localStorage.getItem('rrb_ntpc_email') || '', oldPassword: oldPwd, newPassword: newPwd }),
    });
    const data = await res.json();
    setPwdMsg(data.ok ? 'Password updated in DB!' : (data.error || 'Failed to update password'));
    if (data.ok) { setOldPwd(''); setNewPwd(''); }
  };

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/study/list-users');
      const data = await res.json();
      if (data.ok && data.users) {
        // Add permissions based on role
        const usersWithPermissions = data.users.map((user: any) => ({
          ...user,
          permissions: {
            read: user.role === 'ADMIN' || user.role === 'EDITOR' || user.role === 'VIEWER',
            write: user.role === 'ADMIN' || user.role === 'EDITOR',
            edit: user.role === 'ADMIN' || user.role === 'EDITOR',
            delete: user.role === 'ADMIN',
          }
        }));
        setUsers(usersWithPermissions);
      } else {
        console.error('Failed to load users:', data);
      }
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const updateUserPermission = async (email: string, permission: string, value: boolean) => {
    // Calculate new role based on permissions
    const user = users.find((u: any) => u.email === email);
    if (!user) return;

    const newPermissions = { ...user.permissions, [permission]: value };
    
    // Determine role based on permissions
    let newRole = 'VIEWER';
    if (newPermissions.delete) {
      newRole = 'ADMIN';
    } else if (newPermissions.write || newPermissions.edit) {
      newRole = 'EDITOR';
    }

    // Update local state immediately for better UX
    const updatedUsers = users.map((u: any) => 
      u.email === email ? { ...u, permissions: newPermissions, role: newRole } : u
    );
    setUsers(updatedUsers);

    // Sync role and permissions with backend DB
    await fetch('/api/study/update-user-permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, permissions: newPermissions }),
    });
    const res = await fetch('/api/study/update-user-role', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, newRole }),
    });
    const data = await res.json();
    if (!data.ok) {
      alert('Failed to update permission: ' + data.error);
      loadUsers(); // Revert on error
    }
  };

  const startStudySession = (key: string, title: string) => {
    if (studyInterval) clearInterval(studyInterval);
    setStudyInterval(null);
    if (!studyTime[key]) setStudyTime(prev => ({ ...prev, [key]: 0 }));
    setSelectedTopic({ key, title });
    setShowNotes(true);
    const interval = setInterval(() => {
      setStudyTime(prev => { const updated = { ...prev, [key]: (prev[key] || 0) + 1 }; localStorage.setItem('rrb_ntpc_study_time', JSON.stringify(updated)); return updated; });
    }, 60000);
    setStudyInterval(interval);
  };

  const total = SECTIONS.reduce((a, s) => a + s.items.length, 0);
  const done = Object.values(progress).filter(Boolean).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  if (!unlocked) {
    return (
      <div className="lock-overlay">
        <form className="lock-card" onSubmit={handleLogin}>
          <h2 style={{ marginBottom: 18 }}>🔒 RRB NTPC Dashboard</h2>
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <input
              type={showLoginPwd ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ marginBottom: 0, paddingRight: 42 }}
            />
            <button
              type="button"
              onClick={() => setShowLoginPwd(prev => !prev)}
              aria-label={showLoginPwd ? 'Hide password' : 'Show password'}
              title={showLoginPwd ? 'Hide password' : 'Show password'}
              style={{
                position: 'absolute',
                right: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--muted)',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {showLoginPwd ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                  <line x1="1" y1="1" x2="23" y2="23" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          <button className="btn" style={{ width: '100%' }} type="submit">Sign In</button>
          {err && <div style={{ color: '#e11d48', fontSize: '0.82rem', marginTop: 8 }}>{err}</div>}
        </form>
      </div>
    );
  }

  return (
    <>
      <ExamPatternAnnouncementModal open={showAnnouncement} onClose={() => { setShowAnnouncement(false); localStorage.setItem('rrb_ntpc_announcement_seen', 'true'); }} />
      <header className="topbar">
        <div>
          <strong>RRB NTPC – Study Plan &amp; Tracker</strong>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginRight: 8 }}>
            {localStorage.getItem('rrb_ntpc_email')}
          </div>
          <button
            className="btn sec"
            onClick={() => {
              setTab('settings');
              setSettingsSubTab('profile');
            }}
            style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: 999 }}
            title="Open Profile"
          >
            👤 Profile
          </button>
          <button className="btn sec" onClick={() => {
            const newMode = !darkMode;
            setDarkMode(newMode);
            localStorage.setItem('darkMode', String(newMode));
            document.body.setAttribute('data-theme', newMode ? 'dark' : 'light');
            document.documentElement.classList.toggle('dark', newMode);
          }}>
            {darkMode ? '☀️' : '🌙'}
          </button>
          <button className="btn sec" onClick={() => {
            const doc = new jsPDF();
            doc.setFontSize(20);
            doc.text('RRB NTPC Progress', 20, 20);
            doc.setFontSize(12);
            let y = 30;
            SECTIONS.forEach(sec => {
              doc.text(sec.title, 20, y);
              y += 10;
              sec.items.forEach((itemObj, idx) => {
                const item = typeof itemObj === 'string' ? itemObj : itemObj.name;
                doc.text(`${progress[`${sec.id}_${idx}`] ? '✓' : '○'} ${item}`, 25, y);
                y += 7;
              });
              y += 10;
            });
            doc.save('rrb_ntpc_progress.pdf');
          }}>📄 PDF</button>
          <button className="btn sec" onClick={() => {
            const data = SECTIONS.flatMap(sec =>
              sec.items.map((itemObj, idx) => {
                const item = typeof itemObj === 'string' ? itemObj : itemObj.name;
                return { Subject: sec.title, Topic: item, Status: progress[`${sec.id}_${idx}`] ? 'Completed' : 'Pending' };
              })
            );
            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Progress');
            XLSX.writeFile(wb, 'rrb_ntpc_progress.xlsx');
          }}>📊 Excel</button>
          <button className="btn sec" onClick={() => setShowPwdModal(true)}>Change Password</button>
          <button className="btn sec" onClick={() => { localStorage.removeItem('rrb_ntpc_unlocked'); localStorage.removeItem('rrb_ntpc_email'); localStorage.removeItem('rrb_ntpc_role'); setUnlocked(false); }}>Sign Out</button>
        </div>
      </header>

      <div className="container">
        <aside className="sidebar" style={{ minHeight: 'calc(100vh - 110px)', display: 'flex', flexDirection: 'column' }}>
          <AnalogClock />
          {['dashboard', 'syllabus', 'schedule', 'formulas', 'favorites', 'quiz', 'mock', 'pyq', ...(canDelete ? ['users'] : []), 'settings'].map((t) => (
            <button key={t} className={`btn ${(t === 'users' ? (tab === 'settings' && settingsSubTab === 'users') : t === 'settings' ? (tab === 'settings' && settingsSubTab !== 'users' && settingsSubTab !== 'profile') : tab === t) ? '' : 'sec'}`} style={{ width: '100%', marginBottom: 10, padding: '11px 14px', justifyContent: 'flex-start', fontSize: '0.9rem' }} onClick={() => { if (t === 'users') { setTab('settings'); setSettingsSubTab('users'); } else if (t === 'settings') { setTab('settings'); setSettingsSubTab('general'); } else { setTab(t); } try { window.history.replaceState(null, '', `/${t}`); } catch {} }}>
              {t === 'dashboard' ? '📊 Dashboard' : t === 'syllabus' ? '� Syllabus' : t === 'schedule' ? '📅 Schedule' : t === 'formulas' ? '📐 Formulas' : t === 'favorites' ? '⭐ Favorites' : t === 'quiz' ? '� Quiz' : t === 'pyq' ? '📝 PYQ' : t === 'mock' ? '🧪 Mock Test' : t === 'users' ? '👥 Users' : '⚙️ Settings'}
            </button>
          ))}
        </aside>

        <main>
          {tab === 'dashboard' && (
            <>
              <ProFeaturesPanel />
              <div className="kpi-grid">
                <div className="card">
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Overall Progress</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)' }}>{pct}% ({done}/{total})</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>🔥 Current Streak</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)' }}>{currentStreak} days</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>🏆 Achievements</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text)' }}>{achievements.filter(a => a.condition).length}/{achievements.length}</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>📅 Exam Countdown</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>{Math.ceil((new Date(examDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>🎯 Daily Goal</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>{Object.values(progress).filter(Boolean).length}/{dailyGoal} topics</div>
                </div>
                <div className="card">
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>⭐ Performance Score</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)' }}>{performanceScore}/100</div>
                </div>
              </div>

              <div className="card" style={{ marginTop: 20 }}>
                <h3 style={{ marginTop: 0, marginBottom: '16px', color: 'var(--text)', fontSize: '0.95rem' }}>🔐 Your Access Level</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                  <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.2rem' }}>{canRead ? '✅' : '❌'}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text)' }}>Read</span>
                  </div>
                  <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.2rem' }}>{canWrite ? '✅' : '❌'}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text)' }}>Write</span>
                  </div>
                  <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.2rem' }}>{canEdit ? '✅' : '❌'}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text)' }}>Edit</span>
                  </div>
                  <div style={{ padding: 12, background: 'var(--bg)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.2rem' }}>{canDelete ? '✅' : '❌'}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text)' }}>Delete</span>
                  </div>
                </div>
                <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--muted)' }}>
                  {userRole === 'ADMIN' && '🔴 You have full admin access including user management'}
                  {userRole === 'EDITOR' && '🟡 You can create and edit content but cannot delete or manage users'}
                  {userRole === 'VIEWER' && '🟢 You have read-only access to view all content'}
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>📊 Progress Analytics</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '10px' }}>Subject-wise Completion</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={SECTIONS.map(s => ({ name: s.id, value: s.items.filter((_, i) => progress[`${s.id}_${i}`]).length }))} dataKey="value" label>
                          {SECTIONS.map((s, i) => <Cell key={s.id} fill={['#2563eb', '#7c3aed', '#059669'][i]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '10px' }}>Weekly Progress</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={[{ day: 'Mon', progress: 20 }, { day: 'Tue', progress: 35 }, { day: 'Wed', progress: 45 }, { day: 'Thu', progress: 55 }, { day: 'Fri', progress: 65 }, { day: 'Sat', progress: 75 }, { day: 'Sun', progress: pct }]}>
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="progress" stroke="#2563eb" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>🏆 Achievement Badges ({achievements.filter(a => a.condition).length}/{achievements.length})</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
                  {achievements.map(achievement => (
                    <div key={achievement.id} style={{ padding: 12, borderRadius: 10, border: '1px solid var(--border)', background: achievement.condition ? '#065f46' : 'var(--card)', opacity: achievement.condition ? 1 : 0.5, textAlign: 'center' }}>
                      <div style={{ fontSize: '2rem', marginBottom: 4 }}>{achievement.icon}</div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text)' }}>{achievement.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 2 }}>{achievement.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>📊 Weak Areas Analysis</h3>
                <div style={{ display: 'grid', gap: 8 }}>
                  {SECTIONS.map(sec => {
                    const completed = sec.items.filter((_, i) => progress[`${sec.id}_${i}`]).length;
                    const total = sec.items.length;
                    const percentage = total ? Math.round((completed / total) * 100) : 0;
                    const color = percentage < 30 ? '#ef4444' : percentage < 60 ? '#f59e0b' : '#22c55e';
                    return (
                      <div key={sec.id} className="item" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: `4px solid ${color}` }}>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{sec.title}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{completed}/{total} topics</div>
                        </div>
                        <div style={{ fontWeight: 700, color, fontSize: '1.1rem' }}>{percentage}%</div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </>
          )}

          {tab === 'syllabus' && (
            <>
              <div className="card">
                <h3 style={{ marginTop: 0, marginBottom: '16px', color: 'var(--text)' }}>📚 Study Syllabus</h3>
                {!canEdit && (
                  <div style={{ marginBottom: 16, padding: 12, background: 'var(--bg)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--muted)', textAlign: 'center' }}>
                    🔒 View-only mode - Syllabus progress editing requires ADMIN or EDITOR role
                  </div>
                )}
                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  {['all', 'maths', 'reasoning', 'ga'].map((t) => (
                    <button key={t} className={`btn ${subTab === t ? '' : 'sec'}`} style={{ padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => setSubTab(t)}>
                      {t === 'all' ? 'All' : t === 'maths' ? 'Maths' : t === 'reasoning' ? 'Reasoning' : 'GA'}
                    </button>
                  ))}
                </div>
              </div>
              {SECTIONS.filter((s) => subTab === 'all' || s.id === subTab).map((sec) => (
            <div key={sec.id} className="card">
              <h3 style={{ marginTop: 0 }}>{sec.title}</h3>
              <div className="grid">
                {sec.items.map((itemObj, idx) => {
                  const key = `${sec.id}_${idx}`;
                  const checked = !!progress[key];
                  const item = typeof itemObj === 'string' ? itemObj : itemObj.name;
                  const searchQuery = typeof itemObj === 'string' ? null : itemObj.searchQuery;
                  const isImportant = typeof itemObj === 'string' ? false : (itemObj.isImportant || false);
                  const studyOrder = typeof itemObj === 'string' ? null : (itemObj.studyOrder || null);
                  return (
                    <div key={key} className="item" style={{
                      background: isImportant ? 'linear-gradient(135deg, #fef3c7 0%, #fef9c3 100%)' : 'var(--bg)',
                      border: isImportant ? '2px solid #f59e0b' : '1px solid var(--border)',
                      borderRadius: 8,
                      padding: '10px 12px',
                      position: 'relative'
                    }}>
                      {isImportant && studyOrder && (
                        <div style={{
                          position: 'absolute',
                          top: -8,
                          right: -8,
                          background: '#dc2626',
                          color: 'white',
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
                        }}>
                          {studyOrder}
                        </div>
                      )}
                      <label style={{ display: 'flex', gap: 8, cursor: canEdit ? 'pointer' : 'default', flex: 1, alignItems: 'flex-start' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!canEdit}
                          onChange={(e) => {
                            const next = { ...progress, [key]: e.target.checked };
                            setProgress(next);
                            sync(next, videoWatch, schedule, topicYoutubeUrls);
                          }}
                          style={{ marginTop: 2 }}
                        />
                        <span style={{
                          textDecoration: checked ? 'line-through' : 'none',
                          color: checked ? '#94a3b8' : (isImportant ? '#b45309' : 'inherit'),
                          fontWeight: isImportant ? 600 : 400,
                          fontSize: isImportant ? '0.95rem' : '0.9rem'
                        }}>
                          {isImportant && '🔥 '}{item}
                        </span>
                      </label>
                      <div style={{ display: 'flex', gap: 4, marginTop: 6 }}>
                        <button
                          className="yt-pill"
                          title="Play YouTube video preview"
                          onClick={() => {
                            if (topicYoutubeUrls[key]) {
                              setPlayer({ url: topicYoutubeUrls[key], title: item, min: false, topicKey: key });
                            } else if (searchQuery) {
                              const embedUrl = `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(searchQuery)}`;
                              setPlayer({ url: embedUrl, title: item, min: false, topicKey: key });
                            }
                          }}
                        >
                          ▶
                        </button>
                        <button
                          className="yt-pill"
                          title="Open YouTube search in new tab"
                          onClick={() => {
                            if (searchQuery) {
                              window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(searchQuery)}`, '_blank', 'noopener,noreferrer');
                            }
                          }}
                        >
                          🔍
                        </button>
                        <button
                          className="yt-pill"
                          onClick={() => {
                            const newFavs = new Set(favorites);
                            if (newFavs.has(key)) {
                              newFavs.delete(key);
                            } else {
                              newFavs.add(key);
                            }
                            setFavorites(newFavs);
                            localStorage.setItem('rrb_ntpc_favorites', JSON.stringify(Array.from(newFavs)));
                          }}
                        >
                          {favorites.has(key) ? '⭐' : '☆'}
                        </button>
                        <button className="yt-pill" onClick={() => {
                          const itemTitle = typeof itemObj === 'string' ? itemObj : itemObj.name;
                          setSelectedTopic({ key, title: itemTitle });
                          setShowNotes(true);
                        }}>📝</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          </>
          )}

          {/* Notes Modal */}
          {showNotes && selectedTopic && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}>
              <div style={{ background: 'var(--card)', borderRadius: 16, padding: 24, width: '100%', maxWidth: 600, maxHeight: '80vh', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ margin: 0, color: 'var(--text)' }}>📝 Notes: {selectedTopic.title}</h3>
                  <button className="btn sec" onClick={() => { if (studyInterval) clearInterval(studyInterval); setStudyInterval(null); setShowNotes(false); }}>Close</button>
                </div>
                <textarea value={notes[selectedTopic.key] || ''} onChange={(e) => { if (canWrite) { setNotes(prev => ({ ...prev, [selectedTopic.key]: e.target.value })); localStorage.setItem('rrb_ntpc_notes', JSON.stringify(notes)); } }} placeholder={canWrite ? "Write your notes here..." : "Read-only mode"} disabled={!canWrite} style={{ flex: 1, padding: 12, border: '1px solid var(--border)', borderRadius: 8, fontSize: '0.95rem', resize: 'none', fontFamily: 'inherit', background: 'var(--bg)', color: 'var(--text)' }} />
                <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--muted)' }}>Study time: {studyTime[selectedTopic.key] || 0} minutes</div>
              </div>
            </div>
          )}

          {tab === 'schedule' && (
            <div className="card">
              <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>📅 Study Schedule</h3>
              {!canWrite && (
                <div style={{ marginBottom: 16, padding: 12, background: 'var(--bg)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--muted)', textAlign: 'center' }}>
                  🔒 View-only mode - Schedule editing requires ADMIN or EDITOR role
                </div>
              )}
              {canWrite && (
                <div style={{ marginBottom: 20, padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
                  <h4 style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: 10 }}>Add New Schedule</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
                    <input type="text" placeholder="Title" value={newSchedule.title} onChange={(e) => setNewSchedule({ ...newSchedule, title: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                    <input type="date" value={newSchedule.date} onChange={(e) => setNewSchedule({ ...newSchedule, date: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                    <input type="time" value={newSchedule.time} onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                    <input type="text" placeholder="Topic" value={newSchedule.topic} onChange={(e) => setNewSchedule({ ...newSchedule, topic: e.target.value })} style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                    {canWrite && (
                      <button
                        className="btn"
                        onClick={async () => {
                          const next = [...schedule, { ...newSchedule, id: Date.now() }];
                          setSchedule(next);
                          setNewSchedule({ title: '', date: '', time: '', topic: '' });
                          await fetch('/api/study', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-user-email': localStorage.getItem('rrb_ntpc_email') || '' },
                            body: JSON.stringify({ syllabus_progress: progress, video_watch: videoWatch, daily_schedule: next, topic_youtube_urls: topicYoutubeUrls }),
                          });
                        }}
                      >
                        Add
                      </button>
                    )}
                    {!canWrite && <div style={{ padding: '8px 12px', fontSize: '0.8rem', color: 'var(--muted)', textAlign: 'center' }}>🔒 View-only mode</div>}
                  </div>
                </div>
              )}
              <div style={{ display: 'grid', gap: 8 }}>
                {schedule.length === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No schedules yet</div> : schedule.map((sch: any, idx) => (
                  <div key={sch.id || idx} className="item" style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>{sch.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{sch.date} at {sch.time} • {sch.topic}</div>
                    </div>
                    {canDelete && (
                      <button
                        className="btn sec"
                        style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#e11d48', borderColor: '#e11d48' }}
                        onClick={async () => {
                          const next = schedule.filter((_: any, i: number) => i !== idx);
                          setSchedule(next);
                          await fetch('/api/study', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'x-user-email': localStorage.getItem('rrb_ntpc_email') || '' },
                            body: JSON.stringify({ syllabus_progress: progress, video_watch: videoWatch, daily_schedule: next, topic_youtube_urls: topicYoutubeUrls }),
                          });
                        }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'formulas' && (
            <div className="card">
              <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>📐 RRB NTPC Important Formulas</h3>
              <div style={{ display: 'grid', gap: 16 }}>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>📊 Percentage</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>x% of y</strong> = (x/100) × y<br/>
                    <strong>Percentage increase</strong> = ((New - Old)/Old) × 100<br/>
                    <strong>Percentage decrease</strong> = ((Old - New)/Old) × 100
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>💰 Profit & Loss</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>Profit</strong> = SP - CP, <strong>Loss</strong> = CP - SP<br/>
                    <strong>Profit %</strong> = (Profit/CP) × 100<br/>
                    <strong>Loss %</strong> = (Loss/CP) × 100
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>📈 Simple Interest</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>SI</strong> = (P × R × T)/100<br/>
                    <strong>P</strong> = Principal, <strong>R</strong> = Rate, <strong>T</strong> = Time
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>📉 Compound Interest</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>A</strong> = P(1 + R/100)^T<br/>
                    <strong>CI</strong> = A - P
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>🚗 Speed, Time & Distance</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>Speed</strong> = Distance/Time<br/>
                    <strong>km/hr to m/s</strong>: Multiply by 5/18
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>⏱️ Time & Work</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>Work Done</strong> = 1/Time<br/>
                    <strong>If A in x days, B in y days</strong>: Together = xy/(x+y)
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>⚖️ Ratio & Proportion</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>a:b = c:d</strong> → ad = bc<br/>
                    <strong>Compound Ratio</strong>: (a:b) × (c:d) = ac:bd
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>🔢 LCM & HCF</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>LCM × HCF</strong> = Product of two numbers<br/>
                    <strong>HCF of co-prime</strong> = 1
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>🔢 Number System</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>Sum of first n natural numbers</strong> = n(n+1)/2<br/>
                    <strong>Sum of squares</strong> = n(n+1)(2n+1)/6
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>📐 Geometry</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>Triangle Area</strong> = ½ × base × height<br/>
                    <strong>Circle Area</strong> = πr²
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>📏 Mensuration</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>Cube Volume</strong> = a³<br/>
                    <strong>Cylinder Volume</strong> = πr²h
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>📐 Trigonometry</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>sin θ</strong> = Opposite/Hypotenuse<br/>
                    <strong>sin²θ + cos²θ</strong> = 1
                  </div>
                </div>
                <div className="item" style={{ padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', color: 'var(--text)' }}>🔤 Algebra</h4>
                  <div style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                    <strong>(a+b)²</strong> = a² + 2ab + b²<br/>
                    <strong>(a-b)²</strong> = a² - 2ab + b²
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'favorites' && (
            <div className="card">
              <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>⭐ Favorite Topics</h3>
              {favorites.size === 0 ? <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No favorites yet</div> : (
                <div style={{ display: 'grid', gap: 8 }}>
                  {Array.from(favorites).map(key => {
                    const [secId, idx] = key.split('_');
                    const sec = SECTIONS.find(s => s.id === secId);
                    if (!sec) return null;
                    const itemObj = sec.items[parseInt(idx)];
                    const item = typeof itemObj === 'string' ? itemObj : itemObj.name;
                    return (
                      <div key={key} className="item" style={{ padding: '12px' }}>
                        <strong style={{ color: 'var(--text)' }}>{item}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{sec.title}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'quiz' && (
            <QuizPanel />
          )}

          {tab === 'mock' && (
            <MockTestPanel />
          )}

          {tab === 'pyq' && (
            <div className="card">
              <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>📝 Previous Year Questions</h3>
              <div style={{ marginBottom: 20 }}>
                <p style={{ color: 'var(--muted)', marginBottom: 16 }}>Access RRB NTPC previous year papers from Learn with Anil</p>
                <div style={{ display: 'grid', gap: 8 }}>
                  <div className="item" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text)' }}>All Papers</span>
                    <button className="btn sec" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => window.open('https://learnwithanil.in/rrb-ntpc/papers/?utm_source=chatgpt.com', '_blank', 'noopener,noreferrer')}>Open</button>
                  </div>
                  <div className="item" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text)' }}>Maths Papers</span>
                    <button className="btn sec" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => window.open('https://learnwithanil.in/rrb-ntpc/papers/?category=maths', '_blank', 'noopener,noreferrer')}>Open</button>
                  </div>
                  <div className="item" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text)' }}>Reasoning Papers</span>
                    <button className="btn sec" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => window.open('https://learnwithanil.in/rrb-ntpc/papers/?category=reasoning', '_blank', 'noopener,noreferrer')}>Open</button>
                  </div>
                  <div className="item" style={{ padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: 'var(--text)' }}>GA Papers</span>
                    <button className="btn sec" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => window.open('https://learnwithanil.in/rrb-ntpc/papers/?category=ga', '_blank', 'noopener,noreferrer')}>Open</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="card">
              <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>⚙️ Settings</h3>
              <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                <button className={`btn ${settingsSubTab === 'general' ? '' : 'sec'}`} onClick={() => setSettingsSubTab('general')}>⚙️ General</button>
                {userRole === 'ADMIN' && <button className={`btn ${settingsSubTab === 'video-urls' ? '' : 'sec'}`} onClick={() => setSettingsSubTab('video-urls')}>🎬 Video URLs</button>}
                {canDelete && <button className={`btn ${settingsSubTab === 'users' ? '' : 'sec'}`} onClick={() => setSettingsSubTab('users')}>👥 Users</button>}
              </div>
              {settingsSubTab === 'video-urls' && userRole === 'ADMIN' && (
                <AdminVideoUrlsTab
                  sections={SECTIONS}
                  topicYoutubeUrls={topicYoutubeUrls}
                  userEmail={localStorage.getItem('rrb_ntpc_email') || ''}
                  onUrlsUpdated={(urls) => setTopicYoutubeUrls(urls)}
                />
              )}
              {settingsSubTab === 'general' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                  <div className="item" style={{ padding: 18, flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text)' }}>🎨 Appearance</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Switch between Light and Dark theme</div>
                    <button
                      className="btn sec"
                      onClick={() => {
                        const newMode = !darkMode;
                        setDarkMode(newMode);
                        localStorage.setItem('darkMode', String(newMode));
                        document.body.setAttribute('data-theme', newMode ? 'dark' : 'light');
            document.documentElement.classList.toggle('dark', newMode);
                      }}
                    >
                      {darkMode ? '☀️ Switch to Light Mode' : '🌙 Switch to Dark Mode'}
                    </button>
                  </div>

                  <div className="item" style={{ padding: 18, flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text)' }}>📄 Export Progress</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>Download your full RRB NTPC progress report</div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        className="btn sec"
                        onClick={() => {
                          const doc = new jsPDF();
                          doc.setFontSize(20);
                          doc.text('RRB NTPC Progress', 20, 20);
                          doc.setFontSize(12);
                          let y = 30;
                          SECTIONS.forEach(sec => {
                            doc.text(sec.title, 20, y);
                            y += 10;
                            sec.items.forEach((itemObj, idx) => {
                              const item = typeof itemObj === 'string' ? itemObj : itemObj.name;
                              doc.text(`${progress[`${sec.id}_${idx}`] ? '✓' : '○'} ${item}`, 25, y);
                              y += 7;
                            });
                            y += 10;
                          });
                          doc.save('rrb_ntpc_progress.pdf');
                        }}
                      >
                        📄 Export PDF
                      </button>
                      <button
                        className="btn sec"
                        onClick={() => {
                          const data = SECTIONS.flatMap(sec =>
                            sec.items.map((itemObj, idx) => {
                              const item = typeof itemObj === 'string' ? itemObj : itemObj.name;
                              return { Subject: sec.title, Topic: item, Status: progress[`${sec.id}_${idx}`] ? 'Completed' : 'Pending' };
                            })
                          );
                          const ws = XLSX.utils.json_to_sheet(data);
                          const wb = XLSX.utils.book_new();
                          XLSX.utils.book_append_sheet(wb, ws, 'Progress');
                          XLSX.writeFile(wb, 'rrb_ntpc_progress.xlsx');
                        }}
                      >
                        📊 Export Excel
                      </button>
                    </div>
                  </div>

                  <div className="item" style={{ padding: 18, flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{ fontWeight: 700, color: 'var(--text)' }}>🔐 Account &amp; Security</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                      Signed in as {localStorage.getItem('rrb_ntpc_email') || 'User'}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button className="btn" onClick={() => setShowPwdModal(true)}>Change Password</button>
                      <button
                        className="btn sec"
                        style={{ color: '#e11d48', borderColor: '#e11d48' }}
                        onClick={() => {
                          localStorage.removeItem('rrb_ntpc_unlocked');
                          localStorage.removeItem('rrb_ntpc_email');
                          localStorage.removeItem('rrb_ntpc_role');
                          setUnlocked(false);
                        }}
                      >
                        Sign Out
                      </button>
                    </div>
                  </div>

                  {canDelete && <QuizImportCard />}
                  {canDelete && <DbStatsCard />}
                </div>
              )}
              {settingsSubTab === 'profile' && (
                <div className="card">
                  <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>👤 My Profile</h3>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 30, padding: 20, background: 'var(--bg)', borderRadius: 12 }}>
                    <div style={{ width: 100, height: 100, borderRadius: '50%', background: profile.picture ? `url(${profile.picture}) center/cover` : 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', color: '#fff', overflow: 'hidden' }}>
                      {profile.picture ? '' : profile.name.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{profile.name || 'Your Name'}</div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: 8 }}>{profile.qualification || 'Add your qualification'}</div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <label className="btn sec" style={{ padding: '6px 12px', fontSize: '0.85rem', cursor: 'pointer' }}>
                          📷 Upload Photo
                          <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (ev) => setProfile({ ...profile, picture: ev.target?.result as string });
                              reader.readAsDataURL(file);
                            }
                          }} />
                        </label>
                        {profile.picture && <button className="btn sec" style={{ padding: '6px 12px', fontSize: '0.85rem', color: '#e11d48', borderColor: '#e11d48' }} onClick={() => setProfile({ ...profile, picture: '' })}>Remove</button>}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
                    <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
                      <h4 style={{ margin: '0 0 16px 0', color: 'var(--text)', fontSize: '0.95rem' }}>📋 Basic Information</h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Full Name *</label>
                          <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Enter your full name" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Age</label>
                            <input type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: e.target.value })} placeholder="Age" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                          </div>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Gender</label>
                            <select value={profile.gender} onChange={(e) => setProfile({ ...profile, gender: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }}>
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Date of Birth</label>
                          <input type="date" value={profile.dob} onChange={(e) => setProfile({ ...profile, dob: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Phone Number</label>
                          <input type="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+91 XXXXX XXXXX" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
                      <h4 style={{ margin: '0 0 16px 0', color: 'var(--text)', fontSize: '0.95rem' }}>🎓 Education & Qualification</h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Highest Qualification *</label>
                          <input type="text" value={profile.qualification} onChange={(e) => setProfile({ ...profile, qualification: e.target.value })} placeholder="e.g., B.Tech, B.Sc, B.Com" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Education Details</label>
                          <input type="text" value={profile.education} onChange={(e) => setProfile({ ...profile, education: e.target.value })} placeholder="e.g., Computer Science, Mathematics" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
                      <h4 style={{ margin: '0 0 16px 0', color: 'var(--text)', fontSize: '0.95rem' }}>🚂 RRB NTPC Exam Details</h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Exam Registration Number</label>
                          <input type="text" value={profile.examRegNo} onChange={(e) => setProfile({ ...profile, examRegNo: e.target.value })} placeholder="RRB Registration Number" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Category</label>
                          <select value={profile.category} onChange={(e) => setProfile({ ...profile, category: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }}>
                            <option value="General">General</option>
                            <option value="OBC">OBC</option>
                            <option value="SC">SC</option>
                            <option value="ST">ST</option>
                            <option value="EWS">EWS</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Preferred Exam Center</label>
                          <input type="text" value={profile.examCenter} onChange={(e) => setProfile({ ...profile, examCenter: e.target.value })} placeholder="e.g., Chennai, Mumbai, Delhi" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Previous Exam Attempts</label>
                          <input type="number" value={profile.prevAttempts} onChange={(e) => setProfile({ ...profile, prevAttempts: e.target.value })} placeholder="0" min="0" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                      </div>
                    </div>

                    <div style={{ padding: 16, background: 'var(--bg)', borderRadius: 8 }}>
                      <h4 style={{ margin: '0 0 16px 0', color: 'var(--text)', fontSize: '0.95rem' }}>🎯 Preparation & Goals</h4>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Preparation Level</label>
                          <select value={profile.preparationLevel} onChange={(e) => setProfile({ ...profile, preparationLevel: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }}>
                            <option value="Beginner">Beginner (Just started)</option>
                            <option value="Intermediate">Intermediate (6 months+)</option>
                            <option value="Advanced">Advanced (1 year+)</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Study Start Date</label>
                          <input type="date" value={profile.studyStartDate} onChange={(e) => setProfile({ ...profile, studyStartDate: e.target.value })} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Target Score (%)</label>
                            <input type="number" value={profile.targetScore} onChange={(e) => setProfile({ ...profile, targetScore: e.target.value })} placeholder="80" min="0" max="100" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                          </div>
                          <div>
                            <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Daily Study Hours</label>
                            <input type="number" value={profile.dailyStudyHours} onChange={(e) => setProfile({ ...profile, dailyStudyHours: e.target.value })} placeholder="4" min="1" max="12" style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)' }} />
                          </div>
                        </div>
                        <div>
                          <label style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: 4, display: 'block' }}>Weak Areas to Focus</label>
                          <textarea value={profile.weakAreas} onChange={(e) => setProfile({ ...profile, weakAreas: e.target.value })} placeholder="e.g., Maths - Trigonometry, Reasoning - Syllogism" rows={3} style={{ width: '100%', padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--card)', color: 'var(--text)', resize: 'vertical' }} />
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <input type="checkbox" checked={profile.notifications} onChange={(e) => setProfile({ ...profile, notifications: e.target.checked })} id="notifications" />
                          <label htmlFor="notifications" style={{ fontSize: '0.85rem', color: 'var(--text)', cursor: 'pointer' }}>Enable exam reminders and notifications</label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={{ marginTop: 24, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button
                      className="btn"
                      onClick={async () => {
                        const userEmailKey = (localStorage.getItem('rrb_ntpc_email') || '').trim().toLowerCase();
                        if (userEmailKey) {
                          localStorage.setItem(`rrb_ntpc_profile_${userEmailKey}`, JSON.stringify(profile));
                          try {
                            await fetch('/api/study/update-profile', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ email: userEmailKey, full_name: profile.name || '', profile_data: profile }),
                            });
                          } catch {}
                        }
                        alert('Profile saved successfully!');
                      }}
                    >
                      💾 Save Profile
                    </button>
                    <button
                      className="btn sec"
                      onClick={() => {
                        if (confirm('Clear all profile data?')) {
                          setProfile({ name: '', age: '', qualification: '', picture: '', examRegNo: '', category: 'General', gender: 'Male', dob: '', phone: '', education: '', examCenter: '', preparationLevel: 'Beginner', targetScore: '80', studyStartDate: '', prevAttempts: '0', weakAreas: '', dailyStudyHours: '4', notifications: true });
                          const userEmailKey = (localStorage.getItem('rrb_ntpc_email') || '').trim().toLowerCase();
                          if (userEmailKey) localStorage.removeItem(`rrb_ntpc_profile_${userEmailKey}`);
                        }
                      }}
                    >
                      🗑️ Clear
                    </button>
                  </div>
                  {!canWrite && (
                    <div style={{ marginTop: 16, padding: 12, background: 'var(--bg)', borderRadius: 8, fontSize: '0.85rem', color: 'var(--muted)', textAlign: 'center' }}>
                      🔒 Profile editing is available to all users for their own data
                    </div>
                  )}
                </div>
              )}
              {settingsSubTab === 'users' && canDelete && (
                <div className="card">
                  <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--text)' }}>👥 User Management</h3>
                  <div style={{ marginBottom: 20 }}>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '10px' }}>Add New User</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
                      <input type="email" placeholder="Email" id="newUserEmail" style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)', color: 'var(--text)' }} />
                      <input type="password" placeholder="Password" id="newUserPassword" style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)', color: 'var(--text)' }} />
                      <select id="newUserRole" style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)', color: 'var(--text)' }}>
                        <option value="ADMIN">Admin</option>
                        <option value="EDITOR">Editor</option>
                        <option value="VIEWER">Viewer</option>
                      </select>
                      <button className="btn" onClick={async () => {
                        const email = (document.getElementById('newUserEmail') as HTMLInputElement).value;
                        const password = (document.getElementById('newUserPassword') as HTMLInputElement).value;
                        const role = (document.getElementById('newUserRole') as HTMLSelectElement).value;
                        if (!email || !password) { alert('Please enter both email and password'); return; }
                        if (!email.includes('@') || !email.includes('.')) { alert('Please enter a valid email address'); return; }
                        if (password.length < 6) { alert('Password must be at least 6 characters'); return; }
                        const res = await fetch('/api/study/create-user', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, role }) });
                        const data = await res.json();
                        if (data.ok) { alert('User created successfully'); (document.getElementById('newUserEmail') as HTMLInputElement).value = ''; (document.getElementById('newUserPassword') as HTMLInputElement).value = ''; loadUsers(); } else { alert('Failed to create user: ' + data.error); }
                      }}>Add User</button>
                    </div>
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: '10px' }}>Existing Users</h4>
                    <div style={{ display: 'grid', gap: 8 }}>
                      {users.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>Loading users... or click Settings → Users to refresh</div>
                      ) : (
                        users.map((user: any, idx) => (
                          <div key={user.email || idx} className="item" style={{ padding: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontWeight: 600, color: 'var(--text)' }}>{user.email || '(No email)'}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                                ID: {user.id} • Role: {user.role} • Created: {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                              </div>
                              <div style={{ display: 'flex', gap: 12, marginTop: 8, fontSize: '0.8rem' }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={user.permissions?.read || false}
                                    disabled
                                    style={{ cursor: 'not-allowed' }}
                                  />
                                  <span style={{ color: 'var(--text)' }}>Read</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={user.permissions?.write || false}
                                    onChange={(e) => updateUserPermission(user.email, 'write', e.target.checked)}
                                  />
                                  <span style={{ color: 'var(--text)' }}>Write</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={user.permissions?.edit || false}
                                    onChange={(e) => updateUserPermission(user.email, 'edit', e.target.checked)}
                                  />
                                  <span style={{ color: 'var(--text)' }}>Edit</span>
                                </label>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={user.permissions?.delete || false}
                                    onChange={(e) => updateUserPermission(user.email, 'delete', e.target.checked)}
                                  />
                                  <span style={{ color: 'var(--text)' }}>Delete</span>
                                </label>
                              </div>
                              <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px dashed var(--border)' }}>
                                <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                                  Tab Access (Saved to DB)
                                </div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', fontSize: '0.78rem' }}>
                                  {['dashboard', 'syllabus', 'schedule', 'formulas', 'favorites', 'quiz', 'pyq', 'settings'].map((tabKey) => {
                                    const currentTabs: string[] = Array.isArray(user.allowed_tabs)
                                      ? user.allowed_tabs
                                      : ['dashboard', 'syllabus', 'schedule', 'formulas', 'favorites', 'quiz', 'pyq'];
                                    const isChecked = currentTabs.includes(tabKey);
                                    return (
                                      <label key={tabKey} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', textTransform: 'capitalize' }}>
                                        <input
                                          type="checkbox"
                                          checked={isChecked}
                                          onChange={async (e) => {
                                            const nextTabs = e.target.checked
                                              ? Array.from(new Set([...currentTabs, tabKey]))
                                              : currentTabs.filter((t: string) => t !== tabKey);
                                            setUsers(users.map((u: any) => u.email === user.email ? { ...u, allowed_tabs: nextTabs } : u));
                                            await fetch('/api/study/update-user-permissions', {
                                              method: 'POST',
                                              headers: { 'Content-Type': 'application/json' },
                                              body: JSON.stringify({ email: user.email, allowed_tabs: nextTabs }),
                                            });
                                          }}
                                        />
                                        <span style={{ color: 'var(--text-sec)' }}>{tabKey}</span>
                                      </label>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="btn sec" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => { setEditingUser(user); setShowPasswordModal(true); setNewPassword(''); }}>🔑 Pwd</button>
                              <button className="btn sec" style={{ padding: '4px 8px', fontSize: '0.75rem' }} onClick={() => { setEditingUser(user); setShowRoleModal(true); setNewRole(user.role); }}>👤 Role</button>
                              <button className="btn sec" style={{ padding: '4px 8px', fontSize: '0.75rem', color: '#e11d48', borderColor: '#e11d48' }} onClick={async () => {
                                const currentUserEmail = localStorage.getItem('rrb_ntpc_email');
                                if (user.email === currentUserEmail) { alert('You cannot delete your own account!'); return; }
                                if (confirm(`Delete user ${user.email}?`)) {
                                  try {
                                    const res = await fetch('/api/study/delete-user', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: user.email }) });
                                    const data = await res.json();
                                    if (data.ok) { alert('User deleted successfully'); loadUsers(); } else { alert('Failed to delete user: ' + (data.error || 'Unknown error')); }
                                  } catch (error) { alert('Error deleting user: ' + (error as Error).message); }
                                }
                              }}>Delete</button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <button
              type="button"
              className="btn sec"
              style={{ padding: '6px 14px', fontSize: '0.8rem', borderRadius: 999 }}
              onClick={() => setShowAnnouncement(true)}
            >
              📢 Announcement
            </button>
          </div>
        </main>
      </div>

      {showPwdModal && (
        <div className="lock-overlay" onClick={() => setShowPwdModal(false)}>
          <form className="lock-card" onClick={(e) => e.stopPropagation()} onSubmit={handleChangePassword}>
            <h3>Change Admin Password</h3>
            <input type="password" placeholder="Current password" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} required />
            <input type="password" placeholder="New password" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn" style={{ flex: 1 }} type="submit">Update</button>
              <button className="btn sec" type="button" onClick={() => setShowPwdModal(false)}>Close</button>
            </div>
            {pwdMsg && <div style={{ marginTop: 8, fontSize: '0.82rem', color: '#4f46e5' }}>{pwdMsg}</div>}
          </form>
        </div>
      )}

      {/* User Password Edit Modal */}
      {showPasswordModal && editingUser && (
        <div className="lock-overlay" onClick={() => setShowPasswordModal(false)}>
          <form className="lock-card" onClick={(e) => e.stopPropagation()} onSubmit={async (e) => {
            e.preventDefault();
            if (!newPassword || newPassword.length < 6) { alert('Password must be at least 6 characters'); return; }
            const res = await fetch('/api/study/update-user-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: editingUser.email, newPassword }) });
            const data = await res.json();
            if (data.ok) { alert('Password updated successfully'); setShowPasswordModal(false); setEditingUser(null); setNewPassword(''); } else { alert('Failed to update password: ' + data.error); }
          }}>
            <h3 style={{ color: 'var(--text)' }}>🔑 Change Password for {editingUser.email}</h3>
            <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)', color: 'var(--text)' }} />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn" style={{ flex: 1 }} type="submit">Update Password</button>
              <button className="btn sec" type="button" onClick={() => setShowPasswordModal(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* User Role Edit Modal */}
      {showRoleModal && editingUser && (
        <div className="lock-overlay" onClick={() => setShowRoleModal(false)}>
          <form className="lock-card" onClick={(e) => e.stopPropagation()} onSubmit={async (e) => {
            e.preventDefault();
            const res = await fetch('/api/study/update-user-role', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: editingUser.email, newRole }) });
            const data = await res.json();
            if (data.ok) { alert('Role updated successfully'); setShowRoleModal(false); setEditingUser(null); setNewRole(''); loadUsers(); } else { alert('Failed to update role: ' + data.error); }
          }}>
            <h3 style={{ color: 'var(--text)' }}>👤 Change Role for {editingUser.email}</h3>
            <select value={newRole} onChange={(e) => setNewRole(e.target.value)} style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--bg)', color: 'var(--text)' }}>
              <option value="ADMIN">Admin (Read, Write, Edit, Delete)</option>
              <option value="EDITOR">Editor (Read, Write, Edit)</option>
              <option value="VIEWER">Viewer (Read Only)</option>
            </select>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 8 }}>
              <div>🔴 Admin: Full access to all features</div>
              <div>🟡 Editor: Can edit syllabus, schedule, notes</div>
              <div>🟢 Viewer: Read-only access to dashboard</div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              <button className="btn" style={{ flex: 1 }} type="submit">Update Role</button>
              <button className="btn sec" type="button" onClick={() => setShowRoleModal(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
      {/* Floating YouTube Video Preview Player */}
      {player && (
        <div
          style={{
            position: 'fixed',
            right: 20,
            bottom: 20,
            zIndex: 980,
            width: player.min ? 300 : 540,
            maxWidth: 'calc(100vw - 32px)',
            background: 'var(--card)',
            border: '1px solid var(--border-strong)',
            borderRadius: 14,
            boxShadow: 'var(--shadow-lg)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '8px 12px',
              background: 'var(--card-alt)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              ▶ {player.title}
            </div>
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
              {!player.url.includes('listType=search') && (
                <button
                  type="button"
                  className="btn sec"
                  style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                  onClick={() => setPlayer({ ...player, editingUrl: !player.editingUrl, min: false })}
                >
                  {player.editingUrl ? 'Back to Video' : 'Change URL'}
                </button>
              )}
              <button
                type="button"
                className="btn sec"
                style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                onClick={() => {
                  const next = { ...videoWatch, [player.title]: 'watched' };
                  setVideoWatch(next);
                  sync(progress, next, schedule, topicYoutubeUrls);
                }}
              >
                {videoWatch[player.title] === 'watched' ? '✓ Watched' : 'Mark Watched'}
              </button>
              <button
                type="button"
                className="btn sec"
                style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                onClick={() => setPlayer({ ...player, min: !player.min })}
              >
                {player.min ? 'Expand' : 'Min'}
              </button>
              <button
                type="button"
                className="btn sec"
                style={{ padding: '3px 8px', fontSize: '0.72rem', color: '#e11d48', borderColor: '#e11d48' }}
                onClick={() => setPlayer(null)}
              >
                ✕
              </button>
            </div>
          </div>
          {!player.min && (
            (player.url.includes('listType=search') || player.editingUrl) ? (
              <div style={{ padding: 20, background: 'var(--card)', color: 'var(--text)', textAlign: 'center' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: 6 }}>
                  {player.editingUrl ? `Replace YouTube URL for "${player.title}"` : "YouTube doesn't allow embedded search playlists."}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: 14 }}>
                  Click below to find a class for <strong>{player.title}</strong>, or paste any YouTube video link to play it right here!
                </div>
                <button
                  type="button"
                  className="btn"
                  style={{ marginBottom: 14, background: '#e11d48' }}
                  onClick={() => {
                    const q = player.url.includes('list=')
                      ? decodeURIComponent(player.url.split('list=')[1] || player.title)
                      : player.title;
                    window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, '_blank', 'noopener,noreferrer');
                  }}
                >
                  ▶ Open &quot;{player.title}&quot; on YouTube
                </button>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="text"
                    placeholder="Paste YouTube video link (youtube.com/watch?v=... or youtu.be/...)"
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return;
                      const val = (e.target as HTMLInputElement).value.trim();
                      const m = val.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
                      if (m && player?.topicKey) {
                        const embedUrl = `https://www.youtube.com/embed/${m[1]}?autoplay=1`;
                        setPlayer({ ...player, url: embedUrl, editingUrl: false });
                        const newUrls = { ...topicYoutubeUrls, [player.topicKey]: embedUrl };
                        setTopicYoutubeUrls(newUrls);
                        sync(progress, videoWatch, schedule, newUrls);
                      }
                    }}
                    style={{ flex: 1, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border-strong)', background: 'var(--card-alt)', color: 'var(--text)', fontSize: '0.78rem' }}
                  />
                  <button
                    type="button"
                    className="btn sec"
                    style={{ fontSize: '0.78rem' }}
                    onClick={(e) => {
                      const input = (e.currentTarget.previousElementSibling as HTMLInputElement);
                      const val = input?.value.trim() || '';
                      const m = val.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
                      if (m && player?.topicKey) {
                        const embedUrl = `https://www.youtube.com/embed/${m[1]}?autoplay=1`;
                        setPlayer({ ...player, url: embedUrl, editingUrl: false });
                        const newUrls = { ...topicYoutubeUrls, [player.topicKey]: embedUrl };
                        setTopicYoutubeUrls(newUrls);
                        sync(progress, videoWatch, schedule, newUrls);
                      }
                    }}
                  >
                    {player.editingUrl ? 'Replace & Play' : 'Save & Play'}
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ position: 'relative', width: '100%', paddingTop: '56.25%', background: '#000' }}>
                <iframe
                  src={player.url}
                  title={player.title}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )
          )}
        </div>
      )}

      <StudyAgentChat
        userEmail={localStorage.getItem('rrb_ntpc_email') || undefined}
        favorites={favorites}
        notes={notes}
        studyTime={studyTime}
      />
    </>
  );
}
