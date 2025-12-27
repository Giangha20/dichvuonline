// firebase.js (FAKE - KHÔNG DÙNG FIREBASE THẬT)

// giả lập firebase object để code cũ không lỗi
window.firebase = {
  auth: () => ({
    currentUser: localStorage.getItem("isLogin") === "true"
      ? { uid: "local-user" }
      : null,
    onAuthStateChanged(cb) {
      cb(this.currentUser);
    },
    signOut() {
      localStorage.removeItem("isLogin");
      return Promise.resolve();
    }
  }),
  firestore: () => ({})
};

// giả lập auth & db (để script.js dùng)
const auth = firebase.auth();
const db = firebase.firestore();
