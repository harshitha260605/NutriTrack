function AuthScreen({ authMode, setAuthMode, authForm, setAuthForm, handleAuth, busy, error }) {
  const isLogin = authMode === "login";

  return (
    <main className="auth-shell">
      <section className="auth-brand">
        <a className="brand" href="#">
          <span className="brand-mark">n</span> nutri<span>track</span>
        </a>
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
          <span className="eyebrow">{isLogin ? "WELCOME BACK" : "GET STARTED"}</span>
          <h2>{isLogin ? "Sign in to your account" : "Create your account"}</h2>
          <p className="muted">
            {isLogin ? "Pick up where you left off." : "Start building a healthier relationship with food."}
          </p>

          <form onSubmit={handleAuth} className="auth-form">
            {!isLogin && (
              <label>
                Full name
                <input
                  required
                  value={authForm.name}
                  onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                  placeholder="Your name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                required
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                required
                minLength="8"
                type="password"
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                placeholder="At least 8 characters"
              />
            </label>
            <button className="primary-btn full" disabled={busy}>
              {busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
              <span>→</span>
            </button>
          </form>

          {error && <p className="alert error">{error}</p>}
          <p className="switch-auth">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button
              type="button"
              onClick={() => {
                setAuthMode(isLogin ? "register" : "login");
                setAuthForm({ name: "", email: authForm.email, password: "" });
              }}
            >
              {isLogin ? "Create one" : "Sign in"}
            </button>
          </p>
          <p className="secure-note">Your nutrition data is private to your account.</p>
        </div>
      </section>
    </main>
  );
}

export default AuthScreen;
