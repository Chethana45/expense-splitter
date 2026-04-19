import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { addExpense, fetchGroupExpenses } from '../api/api';
import Navbar from '../components/Navbar';

const GroupPage = () => {
  const { id } = useParams();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const membersById = useMemo(() => {
    const map = {};
    (group?.members || []).forEach((member) => {
      map[member._id] = member;
    });
    return map;
  }, [group]);

  const formatMember = (userId) => membersById[userId]?.name || 'Unknown';

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetchGroupExpenses(id);
      setGroup(response.data.group);
      setExpenses(response.data.expenses || []);
      setSettlements(response.data.settlements || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load group data');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAddExpense = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await addExpense({
        groupId: id,
        description,
        amount: Number(amount),
      });
      setDescription('');
      setAmount('');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add expense');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrap">
      <Navbar />
      <main className="content-grid single">
        <section className="panel">
          <Link to="/dashboard" className="link-back">
            Back to dashboard
          </Link>

          {loading && <p>Loading group...</p>}
          {!loading && group && <h2>{group.name}</h2>}

          {group ? (
            <div className="members">
              {group.members.map((member) => (
                <span key={member._id} className="badge">
                  {member.name}
                </span>
              ))}
            </div>
          ) : null}

          <form className="form-stack" onSubmit={handleAddExpense}>
            <input
              type="text"
              placeholder="Expense description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              required
            />
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
            <button className="btn" type="submit" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Expense'}
            </button>
          </form>

          {error && <div className="error">{error}</div>}
        </section>

        <section className="panel">
          <h3>Expenses</h3>
          {expenses.length === 0 ? <p>No expenses yet.</p> : null}
          <div className="list">
            {expenses.map((expense) => (
              <article key={expense._id} className="list-item expense-item">
                <div>
                  <strong>{expense.description}</strong>
                  <p>Paid by {expense.paidBy?.name}</p>
                </div>
                <span>${Number(expense.amount).toFixed(2)}</span>
              </article>
            ))}
          </div>
        </section>

        <section className="panel">
          <h3>Settlements</h3>
          {settlements.length === 0 ? <p>All settled up.</p> : null}
          <div className="list">
            {settlements.map((txn, index) => (
              <article key={`${txn.from}-${txn.to}-${index}`} className="list-item expense-item">
                <span>
                  {formatMember(txn.from)} pays {formatMember(txn.to)}
                </span>
                <strong>${Number(txn.amount).toFixed(2)}</strong>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default GroupPage;
