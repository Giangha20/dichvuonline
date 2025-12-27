// ================= TOGGLE PASSWORD =================
function togglePassword(id, icon) {
  const input = document.getElementById(id);
  input.type = input.type === "password" ? "text" : "password";
  icon.textContent = input.type === "password" ? "👁" : "🙈";
}

// ================= LOGIN (FIREBASE) =================
function login() {
  const email = loginUser.value;
  const pass = loginPass.value;

  if (!email || !pass) {
    loginError.innerText = "Vui lòng nhập email và mật khẩu";
    return;
  }

  // giả lập đăng nhập
  localStorage.setItem("isLogin", "true");

  if (email === "admin@gmail.com") {
    localStorage.setItem("role", "admin");
    location.replace("admin.html");
  } else {
    localStorage.setItem("role", "user");
    location.replace("home.html");
  }
}

// ================= LOGOUT =================
function logout() {
  auth.signOut()
    .finally(() => {
      localStorage.clear();
      location.replace("login.html");
    });
}

// ================= RESET PASSWORD =================
function resetPassword() {
  auth.sendPasswordResetEmail(loginUser.value)
    .then(() => alert("Đã gửi email khôi phục"))
    .catch(e => alert(e.message));
}

// ================= REGISTER =================
function registerUser() {
  auth.createUserWithEmailAndPassword(regUser.value, regPass.value)
    .then(res =>
      db.collection("users").doc(res.user.uid).set({ role: "user" })
    )
    .then(() => location.replace("login.html"))
    .catch(e => regError.innerText = e.message);
}

// ================= SUBMIT RENT =================
function submitRent(e) {
  e.preventDefault();
  const user = auth.currentUser;
  if (!user) return;

  db.collection("orders").add({
    uid: user.uid,
    service: service.value,
    package: package.value,
    contact: contact.value,
    status: "Chờ duyệt",
    time: firebase.firestore.FieldValue.serverTimestamp()
  }).then(() => {
    alert("Gửi đơn thành công!");
    location.replace("home.html");
  });
}

// ================= ADMIN =================
function loadOrders() {
  const list = document.getElementById("orderList");
  if (!list) return;

  db.collection("orders").orderBy("time", "desc")
    .onSnapshot(snap => {
      list.innerHTML = "";
      snap.forEach(doc => {
        const o = doc.data();
        list.innerHTML += `
          <div class="order-card">
            <p><b>${o.service}</b></p>
            <p>${o.package}</p>
            <p>${o.contact}</p>
            <p>Trạng thái: <b>${o.status}</b></p>
            <button onclick="approveOrder('${doc.id}')">✔ Duyệt</button>
            <button class="danger" onclick="deleteOrder('${doc.id}')">🗑 Xóa</button>
          </div>
        `;
      });
    });
}

function approveOrder(id) {
  db.collection("orders").doc(id).update({ status: "Đã duyệt" });
}

function deleteOrder(id) {
  if (confirm("Xóa đơn này?")) {
    db.collection("orders").doc(id).delete();
  }
}

// ================= DARK MODE =================
(function () {
  if (localStorage.getItem("darkmode") === "on") {
    document.body.classList.add("dark");
  }
})();

function toggleDarkMode() {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "darkmode",
    document.body.classList.contains("dark") ? "on" : "off"
  );
}

// ================= AUTO LOAD ADMIN =================
auth.onAuthStateChanged(user => {
  if (user && document.getElementById("orderList")) {
    loadOrders();
  }
});
