// Vanilla DOM implementation until React is added
const app = document.getElementById('app')
if (app) {
  app.innerHTML = `
    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh;">
      <h1>GSD IDE</h1>
      <p>Platform: ${window.electronAPI?.platform || 'unknown'}</p>
    </div>
  `
}
