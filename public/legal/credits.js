// The list of mountains with a mountain card, on the credits page (kept out of the page so no inline script is needed).
fetch('/photos/cards.json').then((r) => r.json()).then((c) => {
  document.getElementById('cards').textContent = Object.keys(c).map((id) => id.replace(/-/g, ' ')).join(', ') || 'none';
}).catch(() => { document.getElementById('cards').textContent = 'see the mountain list'; });
