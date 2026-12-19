import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const today = () => new Date().toLocaleDateString('en-CA')
const emptySummary = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, mealCount: 0 }

async function request(path, { token, ...options } = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.')
  return data
}

function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('nutritrack-session') || 'null') } catch { return null }
  })
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' })
  const [foods, setFoods] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [mealCategory, setMealCategory] = useState('Breakfast')
  const [selectedFood, setSelectedFood] = useState('')
  const [servings, setServings] = useState('1')
  const [meals, setMeals] = useState([])
  const [summary, setSummary] = useState(emptySummary)
  const [selectedDate, setSelectedDate] = useState(today)
  const [activeTab, setActiveTab] = useState('Overview')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const token = session?.token
  const user = session?.user
  const calorieGoal = 2000
  const progress = Math.min(100, Math.round((summary.calories / calorieGoal) * 100))
  const filteredFoods = useMemo(() => foods.filter((food) => {
    const matchesSearch = food.name.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'All' || food.category === categoryFilter
    return matchesSearch && matchesCategory
  }), [foods, search, categoryFilter])

  useEffect(() => {
    if (!filteredFoods.length) {
      setSelectedFood('')
      return
    }
    if (!filteredFoods.some((food) => food.id === selectedFood)) {
      setSelectedFood(filteredFoods[0].id)
    }
  }, [filteredFoods, selectedFood])

  const loadDashboard = useCallback(async () => {
    if (!token) return
    try {
      const date = encodeURIComponent(selectedDate)
      const [mealData, summaryData] = await Promise.all([
        request(`/api/meals?date=${date}`, { token }),
        request(`/api/meals/summary?date=${date}`, { token }),
      ])
      setMeals(mealData.meals || [])
      setSummary(summaryData.totals || emptySummary)
    } catch (err) {
      setError(err.message)
      if (err.message.toLowerCase().includes('token')) logout()
    }
  }, [token, selectedDate])

  function logout() {
    localStorage.removeItem('nutritrack-session')
    setSession(null)
    setMeals([])
    setSummary(emptySummary)
  }

  useEffect(() => {
    request('/api/foods').then((data) => {
      setFoods(data.foods || [])
      if (data.foods?.length) setSelectedFood(data.foods[0].id)
    }).catch((err) => setError(err.message))
  }, [])

  useEffect(() => { loadDashboard() }, [loadDashboard])

  async function handleAuth(event) {
    event.preventDefault()
    setBusy(true); setError(''); setNotice('')
    try {
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const payload = authMode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm
      const data = await request(endpoint, { method: 'POST', body: JSON.stringify(payload) })
      const nextSession = { token: data.token, user: data.user }
      localStorage.setItem('nutritrack-session', JSON.stringify(nextSession))
      setSession(nextSession)
      setAuthForm({ name: '', email: '', password: '' })
      setNotice('Welcome to NutriTrack!')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function addMeal(event) {
    event.preventDefault()
    if (!selectedFood || !Number.isFinite(Number(servings)) || Number(servings) < 0.25 || Number(servings) > 20) {
      setError('Choose a food and enter servings between 0.25 and 20.')
      return
    }
    setBusy(true); setError(''); setNotice('')
    try {
      await request('/api/meals', {
        token, method: 'POST',
        body: JSON.stringify({ foodId: selectedFood, category: mealCategory, servings: Number(servings) }),
      })
      setNotice('Meal added to your diary.')
      setServings('1')
      await loadDashboard()
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function removeMeal(id) {
    setError(''); setNotice('')
    try {
      await request(`/api/meals/${id}`, { token, method: 'DELETE' })
      setNotice('Meal removed.')
      await loadDashboard()
    } catch (err) { setError(err.message) }
  }

  async function changeServings(meal) {
    const value = window.prompt('Enter the new serving quantity (0.25 to 20):', String(meal.servings))
    if (value === null) return
    const amount = Number(value)
    if (!Number.isFinite(amount) || amount < 0.25 || amount > 20) {
      setError('Servings must be between 0.25 and 20.')
      return
    }
    try {
      await request(`/api/meals/${meal._id}`, {
        token, method: 'PUT', body: JSON.stringify({ servings: amount }),
      })
      setNotice('Meal updated.')
      await loadDashboard()
    } catch (err) { setError(err.message) }
  }

  const chosenFood = foods.find((food) => food.id === selectedFood)
  const categories = ['All', 'Breakfast', 'Protein', 'Grains', 'Fruits', 'Dairy', 'Snacks', 'Nuts', 'Sides']

  if (!session) return (
    <main className="auth-shell">
      <section className="auth-brand">
        <a className="brand" href="#"><span className="brand-mark">n</span> nutri<span>track</span></a>
        <div className="auth-message">
          <span className="eyebrow">SMALL STEPS. BETTER HABITS.</span>
          <h1>Eat well.<br /><em>Feel better.</em></h1>
          <p>A clearer picture of what you eat, one meal at a time.</p>
          <div className="auth-stat"><span>●</span> Your food diary, made simple</div>
        </div>
        <span className="auth-foot">NUTRITION THAT FITS YOUR LIFE</span>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand"><span className="brand-mark">n</span> nutri<span>track</span></div>
          <span className="eyebrow">{authMode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</span>
          <h2>{authMode === 'login' ? 'Sign in to your account' : 'Create your account'}</h2>
          <p className="muted">{authMode === 'login' ? 'Pick up where you left off.' : 'Start building a healthier relationship with food.'}</p>
          <form onSubmit={handleAuth} className="auth-form">
            {authMode === 'register' && <label>Full name<input required value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Your name" /></label>}
            <label>Email address<input required type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" /></label>
            <label>Password<input required minLength="8" type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} placeholder="At least 8 characters" /></label>
            <button className="primary-btn full" disabled={busy}>{busy ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'} <span>→</span></button>
          </form>
          {error && <p className="alert error">{error}</p>}
          <p className="switch-auth">{authMode === 'login' ? "Don't have an account?" : 'Already have an account?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError('') }}>{authMode === 'login' ? 'Create one' : 'Sign in'}</button></p>
          <p className="secure-note">Your nutrition data is private to your account.</p>
        </div>
      </section>
    </main>
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#"><span className="brand-mark">n</span> nutri<span>track</span></a>
        <div className="side-label">WORKSPACE</div>
        <nav>
          {['Overview', 'Food diary'].map((tab) => <button key={tab} className={activeTab === tab ? 'nav-link active' : 'nav-link'} onClick={() => setActiveTab(tab)}><span className="nav-icon">{tab === 'Overview' ? '◫' : '▤'}</span>{tab}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-tip"><span className="tip-icon">✳</span><strong>Little by little</strong><p>Consistency matters more than perfection.</p></div>
          <button className="profile-button" onClick={logout}><span className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span><span><strong>{user?.name || 'Your account'}</strong><small>Sign out</small></span><span className="logout-icon">↗</span></button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> {activeTab}</div><div className="topbar-right"><span className="status-dot"></span> Synced with your diary <span className="top-avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span></div></header>
        <div className="page-wrap">
          <div className="page-heading"><div><span className="eyebrow">{activeTab === 'Overview' ? 'YOUR DAILY SNAPSHOT' : 'YOUR FOOD JOURNAL'}</span><h1>{activeTab === 'Overview' ? 'Good food starts here.' : 'Your food diary.'}</h1><p className="muted">A little awareness goes a long way.</p></div><label className="date-control"><span>VIEW DATE</span><input type="date" value={selectedDate} max={today()} onChange={(e) => setSelectedDate(e.target.value)} /></label></div>
          {notice && <p className="alert success">{notice}</p>}
          {error && <p className="alert error">{error}<button onClick={() => setError('')}>×</button></p>}

          <section className="summary-grid">
            <article className="calorie-card">
              <div className="card-topline"><span>CALORIES CONSUMED</span><span className="sun-icon">◉</span></div>
              <div className="calorie-number">{Math.round(summary.calories).toLocaleString()} <small>kcal</small></div>
              <div className="goal-line"><span>Daily goal · {calorieGoal.toLocaleString()} kcal</span><strong>{progress}%</strong></div>
              <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
              <p className="remaining">{Math.max(0, calorieGoal - summary.calories).toLocaleString()} kcal remaining today</p>
            </article>
            <article className="stat-card"><span className="stat-icon protein">P</span><span className="stat-label">PROTEIN</span><strong>{summary.protein}<small> g</small></strong><span className="stat-caption">Daily intake</span></article>
            <article className="stat-card"><span className="stat-icon carbs">C</span><span className="stat-label">CARBS</span><strong>{summary.carbs}<small> g</small></strong><span className="stat-caption">Daily intake</span></article>
            <article className="stat-card"><span className="stat-icon fats">F</span><span className="stat-label">FAT</span><strong>{summary.fat}<small> g</small></strong><span className="stat-caption">Daily intake</span></article>
          </section>

          <div className="content-grid">
            <section className="panel meal-panel">
              <div className="section-heading"><div><span className="eyebrow">BUILD YOUR DAY</span><h2>Add a meal</h2></div><span className="round-icon">＋</span></div>
              <form className="meal-form" onSubmit={addMeal}>
                <label>MEAL TYPE<select value={mealCategory} onChange={(e) => setMealCategory(e.target.value)}>{['Breakfast', 'Lunch', 'Snacks', 'Dinner'].map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>SEARCH & SELECT FOOD<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search foods…" /></label>
                <div className="food-filter">{categories.map((cat) => <button type="button" key={cat} className={categoryFilter === cat ? 'filter-chip selected' : 'filter-chip'} onClick={() => setCategoryFilter(cat)}>{cat}</button>)}</div>
                <label>FOOD ITEM<select value={selectedFood} onChange={(e) => setSelectedFood(e.target.value)}>{filteredFoods.map((food) => <option key={food.id} value={food.id}>{food.name} · {food.calories} kcal</option>)}</select></label>
                {chosenFood && <div className="food-preview"><div><strong>{chosenFood.name}</strong><small>{chosenFood.serving}</small></div><strong>{Math.round(chosenFood.calories * Number(servings || 0))} <small>kcal</small></strong></div>}
                <label>SERVINGS<input type="number" min="0.25" max="20" step="0.25" value={servings} onChange={(e) => setServings(e.target.value)} /></label>
                <button className="primary-btn full" disabled={busy || !chosenFood}>Add to food diary <span>→</span></button>
              </form>
            </section>

            <section className="panel diary-panel">
              <div className="section-heading"><div><span className="eyebrow">{selectedDate === today() ? "TODAY'S RECORD" : 'SELECTED DAY'}</span><h2>{activeTab === 'Overview' ? 'Today’s meals' : 'Meal history'}</h2></div><span className="meal-count">{summary.mealCount} {summary.mealCount === 1 ? 'meal' : 'meals'}</span></div>
              {meals.length ? <div className="meal-list">{meals.map((meal) => <article className="meal-row" key={meal._id}><div className="meal-symbol">{meal.category === 'Breakfast' ? '☀' : meal.category === 'Lunch' ? '◒' : meal.category === 'Dinner' ? '☾' : '✳'}</div><div className="meal-info"><strong>{meal.foodName}</strong><span>{meal.category} · {meal.servings} serving{meal.servings === 1 ? '' : 's'}</span><small>{new Date(meal.consumedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div><div className="meal-calories"><strong>{Math.round(meal.nutrition.calories)}</strong><small>kcal</small></div><div className="meal-actions"><button title="Edit servings" onClick={() => changeServings(meal)}>✎</button><button title="Delete meal" onClick={() => removeMeal(meal._id)}>×</button></div></article>)}</div> : <div className="empty-state"><span>◌</span><strong>No meals logged yet</strong><p>Add your first meal to start tracking your day.</p></div>}
              <div className="diary-footer"><span>FIBER INTAKE</span><strong>{summary.fiber} g</strong></div>
            </section>
          </div>
          <footer className="page-footer"><span>Made for mindful everyday eating.</span><span>NutriTrack <b>·</b> Your progress, your pace.</span></footer>
        </div>
      </main>
    </div>
  )
}

export default App
