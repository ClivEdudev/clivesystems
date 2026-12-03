/* paint the notebook or the chalkboard before the page shows */
try { var s = JSON.parse(localStorage.getItem('hisob.v1') || '{}'); document.documentElement.setAttribute('data-theme', s.theme === 'paper' ? 'light' : s.theme === 'board' ? 'dark' : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); } catch (e) {}
