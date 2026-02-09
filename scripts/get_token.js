const { initializeApp } = require('firebase/app');
const { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } = require('firebase/auth');

const firebaseConfig = {
  apiKey: "AIzaSyBig_m2QXYnErS5TmHjPxMWfb132q0Vf3U",
  authDomain: "restaurante-a5f5d.firebaseapp.com",
  projectId: "restaurante-a5f5d",
};

async function main() {
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);

  const email = process.argv[2];
  const pass  = process.argv[3];
  const mode  = process.argv[4] || "login"; // login | register

  if (!email || !pass) {
    console.log("Uso: node get_token.js email password [login|register]");
    process.exit(1);
  }

  let userCred;
  if (mode === "register") {
    userCred = await createUserWithEmailAndPassword(auth, email, pass);
  } else {
    userCred = await signInWithEmailAndPassword(auth, email, pass);
  }

  const token = await userCred.user.getIdToken();
  console.log(token);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
