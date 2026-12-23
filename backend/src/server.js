import app from './app.js';

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`[caisse-sociale-api] Serveur démarré sur http://localhost:${PORT}`);
});
