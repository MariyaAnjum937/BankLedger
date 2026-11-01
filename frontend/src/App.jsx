import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiRequest, formatMoney } from './api.js';

const TOKEN_KEY = 'bankledger-token';
const EMPTY_BALANCE = {};

function getErrorMessage(error) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [balances, setBalances] = useState(EMPTY_BALANCE);
  const [page, setPage] = useState('overview');
  const [authMode, setAuthMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [receipt, setReceipt] = useState(null);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [transfer, setTransfer] = useState({ fromAccount: '', toAccount: '', amount: '' });
  const [initialFunds, setInitialFunds] = useState({ toAccount: '', amount: '' });
  const [pendingKeys, setPendingKeys] = useState({ transfer: '', initialFunds: '' });

  const loadAccounts = useCallback(async (authToken = token) => {
    if (!authToken) return;
    setRefreshing(true);
    try {
      const { accounts: accountList = [] } = await apiRequest('/api/accounts', { token: authToken });
      const accountBalances = await Promise.all(
        accountList.map(async (account) => {
          const result = await apiRequest(`/api/accounts/balance/${account._id}`, { token: authToken });
          return [account._id, result.balance];
        }),
      );
      setAccounts(accountList);
      setBalances(Object.fromEntries(accountBalances));
      setTransfer((current) => ({
        ...current,
        fromAccount: accountList.some((account) => account._id === current.fromAccount)
          ? current.fromAccount
          : accountList[0]?._id || '',
      }));
      setInitialFunds((current) => ({
        ...current,
        toAccount: accountList.some((account) => account._id === current.toAccount)
          ? current.toAccount
          : accountList[0]?._id || '',
      }));
      setError('');
    } catch (loadError) {
      if (loadError.message.toLowerCase().includes('unauthorized')) {
        sessionStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      }
      setError(getErrorMessage(loadError));
    } finally {
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) loadAccounts(token);
  }, [token, loadAccounts]);

  const totalBalance = useMemo(
    () => accounts.reduce((sum, account) => sum + (Number(balances[account._id]) || 0), 0),
    [accounts, balances],
  );

  async function submitAuth(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const route = authMode === 'login' ? 'login' : 'register';
      const payload = authMode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm;
      const result = await apiRequest(`/api/auth/${route}`, { method: 'POST', body: payload });
      sessionStorage.setItem(TOKEN_KEY, result.token);
      setToken(result.token);
      setUser(result.user);
      setNotice(authMode === 'register' ? 'Your account is ready. Welcome to BankLedger.' : 'Welcome back.');
      setAuthForm({ name: '', email: '', password: '' });
    } catch (authError) {
      setError(getErrorMessage(authError));
    } finally {
      setLoading(false);
    }
  }

  async function createAccount() {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/api/accounts', { token, method: 'POST', body: {} });
      setNotice('Your new INR account has been created.');
      await loadAccounts(token);
    } catch (accountError) {
      setError(getErrorMessage(accountError));
    } finally {
      setLoading(false);
    }
  }

  async function submitTransfer(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const idempotencyKey = pendingKeys.transfer || crypto.randomUUID();
      setPendingKeys((current) => ({ ...current, transfer: idempotencyKey }));
      const result = await apiRequest('/api/transactions', {
        token,
        method: 'POST',
        body: {
          ...transfer,
          amount: Number(transfer.amount),
          idempotencyKey,
        },
      });
      setNotice(result.message || 'Transfer completed.');
      setReceipt(result.transaction || null);
      if (result.transaction?.status === 'COMPLETED' || result.message?.toLowerCase().includes('completed') || result.message?.toLowerCase().includes('already processed')) {
        setTransfer((current) => ({ ...current, toAccount: '', amount: '' }));
        setPendingKeys((current) => ({ ...current, transfer: '' }));
      }
      await loadAccounts(token);
    } catch (transferError) {
      setError(getErrorMessage(transferError));
    } finally {
      setLoading(false);
    }
  }

  async function submitInitialFunds(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      const idempotencyKey = pendingKeys.initialFunds || crypto.randomUUID();
      setPendingKeys((current) => ({ ...current, initialFunds: idempotencyKey }));
      const result = await apiRequest('/api/transactions/system/initial-funds', {
        token,
        method: 'POST',
        body: {
          ...initialFunds,
          amount: Number(initialFunds.amount),
          idempotencyKey,
        },
      });
      setReceipt(result.transaction || null);
      setNotice(result.message || 'Initial funds added.');
      setInitialFunds((current) => ({ ...current, amount: '' }));
      setPendingKeys((current) => ({ ...current, initialFunds: '' }));
      await loadAccounts(token);
    } catch (fundsError) {
      setError(getErrorMessage(fundsError));
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    try {
      await apiRequest('/api/auth/logout', { token, method: 'POST' });
    } catch (logoutError) {
      setError(getErrorMessage(logoutError));
      return;
    }
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setAccounts([]);
    setBalances(EMPTY_BALANCE);
    setReceipt(null);
    setNotice('You have been signed out.');
  }

  if (!token) {
    return (
      <main className="auth-layout">
        <section className="auth-story">
          <a className="brand brand-light" href="/" aria-label="BankLedger home">
            <span className="brand-mark">B</span> BankLedger
          </a>
          <div className="story-copy">
            <span className="eyebrow">MONEY, MADE CLEAR</span>
            <h1>A calmer way to keep your money in balance.</h1>
            <p>One clear view of your accounts, everyday balances, and transfers.</p>
            <div className="story-art" aria-hidden="true">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-card"><span>AVAILABLE BALANCE</span><strong>₹ 2,48,650.00</strong><i>● ● ● ● &nbsp; 4829</i></div>
              <div className="art-dot dot-one" /><div className="art-dot dot-two" />
            </div>
          </div>
          <span className="story-footer">Thoughtful banking, built around you.</span>
        </section>

        <section className="auth-panel">
          <div className="auth-mobile-brand"><a className="brand" href="/"><span className="brand-mark">B</span> BankLedger</a></div>
          <div className="auth-card">
            <span className="eyebrow">{authMode === 'login' ? 'YOUR FINANCES, IN FOCUS' : 'A BETTER WAY TO BANK'}</span>
            <h2>{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
            <p className="muted">{authMode === 'login' ? 'Sign in to see what’s happening with your money.' : 'Start with a clear view of your money.'}</p>
            <Alert error={error} notice={notice} />
            <form className="form-stack" onSubmit={submitAuth}>
              {authMode === 'register' && (
                <Field label="Full name">
                  <input autoComplete="name" required value={authForm.name} onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })} placeholder="Your name" />
                </Field>
              )}
              <Field label="Email address">
                <input type="email" autoComplete="email" required value={authForm.email} onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })} placeholder="you@example.com" />
              </Field>
              <Field label="Password">
                <input type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength="8" required value={authForm.password} onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })} placeholder="At least 8 characters" />
              </Field>
              <button className="button button-primary button-wide" disabled={loading}>
                {loading ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}
                <span aria-hidden="true">→</span>
              </button>
            </form>
            <p className="auth-switch">
              {authMode === 'login' ? 'New to BankLedger?' : 'Already have an account?'}
              {' '}
              <button type="button" className="text-button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}>
                {authMode === 'login' ? 'Create an account' : 'Sign in'}
              </button>
            </p>
          </div>
          <span className="auth-legal">Secure access to your personal ledger.</span>
        </section>
      </main>
    );
  }

  const activeAccount = accounts.find((account) => account._id === transfer.fromAccount);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="BankLedger home"><span className="brand-mark">B</span> BankLedger</a>
        <span className="nav-label">WORKSPACE</span>
        <nav className="main-nav" aria-label="Main navigation">
          <NavButton active={page === 'overview'} onClick={() => setPage('overview')} icon="◫">Overview</NavButton>
          <NavButton active={page === 'transfer'} onClick={() => setPage('transfer')} icon="↗">Send money</NavButton>
          <NavButton active={page === 'funds'} onClick={() => setPage('funds')} icon="＋">Initial funds</NavButton>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon">?</span><strong>Need a hand?</strong><span>Your accounts, all in one place.</span></div>
          <div className="profile">
            <div className="avatar">{(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}</div>
            <div className="profile-copy"><strong>{user?.name || 'Your account'}</strong><span>{user?.email}</span></div>
            <button type="button" className="logout-button" onClick={logout} title="Sign out" aria-label="Sign out">↪</button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div><span className="eyebrow">PERSONAL FINANCE</span><h1>{page === 'overview' ? 'Your overview' : page === 'transfer' ? 'Send money' : 'Initial funds'}</h1></div>
          <div className="topbar-right">
            <span className="secure-label"><span className="secure-dot" /> Secure session</span>
            <button type="button" className="avatar avatar-small" title={user?.email || 'Profile'}>{(user?.name || user?.email || 'U').slice(0, 1).toUpperCase()}</button>
          </div>
        </header>
        <Alert error={error} notice={notice} />

        {page === 'overview' && (
          <>
            <section className="welcome-row">
              <div><h2>Good to see you{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h2><p>Here’s what’s happening with your accounts today.</p></div>
              <button type="button" className="button button-primary" onClick={() => setPage('transfer')}><span>↗</span> New transfer</button>
            </section>
            <section className="summary-grid">
              <article className="balance-card">
                <div className="balance-card-top"><span className="eyebrow">TOTAL ACCOUNT BALANCE</span><span className="balance-icon">◒</span></div>
                <strong className="total-balance">{formatMoney(totalBalance)}</strong>
                <span className="balance-caption">{accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} · Updated just now</span>
                <div className="balance-decoration" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /><span /></div>
              </article>
              <article className="metric-card"><span className="metric-icon green">▤</span><span className="metric-label">Your accounts</span><strong>{accounts.length.toString().padStart(2, '0')}</strong><span className="metric-caption">Active accounts</span></article>
              <article className="metric-card"><span className="metric-icon lavender">↗</span><span className="metric-label">Quick actions</span><button className="metric-link" type="button" onClick={createAccount}>＋ Open an account</button><span className="metric-caption">Create a new INR account</span></article>
            </section>
            <section className="section-heading"><div><span className="eyebrow">YOUR MONEY</span><h2>Accounts</h2></div><button type="button" className="button button-quiet" onClick={() => loadAccounts(token)} disabled={refreshing}>{refreshing ? 'Refreshing…' : '↻ Refresh'}</button></section>
            {accounts.length ? (
              <div className="account-grid">
                {accounts.map((account, index) => (
                  <article className="account-card" key={account._id}>
                    <div className="account-top"><span className={`account-icon account-icon-${index % 3}`}>{index % 2 ? '◈' : '▣'}</span><span className="status-pill"><i /> {account.status}</span></div>
                    <span className="account-name">Everyday account</span>
                    <span className="account-number">•••• {account._id.slice(-4).toUpperCase()}</span>
                    <strong className="account-balance">{formatMoney(balances[account._id], account.currency)}</strong>
                    <button className="account-action" type="button" onClick={() => { setTransfer({ ...transfer, fromAccount: account._id }); setPage('transfer'); }}>Send from this account <span>→</span></button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state"><span className="empty-icon">▣</span><h3>Your first account starts here</h3><p>Create an account to see a balance and make transfers.</p><button className="button button-primary" onClick={createAccount} disabled={loading}>＋ Open an account</button></div>
            )}
            <div className="account-note"><span>ⓘ</span><span>Balances are calculated from your account ledger. Create an account and use <b>Initial funds</b> if you have system-user access.</span></div>
          </>
        )}

        {page === 'transfer' && (
          <section className="workspace-grid">
            <div className="form-card">
              <div className="card-heading"><span className="large-icon">↗</span><div><h2>Make a transfer</h2><p>Send money between BankLedger accounts.</p></div></div>
              <Alert error={error} notice={notice} />
              <form className="form-stack" onSubmit={submitTransfer}>
                <Field label="From account">
                  <select required value={transfer.fromAccount} onChange={(event) => setTransfer({ ...transfer, fromAccount: event.target.value })}>
                    <option value="">Choose an account</option>
                    {accounts.map((account) => <option key={account._id} value={account._id}>{account.currency} · •••• {account._id.slice(-4)} · {formatMoney(balances[account._id], account.currency)}</option>)}
                  </select>
                </Field>
                <Field label="Recipient account ID" hint="Use the account ID shared by the recipient.">
                  <input required value={transfer.toAccount} onChange={(event) => setTransfer({ ...transfer, toAccount: event.target.value.trim() })} placeholder="Paste recipient account ID" />
                </Field>
                <Field label="Amount" hint={activeAccount ? `Available balance: ${formatMoney(balances[activeAccount._id], activeAccount.currency)}` : 'Select an account to see its available balance.'}>
                  <div className="amount-input"><span>{activeAccount?.currency || 'INR'}</span><input type="number" min="1" step="0.01" required value={transfer.amount} onChange={(event) => setTransfer({ ...transfer, amount: event.target.value })} placeholder="0.00" /></div>
                </Field>
                <div className="form-info"><span>⌑</span><span>Transfers are recorded in your ledger. Please confirm the recipient account ID before sending.</span></div>
                <button className="button button-primary button-wide" disabled={loading || accounts.length === 0}>{loading ? 'Processing transfer…' : 'Review and send'} <span>→</span></button>
              </form>
            </div>
            <aside className="side-info-card"><span className="side-info-icon">✳</span><h3>Clear. Careful. Accountable.</h3><p>Every transfer creates matching debit and credit entries in the ledger.</p><div className="info-divider" /><div className="info-row"><span>Processing time</span><strong>Usually a few seconds</strong></div><div className="info-row"><span>Transfer status</span><strong>Shown when complete</strong></div></aside>
            {receipt && <Receipt transaction={receipt} />}
          </section>
        )}

        {page === 'funds' && (
          <section className="workspace-grid">
            <div className="form-card">
              <div className="card-heading"><span className="large-icon funds-icon">＋</span><div><h2>Add initial funds</h2><p>Credit funds from the configured system account.</p></div></div>
              <div className="form-info system-info"><span>ⓘ</span><span>This operation is restricted to a system-user login. Regular accounts will receive an authorization error from the server.</span></div>
              <Alert error={error} notice={notice} />
              <form className="form-stack" onSubmit={submitInitialFunds}>
                <Field label="Credit to account">
                  <select required value={initialFunds.toAccount} onChange={(event) => setInitialFunds({ ...initialFunds, toAccount: event.target.value })}>
                    <option value="">Choose an account</option>
                    {accounts.map((account) => <option key={account._id} value={account._id}>{account.currency} · •••• {account._id.slice(-4)}</option>)}
                  </select>
                </Field>
                <Field label="Amount">
                  <div className="amount-input"><span>INR</span><input type="number" min="1" step="0.01" required value={initialFunds.amount} onChange={(event) => setInitialFunds({ ...initialFunds, amount: event.target.value })} placeholder="0.00" /></div>
                </Field>
                <button className="button button-primary button-wide" disabled={loading || accounts.length === 0}>{loading ? 'Processing…' : 'Add initial funds'} <span>→</span></button>
              </form>
            </div>
            <aside className="side-info-card"><span className="side-info-icon">◈</span><h3>Starting balances, tracked.</h3><p>Initial funding is recorded as a completed transaction with corresponding ledger entries.</p><div className="info-divider" /><div className="info-row"><span>Access</span><strong>System user only</strong></div><div className="info-row"><span>Target</span><strong>Your selected account</strong></div></aside>
            {receipt && <Receipt transaction={receipt} />}
          </section>
        )}
        <footer className="page-footer"><span>BankLedger</span><span>Keep your finances in balance.</span></footer>
      </main>
    </div>
  );
}

function Field({ label, hint, children }) {
  return <label className="field"><span className="field-label">{label}</span>{children}{hint && <span className="field-hint">{hint}</span>}</label>;
}

function Alert({ error, notice }) {
  if (!error && !notice) return null;
  return <div className={`alert ${error ? 'alert-error' : 'alert-success'}`} role={error ? 'alert' : 'status'}>{error || notice}</div>;
}

function NavButton({ active, onClick, icon, children }) {
  return <button type="button" className={`nav-item ${active ? 'nav-item-active' : ''}`} onClick={onClick}><span className="nav-icon">{icon}</span>{children}{active && <span className="nav-indicator" />}</button>;
}

function Receipt({ transaction }) {
  return (
    <article className="receipt-card">
      <span className="receipt-check">✓</span><div><strong>Transfer reference</strong><span>{transaction._id || transaction.idempotencyKey}</span></div>
      <span className="receipt-status">{transaction.status || 'COMPLETED'}</span>
    </article>
  );
}

export default App;
