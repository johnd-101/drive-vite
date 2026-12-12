import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Search, MapPin, Star, Clock, Calendar, Check, X, Eye, EyeOff, ShieldCheck, BookOpen, GraduationCap, Car, Users, Award, ArrowRight, Menu, ChevronRight, Timer, Play, RotateCcw, Filter, SlidersHorizontal, CreditCard, Bell, Mail, CheckCircle2, AlertCircle, Edit3, Trash2, LogOut, LayoutDashboard, User, Video, Settings, TrendingUp, Wallet, Clock3, Shield } from 'lucide-react';

// ---------------- TYPES ----------------
type Role = 'guest' | 'learner' | 'instructor';
type View = 'landing' | 'study' | 'practice' | 'practice-active' | 'book' | 'bookings' | 'learner-dash' | 'instructor-dash' | 'profile' | 'calendar';
type TestType = 'full' | 'signs' | 'rules';
type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
type LessonType = 'Parking' | 'Highway' | 'K53 Yard Test' | 'Road Test Prep' | 'Beginner';

interface Instructor {
  id: string;
  name: string;
  area: string[];
  rating: number;
  lessons: number;
  price: number;
  transmission: 'Manual' | 'Auto' | 'Both';
  vehicle: string;
  code: string;
  exp: number;
  avatar: string;
  verified: boolean;
  bio: string;
}

interface Booking {
  id: string;
  learnerName: string;
  learnerId?: string;
  instructorId: string;
  instructorName: string;
  date: string;
  time: string;
  duration: string;
  lessonType: LessonType;
  pickup: string;
  status: BookingStatus;
  price: number;
  area: string;
}

interface K53Sign {
  id: number;
  name: string;
  category: 'Regulatory' | 'Warning' | 'Information' | 'Guidance';
  meaning: string;
  emoji: string;
  saCode: string;
}

interface K53Question {
  id: number;
  type: 'signs' | 'rules' | 'controls';
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  image?: string;
}

// ---------------- MOCK DATA ----------------
const MOCK_INSTRUCTORS: Instructor[] = [
  { id: 'ins1', name: 'Thabo Ndlovu', area: ['Mitchells Plain', 'Khayelitsha'], rating: 4.9, lessons: 342, price: 250, transmission: 'Manual', vehicle: 'Toyota Corolla 2022', code: 'EC', exp: 8, avatar: 'TN', verified: true, bio: 'K53 specialist, patient with first-time drivers. 98% pass rate.' },
  { id: 'ins2', name: 'Sarah van Wyk', area: ['Bellville', 'Durbanville'], rating: 4.8, lessons: 289, price: 300, transmission: 'Both', vehicle: 'VW Polo 2023', code: 'EB', exp: 6, avatar: 'SV', verified: true, bio: 'Afrikaans & English. Auto and manual. Focus on yard test perfection.' },
  { id: 'ins3', name: 'Mandla Jacobs', area: ['Wynberg', 'Claremont'], rating: 4.9, lessons: 412, price: 280, transmission: 'Manual', vehicle: 'Suzuki Swift', code: 'EC', exp: 10, avatar: 'MJ', verified: true, bio: 'Former traffic officer. Knows exactly what examiners look for.' },
  { id: 'ins4', name: 'Fatima Adams', area: ['Mitchells Plain', 'Athlone'], rating: 4.7, lessons: 198, price: 220, transmission: 'Auto', vehicle: 'Toyota Starlet Auto', code: 'B', exp: 4, avatar: 'FA', verified: false, bio: 'Specialize in nervous learners & automatic license. Female instructor.' },
  { id: 'ins5', name: 'Johan Botha', area: ['Somerset West', 'Stellenbosch'], rating: 4.8, lessons: 521, price: 320, transmission: 'Both', vehicle: 'BMW 1 Series', code: 'EC', exp: 12, avatar: 'JB', verified: true, bio: 'Advanced driving & defensive techniques. Pro instructor.' },
  { id: 'ins6', name: 'Noluthando Mbeki', area: ['Khayelitsha', 'Wynberg'], rating: 5.0, lessons: 156, price: 240, transmission: 'Manual', vehicle: 'Hyundai i20', code: 'C1', exp: 5, avatar: 'NM', verified: true, bio: 'Xhosa, English. Young, energetic, K53 yard queen.' },
];

const K53_SIGNS: K53Sign[] = [
  { id: 1, name: 'Stop', category: 'Regulatory', meaning: 'Bring vehicle to complete stop, proceed when safe', emoji: '🛑', saCode: 'R1' },
  { id: 2, name: 'Yield', category: 'Regulatory', meaning: 'Give way to traffic on main road', emoji: '🔻', saCode: 'R2' },
  { id: 3, name: 'No Entry', category: 'Regulatory', meaning: 'No entry for all vehicles', emoji: '⛔', saCode: 'R3' },
  { id: 4, name: 'Speed Limit 60', category: 'Regulatory', meaning: 'Maximum speed 60 km/h', emoji: '60️⃣', saCode: 'R1-60' },
  { id: 5, name: 'Speed Limit 120', category: 'Regulatory', meaning: 'Freeway maximum', emoji: '1️⃣2️⃣0️⃣', saCode: 'R1-120' },
  { id: 6, name: 'One Way', category: 'Regulatory', meaning: 'Traffic flows only in arrow direction', emoji: '➡️', saCode: 'R12' },
  { id: 7, name: 'No Overtaking', category: 'Regulatory', meaning: 'Do not overtake', emoji: '🚫', saCode: 'R8' },
  { id: 8, name: 'Sharp Bend Left', category: 'Warning', meaning: 'Sharp curve ahead left', emoji: '↩️', saCode: 'W101' },
  { id: 9, name: 'Sharp Bend Right', category: 'Warning', meaning: 'Sharp curve ahead right', emoji: '↪️', saCode: 'W102' },
  { id: 10, name: 'T-Junction', category: 'Warning', meaning: 'T-junction ahead', emoji: '🔀', saCode: 'W104' },
  { id: 11, name: 'Pedestrian Crossing', category: 'Warning', meaning: 'Pedestrians may cross', emoji: '🚶', saCode: 'W302' },
  { id: 12, name: 'Children Ahead', category: 'Warning', meaning: 'School or children area', emoji: '🧒', saCode: 'W306' },
  { id: 13, name: 'Slippery Road', category: 'Warning', meaning: 'Road slippery when wet', emoji: '🌧️', saCode: 'W106' },
  { id: 14, name: 'Traffic Signals Ahead', category: 'Warning', meaning: 'Robot ahead', emoji: '🚦', saCode: 'W203' },
  { id: 15, name: 'Hospital', category: 'Guidance', meaning: 'Hospital nearby - no hooting', emoji: '🏥', saCode: 'G7' },
  { id: 16, name: 'Petrol Station', category: 'Guidance', meaning: 'Fuel ahead', emoji: '⛽', saCode: 'G2' },
  { id: 17, name: 'Parking', category: 'Information', meaning: 'Parking area', emoji: '🅿️', saCode: 'IN11' },
  { id: 18, name: 'Dead End', category: 'Information', meaning: 'No through road', emoji: '🚧', saCode: 'IN16' },
  { id: 19, name: 'Roundabout', category: 'Regulatory', meaning: 'Move clockwise at roundabout', emoji: '🔄', saCode: 'R1.3' },
  { id: 20, name: 'No U-Turn', category: 'Regulatory', meaning: 'U-turn prohibited', emoji: '↩️🚫', saCode: 'R11' },
];

const K53_QUESTIONS: K53Question[] = [
  { id: 1, type: 'rules', question: 'When may you overtake on the left in South Africa?', explanation: 'Left overtaking allowed when vehicle ahead indicates right turn, or on one-way, or traffic in right lane moving slower.', options: ['Never allowed', 'When vehicle ahead turning right or on one-way carriageway', 'Whenever you want if fast', 'Only on freeway'], correct: 1 },
  { id: 2, type: 'signs', question: 'Sign R1 (Stop sign) - What must you do?', explanation: 'Complete stop, even if no traffic. Check before moving.', options: ['Slow down', 'Stop completely behind line', 'Hoot and go', 'Stop only if traffic'], correct: 1 },
  { id: 3, type: 'rules', question: 'Legal alcohol limit for professional drivers in SA?', explanation: '0.00% for PrDP holders. 0.05% for regular drivers, 0.02mg breath.', options: ['0.05%', '0.02%', '0.00% for PrDP', '0.10%'], correct: 2 },
  { id: 4, type: 'rules', question: 'Following distance in dry conditions at 60km/h?', explanation: 'Minimum 2-second gap, 3 seconds ideal. More in wet.', options: ['1 second', '2-3 seconds', '5 meters', '10 meters'], correct: 1 },
  { id: 5, type: 'signs', question: 'Triangular red border sign means?', explanation: 'Warning signs are triangular.', options: ['Regulatory / must obey', 'Warning / hazard ahead', 'Information', 'Temporary'], correct: 1 },
  { id: 6, type: 'controls', question: 'K53 blind spot check before moving off?', explanation: 'Check mirrors, then blind spot over shoulder before pulling away.', options: ['Just mirror', 'Mirror + blind spot over right shoulder', 'No check needed', 'Only indicator'], correct: 1 },
  { id: 7, type: 'rules', question: 'When must headlights be on?', explanation: 'Sunset to sunrise, and when visibility <150m.', options: ['Only at night', 'Sunset to sunrise & poor visibility', 'All day always', 'Only on freeway'], correct: 1 },
  { id: 8, type: 'signs', question: 'Blue circular sign means?', explanation: 'Blue circle = minimum or command - must obey.', options: ['Prohibition', 'Command you must obey', 'Warning', 'Tourism'], correct: 1 },
  { id: 9, type: 'controls', question: 'Correct K53 starting sequence?', explanation: 'Check handbrake, neutral, clutch, start, mirrors, blind spot, indicator, move.', options: ['Start and go', 'Handbrake, gear, clutch, mirrors, blind spot, signal', 'Clutch only', 'Indicate then start'], correct: 1 },
  { id: 10, type: 'rules', question: 'Who has right of way at 4-way stop?', explanation: 'First to stop goes first. If same time, yield to right. Pedestrians have priority.', options: ['Biggest vehicle', 'First to arrive, then yield to right', 'Fastest', 'Taxi always'], correct: 1 },
  { id: 11, type: 'signs', question: 'Yellow lane line means?', explanation: 'Yellow = no parking or no stopping line.', options: ['Free parking', 'No parking / no stopping', 'Bus lane', 'Bicycle lane'], correct: 1 },
  { id: 12, type: 'rules', question: 'When can you use hooter in built-up area?', explanation: 'Only as warning to avoid accident, not to greet.', options: ['To greet friends', 'Only to warn of danger', 'Anytime', 'After 10pm'], correct: 1 },
  { id: 13, type: 'controls', question: 'Parking brake test - vehicle should not move when...', explanation: 'Handbrake must hold vehicle on incline in neutral.', options: ['In gear', 'In neutral with handbrake up', 'With footbrake', 'Engine off only'], correct: 1 },
  { id: 14, type: 'rules', question: 'School zone speed?', explanation: '30km/h or as signed when children present.', options: ['60km/h', '30km/h', '120km/h', '80km/h'], correct: 1 },
  { id: 15, type: 'signs', question: 'Red circle with line through means?', explanation: 'Prohibition - what inside is not allowed.', options: ['Warning', 'Prohibition / not allowed', 'Information', 'End'], correct: 1 },
  { id: 16, type: 'rules', question: 'Freeway - which vehicles prohibited?', explanation: 'Pedestrians, bicycles, tractors, vehicles < 60km/h capability.', options: ['All cars', 'Pedestrians, cyclists, animal-drawn', 'Taxis', 'Trucks'], correct: 1 },
  { id: 17, type: 'controls', question: 'How to hold steering for K53?', explanation: 'Quarter to three position, push-pull technique.', options: ['One hand top', 'Quarter to three, push-pull', 'Palming', 'Any way'], correct: 1 },
  { id: 18, type: 'rules', question: 'What to do if traffic light out of order?', explanation: 'Treat as 4-way stop.', options: ['Speed through', 'Treat as 4-way stop', 'Wait for police only', 'Turn around'], correct: 1 },
  { id: 19, type: 'signs', question: 'What does flashing red robot mean?', explanation: 'Same as stop sign - stop then proceed safe.', options: ['Speed up', 'Stop then go when safe', 'Caution', 'Go'], correct: 1 },
  { id: 20, type: 'rules', question: 'Safe tyre tread depth minimum in SA?', explanation: '1mm across tyre, but 1.6mm recommended.', options: ['0.5mm', 'At least 1mm, preferably 1.6mm', '3mm', 'No limit'], correct: 1 },
  { id: 21, type: 'controls', question: 'When to use clutch control?', explanation: 'Slow speed maneuvers, incline start, yard test.', options: ['Always while driving', 'Only for slow maneuvers & pulling away', 'Never', 'At high speed'], correct: 1 },
  { id: 22, type: 'rules', question: 'Who pays for NaTIS eye test?', explanation: 'Learner pays small fee at testing station.', options: ['Government', 'Learner', 'Instructor', 'Free'], correct: 1 },
  { id: 23, type: 'signs', question: 'Green directional signs indicate?', explanation: 'Freeway direction guidance.', options: ['Warning', 'Freeway guidance', 'Regulatory', 'Hazard'], correct: 1 },
  { id: 24, type: 'rules', question: 'How long is learner license valid?', explanation: '24 months, cannot renew - must get driver license or retest.', options: ['12 months', '24 months', '5 years', 'Lifetime'], correct: 1 },
  { id: 25, type: 'controls', question: 'Yard test alley docking steps?', explanation: 'Mirrors, signal, blind spot, reverse using mirrors, no shunting over allowed.', options: ['Forward only', 'Signal, blind spot, reverse with observation, no touching poles', 'Fast reverse', 'No mirrors'], correct: 1 },
];

const RULES_DATA = [
  { title: "K53 Defensive System", summary: "Search, Identify, Predict, Decide, Execute. Keep 12-second eye lead, 2-3 sec follow, scan mirrors every 5-8 sec.", icon: "🛡️" },
  { title: "Observation & Mirrors", summary: "Rearview every 5 sec, side mirrors before direction change, blind spot check over shoulder. 360° check before moving off.", icon: "👁️" },
  { title: "Speed & Following", summary: "60km/h urban unless signed, 120km/h freeway. 3-sec rule wet, 2-sec dry. Increase at night, rain, gravel.", icon: "⏱️" },
  { title: "Intersections", summary: "4-way: first arrive first go, yield to right if same time. Robot out = 4-way stop. Never enter if exit blocked.", icon: "🚦" },
  { title: "Overtaking Rules", summary: "Only right except vehicle turning right, one-way, or right lane slower. No overtaking on blind rise, bend, pedestrian crossing.", icon: "↗️" },
  { title: "Freeway Rules", summary: "No pedestrians, cyclists, learners without instructor. Keep left, pass right. No stopping except emergency. 120 max.", icon: "🛣️" },
];

const CONTROLS_DATA = [
  { title: "Cockpit Drill", summary: "Doors locked, seat, mirrors, seatbelt, handbrake, neutral, steering check.", icon: "🪑" },
  { title: "Starting", summary: "Clutch down, neutral, handbrake, start, observe, signal, blind spot, move.", icon: "🔑" },
  { title: "Moving Off Incline", summary: "Handbrake, clutch biting point, accelerator, mirrors, blind spot, release handbrake.", icon: "⛰️" },
  { title: "Steering", summary: "Quarter-to-three, push-pull, no crossing arms, no palming.", icon: "🎯" },
  { title: "Yard Test", summary: "Alley docking, parallel parking, incline start. No poles, no stall, no rolling, time limits.", icon: "📐" },
];

// ---------------- MAIN APP ----------------
export default function App() {
  const [view, setView] = useState<View>('landing');
  const [role, setRole] = useState<Role>('guest');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authRole, setAuthRole] = useState<Role>('learner');
  const [showId, setShowId] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [emailModal, setEmailModal] = useState<Booking | null>(null);

  // booking states
  const [bookings, setBookings] = useState<Booking[]>([
    { id: 'DT-1021', learnerName: 'You', instructorId: 'ins1', instructorName: 'Thabo Ndlovu', date: '2025-05-20', time: '09:00', duration: '1h', lessonType: 'K53 Yard Test', pickup: 'Mitchells Plain Station', status: 'confirmed', price: 250, area: 'Mitchells Plain' },
    { id: 'DT-1022', learnerName: 'You', instructorId: 'ins2', instructorName: 'Sarah van Wyk', date: '2025-05-25', time: '14:00', duration: '2h', lessonType: 'Road Test Prep', pickup: 'Bellville Mall', status: 'pending', price: 600, area: 'Bellville' },
    { id: 'DT-1020', learnerName: 'You', instructorId: 'ins3', instructorName: 'Mandla Jacobs', date: '2025-04-10', time: '11:00', duration: '1h', lessonType: 'Parking', pickup: 'Wynberg', status: 'completed', price: 280, area: 'Wynberg' },
  ]);

  const [testHistory, setTestHistory] = useState<any[]>([
    { date: '2025-05-10', type: 'Road Signs', score: 85, pass: true },
    { date: '2025-05-08', type: 'Full Test', score: 68, pass: false },
  ]);

  // filters
  const [searchArea, setSearchArea] = useState('');
  const [transFilter, setTransFilter] = useState<'All' | 'Manual' | 'Auto'>('All');
  const [priceFilter, setPriceFilter] = useState(400);
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingForm, setBookingForm] = useState({ date: '', time: '09:00', duration: '1h', pickup: '', lessonType: 'K53 Yard Test' as LessonType });
  const [bookingTab, setBookingTab] = useState<'upcoming' | 'pending' | 'history'>('upcoming');
  const [studyTab, setStudyTab] = useState<'rules' | 'signs' | 'controls'>('rules');
  const [signCategory, setSignCategory] = useState<string>('All');
  const [searchSign, setSearchSign] = useState('');
  const [practiceType, setPracticeType] = useState<TestType>('full');

  // test engine
  const [testQuestions, setTestQuestions] = useState<K53Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(1200);
  const timerRef = useRef<number | null>(null);

  // profile edit
  const [profileEdit, setProfileEdit] = useState(false);

  // load persisted records
  useEffect(() => {
    const load = async () => {
      try {
        const b = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.list", args: { collection: "drivethru_bookings" } }) });
        const bj = await b.json();
        if (bj.data?.records?.length) {
          const vals = bj.data.records.map((r: any) => r.value);
          // merge but avoid duplicates
          setBookings(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const newOnes = vals.filter((v: any) => !existingIds.has(v.id));
            return [...prev, ...newOnes];
          });
        }
        const u = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.list", args: { collection: "drivethru_users" } }) });
        await u.json();
        const t = await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.list", args: { collection: "drivethru_test_attempts" } }) });
        const tj = await t.json();
        if (tj.data?.records?.length) {
          const vals = tj.data.records.map((r: any) => r.value);
          setTestHistory(h => [...vals, ...h]);
        }
      } catch {}
    };
    load();
  }, []);

  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(id);
    }
  }, [toast]);

  useEffect(() => {
    if (view === 'practice-active' && timeLeft > 0) {
      timerRef.current = window.setTimeout(() => setTimeLeft(s => s - 1), 1000) as any;
    } else if (timeLeft === 0) {
      finishTest();
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [view, timeLeft, currentQ]);

  const filteredInstructors = useMemo(() => {
    return MOCK_INSTRUCTORS.filter(i => {
      const areaMatch = !searchArea || i.area.some(a => a.toLowerCase().includes(searchArea.toLowerCase()));
      const transMatch = transFilter === 'All' || i.transmission === transFilter || i.transmission === 'Both';
      const priceMatch = i.price <= priceFilter;
      return areaMatch && transMatch && priceMatch;
    });
  }, [searchArea, transFilter, priceFilter]);

  const filteredSigns = useMemo(() => {
    return K53_SIGNS.filter(s => {
      const cat = signCategory === 'All' || s.category === signCategory;
      const search = !searchSign || s.name.toLowerCase().includes(searchSign.toLowerCase()) || s.meaning.toLowerCase().includes(searchSign.toLowerCase());
      return cat && search;
    });
  }, [signCategory, searchSign]);

  const startTest = (type: TestType) => {
    let pool = K53_QUESTIONS;
    if (type === 'signs') pool = K53_QUESTIONS.filter(q => q.type === 'signs');
    if (type === 'rules') pool = K53_QUESTIONS.filter(q => q.type === 'rules');
    const shuffled = [...pool].sort(() => 0.5 - Math.random()).slice(0, 20);
    setTestQuestions(shuffled);
    setAnswers(new Array(shuffled.length).fill(-1));
    setCurrentQ(0);
    setTimeLeft(1200);
    setView('practice-active');
  };

  const finishTest = async () => {
    const score = answers.reduce((acc, ans, idx) => acc + (ans === testQuestions[idx]?.correct ? 1 : 0), 0);
    const percent = Math.round((score / testQuestions.length) * 100);
    const passed = percent >= 75;
    const attempt = { date: new Date().toISOString().split('T')[0], type: practiceType === 'full' ? 'Full Test' : practiceType === 'signs' ? 'Road Signs' : 'Rules', score: percent, pass: passed, id: `test-${Date.now()}` };
    setTestHistory(h => [attempt, ...h]);
    setToast(passed ? `Passed! ${percent}% - Sharp!` : `Scored ${percent}% - Keep grinding, you got this`);
    // persist
    try {
      await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.create", args: { collection: "drivethru_test_attempts", value: attempt, idempotency_key: attempt.id } }) });
    } catch {}
    setView('practice');
  };

  const createBooking = async () => {
    if (!selectedInstructor || !bookingForm.date) {
      setToast('Pick date & instructor first');
      return;
    }
    const pricePerHour = selectedInstructor.price;
    const hours = bookingForm.duration === '1h' ? 1 : bookingForm.duration === '1.5h' ? 1.5 : 2;
    const newBooking: Booking = {
      id: `DT-${Math.floor(1000 + Math.random() * 9000)}`,
      learnerName: currentUser?.name || 'You',
      learnerId: currentUser?.id,
      instructorId: selectedInstructor.id,
      instructorName: selectedInstructor.name,
      date: bookingForm.date,
      time: bookingForm.time,
      duration: bookingForm.duration,
      lessonType: bookingForm.lessonType,
      pickup: bookingForm.pickup || 'Mitchells Plain Taxi Rank',
      status: 'pending',
      price: Math.round(pricePerHour * hours),
      area: selectedInstructor.area[0],
    };
    setBookings(b => [newBooking, ...b]);
    setBookingStep(1);
    setSelectedInstructor(null);
    setEmailModal(newBooking);
    setToast(`Booking request emailed to ${selectedInstructor.name}`);
    try {
      await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.create", args: { collection: "drivethru_bookings", value: newBooking, idempotency_key: newBooking.id } }) });
    } catch (e) {
      console.log('persist failed', e);
    }
  };

  const confirmBooking = (id: string) => {
    setBookings(b => b.map(x => x.id === id ? { ...x, status: 'confirmed' as BookingStatus } : x));
    setToast('Booking confirmed - learner notified');
    setEmailModal(null);
  };

  const cancelBooking = (id: string) => {
    setBookings(b => b.map(x => x.id === id ? { ...x, status: 'cancelled' as BookingStatus } : x));
    setToast('Booking cancelled');
  };

  const handleAuth = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const mockUser = {
      id: `u-${Date.now()}`,
      name: authRole === 'learner' ? 'Aisha Daniels' : 'Thabo Ndlovu',
      email: authRole === 'learner' ? 'aisha@example.co.za' : 'thabo@drivethru.co.za',
      role: authRole,
      idNumber: '980512 5800 084',
      phone: '082 555 0199',
      language: 'English',
      licenseStatus: authRole === 'learner' ? 'Learner License - Code B' : 'Code EC + PrDP',
      area: 'Mitchells Plain',
    };
    setCurrentUser(mockUser);
    setRole(authRole);
    setShowAuthModal(false);
    setView(authRole === 'learner' ? 'learner-dash' : 'instructor-dash');
    setToast(`Welcome ${mockUser.name} - ${authRole} logged in`);
    try {
      await fetch("actions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "records.create", args: { collection: "drivethru_users", value: mockUser, idempotency_key: mockUser.id } }) });
    } catch {}
  };

  // ---------------- RENDER HELPERS ----------------
  const BottomNav = () => {
    const itemsLearner = [
      { id: 'learner-dash', label: 'Home', icon: LayoutDashboard },
      { id: 'study', label: 'Study', icon: BookOpen },
      { id: 'practice', label: 'Practice', icon: GraduationCap },
      { id: 'book', label: 'Book', icon: Car },
      { id: 'profile', label: 'Profile', icon: User },
    ];
    const itemsInstructor = [
      { id: 'instructor-dash', label: 'Home', icon: LayoutDashboard },
      { id: 'bookings', label: 'Jobs', icon: Calendar },
      { id: 'calendar', label: 'Calendar', icon: Clock3 },
      { id: 'profile', label: 'Profile', icon: User },
    ];
    const items = role === 'instructor' ? itemsInstructor : itemsLearner;
    if (view === 'landing' || view === 'practice-active') return null;
    return (
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 px-2 py-2 pb-[calc(0.5rem+var(--safe-area-inset-top,0px)/3)]">
        <div className="flex justify-around">
          {items.map(it => {
            const active = view === it.id || (view === 'bookings' && it.id === 'book');
            return (
              <button key={it.id} onClick={() => setView(it.id as View)} className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl transition ${active ? 'bg-[#0f172a] text-[#d9f99d]' : 'text-slate-500'}`}>
                <it.icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-wide">{it.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    )
  };

  return (
    <div data-safe-area-inset-root style={{ boxSizing: 'border-box', paddingTop: 'var(--safe-area-inset-top)', minHeight: '100dvh', background: '#f8fafc' }} className="w-full overflow-x-clip">
      {/* TOP NAV */}
      <header data-safe-area-sticky-top className="sticky z-30 backdrop-blur-xl bg-white/80 border-b border-slate-200" style={{ top: 'var(--safe-area-inset-top)' }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between">
          <div className="flex items-center gap-8">
            <button onClick={() => setView('landing')} className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#0f172a] text-[#d9f99d] grid place-items-center font-black text-[18px] tracking-tighter">D</div>
              <span className="display font-bold text-[22px] tracking-tight">DriveThru</span>
              <span className="hidden sm:inline text-[10px] ml-2 px-2 py-0.5 rounded-full bg-[#d9f99d] text-[#0f172a] font-bold">K53 SA</span>
            </button>
            <nav className="hidden lg:flex items-center gap-1 text-[14px] font-medium">
              {role !== 'instructor' && <>
                <button onClick={() => setView('study')} className={`px-3 py-2 rounded-full ${view === 'study' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Study Material</button>
                <button onClick={() => setView('practice')} className={`px-3 py-2 rounded-full ${view === 'practice' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Practice Tests</button>
                <button onClick={() => setView('book')} className={`px-3 py-2 rounded-full ${view === 'book' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Find Instructors</button>
              </>}
              {role !== 'guest' && (
                <button onClick={() => setView(role === 'learner' ? 'learner-dash' : 'instructor-dash')} className={`px-3 py-2 rounded-full ${view.includes('dash') ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Dashboard</button>
              )}
              <button onClick={() => setView('bookings')} className={`px-3 py-2 rounded-full ${view === 'bookings' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>Bookings</button>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            {role === 'guest' ? (
              <>
                <button onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} className="hidden sm:inline-flex px-4 py-2 rounded-full text-[14px] font-semibold border border-slate-200 hover:bg-white">Log in</button>
                <button onClick={() => { setAuthMode('register'); setShowAuthModal(true); }} className="px-5 py-2.5 rounded-full bg-[#0f172a] text-white text-[14px] font-bold hover:bg-black transition">Start learning — free</button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-slate-100">
                  <div className="w-7 h-7 rounded-full bg-[#d9f99d] grid place-items-center font-bold text-[12px]">{currentUser?.name?.split(' ').map((n: string) => n[0]).join('').slice(0,2)}</div>
                  <span className="text-[13px] font-semibold">{currentUser?.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#0f172a] text-[#d9f99d] uppercase">{role}</span>
                </div>
                <button onClick={() => { setRole('guest'); setCurrentUser(null); setView('landing'); }} className="w-9 h-9 grid place-items-center rounded-full border border-slate-200 hover:bg-white"><LogOut className="w-4 h-4"/></button>
              </div>
            )}
            <button className="lg:hidden w-9 h-9 grid place-items-center rounded-full border border-slate-200" onClick={() => setShowAuthModal(true)}><Menu className="w-5 h-5"/></button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 pb-[96px] lg:pb-8">
        {view === 'landing' && (
          <div className="space-y-12 pt-6 sm:pt-10">
            {/* HERO */}
            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-stretch">
              <div className="rounded-[32px] bg-[#0f172a] text-white p-7 sm:p-10 lg:p-12 flex flex-col justify-between relative overflow-hidden min-h-[520px]">
                <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-[#d9f99d] rounded-full blur-[120px] opacity-20 -translate-y-1/2 translate-x-1/3" />
                <div className="relative">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-[12px] font-medium"><span className="w-2 h-2 rounded-full bg-[#d9f99d] animate-pulse" /> 2,483 learners passed last month • Cape Town</div>
                  <h1 className="display text-[40px] sm:text-[56px] lg:text-[64px] leading-[0.9] font-[800] mt-6 tracking-tight">
                    Pass your<br />
                    <span className="text-[#d9f99d]">K53 first time.</span><br />
                    Book a local legend.
                  </h1>
                  <p className="mt-5 text-[16px] sm:text-[18px] text-slate-300 max-w-[48ch] leading-relaxed">
                    DriveThru is the only POPIA-compliant portal where you study K53 in English, Afrikaans or Xhosa, nail 50+ mock tests, and book verified EC instructors in Mitchells Plain, Bellville, Wynberg & more — with instant email confirmations.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button onClick={() => { setAuthRole('learner'); setAuthMode('register'); setShowAuthModal(true); }} className="px-6 py-3.5 rounded-full bg-[#d9f99d] text-[#0f172a] font-bold text-[15px] flex items-center gap-2 hover:bg-[#bef264]">Start as Learner <ArrowRight className="w-4 h-4"/></button>
                    <button onClick={() => { setAuthRole('instructor'); setAuthMode('register'); setShowAuthModal(true); }} className="px-6 py-3.5 rounded-full bg-white/10 border border-white/20 text-white font-semibold text-[15px] hover:bg-white/20">I'm an Instructor • R199/mo</button>
                  </div>
                  <div className="mt-10 flex items-center gap-6 text-[13px] text-slate-400">
                    <div className="flex -space-x-2">
                      {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-[#0f172a] bg-slate-600 grid place-items-center text-[10px] font-bold">{String.fromCharCode(64+i)}</div>)}
                    </div>
                    <span>Trusted by 12k+ learners • 4.9/5 on Hellopeter</span>
                  </div>
                </div>
                <div className="relative mt-8 grid grid-cols-3 gap-3">
                  {[
                    { k: '98%', v: 'Yard test pass' },
                    { k: 'R250', v: 'Avg lesson' },
                    { k: '24h', v: 'Confirmation' },
                  ].map(card => (
                    <div key={card.k} className="rounded-2xl bg-white/5 border border-white/10 p-3">
                      <div className="text-[22px] font-bold text-[#d9f99d]">{card.k}</div>
                      <div className="text-[11px] text-slate-400 leading-tight">{card.v}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-6">
                <div className="rounded-[28px] bg-white border border-slate-200 p-5 sm:p-6 shadow-[var(--shadow-soft)]">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-[18px]">Find your instructor today</h3>
                    <span className="text-[11px] px-2 py-1 rounded-full bg-[#d9f99d] font-bold">LIVE</span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {MOCK_INSTRUCTORS.slice(0,3).map(ins => (
                      <div key={ins.id} className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-100">
                        <div className="w-10 h-10 rounded-xl bg-[#0f172a] text-white grid place-items-center font-bold text-[13px]">{ins.avatar}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2"><span className="font-semibold text-[14px] truncate">{ins.name}</span>{ins.verified && <ShieldCheck className="w-4 h-4 text-emerald-500"/>}</div>
                          <div className="text-[12px] text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3"/>{ins.area[0]} • R{ins.price}/h</div>
                        </div>
                        <div className="text-[12px] font-bold flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400"/>{ins.rating}</div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setView('book')} className="mt-4 w-full py-3 rounded-full bg-[#0f172a] text-white font-semibold text-[14px] flex items-center justify-center gap-2">Browse 48 instructors <ChevronRight className="w-4 h-4"/></button>
                </div>

                <div className="rounded-[28px] bg-[#d9f99d] p-6 relative overflow-hidden">
                  <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-[#0f172a] rounded-full opacity-10" />
                  <div className="relative">
                    <div className="inline-flex px-2.5 py-1 rounded-full bg-[#0f172a] text-[#d9f99d] text-[11px] font-bold">K53 LEARNER TEST</div>
                    <h3 className="display text-[22px] font-bold mt-3 leading-tight">20 random questions • Instant feedback • 75% to pass</h3>
                    <p className="text-[13px] mt-2 text-[#0f172a]/70">Based on official NaTIS question bank. English, Afrikaans, Xhosa.</p>
                    <button onClick={() => setView('practice')} className="mt-4 px-4 py-2.5 rounded-full bg-[#0f172a] text-white text-[13px] font-bold flex items-center gap-2"><Play className="w-4 h-4"/> Try free test</button>
                  </div>
                </div>
              </div>
            </div>

            {/* HOW IT WORKS */}
            <div className="rounded-[32px] bg-white border border-slate-200 p-6 sm:p-8 lg:p-10 shadow-[var(--shadow-soft)]">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 className="display text-[28px] sm:text-[36px] font-bold tracking-tight">How DriveThru works</h2>
                <div className="flex gap-2">
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-[12px] font-semibold">POPIA compliant</span>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-[12px] font-semibold">PayFast • Ozow</span>
                </div>
              </div>
              <div className="mt-8 grid sm:grid-cols-3 gap-6">
                {[
                  { step: '01', title: 'Study K53 like a pro', desc: '100+ road signs, Rules of Road, Vehicle Controls with emoji icons, searchable, progress tracked.', icon: BookOpen },
                  { step: '02', title: 'Practice until you pass', desc: 'Full learner test, Signs-only, Rules-only. Timer, explanations, history. 22/28 = pass logic mapped to 75%.', icon: GraduationCap },
                  { step: '03', title: 'Book & get confirmed by email', desc: 'Learner books → instructor gets email request → Accept/Decline → learner gets confirmation + 24h reminder automation.', icon: Mail },
                ].map(card => (
                  <div key={card.step} className="rounded-[20px] bg-slate-50 border border-slate-100 p-5">
                    <div className="flex items-center justify-between"><span className="text-[12px] font-bold tracking-widest text-slate-400">{card.step}</span><card.icon className="w-5 h-5 text-slate-700"/></div>
                    <h4 className="font-bold text-[16px] mt-3">{card.title}</h4>
                    <p className="text-[13px] text-slate-600 mt-2 leading-relaxed">{card.desc}</p>
                  </div>
                ))}
              </div>

              <div className="mt-10 grid lg:grid-cols-2 gap-6">
                <div className="rounded-[20px] bg-[#0f172a] text-white p-6 flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#d9f99d] text-[#0f172a] grid place-items-center"><Users className="w-6 h-6"/></div>
                  <div>
                    <h4 className="font-bold">For Learners</h4>
                    <ul className="mt-2 text-[13px] text-slate-300 space-y-1 list-disc pl-4">
                      <li>Register with high-security ID (256-bit encrypted, eye toggle)</li>
                      <li>Edit personal info anytime after re-auth</li>
                      <li>Dashboard: % material completed, tests passed, lessons</li>
                      <li>Bookings: Upcoming / History / Pending, reschedule, cancel</li>
                      <li>Pickup location, lesson type: Parking, Highway, Yard, Road Prep</li>
                    </ul>
                  </div>
                </div>
                <div className="rounded-[20px] bg-[#f1f5f9] border border-slate-200 p-6 flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#0f172a] text-[#d9f99d] grid place-items-center"><Award className="w-6 h-6"/></div>
                  <div>
                    <h4 className="font-bold">For Instructors (independent contractors)</h4>
                    <ul className="mt-2 text-[13px] text-slate-600 space-y-1 list-disc pl-4">
                      <li>Subscribe: Starter R199/mo (5 leads), Pro R399 (20), Elite R699 unlimited</li>
                      <li>Dashboard: earnings, upcoming, pending requests, calendar week view</li>
                      <li>Accept/Decline bookings, edit availability, working hours</li>
                      <li>Email simulation + reminders toggle (24h before)</li>
                      <li>Vehicle, area, rate, PrDP, license code management</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STUDY */}
        {view === 'study' && (
          <div className="pt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="display text-[32px] font-bold">K53 Learners Material</h1>
              <div className="flex gap-2 p-1 rounded-full bg-slate-100">
                {[
                  { id: 'rules', label: 'Rules of Road' },
                  { id: 'signs', label: 'Road Signs' },
                  { id: 'controls', label: 'Vehicle Controls' },
                ].map(t => (
                  <button key={t.id} onClick={() => setStudyTab(t.id as any)} className={`px-4 py-2 rounded-full text-[13px] font-semibold transition ${studyTab === t.id ? 'bg-[#0f172a] text-white' : 'text-slate-600 hover:bg-white'}`}>{t.label}</button>
                ))}
              </div>
            </div>

            {studyTab === 'rules' && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {RULES_DATA.map(r => (
                  <div key={r.title} className="rounded-[20px] bg-white border border-slate-200 p-5 shadow-[var(--shadow-soft)]">
                    <div className="w-10 h-10 rounded-xl bg-[#d9f99d] grid place-items-center text-[18px]">{r.icon}</div>
                    <h3 className="font-bold mt-3">{r.title}</h3>
                    <p className="text-[13px] text-slate-600 mt-2 leading-relaxed">{r.summary}</p>
                    <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-slate-500"><Check className="w-4 h-4 text-emerald-500"/> K53 official</div>
                  </div>
                ))}
              </div>
            )}

            {studyTab === 'controls' && (
              <div className="grid md:grid-cols-2 gap-4">
                {CONTROLS_DATA.map(r => (
                  <div key={r.title} className="rounded-[20px] bg-white border border-slate-200 p-5 flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#0f172a] text-[#d9f99d] grid place-items-center text-[20px]">{r.icon}</div>
                    <div><h3 className="font-bold">{r.title}</h3><p className="text-[13px] text-slate-600 mt-1">{r.summary}</p></div>
                  </div>
                ))}
              </div>
            )}

            {studyTab === 'signs' && (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                    <input value={searchSign} onChange={e => setSearchSign(e.target.value)} placeholder="Search signs..." className="pl-9 pr-4 py-2.5 rounded-full border border-slate-200 text-[14px] w-[240px] focus:outline-none focus:ring-2 focus:ring-[#0f172a]"/>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {['All','Regulatory','Warning','Information','Guidance'].map(cat => (
                      <button key={cat} onClick={() => setSignCategory(cat)} className={`px-3 py-2 rounded-full text-[12px] font-semibold border ${signCategory===cat ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white border-slate-200 text-slate-600'}`}>{cat}</button>
                    ))}
                  </div>
                  <div className="ml-auto text-[12px] text-slate-500 flex items-center gap-2"><span className="px-2 py-1 rounded-full bg-[#d9f99d] font-bold text-[#0f172a]">{filteredSigns.length} signs</span> Official SADC codes</div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredSigns.map(s => (
                    <div key={s.id} className="rounded-[20px] bg-white border border-slate-200 p-4 hover:shadow-[var(--shadow-lift)] transition">
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 grid place-items-center text-[26px]">{s.emoji}</div>
                        <span className="text-[10px] px-2 py-1 rounded-full bg-slate-100 font-bold">{s.saCode}</span>
                      </div>
                      <h4 className="font-bold mt-3 text-[14px]">{s.name}</h4>
                      <div className="text-[11px] mt-1 px-2 py-0.5 rounded-full bg-[#d9f99d] inline-block font-semibold">{s.category}</div>
                      <p className="text-[12px] text-slate-600 mt-2 leading-relaxed">{s.meaning}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PRACTICE */}
        {view === 'practice' && (
          <div className="pt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="display text-[32px] font-bold">Practice Tests</h1>
              <div className="text-[13px] text-slate-500">Pass mark 75% • 20 Q • 20 min</div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { id: 'full', title: 'Full Learner Test', desc: 'Mixed Rules + Signs + Controls', qs: '20 random from 50', color: 'bg-[#0f172a] text-white' },
                    { id: 'signs', title: 'Road Signs Only', desc: 'Regulatory, Warning, Info', qs: 'Signs bank', color: 'bg-white border' },
                    { id: 'rules', title: 'Rules Only', desc: 'K53 defensive & law', qs: 'Rules bank', color: 'bg-white border' },
                  ].map(card => (
                    <div key={card.id} className={`rounded-[20px] p-5 ${card.color} ${card.id==='full' ? '' : 'border border-slate-200'} flex flex-col`}>
                      <div className="flex-1">
                        <h3 className="font-bold">{card.title}</h3>
                        <p className="text-[12px] mt-1 opacity-80">{card.desc}</p>
                        <p className="text-[11px] mt-2 font-mono opacity-60">{card.qs}</p>
                      </div>
                      <button onClick={() => { setPracticeType(card.id as TestType); startTest(card.id as TestType); }} className={`mt-4 w-full py-2.5 rounded-full text-[13px] font-bold flex items-center justify-center gap-2 ${card.id==='full' ? 'bg-[#d9f99d] text-[#0f172a]' : 'bg-[#0f172a] text-white'}`}><Play className="w-4 h-4"/> Start</button>
                    </div>
                  ))}
                </div>

                <div className="rounded-[20px] bg-white border border-slate-200 p-5">
                  <h3 className="font-bold flex items-center gap-2"><TrendingUp className="w-4 h-4"/> Test History</h3>
                  <div className="mt-4 space-y-2">
                    {testHistory.map((h, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl grid place-items-center font-bold text-[12px] ${h.pass ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{h.score}%</div>
                          <div><div className="font-semibold text-[13px]">{h.type}</div><div className="text-[11px] text-slate-500">{h.date}</div></div>
                        </div>
                        <span className={`text-[11px] px-2 py-1 rounded-full font-bold ${h.pass ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-white'}`}>{h.pass ? 'PASS' : 'FAIL'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-[20px] bg-[#d9f99d] p-5">
                  <h4 className="font-bold">How scoring works</h4>
                  <p className="text-[13px] mt-2 leading-relaxed text-[#0f172a]/80">SA learner test requires 22/28 to pass (78%). We use 75% to give you buffer. Yard & road test prep uses same K53 observation system examiners mark.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                    <div className="p-2 rounded-xl bg-white/60"><strong>Rules:</strong> right of way, speed, freeway</div>
                    <div className="p-2 rounded-xl bg-white/60"><strong>Signs:</strong> shape = meaning</div>
                  </div>
                </div>
                <div className="rounded-[20px] bg-white border border-slate-200 p-5">
                  <h4 className="font-bold text-[14px]">Quick tips</h4>
                  <ul className="mt-2 text-[12px] text-slate-600 space-y-2 list-disc pl-4">
                    <li>Triangle = warning, Circle = regulatory</li>
                    <li>Red border = prohibition, Blue = command</li>
                    <li>Always check blind spot before moving</li>
                    <li>2-second rule dry, 3-second wet</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'practice-active' && (
          <div className="pt-4 max-w-[800px] mx-auto">
            <div className="rounded-[24px] bg-white border border-slate-200 p-4 sm:p-6 shadow-[var(--shadow-soft)]">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1 rounded-full bg-[#0f172a] text-white text-[12px] font-bold">Q {currentQ+1}/{testQuestions.length}</div>
                  <div className="h-2 w-[160px] bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#0f172a]" style={{ width: `${((currentQ+1)/testQuestions.length)*100}%` }}/></div>
                </div>
                <div className="flex items-center gap-2 text-[13px] font-semibold"><Timer className="w-4 h-4"/> {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')}</div>
              </div>

              <div className="mt-6">
                <h2 className="text-[18px] sm:text-[20px] font-bold leading-snug">{testQuestions[currentQ]?.question}</h2>
                <div className="mt-5 space-y-3">
                  {testQuestions[currentQ]?.options.map((opt, idx) => {
                    const selected = answers[currentQ] === idx;
                    return (
                      <button key={idx} onClick={() => { const n=[...answers]; n[currentQ]=idx; setAnswers(n); }} className={`w-full text-left p-4 rounded-2xl border text-[14px] flex items-start gap-3 transition ${selected ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-slate-50 border-slate-200 hover:bg-white'}`}>
                        <span className={`w-6 h-6 rounded-full grid place-items-center text-[12px] font-bold border ${selected ? 'bg-[#d9f99d] text-[#0f172a] border-[#d9f99d]' : 'bg-white border-slate-300'}`}>{String.fromCharCode(65+idx)}</span>
                        <span className="flex-1 leading-relaxed">{opt}</span>
                      </button>
                    )
                  })}
                </div>
                <div className="mt-6 flex justify-between">
                  <button disabled={currentQ===0} onClick={() => setCurrentQ(c=>c-1)} className="px-4 py-2 rounded-full border text-[13px] font-semibold disabled:opacity-40">Back</button>
                  {currentQ < testQuestions.length-1 ? (
                    <button disabled={answers[currentQ]===-1} onClick={() => setCurrentQ(c=>c+1)} className="px-5 py-2.5 rounded-full bg-[#0f172a] text-white text-[13px] font-bold disabled:opacity-40">Next <ChevronRight className="w-4 h-4 inline"/></button>
                  ) : (
                    <button onClick={finishTest} className="px-6 py-2.5 rounded-full bg-[#d9f99d] text-[#0f172a] font-bold text-[13px]">Submit Test</button>
                  )}
                </div>
                <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-[12px] text-amber-800">💡 Explanation after submit: {testQuestions[currentQ]?.explanation}</div>
              </div>
            </div>
          </div>
        )}

        {/* BOOK */}
        {view === 'book' && (
          <div className="pt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="display text-[32px] font-bold">Find Instructors</h1>
              <div className="flex items-center gap-2 text-[12px]">
                <span className="px-3 py-1 rounded-full bg-[#d9f99d] font-bold">48 verified in Cape Town</span>
              </div>
            </div>

            <div className="grid lg:grid-cols-[320px_1fr] gap-6">
              <div className="rounded-[20px] bg-white border border-slate-200 p-5 h-fit sticky top-[80px]">
                <h3 className="font-bold flex items-center gap-2"><SlidersHorizontal className="w-4 h-4"/> Filters</h3>
                <div className="mt-4 space-y-5">
                  <div>
                    <label className="text-[12px] font-semibold text-slate-600">Area (Suburb)</label>
                    <div className="relative mt-2"><MapPin className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={searchArea} onChange={e=>setSearchArea(e.target.value)} placeholder="Mitchells Plain, Bellville..." className="w-full pl-9 pr-3 py-2.5 rounded-full border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#0f172a]"/></div>
                    <div className="mt-2 flex flex-wrap gap-1.5">{['Mitchells Plain','Bellville','Wynberg','Khayelitsha'].map(a => <button key={a} onClick={()=>setSearchArea(a)} className="px-2.5 py-1 rounded-full bg-slate-100 text-[11px] font-medium hover:bg-slate-200">{a}</button>)}</div>
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-slate-600">Transmission</label>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['All','Manual','Auto'] as const).map(t => <button key={t} onClick={()=>setTransFilter(t)} className={`py-2 rounded-full text-[12px] font-semibold border ${transFilter===t ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-white border-slate-200'}`}>{t}</button>)}
                    </div>
                  </div>
                  <div>
                    <label className="text-[12px] font-semibold text-slate-600">Max price: R{priceFilter}/h</label>
                    <input type="range" min={150} max={400} value={priceFilter} onChange={e=>setPriceFilter(Number(e.target.value))} className="w-full mt-2 accent-[#0f172a]"/>
                    <div className="flex justify-between text-[11px] text-slate-500"><span>R150</span><span>R400</span></div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#d9f99d]/60 text-[12px] leading-relaxed"><strong>POPIA:</strong> All instructors verified with PrDP, license disc, and criminal clearance.</div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[13px] text-slate-600"><Filter className="w-4 h-4"/> {filteredInstructors.length} instructors match • Sorted by rating</div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {filteredInstructors.map(ins => (
                    <div key={ins.id} className="rounded-[20px] bg-white border border-slate-200 p-4 hover:shadow-[var(--shadow-lift)] transition flex flex-col">
                      <div className="flex gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#0f172a] text-white grid place-items-center font-bold">{ins.avatar}</div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap"><h3 className="font-bold text-[15px]">{ins.name}</h3>{ins.verified && <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1"><ShieldCheck className="w-3 h-3"/> VERIFIED</span>}</div>
                          <div className="text-[12px] text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3"/>{ins.area.join(', ')}</div>
                        </div>
                        <div className="text-right"><div className="flex items-center gap-1 font-bold text-[13px]"><Star className="w-4 h-4 fill-amber-400 text-amber-400"/>{ins.rating}</div><div className="text-[11px] text-slate-500">{ins.lessons} lessons</div></div>
                      </div>
                      <p className="text-[12px] text-slate-600 mt-3 leading-relaxed line-clamp-2">{ins.bio}</p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="px-2 py-1 rounded-full bg-slate-100 text-[11px] font-medium">{ins.vehicle}</span>
                        <span className="px-2 py-1 rounded-full bg-slate-100 text-[11px] font-medium">{ins.code}</span>
                        <span className="px-2 py-1 rounded-full bg-[#d9f99d] text-[11px] font-bold">{ins.transmission}</span>
                        <span className="px-2 py-1 rounded-full bg-slate-100 text-[11px] font-medium">{ins.exp}y exp</span>
                      </div>
                      <div className="mt-4 flex items-center justify-between">
                        <div><div className="text-[18px] font-bold">R{ins.price}<span className="text-[12px] font-medium text-slate-500">/hour</span></div><div className="text-[11px] text-slate-500">PayFast • Ozow • Card</div></div>
                        <button onClick={() => { setSelectedInstructor(ins); setBookingStep(1); setBookingForm(f=>({...f, date: new Date().toISOString().split('T')[0]})); }} className="px-4 py-2.5 rounded-full bg-[#0f172a] text-white text-[12px] font-bold">Book now</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {selectedInstructor && (
              <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-0 sm:p-4">
                <div className="w-full sm:max-w-[520px] max-h-[92dvh] overflow-y-auto bg-white rounded-t-[28px] sm:rounded-[28px] shadow-2xl">
                  <div className="sticky top-0 bg-white p-5 border-b border-slate-100 flex items-center justify-between rounded-t-[28px]">
                    <h3 className="font-bold text-[18px]">Book with {selectedInstructor.name}</h3>
                    <button onClick={()=>setSelectedInstructor(null)} className="w-8 h-8 grid place-items-center rounded-full bg-slate-100"><X className="w-4 h-4"/></button>
                  </div>
                  <div className="p-5 space-y-5">
                    <div className="flex gap-1">
                      {[1,2,3].map(s => <div key={s} className={`h-1.5 flex-1 rounded-full ${bookingStep>=s ? 'bg-[#0f172a]' : 'bg-slate-200'}`}/>)}
                    </div>
                    {bookingStep===1 && (
                      <div className="space-y-4">
                        <h4 className="font-bold">Choose date & time</h4>
                        <div className="grid grid-cols-2 gap-3">
                          <div><label className="text-[11px] font-semibold">Date</label><input type="date" value={bookingForm.date} onChange={e=>setBookingForm({...bookingForm, date:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px]"/></div>
                          <div><label className="text-[11px] font-semibold">Time</label><select value={bookingForm.time} onChange={e=>setBookingForm({...bookingForm, time:e.target.value})} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px]"><option>08:00</option><option>09:00</option><option>10:00</option><option>11:00</option><option>13:00</option><option>14:00</option><option>15:00</option></select></div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div><label className="text-[11px] font-semibold">Duration</label><div className="mt-1 grid grid-cols-3 gap-2">{['1h','1.5h','2h'].map(d => <button key={d} onClick={()=>setBookingForm({...bookingForm, duration:d})} className={`py-2 rounded-full text-[12px] font-bold border ${bookingForm.duration===d ? 'bg-[#0f172a] text-white' : 'bg-white'}`}>{d}</button>)}</div></div>
                          <div><label className="text-[11px] font-semibold">Lesson type</label><select value={bookingForm.lessonType} onChange={e=>setBookingForm({...bookingForm, lessonType:e.target.value as LessonType})} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px]"><option>Parking</option><option>Highway</option><option>K53 Yard Test</option><option>Road Test Prep</option><option>Beginner</option></select></div>
                        </div>
                        <button onClick={()=>setBookingStep(2)} className="w-full py-3 rounded-full bg-[#0f172a] text-white font-bold text-[14px]">Continue</button>
                      </div>
                    )}
                    {bookingStep===2 && (
                      <div className="space-y-4">
                        <h4 className="font-bold">Pickup & details</h4>
                        <div><label className="text-[11px] font-semibold">Pickup location</label><input value={bookingForm.pickup} onChange={e=>setBookingForm({...bookingForm, pickup:e.target.value})} placeholder="e.g. Mitchells Plain Station" className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px]"/></div>
                        <div className="p-3 rounded-xl bg-slate-50 border text-[12px] space-y-1"><div className="flex justify-between"><span>Instructor</span><span className="font-semibold">{selectedInstructor.name}</span></div><div className="flex justify-between"><span>Date</span><span className="font-semibold">{bookingForm.date} {bookingForm.time}</span></div><div className="flex justify-between"><span>Lesson</span><span className="font-semibold">{bookingForm.lessonType} • {bookingForm.duration}</span></div><div className="flex justify-between"><span>Vehicle</span><span className="font-semibold">{selectedInstructor.vehicle}</span></div></div>
                        <div className="flex gap-2"><button onClick={()=>setBookingStep(1)} className="flex-1 py-3 rounded-full border font-semibold text-[13px]">Back</button><button onClick={()=>setBookingStep(3)} className="flex-1 py-3 rounded-full bg-[#0f172a] text-white font-bold text-[13px]">Review & Pay</button></div>
                      </div>
                    )}
                    {bookingStep===3 && (
                      <div className="space-y-4">
                        <h4 className="font-bold">Checkout</h4>
                        <div className="rounded-2xl bg-[#0f172a] text-white p-4">
                          <div className="flex justify-between text-[13px] opacity-80"><span>Lesson fee ({bookingForm.duration})</span><span>R{selectedInstructor.price * (bookingForm.duration==='1h'?1:bookingForm.duration==='1.5h'?1.5:2)}</span></div>
                          <div className="flex justify-between text-[13px] opacity-80 mt-2"><span>Platform fee</span><span>R15</span></div>
                          <div className="h-px bg-white/10 my-3"/><div className="flex justify-between font-bold"><span>Total</span><span>R{selectedInstructor.price * (bookingForm.duration==='1h'?1:bookingForm.duration==='1.5h'?1.5:2) + 15}</span></div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">{['PayFast','Ozow','Card'].map(m => <div key={m} className="py-2.5 rounded-xl border border-slate-200 text-center text-[12px] font-semibold flex items-center justify-center gap-1"><CreditCard className="w-4 h-4"/>{m}</div>)}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1"><Shield className="w-3 h-3"/> Mock payment - no real charge. POPIA encrypted.</div>
                        <button onClick={createBooking} className="w-full py-3.5 rounded-full bg-[#d9f99d] text-[#0f172a] font-bold text-[14px]">Pay & request booking</button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BOOKINGS */}
        {view === 'bookings' && (
          <div className="pt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h1 className="display text-[32px] font-bold">{role==='instructor' ? 'Booking Requests' : 'My Bookings'}</h1>
              <div className="flex gap-2 p-1 rounded-full bg-slate-100">
                {[
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'history', label: 'History' },
                ].map(t => (
                  <button key={t.id} onClick={()=>setBookingTab(t.id as any)} className={`px-4 py-2 rounded-full text-[13px] font-semibold ${bookingTab===t.id ? 'bg-[#0f172a] text-white' : 'text-slate-600'}`}>{t.label}</button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {bookings.filter(b => {
                if (bookingTab==='upcoming') return b.status==='confirmed';
                if (bookingTab==='pending') return b.status==='pending';
                return b.status==='completed' || b.status==='cancelled';
              }).map(b => (
                <div key={b.id} className="rounded-[20px] bg-white border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-start sm:items-center justify-between">
                  <div className="flex gap-4 min-w-0 flex-1">
                    <div className="w-12 h-12 rounded-xl bg-[#0f172a] text-[#d9f99d] grid place-items-center font-bold text-[12px] shrink-0">{b.id}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap"><span className="font-bold text-[14px] [overflow-wrap:anywhere]">{role==='instructor' ? b.learnerName : b.instructorName}</span><span className={`px-2 py-1 rounded-full text-[10px] font-bold [overflow-wrap:anywhere] max-w-full ${b.status==='confirmed' ? 'bg-emerald-100 text-emerald-700' : b.status==='pending' ? 'bg-amber-100 text-amber-700' : b.status==='completed' ? 'bg-slate-100 text-slate-600' : 'bg-red-100 text-red-700'}`}>{b.status.toUpperCase()}</span></div>
                      <div className="text-[12px] text-slate-600 mt-1 flex flex-wrap gap-2 [overflow-wrap:anywhere]"><span className="flex items-center gap-1"><Calendar className="w-3 h-3"/>{b.date} {b.time}</span><span>•</span><span>{b.duration}</span><span>•</span><span className="[overflow-wrap:anywhere]">{b.lessonType}</span></div>
                      <div className="text-[12px] text-slate-500 mt-1 flex items-center gap-1 [overflow-wrap:anywhere]"><MapPin className="w-3 h-3 shrink-0"/>{b.pickup} • {b.area}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <div className="text-right mr-2"><div className="font-bold text-[15px]">R{b.price}</div><div className="text-[11px] text-slate-500">{b.id}</div></div>
                    {role==='instructor' && b.status==='pending' && (
                      <>
                        <button onClick={()=>confirmBooking(b.id)} className="px-4 py-2 rounded-full bg-[#0f172a] text-white text-[12px] font-bold">Accept</button>
                        <button onClick={()=>cancelBooking(b.id)} className="px-3 py-2 rounded-full border text-[12px] bg-white">Decline</button>
                      </>
                    )}
                    {role!=='instructor' && b.status!=='completed' && b.status!=='cancelled' && (
                      <>
                        <button onClick={()=>setToast('Reschedule - pick new date in email flow')} className="w-9 h-9 grid place-items-center rounded-full border bg-white"><Edit3 className="w-4 h-4"/></button>
                        <button onClick={()=>cancelBooking(b.id)} className="w-9 h-9 grid place-items-center rounded-full border text-red-600 bg-white"><Trash2 className="w-4 h-4"/></button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              {bookings.filter(b => {
                if (bookingTab==='upcoming') return b.status==='confirmed';
                if (bookingTab==='pending') return b.status==='pending';
                return b.status==='completed' || b.status==='cancelled';
              }).length===0 && <div className="text-center py-12 text-[14px] text-slate-500">No bookings in {bookingTab}</div>}
            </div>

            {role==='instructor' && (
              <div className="rounded-[20px] bg-[#d9f99d] p-5 flex gap-4 items-start">
                <Mail className="w-5 h-5 mt-0.5"/><div><h4 className="font-bold text-[14px]">Email simulation active</h4><p className="text-[12px] mt-1 leading-relaxed">When learner books, you get email modal. Accept triggers confirmation email to learner + 24h reminder scheduled. Reminders list visible in dashboard.</p></div>
              </div>
            )}
          </div>
        )}

        {/* DASHBOARDS */}
        {view === 'learner-dash' && (
          <div className="pt-6 space-y-6">
            <div className="rounded-[28px] bg-[#0f172a] text-white p-6 sm:p-8 flex flex-col lg:flex-row justify-between gap-6">
              <div>
                <h1 className="display text-[32px] font-bold">Welcome back, {currentUser?.name?.split(' ')[0] || 'Aisha'} 👋</h1>
                <p className="text-slate-300 text-[14px] mt-2 max-w-[48ch]">You're 68% through K53 material. 1 upcoming lesson. 1 pending confirmation. Keep momentum - test slot opens next week at Mitchells Plain DLTC.</p>
                <div className="mt-5 flex gap-2">
                  <button onClick={()=>setView('study')} className="px-4 py-2 rounded-full bg-[#d9f99d] text-[#0f172a] font-bold text-[13px]">Continue studying</button>
                  <button onClick={()=>setView('book')} className="px-4 py-2 rounded-full bg-white/10 border border-white/20 text-[13px] font-semibold">Book lesson</button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 lg:w-[380px]">
                {[
                  { k: '68%', l: 'Material', sub: '12/18 modules' },
                  { k: '85%', l: 'Best test', sub: 'Road Signs' },
                  { k: '3', l: 'Lessons', sub: '2 completed' },
                ].map(s => (
                  <div key={s.l} className="rounded-2xl bg-white/5 border border-white/10 p-3"><div className="text-[20px] font-bold text-[#d9f99d]">{s.k}</div><div className="text-[12px] font-semibold">{s.l}</div><div className="text-[11px] text-slate-400">{s.sub}</div></div>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
              <div className="space-y-4">
                <div className="rounded-[20px] bg-white border border-slate-200 p-5">
                  <h3 className="font-bold flex items-center justify-between">Upcoming <button onClick={()=>setView('bookings')} className="text-[12px] text-slate-500 flex items-center gap-1">View all <ChevronRight className="w-3 h-3"/></button></h3>
                  <div className="mt-3 space-y-2">
                    {bookings.filter(b=>b.status==='confirmed').slice(0,2).map(b => (
                      <div key={b.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border"><div><div className="font-semibold text-[13px]">{b.instructorName} • {b.lessonType}</div><div className="text-[11px] text-slate-500">{b.date} {b.time} • {b.pickup}</div></div><span className="px-2 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold">CONFIRMED</span></div>
                    ))}
                  </div>
                </div>
                <div className="rounded-[20px] bg-white border border-slate-200 p-5">
                  <h3 className="font-bold">Progress</h3>
                  <div className="mt-4 space-y-3">
                    {[
                      { label: 'Rules of Road', pct: 80 },
                      { label: 'Road Signs', pct: 65 },
                      { label: 'Vehicle Controls', pct: 55 },
                    ].map(p => (
                      <div key={p.label}><div className="flex justify-between text-[12px]"><span className="font-medium">{p.label}</span><span className="text-slate-500">{p.pct}%</span></div><div className="mt-1 h-2 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-[#0f172a]" style={{ width: `${p.pct}%` }}/></div></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-[20px] bg-[#d9f99d] p-5">
                  <h3 className="font-bold">Next DLTC tip</h3>
                  <p className="text-[13px] mt-2 leading-relaxed">Mitchells Plain DLTC is less busy Tuesday 08:00. Bring: ID, 2x ID photos, proof of address, R228. Eye test done on site. Arrive 30 min early.</p>
                  <div className="mt-3 text-[11px] px-2 py-1 rounded-full bg-[#0f172a] text-[#d9f99d] inline-flex font-bold">Cape Town DLTCs</div>
                </div>
                <div className="rounded-[20px] bg-white border border-slate-200 p-5">
                  <h3 className="font-bold text-[14px] flex items-center gap-2"><Bell className="w-4 h-4"/> Reminders scheduled</h3>
                  <div className="mt-3 space-y-2 text-[12px]">
                    <div className="p-2 rounded-xl bg-slate-50 border flex justify-between"><span>24h before DT-1021</span><span className="font-bold">Email + SMS</span></div>
                    <div className="p-2 rounded-xl bg-slate-50 border flex justify-between"><span>2h before DT-1021</span><span className="font-bold">Push</span></div>
                    <div className="flex items-center gap-2 mt-2"><div className="w-8 h-4 rounded-full bg-[#0f172a] p-0.5 flex"><div className="w-3 h-3 rounded-full bg-[#d9f99d] ml-auto"/></div><span className="text-[11px] font-semibold">Reminders enabled</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'instructor-dash' && (
          <div className="pt-6 space-y-6">
            <div className="grid lg:grid-cols-4 gap-4">
              {[
                { label: 'Earnings this month', value: 'R8,240', sub: '+12% vs last', icon: Wallet },
                { label: 'Upcoming lessons', value: '14', sub: '3 today', icon: Calendar },
                { label: 'Pending requests', value: '3', sub: 'Need action', icon: AlertCircle },
                { label: 'Rating', value: '4.9', sub: '98% pass rate', icon: Star },
              ].map(card => (
                <div key={card.label} className="rounded-[20px] bg-white border border-slate-200 p-4 flex justify-between">
                  <div><div className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">{card.label}</div><div className="text-[22px] font-bold mt-1">{card.value}</div><div className="text-[11px] text-slate-500">{card.sub}</div></div>
                  <div className="w-9 h-9 rounded-xl bg-[#0f172a] text-[#d9f99d] grid place-items-center"><card.icon className="w-4 h-4"/></div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-[1.2fr_0.8fr] gap-6">
              <div className="rounded-[20px] bg-white border border-slate-200 p-5">
                <h3 className="font-bold">Booking requests (email simulation)</h3>
                <div className="mt-4 space-y-3">
                  {bookings.filter(b=>b.status==='pending').map(b => (
                    <div key={b.id} className="p-3 rounded-xl border border-amber-200 bg-amber-50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
                      <div className="min-w-0 flex-1"><div className="font-semibold text-[13px] [overflow-wrap:anywhere]">{b.learnerName} • {b.lessonType}</div><div className="text-[11px] text-slate-600 [overflow-wrap:anywhere]">{b.date} {b.time} • {b.pickup}</div><div className="text-[11px] mt-1 flex items-start gap-1 [overflow-wrap:anywhere]"><Mail className="w-3 h-3 mt-0.5 shrink-0"/> <span className="[overflow-wrap:anywhere]">Email sent: Booking Request {b.id} - Click to confirm</span></div></div>
                      <div className="flex gap-2 shrink-0"><button onClick={()=>confirmBooking(b.id)} className="px-4 py-2 rounded-full bg-[#0f172a] text-white text-[11px] font-bold">Confirm</button><button onClick={()=>cancelBooking(b.id)} className="px-4 py-2 rounded-full border bg-white text-[11px]">Decline</button></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-[20px] bg-[#0f172a] text-white p-5">
                  <h3 className="font-bold">Subscription: Pro R399/mo</h3>
                  <p className="text-[12px] text-slate-300 mt-2">20 leads included • 14 used this month • Elite R699 unlimited</p>
                  <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-[#d9f99d]" style={{ width: '70%' }}/></div>
                  <button className="mt-4 w-full py-2.5 rounded-full bg-[#d9f99d] text-[#0f172a] font-bold text-[12px]">Manage subscription</button>
                </div>
                <div className="rounded-[20px] bg-white border border-slate-200 p-5">
                  <h3 className="font-bold text-[14px] flex items-center gap-2"><Clock className="w-4 h-4"/> Availability</h3>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                    {['Mon 08-17','Tue 08-17','Wed 08-15','Thu 08-17','Fri 08-16','Sat 08-13'].map(d => <div key={d} className="p-2 rounded-xl bg-slate-50 border text-center font-medium">{d}</div>)}
                  </div>
                  <button className="mt-3 w-full py-2 rounded-full border text-[12px] font-semibold">Edit working hours</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'calendar' && (
          <div className="pt-6">
            <h1 className="display text-[32px] font-bold">Week View</h1>
            <div className="mt-6 rounded-[20px] bg-white border border-slate-200 p-4 overflow-x-auto">
              <div className="min-w-[720px] grid grid-cols-8 gap-px bg-slate-200">
                <div className="bg-white p-2 text-[11px] font-bold">Time</div>
                {['Mon 19','Tue 20','Wed 21','Thu 22','Fri 23','Sat 24','Sun 25'].map(d => <div key={d} className="bg-slate-50 p-2 text-[12px] font-bold text-center">{d}</div>)}
                {['08:00','09:00','10:00','11:00','13:00','14:00','15:00'].map(t => (
                  <React.Fragment key={t}>
                    <div className="bg-white p-2 text-[11px]">{t}</div>
                    {Array.from({ length: 7 }).map((_, i) => {
                      const hasBooking = bookings.find(b => b.time===t);
                      return <div key={i} className={`bg-white p-1 h-[56px] ${hasBooking ? 'bg-[#d9f99d]/40' : ''}`}>{hasBooking && <div className="text-[10px] p-1 rounded bg-[#0f172a] text-white font-bold">{hasBooking.lessonType}</div>}</div>
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PROFILE */}
        {view === 'profile' && (
          <div className="pt-6 max-w-[720px] mx-auto space-y-6">
            <h1 className="display text-[32px] font-bold">Profile & Security</h1>
            <div className="rounded-[20px] bg-white border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#0f172a] text-[#d9f99d] grid place-items-center font-bold text-[18px]">{currentUser?.name?.split(' ').map((n:string)=>n[0]).join('').slice(0,2) || 'GU'}</div>
                  <div><div className="font-bold">{currentUser?.name || 'Guest User'}</div><div className="text-[12px] text-slate-500">{currentUser?.email || 'guest@drivethru.co.za'} • {role}</div></div>
                </div>
                <button onClick={()=>setProfileEdit(!profileEdit)} className="px-3 py-2 rounded-full bg-slate-100 text-[12px] font-semibold flex items-center gap-1"><Settings className="w-4 h-4"/>{profileEdit ? 'Cancel' : 'Edit'}</button>
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-4">
                <div><label className="text-[11px] font-bold text-slate-600 uppercase">Full Name</label><input disabled={!profileEdit} defaultValue={currentUser?.name} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px] disabled:bg-slate-50"/></div>
                <div><label className="text-[11px] font-bold text-slate-600 uppercase flex items-center gap-1">ID Number <Shield className="w-3 h-3 text-emerald-600"/> POPIA 256-bit</label><div className="mt-1 flex"><input type={showId ? 'text' : 'password'} disabled={!profileEdit} defaultValue="9805125800084" className="flex-1 px-3 py-2.5 rounded-l-xl border border-slate-200 text-[13px] disabled:bg-slate-50"/><button onClick={()=>setShowId(!showId)} className="px-3 border-y border-r rounded-r-xl bg-slate-50">{showId ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}</button></div><div className="text-[10px] text-slate-500 mt-1">Encrypted at rest. Editable only after re-auth.</div></div>
                <div><label className="text-[11px] font-bold text-slate-600 uppercase">Phone</label><input disabled={!profileEdit} defaultValue={currentUser?.phone || '082 555 0199'} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px] disabled:bg-slate-50"/></div>
                <div><label className="text-[11px] font-bold text-slate-600 uppercase">Email</label><input disabled={!profileEdit} defaultValue={currentUser?.email} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px] disabled:bg-slate-50"/></div>
                <div><label className="text-[11px] font-bold text-slate-600 uppercase">Address</label><input disabled={!profileEdit} defaultValue="12 Aster Street, Mitchells Plain" className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px] disabled:bg-slate-50"/></div>
                <div><label className="text-[11px] font-bold text-slate-600 uppercase">Preferred Language</label><select disabled={!profileEdit} defaultValue="English" className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px] disabled:bg-slate-50"><option>English</option><option>Afrikaans</option><option>Xhosa</option></select></div>
                <div><label className="text-[11px] font-bold text-slate-600 uppercase">License Status</label><input disabled={!profileEdit} defaultValue={currentUser?.licenseStatus || 'Learner License - Code B'} className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px] disabled:bg-slate-50"/></div>
                <div><label className="text-[11px] font-bold text-slate-600 uppercase">Learner License</label><div className="mt-1 flex items-center gap-2"><span className="px-2.5 py-2 rounded-xl bg-[#d9f99d] text-[12px] font-bold">Valid until 2027-05-12</span><span className="text-[11px] text-slate-500">Cannot renew - must pass driver test</span></div></div>
              </div>

              {profileEdit && <button onClick={()=>{ setProfileEdit(false); setToast('Profile updated - POPIA encrypted'); }} className="mt-6 w-full py-3 rounded-full bg-[#0f172a] text-white font-bold text-[14px]">Save changes</button>}

              <div className="mt-6 p-3 rounded-xl bg-slate-50 border flex gap-2 text-[11px] text-slate-600"><ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0"/><span><strong>POPIA compliant - 256-bit encrypted.</strong> Your ID and personal info is encrypted, never shared with instructors until booking confirmed. You can request data deletion per POPIA s24.</span></div>
            </div>
          </div>
        )}
      </main>

      <BottomNav />

      {/* AUTH MODAL */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-md overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="w-full max-w-[520px] bg-white rounded-[28px] shadow-2xl overflow-hidden">
              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-xl bg-[#0f172a] text-[#d9f99d] grid place-items-center font-black">D</div><span className="font-bold display">DriveThru</span></div>
                  <button onClick={()=>setShowAuthModal(false)} className="w-8 h-8 grid place-items-center rounded-full bg-slate-100"><X className="w-4 h-4"/></button>
                </div>

                <div className="mt-6 flex gap-2 p-1 rounded-full bg-slate-100 w-fit">
                  <button onClick={()=>setAuthMode('login')} className={`px-4 py-2 rounded-full text-[13px] font-bold ${authMode==='login' ? 'bg-[#0f172a] text-white' : 'text-slate-600'}`}>Log in</button>
                  <button onClick={()=>setAuthMode('register')} className={`px-4 py-2 rounded-full text-[13px] font-bold ${authMode==='register' ? 'bg-[#0f172a] text-white' : 'text-slate-600'}`}>Register</button>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-2">
                  {[
                    { id: 'learner', title: 'Learner', desc: 'Study & book lessons' },
                    { id: 'instructor', title: 'Instructor', desc: 'Get leads & manage' },
                  ].map(r => (
                    <button key={r.id} onClick={()=>setAuthRole(r.id as Role)} className={`text-left p-3 rounded-2xl border text-[13px] ${authRole===r.id ? 'bg-[#0f172a] text-white border-[#0f172a]' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="font-bold">{r.title}</div><div className={`text-[11px] mt-1 ${authRole===r.id ? 'text-slate-300' : 'text-slate-500'}`}>{r.desc}</div>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAuth} className="mt-6 space-y-4">
                  {authMode==='register' && (
                    <>
                      <div><label className="text-[11px] font-bold uppercase text-slate-600">Full Name</label><input required placeholder="Aisha Daniels" className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px] focus:outline-none focus:ring-2 focus:ring-[#0f172a]"/></div>
                      <div><label className="text-[11px] font-bold uppercase text-slate-600 flex items-center gap-1">ID Number <span className="px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[9px]">256-bit encrypted</span></label><div className="mt-1 flex"><input required type={showId ? 'text' : 'password'} placeholder="980512 5800 084" className="flex-1 px-3 py-2.5 rounded-l-xl border border-slate-200 text-[13px]"/><button type="button" onClick={()=>setShowId(!showId)} className="px-3 border-y border-r rounded-r-xl bg-slate-50">{showId ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}</button></div></div>
                      <div className="grid grid-cols-2 gap-3"><div><label className="text-[11px] font-bold uppercase text-slate-600">Phone</label><input required placeholder="082 555 0199" className="mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px]"/></div><div><label className="text-[11px] font-bold uppercase text-slate-600">Language</label><select className="mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px]"><option>English</option><option>Afrikaans</option><option>Xhosa</option></select></div></div>
                      {authRole==='instructor' ? (
                        <>
                          <div className="grid grid-cols-2 gap-3"><div><label className="text-[11px] font-bold uppercase">License Code</label><select className="mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px]"><option>EC</option><option>EB</option><option>C1</option><option>B</option></select></div><div><label className="text-[11px] font-bold uppercase">PrDP</label><input required placeholder="Yes - Valid" className="mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px]"/></div></div>
                          <div className="grid grid-cols-2 gap-3"><div><label className="text-[11px] font-bold uppercase">Experience</label><input placeholder="8 years" className="mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px]"/></div><div><label className="text-[11px] font-bold uppercase">Hourly Rate R</label><input type="number" placeholder="250" className="mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px]"/></div></div>
                          <div><label className="text-[11px] font-bold uppercase">Subscription</label><div className="mt-2 grid grid-cols-3 gap-2">{[
                            { name: 'Starter', price: 'R199/mo', leads: '5 leads' },
                            { name: 'Pro', price: 'R399/mo', leads: '20 leads' },
                            { name: 'Elite', price: 'R699/mo', leads: 'Unlimited' },
                          ].map(p => <div key={p.name} className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-center"><div className="font-bold text-[12px]">{p.name}</div><div className="text-[11px] font-bold">{p.price}</div><div className="text-[10px] text-slate-500">{p.leads}</div></div>)}</div></div>
                        </>
                      ) : (
                        <div><label className="text-[11px] font-bold uppercase">Learner License Status</label><select className="mt-1 w-full px-3 py-2.5 rounded-xl border text-[13px]"><option>None yet</option><option>Learner - Code B</option><option>Learner - Code EC</option></select></div>
                      )}
                    </>
                  )}
                  <div><label className="text-[11px] font-bold uppercase text-slate-600">Email</label><input required type="email" placeholder="you@example.co.za" className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px]"/></div>
                  <div><label className="text-[11px] font-bold uppercase text-slate-600">Password</label><input required type="password" placeholder="••••••••" className="mt-1 w-full px-3 py-2.5 rounded-xl border border-slate-200 text-[13px]"/></div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500"><ShieldCheck className="w-4 h-4 text-emerald-600"/><span>POPIA compliant - 256-bit encrypted. Data editable after re-auth.</span></div>
                  <button type="submit" className="w-full py-3.5 rounded-full bg-[#0f172a] text-white font-bold text-[14px] flex items-center justify-center gap-2">{authMode==='login' ? 'Log in' : 'Create account'} <ArrowRight className="w-4 h-4"/></button>
                  <div className="text-center text-[11px] text-slate-500">By continuing you agree to POPIA processing for DLTC booking purposes only.</div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EMAIL MODAL */}
      {emailModal && (
        <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm overflow-y-auto pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="w-full max-w-[460px] bg-white rounded-[24px] p-6 shadow-2xl">
              <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-[#0f172a] text-white grid place-items-center"><Mail className="w-5 h-5"/></div><div><div className="font-bold">Email sent to instructor</div><div className="text-[12px] text-slate-500">Simulated via DriveThru mailer</div></div></div>
              <div className="mt-4 rounded-xl border bg-slate-50 p-3 text-[12px] font-mono leading-relaxed">
                <div>To: {MOCK_INSTRUCTORS.find(i=>i.id===emailModal.instructorId)?.name} &lt;instructor@drivethru.co.za&gt;</div>
                <div>Subject: Booking Request #{emailModal.id} - {emailModal.lessonType}</div>
                <div className="mt-2">Learner: {emailModal.learnerName}</div>
                <div>Date: {emailModal.date} {emailModal.time} ({emailModal.duration})</div>
                <div>Pickup: {emailModal.pickup}</div>
                <div className="mt-2 text-[11px]">Click confirm to accept. Learner gets confirmation + 24h reminder scheduled.</div>
              </div>
              <div className="mt-4 flex gap-2"><button onClick={()=>confirmBooking(emailModal.id)} className="flex-1 py-3 rounded-full bg-[#0f172a] text-white font-bold text-[13px] flex items-center justify-center gap-2"><CheckCircle2 className="w-4 h-4"/> Confirm booking</button><button onClick={()=>setEmailModal(null)} className="px-4 py-3 rounded-full border font-semibold text-[13px]">Close</button></div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-[84px] lg:bottom-6 left-1/2 -translate-x-1/2 z-[70] px-4 py-2.5 rounded-full bg-[#0f172a] text-white text-[13px] font-semibold shadow-xl flex items-center gap-2 max-w-[90vw]">
          <Check className="w-4 h-4 text-[#d9f99d]"/><span className="truncate">{toast}</span>
        </div>
      )}

      {/* FOOTER for desktop */}
      <footer className="hidden lg:block border-t border-slate-200 mt-12 py-8 text-[12px] text-slate-500">
        <div className="max-w-[1280px] mx-auto px-6 flex justify-between">
          <div>© 2025 DriveThru Pty Ltd • POPIA compliant • 256-bit encrypted • Cape Town, SA</div>
          <div className="flex gap-4"><span>PayFast</span><span>Ozow</span><span>NaTIS aligned</span></div>
        </div>
      </footer>
    </div>
  );
}
