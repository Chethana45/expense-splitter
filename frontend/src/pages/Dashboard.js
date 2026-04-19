import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createGroup, fetchGroups } from '../api/api';
import Navbar from '../components/Navbar';

const Dashboard = () => {
  const [groups, setGroups] = useState([]);
  const [name, setName] = useState('');
  const [memberEmails, setMemberEmails] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadGroups = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchGroups();
      setGroups(response.data.groups || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load groups');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const handleCreateGroup = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    const emails = memberEmails
      .split(',')
      .map((email) => email.trim())
      .filter(Boolean);

    try {
      await createGroup({ name, memberEmails: emails });
      setName('');
      setMemberEmails('');
      await loadGroups();
    } catch (err) {
      const missing = err.response?.data?.missingEmails;
      if (Array.isArray(missing) && missing.length > 0) {
        setError(`These emails are not registered: ${missing.join(', ')}`);
      } else {
        setError(err.response?.data?.message || 'Failed to create group');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrap">
      <Navbar />

      <main className="content-grid">
        <section className="panel">
          <h2>Create Group</h2>
          <form className="form-stack" onSubmit={handleCreateGroup}>
            <input
              type="text"
              placeholder="Group name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <textarea
              rows={3}
              placeholder="Member emails, comma separated"
              value={memberEmails}
              onChange={(event) => setMemberEmails(event.target.value)}
            />
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Group'}
            </button>
            {error && <div className="error">{error}</div>}
          </form>
        </section>

        <section className="panel">
          <h2>Your Groups</h2>
          {loading ? <p>Loading groups...</p> : null}
          {!loading && groups.length === 0 ? <p>No groups yet.</p> : null}
          <div className="list">
            {groups.map((group) => (
              <Link key={group._id} to={`/group/${group._id}`} className="list-item">
                <strong>{group.name}</strong>
                <span>{group.members.length} members</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
