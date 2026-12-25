function renderLogin() {
   console.log("Login and registration pages loaded at 9/27");
  const app = document.getElementById('app');
  app.innerHTML = `
    <h1>Login</h1>
    <form id="loginForm">
      <label>Email: <input type="email" id="email" required></label>
      <label>Password: <input type="password" id="password" required></label>
      <button type="submit">Login</button>
      <button type="button" id="demoLoginBtn" class="demo-fill-btn" title="Fill the demo account email and password">
        Use demo account
      </button>
    </form>
    <p>No account? <a href="/registration" onclick="event.preventDefault(); navigate('/registration')">Register</a></p>
    <p style="font-size: 14px; color: #666;">
      Demo account (works without the course API): <strong>demo@food.local</strong> / <strong>demo1234</strong>
    </p>
  `;

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      const data = await api.login({ email, password });
      store.setToken(data.token);
      alert('Login successful!');
      navigate('/');
    } catch (err) {
      alert('Login failed: ' + err.message);
    }
  });

  const demoLoginBtn = document.getElementById('demoLoginBtn');
  if (demoLoginBtn) {
    demoLoginBtn.addEventListener('click', () => {
      document.getElementById('email').value = 'demo@food.local';
      document.getElementById('password').value = 'demo1234';
      document.getElementById('email').focus();
    });
  }
}

function navigate(path) {
  window.history.pushState({}, '', path);
  route();
}