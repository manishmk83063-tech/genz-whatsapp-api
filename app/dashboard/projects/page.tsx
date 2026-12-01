'use client';

import { FormEvent, useEffect, useState } from 'react';

type Project = {
  id: string;
  name: string;
  category: string | null;
  location: string | null;
  status: string;
  created_at: string;
  media_url?: string | null;
};

export default function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('draft');
  const [image, setImage] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    fetch('/api/projects')
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not load projects.');
        setItems(data.projects ?? []);
      })
      .catch(error => setError(error instanceof Error ? error.message : 'Could not load projects.'));
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');

    try {
      const form = new FormData();
      form.set('name', name);
      form.set('category', category);
      form.set('location', location);
      form.set('description', description);
      form.set('status', status);
      if (image) form.set('image', image);

      const response = await fetch('/api/projects', { method: 'POST', body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save project.');

      setItems(previous => [data.project, ...previous]);
      setName('');
      setCategory('');
      setLocation('');
      setDescription('');
      setStatus('draft');
      setImage(null);
      setNotice('Project saved.');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save project.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="dashhead">
        <div>
          <h1>My Projects</h1>
          <div className="muted">Create and manage projects, properties or business offers.</div>
        </div>
        <span className="pill">{items.length} PROJECTS</span>
      </div>

      <section className="panel">
        <h3>Add a project</h3>
        <form className="campaignform" onSubmit={submit}>
          <div className="formrow">
            <label>Project name</label>
            <input required value={name} onChange={event => setName(event.target.value)} placeholder="Summer launch" />
          </div>
          <div className="formrow">
            <label>Category</label>
            <input value={category} onChange={event => setCategory(event.target.value)} placeholder="Real estate, coaching, clinic, shop" />
          </div>
          <div className="formrow">
            <label>Location</label>
            <input value={location} onChange={event => setLocation(event.target.value)} placeholder="City or area" />
          </div>
          <div className="formrow">
            <label>Status</label>
            <select value={status} onChange={event => setStatus(event.target.value)}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div className="formrow" style={{ gridColumn: '1/-1' }}>
            <label>Description</label>
            <textarea rows={4} value={description} onChange={event => setDescription(event.target.value)} placeholder="Describe this project, offer or service." />
          </div>
          <div className="formrow" style={{ gridColumn: '1/-1' }}>
            <label>Project image (JPG, PNG or WebP, max 10 MB)</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => setImage(event.target.files?.[0] ?? null)} />
          </div>
          <button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save project'}</button>
        </form>
        {error && <p className="error">{error}</p>}
        {notice && <p className="successline">{notice}</p>}
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h3>Project list</h3>
        {items.length === 0 ? (
          <div className="empty">No projects yet. Add your first project above.</div>
        ) : (
          <div className="tablewrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {items.map(project => (
                  <tr key={project.id}>
                    <td>
                      {project.media_url
                        ? <img src={project.media_url} alt={project.name} style={{ width: 64, height: 48, objectFit: 'cover', borderRadius: 8 }} />
                        : '—'}
                    </td>
                    <td>{project.name}</td>
                    <td>{project.category || '—'}</td>
                    <td>{project.location || '—'}</td>
                    <td><span className="pill">{project.status}</span></td>
                    <td>{new Date(project.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
