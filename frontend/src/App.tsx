import { useEffect, useMemo, useState, useRef } from 'react';

type Candidate = {
  id: number;
  name: string;
  email: string;
  phone: string;
  university: string;
  role: string;
  resume_url: string;
  resume: string | null;
  status: string;
  created_at: string;
};

type Stats = {
  total: number;
  applied: number;
  shortlisted: number;
  selected: number;
  rejected: number;
};

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  university: '',
  role: 'Full Stack Developer Intern',
  resume_url: ''
};

export default function App() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    applied: 0,
    shortlisted: 0,
    selected: 0,
    rejected: 0
  });

  const [form, setForm] = useState(emptyForm);
  const [resume, setResume] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadData() {
    try {
      const [candidateRes, statsRes] = await Promise.all([
        fetch(`${API}/candidates/`),
        fetch(`${API}/dashboard/`)
      ]);

      if (!candidateRes.ok || !statsRes.ok)
        throw new Error('Could not load data');

      setCandidates(await candidateRes.json());
      setStats(await statsRes.json());
    } catch {
      setMessage(
        'Cannot connect to backend. Start Django on port 8000 and refresh.'
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function addCandidate(e: React.FormEvent) {
    e.preventDefault();
    setMessage('');

    if (resume) {
      if (!resume.name.toLowerCase().endsWith('.pdf')) {
        setMessage('Only PDF resumes are allowed.');
        return;
      }

      if (resume.size > 5 * 1024 * 1024) {
        setMessage('Resume size must not exceed 5 MB.');
        return;
      }
    }

    setSubmitting(true);

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      if (resume) {
        formData.append('resume', resume);
      }

      const res = await fetch(`${API}/candidates/`, {
        method: 'POST',
        body: formData
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.resume?.[0] ||
          data.email?.[0] ||
          data.detail ||
          'Please check the entered details.'
        );
      }

      setForm(emptyForm);
      setResume(null);

      if (fileInput.current) {
        fileInput.current.value = '';
      }

      setMessage('Candidate registered successfully!');
      await loadData();

    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : 'Something went wrong.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function changeStatus(id: number, status: string) {
    try {
      const res = await fetch(`${API}/candidates/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (res.ok) {
        await loadData();
      } else {
        setMessage('Unable to update candidate status.');
      }
    } catch {
      setMessage('Cannot connect to backend.');
    }
  }

  async function deleteCandidate(id: number) {
    if (!window.confirm('Delete this candidate record?'))
      return;

    try {
      const res = await fetch(`${API}/candidates/${id}/`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setMessage('Candidate deleted.');
        await loadData();
      } else {
        setMessage('Unable to delete candidate.');
      }
    } catch {
      setMessage('Cannot connect to backend.');
    }
  }

  const filtered = useMemo(
    () => candidates.filter(c =>
      `${c.name} ${c.email} ${c.university} ${c.role}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ),
    [candidates, search]
  );

  return (
    <div className="app">

      <aside className="sidebar">

        <div className="brand">
          <span className="brand-mark">H</span>
          <span>HireNest</span>
        </div>

        <div className="nav active"
          onClick={() => window.scrollTo({
            top: 0,
            behavior: 'smooth'
          })}>
          ▦ &nbsp; Overview
        </div>

        <div className="nav"
          onClick={() =>
            document.getElementById('candidates')
              ?.scrollIntoView({ behavior: 'smooth' })
          }>
          ♙ &nbsp; Candidates
        </div>

        <div className="nav"
          onClick={() =>
            document.getElementById('applications')
              ?.scrollIntoView({ behavior: 'smooth' })
          }>
          ▤ &nbsp; Applications
        </div>

        <div className="sidebar-note">
          <b>Recruitment Portal</b>
          <p>Manage student applications in one place.</p>
        </div>

        <div className="profile">
          <div className="avatar">HR</div>
          <div>
            <b>Hiring Team</b>
            <small>Administrator</small>
          </div>
        </div>

      </aside>

      <main className="main">

        <header>
          <div>
            <div className="eyebrow">HireNest / WORKSPACE</div>
            <h1>Recruitment overview</h1>
            <p className="muted">
              Track student applications and manage your candidate pipeline.
            </p>
          </div>

          <div className="date-pill">
            ● &nbsp; Recruitment dashboard
          </div>
        </header>

        {message && (
          <div className="message" role="status">
            {message}
            <button onClick={() => setMessage('')}>×</button>
          </div>
        )}

        <section className="stats">
          <Stat label="Total candidates" value={stats.total} icon="♙" />
          <Stat label="Applied" value={stats.applied} icon="◷" />
          <Stat label="Shortlisted" value={stats.shortlisted} icon="✓" />
          <Stat label="Selected" value={stats.selected} icon="★" />
        </section>

        <section className="content-grid">

          <div className="panel form-panel">

            <div className="panel-heading">
              <div>
                <h2>Register a candidate</h2>
                <p>Add a student to the recruitment pipeline.</p>
              </div>
              <span className="plus">＋</span>
            </div>

            <form onSubmit={addCandidate}>

              <label>
                Full name
                <input
                  required
                  value={form.name}
                  onChange={e =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="e.g. Aditi Sharma"
                />
              </label>

              <label>
                Email address
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={e =>
                    setForm({ ...form, email: e.target.value })
                  }
                  placeholder="student@example.com"
                />
              </label>

              <label>
                Phone number
                <input
                  value={form.phone}
                  onChange={e =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  placeholder="+91 98765 43210"
                />
              </label>

              <label>
                University / College
                <input
                  required
                  value={form.university}
                  onChange={e =>
                    setForm({ ...form, university: e.target.value })
                  }
                  placeholder="Enter institution name"
                />
              </label>

              <label>
                Applying for
                <input
                  required
                  value={form.role}
                  onChange={e =>
                    setForm({ ...form, role: e.target.value })
                  }
                />
              </label>

              <label>
                Upload resume
                <span className="optional"> (optional)</span>

                <input
                  ref={fileInput}
                  className="file-input"
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={e =>
                    setResume(e.target.files?.[0] || null)
                  }
                />

                <small className="file-hint">
                  PDF only · Maximum 5 MB
                </small>
              </label>

              <button
                className="primary"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Registering...' : 'Add candidate'}
                <span>→</span>
              </button>

            </form>
          </div>

          <div id="applications" className="panel pipeline-panel">

            <div className="panel-heading">
              <div>
                <h2>Candidate pipeline</h2>
                <p>Current application status breakdown.</p>
              </div>
              <span className="pipeline-icon">⌁</span>
            </div>

            <div className="pipeline-row">
              <div><span className="dot gray"></span>Applied</div>
              <b>{stats.applied}</b>
            </div>

            <div className="bar">
              <i style={{
                width: `${stats.total ? stats.applied / stats.total * 100 : 0}%`
              }} />
            </div>

            <div className="pipeline-row">
              <div><span className="dot purple"></span>Shortlisted</div>
              <b>{stats.shortlisted}</b>
            </div>

            <div className="bar">
              <i className="purple-bar" style={{
                width: `${stats.total ? stats.shortlisted / stats.total * 100 : 0}%`
              }} />
            </div>

            <div className="pipeline-row">
              <div><span className="dot green"></span>Selected</div>
              <b>{stats.selected}</b>
            </div>

            <div className="bar">
              <i className="green-bar" style={{
                width: `${stats.total ? stats.selected / stats.total * 100 : 0}%`
              }} />
            </div>

            <div className="pipeline-row">
              <div><span className="dot red"></span>Rejected</div>
              <b>{stats.rejected}</b>
            </div>

            <div className="bar">
              <i className="red-bar" style={{
                width: `${stats.total ? stats.rejected / stats.total * 100 : 0}%`
              }} />
            </div>

            <div className="tip">
              <b>Quick tip</b>
              <p>
                Keep candidate statuses updated to maintain an accurate hiring pipeline.
              </p>
            </div>

          </div>

        </section>

        <section id="candidates" className="panel table-panel">

          <div className="table-top">
            <div>
              <h2>All candidates</h2>
              <p>View and manage registered students.</p>
            </div>

            <input
              className="search"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="⌕ Search candidates..."
            />
          </div>

          {loading ? (
            <p className="empty">Loading candidates...</p>
          ) : (
            <div className="table-wrap">

              <table>
                <thead>
                  <tr>
                    <th>CANDIDATE</th>
                    <th>UNIVERSITY</th>
                    <th>ROLE</th>
                    <th>RESUME</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>

                  {filtered.map(c => (
                    <tr key={c.id}>

                      <td>
                        <b>{c.name}</b>
                        <small>{c.email}</small>
                      </td>

                      <td>{c.university}</td>
                      <td>{c.role}</td>

                      <td>
                        {c.resume || c.resume_url ? (
                          <a
                            className="resume-link"
                            href={c.resume || c.resume_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            View resume
                          </a>
                        ) : (
                          <span className="optional">Not uploaded</span>
                        )}
                      </td>

                      <td>
                        <select
                          className={`status ${c.status.toLowerCase()}`}
                          value={c.status}
                          onChange={e =>
                            changeStatus(c.id, e.target.value)
                          }
                        >
                          <option>Applied</option>
                          <option>Shortlisted</option>
                          <option>Selected</option>
                          <option>Rejected</option>
                        </select>
                      </td>

                      <td>
                        <button
                          className="delete"
                          onClick={() => deleteCandidate(c.id)}
                          title="Delete candidate"
                        >
                          ×
                        </button>
                      </td>

                    </tr>
                  ))}

                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={6} className="empty">
                        No candidates found. Register the first candidate above.
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>

            </div>
          )}

        </section>

        <footer>
          HireNest Recruitment Portal
          <span>
            Full-stack portfolio project · Built with React + Django
          </span>
        </footer>

      </main>
    </div>
  );
}

function Stat({ label, value, icon }: {
  label: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <i>{icon}</i>
      </div>
      <strong>{value}</strong>
      <small>Updated from candidate records</small>
    </div>
  );
}