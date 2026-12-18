import { useEffect, useMemo, useState } from "react";
import {
  BookOpen, Search, Menu, X, GraduationCap, Video, Image as ImageIcon,
  ShieldCheck, LogIn, LogOut, Plus, Upload, Trash2, ExternalLink, BookMarked
} from "lucide-react";
import { supabase, supabaseReady } from "./lib/supabase";

const demoCourses = [
  { id: "demo-1", title: "Computer Fundamentals", category: "Computer Science", description: "Start with the basics of computers, hardware, software and operating systems.", media_url: "", media_type: "none" },
  { id: "demo-2", title: "Mathematics: Algebra", category: "Mathematics", description: "Understand variables, expressions and simple equations with clear examples.", media_url: "", media_type: "none" },
  { id: "demo-3", title: "English Grammar", category: "English", description: "Build confidence with parts of speech, tenses and sentence structure.", media_url: "", media_type: "none" }
];

export default function App() {
  const [courses, setCourses] = useState(demoCourses);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [form, setForm] = useState({ title: "", category: "", description: "" });
  const [uploadFile, setUploadFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadCourses() {
    if (!supabaseReady) return;
    const { data, error } = await supabase.from("courses").select("*").order("created_at", { ascending: false });
    if (!error && data) setCourses(data);
  }

  async function checkAdmin(user) {
    if (!user || !supabaseReady) { setIsAdmin(false); return; }
    const { data } = await supabase.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
    setIsAdmin(Boolean(data));
  }

  useEffect(() => {
    if (!supabaseReady) return;
    loadCourses();
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      checkAdmin(data.session?.user);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      checkAdmin(nextSession?.user);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const categories = useMemo(() => ["All", ...new Set(courses.map(c => c.category).filter(Boolean))], [courses]);
  const filtered = courses.filter(c => {
    const text = `${c.title} ${c.category} ${c.description}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (category === "All" || c.category === category);
  });

  async function signIn(e) {
    e.preventDefault();
    setAuthMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setAuthMessage(error ? error.message : "Signed in. Checking administrator access…");
  }

  async function signOut() {
    await supabase.auth.signOut();
    setIsAdmin(false);
    setAuthMessage("You have signed out.");
  }

  async function addCourse(e) {
    e.preventDefault();
    if (!isAdmin) return;
    if (!form.title.trim() || !form.category.trim()) {
      setNotice("Please enter a title and category."); return;
    }
    setSaving(true); setNotice("");
    try {
      let mediaUrl = "";
      let mediaType = "none";
      if (uploadFile) {
        const safeName = `${Date.now()}-${uploadFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
        const { error: uploadError } = await supabase.storage.from("educational-media").upload(safeName, uploadFile);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from("educational-media").getPublicUrl(safeName);
        mediaUrl = data.publicUrl;
        mediaType = uploadFile.type.startsWith("video/") ? "video" : "image";
      }
      const { error } = await supabase.from("courses").insert({
        title: form.title.trim(), category: form.category.trim(),
        description: form.description.trim(), media_url: mediaUrl, media_type: mediaType
      });
      if (error) throw error;
      setForm({ title: "", category: "", description: "" });
      setUploadFile(null);
      e.target.reset();
      setNotice("Study material published successfully.");
      await loadCourses();
    } catch (err) {
      setNotice(err.message || "Something went wrong.");
    } finally { setSaving(false); }
  }

  async function deleteCourse(course) {
    if (!isAdmin || !window.confirm(`Delete "${course.title}"?`)) return;
    const { error } = await supabase.from("courses").delete().eq("id", course.id);
    setNotice(error ? error.message : "Material deleted.");
    if (!error) loadCourses();
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="LearnHub home">
          <span className="brand-icon"><GraduationCap size={25} /></span>
          <span>Learn<span className="brand-accent">Hub</span><small>LEARN. GROW. SUCCEED.</small></span>
        </a>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#library" onClick={() => setMenuOpen(false)}>Study Library</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <button className="nav-admin" onClick={() => { setAdminOpen(!adminOpen); setMenuOpen(false); }}>
            <ShieldCheck size={17} /> Admin
          </button>
        </nav>
        <button className="mobile-menu" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow"><BookMarked size={15} /> YOUR LEARNING JOURNEY STARTS HERE</span>
            <h1>Learn more.<br /><span>Achieve more.</span></h1>
            <p>Explore useful study materials, lessons and learning resources — all in one place.</p>
            <a className="primary-btn" href="#library">Explore study library <BookOpen size={18} /></a>
            <div className="hero-stats">
              <div><strong>{courses.length}+</strong><span>Learning resources</span></div>
              <div><strong>{Math.max(categories.length - 1, 0)}+</strong><span>Subject categories</span></div>
            </div>
          </div>
          <div className="hero-art">
            <div className="art-circle"></div>
            <div className="book-stack"><BookOpen size={105} strokeWidth={1.1} /></div>
            <div className="floating-card card-one"><Video size={19} /><span>Video lessons</span></div>
            <div className="floating-card card-two"><ImageIcon size={19} /><span>Study materials</span></div>
            <div className="floating-card card-three"><GraduationCap size={20} /><span>Keep growing</span></div>
          </div>
        </section>

        {adminOpen && <section className="admin-panel" id="admin">
          <div className="section-heading">
            <span className="eyebrow">WEBSITE MANAGEMENT</span>
            <h2>Admin panel</h2>
            <p>Sign in with your authorized administrator account to publish learning resources.</p>
          </div>
          {!supabaseReady ? <div className="setup-warning">Connect your Supabase project first. Follow the SETUP instructions in the included README file.</div> :
            !session ? <form className="login-form" onSubmit={signIn}>
              <label>Email address<input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" /></label>
              <label>Password<input type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" /></label>
              <button className="primary-btn" type="submit"><LogIn size={17} /> Sign in</button>
              {authMessage && <p className="notice">{authMessage}</p>}
              <p className="form-hint">Admin accounts are created in the Supabase dashboard. Public sign-up is not enabled here.</p>
            </form> :
            !isAdmin ? <div className="setup-warning">This account is signed in but is not listed as an administrator. Add its user ID to the admins table in Supabase.</div> :
            <div className="admin-workspace">
              <div className="admin-topline"><strong>Signed in as {session.user.email}</strong><button className="text-btn" onClick={signOut}><LogOut size={16} /> Sign out</button></div>
              <form className="upload-form" onSubmit={addCourse}>
                <h3><Plus size={19} /> Add study material</h3>
                <label>Title<input required value={form.title} onChange={e => setForm({...form, title:e.target.value})} placeholder="e.g. Introduction to Computers" /></label>
                <label>Subject / category<input required value={form.category} onChange={e => setForm({...form, category:e.target.value})} placeholder="e.g. Computer Science" /></label>
                <label>Description<textarea rows="3" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Briefly describe this lesson or resource." /></label>
                <label className="file-picker"><Upload size={18} /> Choose an image or video<input type="file" accept="image/*,video/*" onChange={e => setUploadFile(e.target.files?.[0] || null)} /></label>
                {uploadFile && <p className="file-name">Selected: {uploadFile.name}</p>}
                <button className="primary-btn" type="submit" disabled={saving}>{saving ? "Publishing…" : "Publish material"} <Upload size={17} /></button>
                {notice && <p className="notice">{notice}</p>}
              </form>
            </div>}
        </section>}

        <section className="library-section" id="library">
          <div className="section-heading">
            <span className="eyebrow">DISCOVER & LEARN</span>
            <h2>Explore study library</h2>
            <p>Find learning resources by subject, topic or keyword.</p>
          </div>
          <div className="search-row">
            <div className="search-box"><Search size={20} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search courses, subjects or lessons…" aria-label="Search study materials" />{query && <button onClick={() => setQuery("")} aria-label="Clear search"><X size={17} /></button>}</div>
            <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by subject">
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="results-line">{filtered.length} learning resource{filtered.length === 1 ? "" : "s"} found</div>
          {filtered.length ? <div className="course-grid">{filtered.map(course => <article className="course-card" key={course.id}>
            <div className="course-media">
              {course.media_type === "image" && course.media_url ? <img src={course.media_url} alt={course.title} /> :
               course.media_type === "video" && course.media_url ? <video src={course.media_url} controls preload="metadata" /> :
               <div className="placeholder-art"><BookOpen size={42} /></div>}
              <span className="category-tag">{course.category}</span>
            </div>
            <div className="course-info">
              <h3>{course.title}</h3>
              <p>{course.description || "Explore this learning resource and build your knowledge."}</p>
              <div className="course-bottom">
                <span><BookOpen size={15} /> Study resource</span>
                {course.media_url && <a href={course.media_url} target="_blank" rel="noreferrer" aria-label="Open media"><ExternalLink size={16} /></a>}
                {isAdmin && !String(course.id).startsWith("demo-") && <button className="delete-btn" onClick={() => deleteCourse(course)} aria-label="Delete material"><Trash2 size={16} /></button>}
              </div>
            </div>
          </article>)}</div> : <div className="empty-state"><Search size={32} /><h3>No results found</h3><p>Try another keyword or select a different subject.</p></div>}
        </section>

        <section className="about-section" id="about">
          <div className="about-icon"><GraduationCap size={34} /></div>
          <div><span className="eyebrow">ABOUT LEARNHUB</span><h2>Learning should be simple and accessible.</h2><p>LearnHub is an education website starter project. Add your own lessons, notes, images and videos to create a helpful learning destination.</p></div>
        </section>
      </main>
      <footer><a className="footer-brand" href="#">LearnHub</a><span>© {new Date().getFullYear()} LearnHub. Keep learning, keep growing.</span></footer>
    </div>
  );
}