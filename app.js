import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  onAuthStateChanged,
  sendEmailVerification,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyDvsvdzas1lpNB0mYFvTpHRTihdQU6XlQ0",
  authDomain: "disponivel-ja-ap.firebaseapp.com",
  projectId: "disponivel-ja-ap",
  storageBucket: "disponivel-ja-ap.firebasestorage.app",
  messagingSenderId: "585878127653",
  appId: "1:585878127653:web:c44152f78cfeddbd722bcc",
  measurementId: "G-1ZX9NY653E"
};

const ADMIN_EMAIL = "erenilsongadelha7@gmail.com";
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);
const storage = getStorage(firebaseApp);
const googleProvider = new GoogleAuthProvider();
setPersistence(auth, browserLocalPersistence).catch(() => {});

const categories = [
  "Construção Civil",
  "Limpeza",
  "Elétrica",
  "Hidráulica",
  "Tecnologia",
  "Automotivo",
  "Saúde",
  "Educação",
  "Beleza",
  "Alimentação",
  "Marketing",
  "Fretes",
  "Outros"
];

const cities = [
  "Amapá",
  "Calçoene",
  "Cutias",
  "Ferreira Gomes",
  "Itaubal",
  "Laranjal do Jari",
  "Macapá",
  "Mazagão",
  "Oiapoque",
  "Pedra Branca do Amapari",
  "Porto Grande",
  "Pracuúba",
  "Santana",
  "Serra do Navio",
  "Tartarugalzinho",
  "Vitória do Jari"
];

const civilProfessions = [
  "Pedreiro",
  "Ajudante de Pedreiro",
  "Servente",
  "Pintor",
  "Encanador",
  "Eletricista",
  "Gesseiro",
  "Azulejista",
  "Carpinteiro",
  "Armador",
  "Mestre de Obras",
  "Serralheiro",
  "Outra Profissão"
];

const professionals = [];

const plans = [
  { name: "Pro", price: "R$ 19,90", features: ["Mais chance de ser encontrado por clientes", "Destaque acima do plano gratuito", "Divulgação do contato e profissão em grupos parceiros", "Portfólio com fotos dos serviços"] },
  { name: "Premium", price: "R$ 29,90", features: ["Aparece no topo das buscas", "Maior visibilidade na plataforma", "Divulgação em grupos de compra e venda, emprego e serviços", "Divulgação em redes sociais e Facebook", "Prioridade nas campanhas de divulgação"] }
];

let metrics = [
  ["...", "Total de profissionais"],
  ["...", "Total de clientes"],
  ["...", "Disponíveis agora"],
  ["...", "Ocupados"],
  ["...", "Novos cadastros"],
  ["...", "Assinaturas Pro/Premium"],
  ["...", "Pagamentos pendentes"],
  ["...", "Denúncias pendentes"]
];

const planWeight = { Premium: 3, Pro: 2, Gratuito: 1 };
const state = { user: null, profile: null, opportunities: [], editingOpportunityId: null, financeSettings: null };
let pendingClientRoute = sessionStorage.getItem("disponivelJaPendingRoute") || "oportunidades";
let adminDashboardTimer = null;

const els = {
  categoryFilter: document.querySelector("#categoryFilter"),
  professionalCategory: document.querySelector("#professionalCategory"),
  professionSelect: document.querySelector("#professionSelect"),
  searchInput: document.querySelector("#searchInput"),
  searchButton: document.querySelector("#searchButton"),
  cityFilter: document.querySelector("#cityFilter"),
  statusFilter: document.querySelector("#statusFilter"),
  professionalGrid: document.querySelector("#professionalGrid"),
  resultCount: document.querySelector("#resultCount"),
  publicProfile: document.querySelector("#publicProfile"),
  plansGrid: document.querySelector("#plansGrid"),
  metricsGrid: document.querySelector("#metricsGrid"),
  useLocationButton: document.querySelector("#useLocationButton"),
  geoStatus: document.querySelector("#geoStatus"),
  nearbyList: document.querySelector("#nearbyList"),
  mapCanvas: document.querySelector("#mapCanvas"),
  installButton: document.querySelector("#installButton"),
  sessionPill: document.querySelector("#sessionPill"),
  loginNav: document.querySelector("#loginNav"),
  routeActions: document.querySelector("#routeActions"),
  backButton: document.querySelector("#backButton"),
  logoutButton: document.querySelector("#logoutButton")
  ,
  opportunityFeed: document.querySelector("#opportunityFeed"),
  opportunityForm: document.querySelector("#opportunityForm"),
  opportunityFormStatus: document.querySelector("#opportunityFormStatus"),
  publicationLimit: document.querySelector("#publicationLimit"),
  opportunityCityFilter: document.querySelector("#opportunityCityFilter"),
  opportunityCategoryFilter: document.querySelector("#opportunityCategoryFilter"),
  opportunityStatusFilter: document.querySelector("#opportunityStatusFilter"),
  notificationButton: document.querySelector("#notificationButton"),
  paymentRequestForm: document.querySelector("#paymentRequestForm"),
  paymentRequestStatus: document.querySelector("#paymentRequestStatus"),
  adminPaymentList: document.querySelector("#adminPaymentList"),
  adminReportList: document.querySelector("#adminReportList"),
  adminOpportunityFeed: document.querySelector("#adminOpportunityFeed"),
  adminFeedCount: document.querySelector("#adminFeedCount"),
  financeForm: document.querySelector("#financeForm"),
  financeSummary: document.querySelector("#financeSummary"),
  editFinanceButton: document.querySelector("#editFinanceButton"),
  profileTrigger: document.querySelector("#profileTrigger"),
  profileInitials: document.querySelector("#profileInitials"),
  feedComposerAvatar: document.querySelector("#feedComposerAvatar"),
  mobileNav: document.querySelector("#mobileNav"),
  mobileHomeNav: document.querySelector("#mobileHomeNav"),
  homeNav: document.querySelector("#homeNav"),
  brandLink: document.querySelector("#brandLink"),
  composerOverlay: document.querySelector("#composerOverlay")
  ,
  menuTrigger: document.querySelector("#menuTrigger"),
  accountMenu: document.querySelector("#accountMenu"),
  menuProfileAvatar: document.querySelector("#menuProfileAvatar"),
  menuProfileName: document.querySelector("#menuProfileName"),
  menuProfileRole: document.querySelector("#menuProfileRole"),
  menuProfileEmail: document.querySelector("#menuProfileEmail"),
  toggleEmailButton: document.querySelector("#toggleEmailButton"),
  clientProfileOverlay: document.querySelector("#clientProfileOverlay")
};

function getRoute() {
  return (location.hash.replace("#/", "") || "inicio").split("?")[0];
}

function routeTo(view) {
  location.hash = `#/${view}`;
}

function renderRoute() {
  let route = getRoute();
  const role = state.user?.role || "visitor";

  if (route === "oportunidades" && !state.user) {
    pendingClientRoute = "oportunidades";
    sessionStorage.setItem("disponivelJaPendingRoute", pendingClientRoute);
    route = "entrar";
    if (getRoute() !== route) {
      location.hash = `#/${route}`;
      return;
    }
  }

  if (route === "buscar" || route === "mapa") {
    if (role !== "client") {
      pendingClientRoute = route;
      sessionStorage.setItem("disponivelJaPendingRoute", route);
      route = "acesso-cliente";
      if (getRoute() !== route) {
        location.hash = `#/${route}`;
        return;
      }
    }
  }

  if (route === "admin" && role !== "admin") {
    route = state.user ? role : "entrar";
    if (getRoute() !== route) {
      location.hash = `#/${route}`;
      return;
    }
  }

  if (route === "profissional" && role !== "professional") {
    route = state.user ? role : "entrar";
    if (getRoute() !== route) {
      location.hash = `#/${route}`;
      return;
    }
  }

  if (route === "cliente" && role !== "client") {
    route = state.user ? role : "acesso-cliente";
    if (getRoute() !== route) {
      location.hash = `#/${route}`;
      return;
    }
  }

  if (route === "cliente" && role === "client") {
    route = "oportunidades";
    if (getRoute() !== route) {
      location.hash = `#/${route}`;
      return;
    }
  }

  document.querySelectorAll(".view").forEach(view => view.classList.remove("active-view"));
  const target = document.querySelector(`[data-view="${route}"]`) || document.querySelector('[data-view="inicio"]');
  target.classList.add("active-view");
  window.scrollTo({ top: 0, behavior: "instant" });
  if (route === "mapa") {
    setTimeout(initMap, 80);
  }
  if (route === "oportunidades") {
    renderOpportunityFeed();
    renderPublicationLimit();
  }
  if (route === "admin") {
    loadAdminReviews();
    loadFinanceSettings();
    loadAdminDashboard();
    if (!adminDashboardTimer) adminDashboardTimer = setInterval(loadAdminDashboard, 15000);
  } else if (adminDashboardTimer) {
    clearInterval(adminDashboardTimer);
    adminDashboardTimer = null;
  }
  updateProtectedAreas();
  renderRouteActions(route);
  renderMobileNavigation(route);
}

function roleLabel(role) {
  if (role === "admin") return "Administrador";
  if (role === "professional") return "Profissional";
  if (role === "client") return "Cliente";
  return "Visitante";
}

function setUser(user) {
  state.user = user;
  if (!user) state.profile = null;
  if (user?.role === "client" && getRoute() === "cliente") routeTo("oportunidades");
  renderSession();
  updateProtectedAreas();
}

function renderSession() {
  if (!state.user) {
    document.body.classList.remove("app-session");
    els.sessionPill.hidden = true;
    els.sessionPill.textContent = "";
    els.loginNav.textContent = "Entrar";
    els.loginNav.href = "#/entrar";
    els.profileTrigger.hidden = true;
    els.menuTrigger.hidden = true;
    els.menuTrigger.setAttribute("aria-expanded", "false");
    els.accountMenu.hidden = true;
    els.mobileNav.hidden = true;
    els.homeNav.href = "#/inicio";
    els.brandLink.href = "#/inicio";
    return;
  }
  document.body.classList.add("app-session");
  els.sessionPill.hidden = false;
  els.sessionPill.textContent = roleLabel(state.user.role);
  els.loginNav.textContent = "Sair";
  els.loginNav.href = "#/inicio";
  const profileName = state.profile?.name || state.user.email.split("@")[0];
  const avatarText = initials(profileName);
  els.profileInitials.textContent = avatarText;
  els.feedComposerAvatar.textContent = avatarText;
  document.querySelectorAll("[data-account-avatar]").forEach(element => { element.textContent = avatarText; });
  document.querySelectorAll("[data-account-name]").forEach(element => { element.textContent = state.profile?.name || state.user.email; });
  document.querySelectorAll("[data-account-role]").forEach(element => { element.textContent = roleLabel(state.user.role); });
  els.profileTrigger.hidden = false;
  els.menuTrigger.hidden = false;
  els.menuProfileAvatar.textContent = avatarText;
  els.menuProfileName.textContent = state.profile?.name || roleLabel(state.user.role);
  els.menuProfileRole.textContent = roleLabel(state.user.role);
  els.menuProfileEmail.textContent = "E-mail oculto";
  els.toggleEmailButton.textContent = "Mostrar e-mail";
  els.profileTrigger.href = `#/${dashboardRoute()}`;
  els.mobileNav.hidden = false;
  const appHome = state.user.role === "admin" ? "admin" : "oportunidades";
  els.homeNav.href = `#/${appHome}`;
  els.brandLink.href = `#/${appHome}`;
  els.mobileHomeNav.href = `#/${appHome}`;
}

function dashboardRoute() {
  if (state.user?.role === "admin") return "admin";
  if (state.user?.role === "professional") return "profissional";
  if (state.user?.role === "client") return "cliente";
  return "inicio";
}

function renderRouteActions(route = getRoute()) {
  els.routeActions.hidden = route === "inicio";
  els.logoutButton.hidden = !state.user;
}

function renderMobileNavigation(route = getRoute()) {
  document.querySelectorAll(".mobile-nav a").forEach(link => {
    const linkRoute = (link.getAttribute("href") || "").replace("#/", "");
    link.classList.toggle("active", linkRoute === route || (route === "oportunidades" && link.id === "mobileHomeNav"));
  });
}

function logout() {
  signOut(auth).finally(() => {
    els.accountMenu.hidden = true;
    setUser(null);
    routeTo("inicio");
  });
}

function updateProtectedAreas() {
  const role = state.user?.role || "visitor";
  document.querySelectorAll("[data-nav-role]").forEach(link => {
    const needed = link.dataset.navRole;
    link.hidden = role !== needed;
  });
  document.querySelectorAll("[data-nav-auth]").forEach(link => {
    link.hidden = !state.user;
  });
  document.querySelectorAll("[data-protect]").forEach(note => {
    const needed = note.dataset.protect;
    note.hidden = role === needed || role === "admin";
  });
  document.querySelectorAll("[data-role-content]").forEach(content => {
    const needed = content.dataset.roleContent;
    content.hidden = !(role === needed || role === "admin");
  });
  document.querySelectorAll(".account-menu [data-nav-role]").forEach(link => {
    link.hidden = link.dataset.navRole !== role;
  });
  if (els.mobileNav) els.mobileNav.hidden = !state.user;
}

function login(email, role = "client") {
  const normalizedEmail = email.trim().toLowerCase();
  const userRole = normalizedEmail === ADMIN_EMAIL ? "admin" : role;
  setUser({ email: normalizedEmail, role: userRole });
  if (userRole === "admin") routeTo("admin");
  else if (userRole === "professional") routeTo("profissional");
  else routeTo("cliente");
}

function userFromFirebase(firebaseUser, fallbackRole = "client") {
  if (!firebaseUser?.email) return null;
  const email = firebaseUser.email.toLowerCase();
  const savedRole = localStorage.getItem(`disponivelJaRole:${email}`);
  return {
    uid: firebaseUser.uid,
    email,
    role: email === ADMIN_EMAIL ? "admin" : (savedRole || fallbackRole),
    emailVerified: firebaseUser.emailVerified
  };
}

function saveRole(email, role) {
  localStorage.setItem(`disponivelJaRole:${email.trim().toLowerCase()}`, role);
}

function routeClientAfterLogin() {
  const destination = pendingClientRoute === "mapa"
    ? "mapa"
    : (pendingClientRoute === "buscar" ? "buscar" : "oportunidades");
  sessionStorage.removeItem("disponivelJaPendingRoute");
  pendingClientRoute = "oportunidades";
  routeTo(destination);
}

function signInClientWithGoogle(statusElement) {
  signInWithPopup(auth, googleProvider)
    .then(async ({ user }) => {
      if (user.email?.toLowerCase() === ADMIN_EMAIL) {
        await ensureUserDocument(user, "admin");
        setUser(userFromFirebase(user, "admin"));
        routeTo("admin");
        return;
      }
      await ensureUserDocument(user, "client");
      saveRole(user.email, "client");
      setUser(userFromFirebase(user, "client"));
      routeClientAfterLogin();
    })
    .catch(error => {
      statusElement.textContent = authErrorMessage(error);
    });
}

function authErrorMessage(error) {
  const code = error?.code || "";
  if (code.includes("auth/operation-not-allowed")) return "Ative o provedor de login no Firebase Authentication.";
  if (code.includes("auth/user-not-found") || code.includes("auth/invalid-credential")) return "E-mail ou senha inválidos.";
  if (code.includes("auth/email-already-in-use")) return "Este e-mail já está cadastrado. Use Entrar.";
  if (code.includes("auth/popup-closed-by-user")) return "Login cancelado antes de concluir.";
  if (code.includes("auth/weak-password")) return "Use uma senha com pelo menos 6 caracteres.";
  if (code.includes("auth/network-request-failed") || error?.message === "timeout") return "A conexão demorou demais. Verifique sua internet e tente novamente.";
  return "Não foi possível concluir o login agora.";
}

function setFormStatus(element, message, type = "info") {
  element.textContent = message;
  element.classList.remove("error", "success", "info");
  element.classList.add(type);
}

function setSubmitBusy(form, busy, busyText = "Criando conta...") {
  const button = form.querySelector('button[type="submit"]');
  if (!button) return;
  if (!button.dataset.originalText) button.dataset.originalText = button.textContent;
  button.disabled = busy;
  button.textContent = busy ? busyText : button.dataset.originalText;
}

async function signedUserWithStoredRole(firebaseUser, fallbackRole = "client") {
  let role = fallbackRole;
  try {
    const profileSnapshot = await getDoc(doc(db, "users", firebaseUser.uid));
    if (profileSnapshot.exists() && profileSnapshot.data().role) role = profileSnapshot.data().role;
  } catch {}
  if (firebaseUser.email?.toLowerCase() === ADMIN_EMAIL) role = "admin";
  saveRole(firebaseUser.email, role);
  return userFromFirebase(firebaseUser, role);
}

function withTimeout(promise, milliseconds = 4500) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), milliseconds))
  ]);
}

async function enterSignedUser(firebaseUser, fallbackRole = "client") {
  const signedUser = await withTimeout(signedUserWithStoredRole(firebaseUser, fallbackRole), 3500)
    .catch(() => userFromFirebase(firebaseUser, fallbackRole));
  setUser(signedUser);
  if (signedUser.role === "admin") routeTo("admin");
  else if (signedUser.role === "professional") routeTo("profissional");
  else routeClientAfterLogin();
  ensureUserDocument(firebaseUser, signedUser.role).catch(() => {});
  loadUserProfile().then(() => {
    startOpportunityListener();
    if (signedUser.role === "admin") loadAdminDashboard();
  }).catch(() => startOpportunityListener());
}

function sendExistingAccountToLogin(email) {
  const loginForm = document.querySelector("#loginForm");
  loginForm.elements.email.value = email;
  loginForm.elements.password.value = "";
  setFormStatus(document.querySelector("#loginStatus"), "Sua conta já existe. Digite sua senha para entrar.", "info");
  routeTo("entrar");
  setTimeout(() => loginForm.elements.password.focus(), 250);
}

async function registerAccount(formElement, role, extra) {
  const form = new FormData(formElement);
  const email = String(form.get("email")).trim();
  const password = String(form.get("password"));
  const status = document.querySelector(role === "professional" ? "#professionalFormStatus" : "#clientFormStatus");
  setSubmitBusy(formElement, true);
  setFormStatus(status, "Criando sua conta...", "info");

  try {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    await ensureUserDocument(user, role, extra(form));
    await sendEmailVerification(user);
    saveRole(user.email, role);
    setFormStatus(status, "Cadastro concluído. Entrando na sua área...", "success");
    formElement.reset();
    await enterSignedUser(user, role);
  } catch (error) {
    if (error?.code === "auth/email-already-in-use") {
      setFormStatus(status, "Conta encontrada. Entrando...", "info");
      try {
        const { user } = await withTimeout(signInWithEmailAndPassword(auth, email, password), 12000);
        await enterSignedUser(user, role);
      } catch {
        sendExistingAccountToLogin(email);
      }
    } else {
      setFormStatus(status, authErrorMessage(error), "error");
    }
  } finally {
    setSubmitBusy(formElement, false);
  }
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function opportunityContentError(title, description) {
  const content = `${title} ${description}`;
  if (/(https?:\/\/|www\.|bit\.ly|t\.me\/|chat\.whatsapp\.com|wa\.me\/)/i.test(content)) {
    return "Links não são permitidos nas publicações.";
  }
  if (/(?:\+?55\s*)?(?:\(?\d{2}\)?\s*)?\d{4,5}[-.\s]?\d{4}/.test(content)) {
    return "Não escreva telefone ou WhatsApp na mensagem. O contato aparecerá somente pelo botão seguro.";
  }
  if (/(.)\1{8,}/i.test(content)) return "A mensagem contém repetição excessiva.";
  return "";
}

function opportunityPlanRules() {
  const plan = state.profile?.clientPlan || "Gratuito";
  if (plan === "Cliente Premium") return { plan, monthly: 30, open: 8, daily: 30 };
  if (plan === "Cliente Pro") return { plan, monthly: 10, open: 3, daily: 10 };
  return { plan: "Gratuito", monthly: 6, open: 1, daily: 2 };
}

function timestampDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  return new Date(value);
}

function authorOpportunities() {
  return state.opportunities.filter(item => item.authorId === state.user?.uid);
}

function publicationUsage() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const own = authorOpportunities();
  return {
    daily: own.filter(item => timestampDate(item.createdAt) >= todayStart).length,
    monthly: own.filter(item => timestampDate(item.createdAt) >= monthStart).length,
    open: own.filter(item => item.status === "open").length
  };
}

function renderPublicationLimit() {
  if (!els.publicationLimit) return;
  if (state.user?.role !== "client") {
    els.publicationLimit.textContent = "Somente contas de cliente podem publicar oportunidades. Profissionais podem visualizar e chamar pelo WhatsApp.";
    return;
  }
  const rules = opportunityPlanRules();
  const usage = publicationUsage();
  els.publicationLimit.textContent = `${rules.plan}: ${usage.daily}/${rules.daily} hoje, ${usage.monthly}/${rules.monthly} no mês e ${usage.open}/${rules.open} abertas.`;
}

function canPublishOpportunity() {
  if (!state.user || state.user.role !== "client") return "Entre com uma conta de cliente para publicar.";
  if (!auth.currentUser?.emailVerified) return "Confirme seu e-mail antes de publicar.";
  if (!state.profile?.whatsapp) return "Complete seu cadastro com WhatsApp antes de publicar.";
  const rules = opportunityPlanRules();
  const usage = publicationUsage();
  if (usage.daily >= rules.daily) return "Você atingiu o limite de publicações de hoje.";
  if (usage.monthly >= rules.monthly) return "Você atingiu o limite mensal. Solicite um plano para publicar mais.";
  if (usage.open >= rules.open) return "Você atingiu o limite de oportunidades abertas. Marque uma como resolvida ou solicite um plano.";
  return "";
}

function opportunityDateLabel(value) {
  const date = timestampDate(value);
  if (!date) return "agora";
  return date.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function renderOpportunityFeed() {
  if (!els.opportunityFeed) return;
  const city = els.opportunityCityFilter?.value || "";
  const category = els.opportunityCategoryFilter?.value || "";
  const showAll = els.opportunityStatusFilter?.value === "all";
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const list = state.opportunities.filter(item => {
    const resolvedAt = timestampDate(item.resolvedAt)?.getTime() || 0;
    return (!city || item.city === city)
      && (!category || item.category === category)
      && (item.status === "open" || (showAll && resolvedAt >= cutoff));
  });

  if (!list.length) {
    els.opportunityFeed.innerHTML = `<article class="empty-state"><strong>Nenhuma oportunidade encontrada.</strong><p>Quando clientes publicarem serviços, eles aparecerão aqui.</p></article>`;
    return;
  }

  els.opportunityFeed.innerHTML = list.map(item => {
    const own = item.authorId === state.user?.uid;
    const admin = state.user?.role === "admin";
    const resolved = item.status === "resolved";
    const planBadge = item.authorPlan && item.authorPlan !== "Gratuito"
      ? `<span class="badge ${item.authorPlan.includes("Premium") ? "diamond premium-glow" : "gold pro-glow"}">${escapeHtml(item.authorPlan)}</span>`
      : "";
    return `
      <article class="opportunity-card ${resolved ? "resolved" : ""}" data-opportunity-id="${item.id}">
        <div class="opportunity-card-header">
          <div class="opportunity-author"><span class="feed-avatar">${initials(item.authorName || "Cliente")}</span><div><strong>${escapeHtml(item.authorName || "Cliente")}</strong><div class="opportunity-meta"><span>${escapeHtml(item.city)}</span>${planBadge}</div></div></div>
          <span class="badge ${resolved ? "resolved-stamp" : "available"}">${resolved ? "RESOLVIDO" : "ABERTA"}</span>
        </div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
        <div class="opportunity-meta">
          <span>${escapeHtml(item.category)}</span><span>${escapeHtml(item.district)}, ${escapeHtml(item.city)}</span>
          <span>${escapeHtml(item.neededWhen)}</span><span>${opportunityDateLabel(item.createdAt)}</span>
        </div>
        <div class="opportunity-actions">
          ${!resolved && !own && item.authorWhatsapp ? `<a class="mini-button whatsapp" href="https://wa.me/55${escapeHtml(item.authorWhatsapp.replace(/\D/g, ""))}" target="_blank" rel="noreferrer">Chamar no WhatsApp</a>` : ""}
          ${own && !resolved ? `<button class="mini-button" type="button" data-resolve-opportunity="${item.id}">Marcar como resolvido</button><button class="mini-button" type="button" data-edit-opportunity="${item.id}">Editar</button>` : ""}
          ${(own || admin) ? `<button class="mini-button logout-button" type="button" data-delete-opportunity="${item.id}">Excluir</button>` : ""}
          ${!own ? `<button class="mini-button" type="button" data-report-opportunity="${item.id}">Denunciar</button>` : ""}
        </div>
      </article>
    `;
  }).join("");
}

let opportunitiesUnsubscribe = null;
function startOpportunityListener() {
  if (opportunitiesUnsubscribe) opportunitiesUnsubscribe();
  if (!state.user) {
    state.opportunities = [];
    renderOpportunityFeed();
    return;
  }
  const opportunitiesQuery = query(collection(db, "opportunities"), orderBy("createdAt", "desc"), limit(100));
  opportunitiesUnsubscribe = onSnapshot(opportunitiesQuery, snapshot => {
    const previousIds = new Set(state.opportunities.map(item => item.id));
    state.opportunities = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    renderOpportunityFeed();
    renderAdminOpportunityFeed();
    renderPublicationLimit();
    snapshot.docChanges().filter(change => change.type === "added").forEach(change => {
      const item = change.doc.data();
      if (previousIds.size && item.authorId !== state.user?.uid && Notification.permission === "granted") {
        new Notification("Nova oportunidade no Disponível Já", {
          body: `${item.title} · ${item.district}, ${item.city}`,
          icon: "assets/icon-192.png"
        });
      }
    });
  }, () => {
    els.opportunityFeed.innerHTML = `<article class="empty-state"><strong>Não foi possível carregar as oportunidades.</strong><p>Verifique se o Firestore está ativado no Firebase.</p></article>`;
  });
}

async function loadUserProfile() {
  if (!state.user?.uid) {
    state.profile = null;
    return;
  }
  const snapshot = await getDoc(doc(db, "users", state.user.uid));
  state.profile = snapshot.exists() ? snapshot.data() : null;
  const clientProfileForm = document.querySelector("#clientProfileForm");
  if (clientProfileForm && state.profile) {
    ["name", "whatsapp", "city", "district"].forEach(name => {
      const control = clientProfileForm.elements.namedItem(name);
      if (control) control.value = state.profile[name] || "";
    });
  }
  renderSession();
  renderPublicationLimit();
}

function initials(name) {
  return String(name || "Usuário").split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase();
}

function statusClass(status) {
  if (status === "Disponível") return "available";
  if (status === "Ocupado") return "busy";
  return "tomorrow";
}

function planClass(plan) {
  if (plan === "Premium") return "diamond";
  if (plan === "Pro") return "gold";
  return "";
}

function renderOptions(select, options, includeAll = false) {
  select.innerHTML = "";
  if (includeAll) {
    const all = document.createElement("option");
    all.value = "";
    all.textContent = "Todas";
    select.append(all);
  }
  options.forEach(option => {
    const item = document.createElement("option");
    item.value = option;
    item.textContent = option;
    select.append(item);
  });
}

function sortedProfessionals(list) {
  return [...list].sort((a, b) => {
    const planDiff = (planWeight[b.plan] || 0) - (planWeight[a.plan] || 0);
    if (planDiff) return planDiff;
    const availableDiff = Number(b.status === "Disponível") - Number(a.status === "Disponível");
    if (availableDiff) return availableDiff;
    return b.rating - a.rating;
  });
}

function filteredProfessionals() {
  const query = els.searchInput.value.trim().toLowerCase();
  const city = els.cityFilter.value;
  const category = els.categoryFilter.value;
  const status = els.statusFilter.value;

  return sortedProfessionals(professionals).filter(pro => {
    const haystack = `${pro.name} ${pro.profession} ${pro.category} ${pro.description} ${pro.city} ${pro.district}`.toLowerCase();
    return (!query || haystack.includes(query))
      && (!city || pro.city === city)
      && (!category || pro.category === category)
      && (!status || pro.status === status);
  });
}

function renderProfessionals() {
  const list = filteredProfessionals();
  els.resultCount.textContent = list.length === 1 ? "1 profissional" : `${list.length} profissionais`;
  els.professionalGrid.innerHTML = "";

  if (!list.length) {
    els.professionalGrid.innerHTML = `
      <article class="empty-state">
        <strong>Ainda não existem profissionais cadastrados.</strong>
        <p>Quando os primeiros profissionais do estado do Amapá se cadastrarem, eles aparecerão aqui.</p>
        <a class="button primary" href="#/cadastro-profissional">Me cadastrar como profissional</a>
      </article>
    `;
    return;
  }

  list.forEach(pro => {
    const card = document.createElement("article");
    card.className = "pro-card";
    card.innerHTML = `
      <div class="pro-head">
        <div class="avatar">${initials(pro.name)}</div>
        <div>
          <strong>${pro.name}</strong>
          <p>${pro.profession} em ${pro.district}, ${pro.city}</p>
        </div>
      </div>
      <div class="badge-row">
        <span class="badge ${statusClass(pro.status)}">${pro.status}</span>
        <span class="badge ${planClass(pro.plan)}">${pro.plan}</span>
      </div>
      <span class="rating">★ ${pro.rating.toFixed(1)} (${pro.reviews})</span>
      <p>${pro.description}</p>
      <div class="card-actions">
        <button class="mini-button" data-profile="${pro.id}">Ver perfil</button>
        <a class="mini-button whatsapp" href="https://wa.me/${pro.whatsapp}" target="_blank" rel="noreferrer">WhatsApp</a>
      </div>
    `;
    els.professionalGrid.append(card);
  });

  document.querySelectorAll("[data-profile]").forEach(button => {
    button.addEventListener("click", () => {
      const pro = professionals.find(item => item.id === button.dataset.profile);
      renderPublicProfile(pro);
      routeTo("perfil");
    });
  });
}

function renderPublicProfile(pro = professionals[0]) {
  if (!pro) {
    els.publicProfile.innerHTML = `
      <div class="empty-state">
        <strong>Nenhum perfil selecionado.</strong>
        <p>Os perfis públicos aparecerão após os profissionais reais se cadastrarem.</p>
      </div>
    `;
    return;
  }
  els.publicProfile.innerHTML = `
    <div class="profile-main">
      <div class="profile-photo">${initials(pro.name)}</div>
      <div>
        <h3>${pro.name}</h3>
        <p>${pro.profession} · ${pro.district}, ${pro.city}</p>
      </div>
      <div class="badge-row">
        <span class="badge ${statusClass(pro.status)}">${pro.status}</span>
        <span class="badge ${planClass(pro.plan)}">${pro.plan}</span>
      </div>
      <span class="rating">★ ${pro.rating.toFixed(2)} · ${pro.reviews} avaliações</span>
      <a class="button primary" href="https://wa.me/${pro.whatsapp}" target="_blank" rel="noreferrer">Chamar no WhatsApp</a>
    </div>
    <div>
      <h3>Descrição</h3>
      <p>${pro.description}</p>
      <p><strong>Experiência:</strong> ${pro.experience}</p>
      <p><strong>Valor médio:</strong> ${pro.averagePrice}</p>
      <p><strong>Geolocalização fase 2:</strong> aproximadamente ${pro.distanceKm} km de distância.</p>
      <h3>Fotos dos serviços</h3>
      <div class="portfolio-grid"><div class="portfolio-item"></div><div class="portfolio-item"></div><div class="portfolio-item"></div></div>
    </div>
  `;
}

function toRadians(value) {
  return value * Math.PI / 180;
}

function distanceInKm(origin, destination) {
  const earthKm = 6371;
  const dLat = toRadians(destination.lat - origin.lat);
  const dLng = toRadians(destination.lng - origin.lng);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(toRadians(origin.lat)) * Math.cos(toRadians(destination.lat))
    * Math.sin(dLng / 2) ** 2;
  return earthKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function nearbyProfessionals(origin = { lat: -0.0346, lng: -51.0694 }) {
  return professionals
    .map(pro => ({ ...pro, calculatedDistance: distanceInKm(origin, pro) }))
    .sort((a, b) => a.calculatedDistance - b.calculatedDistance);
}

function renderNearby(origin) {
  const list = nearbyProfessionals(origin);
  if (!list.length) {
    els.nearbyList.innerHTML = `
      <div class="empty-state compact">
        <strong>Nenhum profissional cadastrado ainda.</strong>
        <p>O mapa ficará pronto para exibir profissionais reais quando eles entrarem na plataforma.</p>
      </div>
    `;
    return;
  }
  els.nearbyList.innerHTML = list.map(pro => `
    <button class="nearby-card" type="button" data-profile="${pro.id}">
      <span class="avatar">${initials(pro.name)}</span>
      <span>
        <strong>${pro.name}</strong>
        <small>${pro.profession} · ${pro.calculatedDistance.toFixed(1)} km</small>
      </span>
      <em class="${statusClass(pro.status)}">${pro.status}</em>
    </button>
  `).join("");

  document.querySelectorAll(".nearby-card").forEach(button => {
    button.addEventListener("click", () => {
      const pro = professionals.find(item => item.id === button.dataset.profile);
      renderPublicProfile(pro);
      routeTo("perfil");
    });
  });
}

let mapInstance = null;
let mapMarkers = [];
let userMarker = null;
let currentOrigin = { lat: -0.0346, lng: -51.0694 };

function initMap() {
  renderNearby(currentOrigin);
  if (!els.mapCanvas || !window.L || mapInstance) {
    if (mapInstance) {
      setTimeout(() => mapInstance.invalidateSize(), 80);
    }
    return;
  }

  mapInstance = L.map("mapCanvas", {
    zoomControl: false
  }).setView([currentOrigin.lat, currentOrigin.lng], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(mapInstance);

  L.control.zoom({ position: "bottomright" }).addTo(mapInstance);
  drawMapMarkers();
}

function drawMapMarkers() {
  if (!mapInstance || !window.L) return;
  mapMarkers.forEach(marker => marker.remove());
  mapMarkers = [];

  professionals.forEach(pro => {
    const marker = L.marker([pro.lat, pro.lng]).addTo(mapInstance);
    marker.bindPopup(`<strong>${pro.name}</strong><br>${pro.profession}<br>${pro.status}`);
    mapMarkers.push(marker);
  });
}

function updateUserLocation(origin) {
  currentOrigin = origin;
  renderNearby(origin);
  if (!mapInstance || !window.L) return;
  if (userMarker) userMarker.remove();
  userMarker = L.circleMarker([origin.lat, origin.lng], {
    radius: 10,
    color: "#0a7cff",
    fillColor: "#0a7cff",
    fillOpacity: 0.9
  }).addTo(mapInstance);
  userMarker.bindPopup("Você está aqui");
  mapInstance.setView([origin.lat, origin.lng], 13);
}

function renderPlans() {
  els.plansGrid.innerHTML = plans.map(plan => `
    <article class="plan-card">
      <header>
        <strong>${plan.name}</strong>
        <span class="badge ${planClass(plan.name)}">${plan.price}/mês</span>
      </header>
      <ul>
        ${plan.features.map(feature => `<li>${feature}</li>`).join("")}
        ${(plan.blocked || []).map(feature => `<li>${feature}</li>`).join("")}
      </ul>
      <button class="mini-button" data-plan="${plan.name}">Solicitar upgrade</button>
    </article>
  `).join("");
}

function renderMetrics() {
  els.metricsGrid.innerHTML = metrics.map(([value, label]) => `
    <div class="metric-card">
      <strong>${value}</strong>
      <span>${label}</span>
    </div>
  `).join("");
}

function renderAdminOpportunityFeed() {
  if (!els.adminOpportunityFeed) return;
  const list = state.opportunities;
  els.adminFeedCount.textContent = `${list.length} ${list.length === 1 ? "publicação" : "publicações"}`;
  if (!list.length) {
    els.adminOpportunityFeed.innerHTML = `<div class="empty-state compact"><strong>Nenhuma oportunidade publicada.</strong><p>As novas publicações aparecerão aqui automaticamente.</p></div>`;
    return;
  }
  els.adminOpportunityFeed.innerHTML = list.map(item => `
    <article class="admin-feed-item">
      <div>
        <div class="opportunity-meta"><span>${escapeHtml(item.authorName || "Cliente")}</span><span>${escapeHtml(item.district || "")}, ${escapeHtml(item.city || "")}</span><span class="badge ${item.status === "resolved" ? "resolved-stamp" : "available"}">${item.status === "resolved" ? "RESOLVIDO" : "ABERTA"}</span></div>
        <strong>${escapeHtml(item.title || "")}</strong>
        <p>${escapeHtml(item.description || "")}</p>
        <small>${opportunityDateLabel(item.createdAt)} · ${escapeHtml(item.category || "")}</small>
      </div>
      <div class="admin-feed-actions">
        ${item.status !== "resolved" ? `<button class="mini-button" data-resolve-opportunity="${item.id}" type="button">Marcar resolvido</button>` : ""}
        <button class="mini-button logout-button" data-delete-opportunity="${item.id}" type="button">Excluir publicação</button>
      </div>
    </article>
  `).join("");
}

async function loadAdminDashboard() {
  if (state.user?.role !== "admin") return;
  renderMetrics();
  try {
    const [usersResult, professionalsResult, paymentsResult, reportsResult] = await Promise.allSettled([
      withTimeout(getDocs(collection(db, "users")), 8000),
      withTimeout(getDocs(collection(db, "professionals")), 8000),
      withTimeout(getDocs(query(collection(db, "payments"), where("status", "==", "pending"))), 8000),
      withTimeout(getDocs(query(collection(db, "reports"), where("status", "==", "pending"))), 8000)
    ]);

    const users = usersResult.status === "fulfilled" ? usersResult.value.docs.map(item => item.data()) : [];
    const professionalProfiles = professionalsResult.status === "fulfilled" ? professionalsResult.value.docs.map(item => item.data()) : [];
    const pendingPayments = paymentsResult.status === "fulfilled" ? paymentsResult.value.size : 0;
    const pendingReports = reportsResult.status === "fulfilled" ? reportsResult.value.size : 0;
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const professionalsCount = users.filter(user => user.role === "professional").length;
    const clientsCount = users.filter(user => user.role === "client").length;
    const availableCount = professionalProfiles.filter(profile => profile.status === "Disponível").length;
    const busyCount = professionalProfiles.filter(profile => profile.status === "Ocupado").length;
    const newCount = users.filter(user => (timestampDate(user.createdAt)?.getTime() || 0) >= weekAgo).length;
    const paidCount = users.filter(user => ["Pro", "Premium"].includes(user.professionalPlan) || ["Cliente Pro", "Cliente Premium"].includes(user.clientPlan)).length;
    metrics = [
      [String(professionalsCount), "Total de profissionais"],
      [String(clientsCount), "Total de clientes"],
      [String(availableCount), "Disponíveis agora"],
      [String(busyCount), "Ocupados"],
      [String(newCount), "Novos cadastros"],
      [String(paidCount), "Assinaturas Pro/Premium"],
      [String(pendingPayments), "Pagamentos pendentes"],
      [String(pendingReports), "Denúncias pendentes"]
    ];
    renderMetrics();
    renderAdminOpportunityFeed();
  } catch {
    document.querySelector("#adminCommandStatus").textContent = "Alguns dados demoraram para carregar. Tente atualizar o painel.";
  }
}

function financeLinkField(plan) {
  return {
    Pro: "professionalProLink",
    Premium: "professionalPremiumLink",
    "Cliente Pro": "clientProLink",
    "Cliente Premium": "clientPremiumLink"
  }[plan];
}

function renderFinanceSummary() {
  if (!els.financeSummary) return;
  const settings = state.financeSettings;
  if (!settings) {
    els.financeSummary.innerHTML = `<div class="finance-summary-row"><strong>Financeiro ainda não configurado</strong><span>Clique em Editar para cadastrar Pix e links.</span></div>`;
    return;
  }
  const entries = [
    ["Pix", settings.pixKey ? `Configurado · ${settings.pixType || "Chave"}` : "Não configurado"],
    ["Profissional Pro", settings.professionalProLink ? "Link configurado" : "Sem link"],
    ["Profissional Premium", settings.professionalPremiumLink ? "Link configurado" : "Sem link"],
    ["Cliente Pro", settings.clientProLink ? "Link configurado" : "Sem link"],
    ["Cliente Premium", settings.clientPremiumLink ? "Link configurado" : "Sem link"]
  ];
  els.financeSummary.innerHTML = entries.map(([label, value]) => `<div class="finance-summary-row"><strong>${label}</strong><span>${value}</span></div>`).join("");
}

function fillFinanceForm() {
  if (!state.financeSettings) return;
  ["pixCpf", "pixKey", "pixType", "professionalProLink", "professionalPremiumLink", "clientProLink", "clientPremiumLink"].forEach(name => {
    const control = els.financeForm.elements.namedItem(name);
    if (control) control.value = state.financeSettings[name] || "";
  });
}

async function loadFinanceSettings() {
  if (state.user?.role !== "admin") return;
  try {
    const snapshot = await getDoc(doc(db, "financeSettings", "main"));
    state.financeSettings = snapshot.exists() ? snapshot.data() : null;
    renderFinanceSummary();
    fillFinanceForm();
  } catch {
    els.financeSummary.innerHTML = `<div class="finance-summary-row"><strong>Não foi possível carregar o financeiro.</strong><span>Tente novamente.</span></div>`;
  }
}

async function loadPublicFinanceSettings() {
  try {
    const snapshot = await getDoc(doc(db, "publicSettings", "payments"));
    return snapshot.exists() ? snapshot.data() : {};
  } catch {
    return {};
  }
}

async function ensureUserDocument(firebaseUser, role, extra = {}) {
  if (!firebaseUser) return;
  const userRef = doc(db, "users", firebaseUser.uid);
  const existing = await getDoc(userRef);
  if (!existing.exists()) {
    await setDoc(userRef, {
      email: firebaseUser.email || "",
      name: firebaseUser.displayName || extra.name || "",
      whatsapp: extra.whatsapp || "",
      city: extra.city || "",
      district: extra.district || "",
      role,
      clientPlan: "Gratuito",
      professionalPlan: "Gratuito",
      notificationsEnabled: false,
      createdAt: serverTimestamp()
    });
  }
}

async function submitOpportunity(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const title = String(form.get("title")).trim();
  const description = String(form.get("description")).trim();
  const contentError = opportunityContentError(title, description);
  if (contentError) {
    els.opportunityFormStatus.textContent = contentError;
    return;
  }

  if (!state.editingOpportunityId) {
    const limitError = canPublishOpportunity();
    if (limitError) {
      els.opportunityFormStatus.textContent = limitError;
      return;
    }
  }

  const payload = {
    title,
    description,
    category: String(form.get("category")),
    city: String(form.get("city")),
    district: String(form.get("district")).trim(),
    neededWhen: String(form.get("neededWhen")),
    updatedAt: serverTimestamp()
  };

  try {
    if (state.editingOpportunityId) {
      await updateDoc(doc(db, "opportunities", state.editingOpportunityId), payload);
      els.opportunityFormStatus.textContent = "Publicação atualizada sem enviar nova notificação.";
    } else {
      await addDoc(collection(db, "opportunities"), {
        ...payload,
        authorId: state.user.uid,
        authorName: state.profile.name || state.user.email,
        authorWhatsapp: state.profile.whatsapp,
        authorPlan: state.profile.clientPlan || "Gratuito",
        status: "open",
        createdAt: serverTimestamp()
      });
      els.opportunityFormStatus.textContent = "Oportunidade publicada.";
    }
    state.editingOpportunityId = null;
    event.currentTarget.reset();
    setTimeout(() => { els.composerOverlay.hidden = true; }, 700);
  } catch {
    els.opportunityFormStatus.textContent = "Não foi possível publicar. Confirme seu cadastro e tente novamente.";
  }
}

async function opportunityAction(event) {
  const resolveId = event.target.dataset.resolveOpportunity;
  const editId = event.target.dataset.editOpportunity;
  const deleteId = event.target.dataset.deleteOpportunity;
  const reportId = event.target.dataset.reportOpportunity;

  try {
    if (resolveId) {
      await updateDoc(doc(db, "opportunities", resolveId), { status: "resolved", resolvedAt: serverTimestamp(), updatedAt: serverTimestamp() });
    }
    if (deleteId) {
      await deleteDoc(doc(db, "opportunities", deleteId));
    }
    if (editId) {
      const item = state.opportunities.find(opportunity => opportunity.id === editId);
      if (!item) return;
      state.editingOpportunityId = editId;
      els.composerOverlay.hidden = false;
      Object.entries({
        title: item.title,
        description: item.description,
        category: item.category,
        city: item.city,
        district: item.district,
        neededWhen: item.neededWhen
      }).forEach(([name, value]) => {
        const control = els.opportunityForm.elements.namedItem(name);
        if (control) control.value = value;
      });
      els.opportunityForm.scrollIntoView({ behavior: "smooth" });
    }
    if (reportId) {
      const reason = window.prompt("Informe o motivo da denúncia: golpe, spam, conteúdo ofensivo ou serviço ilegal.");
      if (!reason?.trim()) return;
      await addDoc(collection(db, "reports"), {
        opportunityId: reportId,
        reporterId: state.user.uid,
        reason: reason.trim().slice(0, 250),
        status: "pending",
        createdAt: serverTimestamp()
      });
      window.alert("Denúncia enviada para análise.");
    }
  } catch {
    window.alert("Não foi possível concluir esta ação.");
  }
}

async function requestNotifications() {
  if (!("Notification" in window)) {
    els.notificationButton.textContent = "Notificações indisponíveis";
    return;
  }
  const permission = await Notification.requestPermission();
  const enabled = permission === "granted";
  els.notificationButton.textContent = enabled ? "Notificações ativadas" : "Ativar notificações";
  if (state.user) {
    await setDoc(doc(db, "users", state.user.uid), { notificationsEnabled: enabled }, { merge: true });
  }
}

async function submitPaymentRequest(event) {
  event.preventDefault();
  if (!state.user) {
    els.paymentRequestStatus.textContent = "Entre na sua conta para solicitar um plano.";
    return;
  }
  const form = new FormData(event.currentTarget);
  const file = form.get("receipt");
  if (!(file instanceof File) || !file.size) return;
  if (file.size > 5 * 1024 * 1024) {
    els.paymentRequestStatus.textContent = "O comprovante deve ter no máximo 5 MB.";
    return;
  }
  try {
    els.paymentRequestStatus.textContent = "Enviando comprovante...";
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const receiptRef = ref(storage, `receipts/${state.user.uid}/${Date.now()}-${safeName}`);
    await uploadBytes(receiptRef, file, { contentType: file.type });
    const receiptUrl = await getDownloadURL(receiptRef);
    await addDoc(collection(db, "payments"), {
      userId: state.user.uid,
      userEmail: state.user.email,
      accountRole: state.user.role,
      payerName: String(form.get("payerName")).trim(),
      plan: String(form.get("plan")),
      price: String(form.get("price")),
      receiptUrl,
      status: "pending",
      createdAt: serverTimestamp()
    });
    els.paymentRequestStatus.textContent = "Comprovante enviado. Aguarde a análise do administrador.";
    event.currentTarget.reset();
  } catch {
    els.paymentRequestStatus.textContent = "Não foi possível enviar o comprovante. Verifique se o Firebase Storage está ativado.";
  }
}

async function loadAdminReviews() {
  if (state.user?.role !== "admin") return;
  try {
    const paymentsSnapshot = await getDocs(query(collection(db, "payments"), where("status", "==", "pending"), limit(50)));
    els.adminPaymentList.innerHTML = paymentsSnapshot.empty ? "<p>Nenhum pagamento pendente.</p>" : paymentsSnapshot.docs.map(item => {
      const payment = item.data();
      return `<article class="admin-review-item"><strong>${escapeHtml(payment.plan)} · R$ ${escapeHtml(payment.price)}</strong><span>${escapeHtml(payment.userEmail)} · Pagador: ${escapeHtml(payment.payerName)}</span><a class="mini-button" href="${escapeHtml(payment.receiptUrl)}" target="_blank" rel="noreferrer">Ver comprovante</a><div class="admin-review-actions"><button class="mini-button" data-approve-payment="${item.id}" type="button">Aprovar</button><button class="mini-button logout-button" data-reject-payment="${item.id}" type="button">Recusar</button></div></article>`;
    }).join("");

    const reportsSnapshot = await getDocs(query(collection(db, "reports"), where("status", "==", "pending"), limit(50)));
    els.adminReportList.innerHTML = reportsSnapshot.empty ? "<p>Nenhuma denúncia pendente.</p>" : reportsSnapshot.docs.map(item => {
      const report = item.data();
      return `<article class="admin-review-item"><strong>Publicação denunciada</strong><span>${escapeHtml(report.reason)}</span><div class="admin-review-actions"><button class="mini-button logout-button" data-admin-delete-opportunity="${report.opportunityId}" data-report-id="${item.id}" type="button">Excluir publicação</button><button class="mini-button" data-dismiss-report="${item.id}" type="button">Arquivar denúncia</button></div></article>`;
    }).join("");
  } catch {
    els.adminPaymentList.innerHTML = "<p>Ative o Firestore para visualizar pagamentos.</p>";
    els.adminReportList.innerHTML = "<p>Ative o Firestore para visualizar denúncias.</p>";
  }
}

async function adminReviewAction(event) {
  const approveId = event.target.dataset.approvePayment;
  const rejectId = event.target.dataset.rejectPayment;
  const deleteOpportunityId = event.target.dataset.adminDeleteOpportunity;
  const dismissReportId = event.target.dataset.dismissReport;
  try {
    if (approveId) {
      const paymentRef = doc(db, "payments", approveId);
      const paymentSnapshot = await getDoc(paymentRef);
      const payment = paymentSnapshot.data();
      const planField = payment.accountRole === "professional" ? "professionalPlan" : "clientPlan";
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await setDoc(doc(db, "users", payment.userId), { [planField]: payment.plan, planExpiresAt: expiresAt }, { merge: true });
      await updateDoc(paymentRef, { status: "approved", reviewedAt: serverTimestamp(), reviewedBy: state.user.uid });
    }
    if (rejectId) await updateDoc(doc(db, "payments", rejectId), { status: "rejected", reviewedAt: serverTimestamp(), reviewedBy: state.user.uid });
    if (deleteOpportunityId) {
      await deleteDoc(doc(db, "opportunities", deleteOpportunityId));
      await updateDoc(doc(db, "reports", event.target.dataset.reportId), { status: "actioned", reviewedAt: serverTimestamp() });
    }
    if (dismissReportId) await updateDoc(doc(db, "reports", dismissReportId), { status: "dismissed", reviewedAt: serverTimestamp() });
    await loadAdminReviews();
  } catch {
    window.alert("Não foi possível concluir a análise.");
  }
}

function attachForms() {
  document.querySelector("#cadastro-profissional form").addEventListener("submit", event => {
    event.preventDefault();
    registerAccount(event.currentTarget, "professional", form => ({
        name: String(form.get("name")),
        whatsapp: String(form.get("whatsapp")),
        city: String(form.get("city")),
        district: String(form.get("district"))
      }));
  });

  document.querySelector("#cadastro-cliente form").addEventListener("submit", event => {
    event.preventDefault();
    registerAccount(event.currentTarget, "client", form => ({
        name: String(form.get("name")),
        whatsapp: String(form.get("whatsapp")),
        city: String(form.get("city")),
        district: String(form.get("district"))
      }));
  });

  document.querySelector("#loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = document.querySelector("#loginStatus");
    setSubmitBusy(event.currentTarget, true, "Entrando...");
    setFormStatus(status, "Verificando sua conta...", "info");
    try {
      const { user } = await withTimeout(signInWithEmailAndPassword(auth, String(form.get("email")), String(form.get("password"))), 12000);
      setFormStatus(status, "Login realizado. Abrindo sua área...", "success");
      await enterSignedUser(user, "client");
    } catch (error) {
      setFormStatus(status, authErrorMessage(error), "error");
    } finally {
      setSubmitBusy(event.currentTarget, false);
    }
  });

  document.querySelector("#googleLogin").addEventListener("click", () => {
    signInClientWithGoogle(document.querySelector("#loginStatus"));
  });

  document.querySelector("#clientGoogleLogin").addEventListener("click", () => {
    signInClientWithGoogle(document.querySelector("#clientAccessStatus"));
  });

  document.querySelector("#professionalGoogleLogin").addEventListener("click", () => {
    signInWithPopup(auth, googleProvider)
      .then(async ({ user }) => {
        if (user.email?.toLowerCase() === ADMIN_EMAIL) {
          await ensureUserDocument(user, "admin");
          setUser(userFromFirebase(user, "admin"));
          routeTo("admin");
          return;
        }
        await ensureUserDocument(user, "professional");
        saveRole(user.email, "professional");
        setUser(userFromFirebase(user, "professional"));
        routeTo("profissional");
      })
      .catch(error => {
        document.querySelector("#professionalFormStatus").textContent = authErrorMessage(error);
      });
  });

  els.financeForm.addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = document.querySelector("#financeStatus");
    const settings = {
      pixCpf: String(form.get("pixCpf")).trim(),
      pixKey: String(form.get("pixKey")).trim(),
      pixType: String(form.get("pixType")),
      professionalProLink: String(form.get("professionalProLink")).trim(),
      professionalPremiumLink: String(form.get("professionalPremiumLink")).trim(),
      clientProLink: String(form.get("clientProLink")).trim(),
      clientPremiumLink: String(form.get("clientPremiumLink")).trim(),
      updatedAt: serverTimestamp(),
      updatedBy: state.user.uid
    };
    try {
      await setDoc(doc(db, "financeSettings", "main"), settings);
      await setDoc(doc(db, "publicSettings", "payments"), {
        pixKey: settings.pixKey,
        pixType: settings.pixType,
        professionalProLink: settings.professionalProLink,
        professionalPremiumLink: settings.professionalPremiumLink,
        clientProLink: settings.clientProLink,
        clientPremiumLink: settings.clientPremiumLink,
        updatedAt: serverTimestamp()
      });
      state.financeSettings = settings;
      renderFinanceSummary();
      els.financeForm.hidden = true;
      status.textContent = "";
      els.editFinanceButton.textContent = "Editar";
    } catch {
      status.textContent = "Não foi possível salvar as configurações.";
    }
  });

  els.editFinanceButton.addEventListener("click", () => {
    fillFinanceForm();
    els.financeForm.hidden = !els.financeForm.hidden;
    els.editFinanceButton.textContent = els.financeForm.hidden ? "Editar" : "Fechar";
  });

  document.querySelector("#cancelFinanceButton").addEventListener("click", () => {
    els.financeForm.hidden = true;
    els.editFinanceButton.textContent = "Editar";
  });

  document.querySelectorAll("[data-admin-target]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelector(`#${button.dataset.adminTarget}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  });

  document.querySelectorAll("[data-admin-message]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelector("#adminCommandStatus").textContent = button.dataset.adminMessage;
    });
  });

  document.querySelector("#clientProfileForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const status = document.querySelector("#clientProfileStatus");
    try {
      await setDoc(doc(db, "users", state.user.uid), {
        name: String(form.get("name")).trim(),
        whatsapp: String(form.get("whatsapp")).replace(/\D/g, ""),
        city: String(form.get("city")),
        district: String(form.get("district")).trim()
      }, { merge: true });
      await loadUserProfile();
      status.textContent = "Perfil salvo. Seu WhatsApp aparecerá somente pelo botão de contato.";
      setTimeout(() => { els.clientProfileOverlay.hidden = true; }, 700);
    } catch {
      status.textContent = "Não foi possível salvar o perfil.";
    }
  });

  els.opportunityForm.addEventListener("submit", submitOpportunity);
  els.opportunityFeed.addEventListener("click", opportunityAction);
  els.notificationButton.addEventListener("click", requestNotifications);
  els.paymentRequestForm.addEventListener("submit", submitPaymentRequest);
  els.adminPaymentList.addEventListener("click", adminReviewAction);
  els.adminReportList.addEventListener("click", adminReviewAction);
  els.adminOpportunityFeed.addEventListener("click", opportunityAction);
  document.querySelector("#openOpportunityForm").addEventListener("click", () => {
    const error = canPublishOpportunity();
    if (error) {
      els.publicationLimit.textContent = error;
      return;
    }
    state.editingOpportunityId = null;
    els.opportunityForm.reset();
    els.composerOverlay.hidden = false;
  });
  document.querySelector("#cancelOpportunityForm").addEventListener("click", () => {
    state.editingOpportunityId = null;
    els.composerOverlay.hidden = true;
  });
  document.querySelector("#closeOpportunityForm").addEventListener("click", () => {
    state.editingOpportunityId = null;
    els.composerOverlay.hidden = true;
  });
  els.composerOverlay.addEventListener("click", event => {
    if (event.target === els.composerOverlay) els.composerOverlay.hidden = true;
  });

  els.menuTrigger.addEventListener("click", () => {
    els.accountMenu.hidden = !els.accountMenu.hidden;
    els.menuTrigger.setAttribute("aria-expanded", String(!els.accountMenu.hidden));
    els.menuTrigger.setAttribute("aria-label", els.accountMenu.hidden ? "Abrir menu" : "Fechar menu");
  });

  els.profileTrigger.addEventListener("click", event => {
    event.preventDefault();
    els.accountMenu.hidden = !els.accountMenu.hidden;
  });

  els.toggleEmailButton.addEventListener("click", () => {
    const hidden = els.menuProfileEmail.textContent === "E-mail oculto";
    els.menuProfileEmail.textContent = hidden ? state.user.email : "E-mail oculto";
    els.toggleEmailButton.textContent = hidden ? "Ocultar e-mail" : "Mostrar e-mail";
  });

  document.querySelector("#editClientProfileButton").addEventListener("click", () => {
    els.accountMenu.hidden = true;
    els.clientProfileOverlay.hidden = false;
  });

  document.querySelector("#closeClientProfile").addEventListener("click", () => { els.clientProfileOverlay.hidden = true; });
  document.querySelector("#cancelClientProfile").addEventListener("click", () => { els.clientProfileOverlay.hidden = true; });
  els.clientProfileOverlay.addEventListener("click", event => {
    if (event.target === els.clientProfileOverlay) els.clientProfileOverlay.hidden = true;
  });

  document.querySelector("#accountMenuLogout").addEventListener("click", logout);
  document.querySelectorAll("[data-menu-link]").forEach(link => {
    link.addEventListener("click", () => { els.accountMenu.hidden = true; });
  });

  document.addEventListener("click", event => {
    if (els.accountMenu.hidden || els.accountMenu.contains(event.target) || els.menuTrigger.contains(event.target)) return;
    els.accountMenu.hidden = true;
    els.menuTrigger.setAttribute("aria-expanded", "false");
    els.menuTrigger.setAttribute("aria-label", "Abrir menu");
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || els.accountMenu.hidden) return;
    els.accountMenu.hidden = true;
    els.menuTrigger.setAttribute("aria-expanded", "false");
    els.menuTrigger.setAttribute("aria-label", "Abrir menu");
    els.menuTrigger.focus();
  });
  document.querySelectorAll(".request-plan").forEach(button => {
    button.addEventListener("click", async () => {
      if (!state.user) {
        routeTo("entrar");
        return;
      }
      const publicSettings = await loadPublicFinanceSettings();
      const paymentLink = publicSettings[financeLinkField(button.dataset.requestPlan)];
      if (paymentLink) window.open(paymentLink, "_blank", "noopener,noreferrer");
      els.paymentRequestForm.hidden = false;
      els.paymentRequestForm.elements.plan.value = button.dataset.requestPlan;
      els.paymentRequestForm.elements.price.value = button.dataset.requestPrice;
      document.querySelector("#selectedPaymentPlan").textContent = `${button.dataset.requestPlan} · R$ ${button.dataset.requestPrice}/mês`;
      els.paymentRequestForm.scrollIntoView({ behavior: "smooth" });
    });
  });
  document.querySelectorAll("[data-plan]").forEach(button => {
    button.addEventListener("click", async () => {
      if (!state.user) {
        routeTo("entrar");
        return;
      }
      const selectedPlan = plans.find(plan => plan.name === button.dataset.plan);
      const publicSettings = await loadPublicFinanceSettings();
      const paymentLink = publicSettings[financeLinkField(selectedPlan.name)];
      if (paymentLink) window.open(paymentLink, "_blank", "noopener,noreferrer");
      els.paymentRequestForm.hidden = false;
      els.paymentRequestForm.elements.plan.value = selectedPlan.name;
      els.paymentRequestForm.elements.price.value = selectedPlan.price.replace("R$ ", "");
      document.querySelector("#selectedPaymentPlan").textContent = `${selectedPlan.name} · ${selectedPlan.price}/mês`;
      els.paymentRequestForm.scrollIntoView({ behavior: "smooth" });
    });
  });

  els.useLocationButton.addEventListener("click", () => {
    if (!navigator.geolocation) {
      els.geoStatus.textContent = "Seu navegador não liberou geolocalização.";
      return;
    }
    els.geoStatus.textContent = "Pedindo permissão de localização...";
    navigator.geolocation.getCurrentPosition(position => {
      const origin = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };
      els.geoStatus.textContent = "Localização ativa. Lista ordenada por distância real.";
      updateUserLocation(origin);
    }, () => {
      els.geoStatus.textContent = "Permissão negada. Mostrando referência central de Macapá.";
      updateUserLocation({ lat: -0.0346, lng: -51.0694 });
    }, {
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 60000
    });
  });
}

function initTabs() {
  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(item => item.classList.remove("active"));
      document.querySelectorAll(".panel").forEach(item => item.classList.remove("active"));
      tab.classList.add("active");
      document.querySelector(`#${tab.dataset.panel}`).classList.add("active");
    });
  });

  document.querySelectorAll("#statusButtons button").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("#statusButtons button").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
    });
  });
}

function initPwa() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" })
      .then(registration => registration.update())
      .catch(() => {});
  }

  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    els.installButton.hidden = false;
  });

  els.installButton.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    els.installButton.hidden = true;
  });
}

function initFirebasePlaceholder() {
  window.disponivelJaFirebaseCollections = {
    users: "users",
    professionals: "professionals",
    clients: "clients",
    reviews: "reviews",
    plans: "plans",
    subscriptions: "subscriptions",
    payments: "payments",
    financeSettings: "financeSettings",
    categories: "categories",
    professions: "professions",
    favorites: "favorites",
    contactHistory: "contactHistory"
  };
}

renderOptions(els.categoryFilter, categories, true);
renderOptions(els.professionalCategory, categories);
renderOptions(els.professionSelect, civilProfessions);
renderOptions(els.cityFilter, cities, true);
document.querySelectorAll(".registration-city").forEach(select => renderOptions(select, cities));
renderOptions(els.opportunityCityFilter, cities, true);
renderOptions(document.querySelector("#opportunityCity"), cities);
renderOptions(els.opportunityCategoryFilter, categories, true);
renderOptions(document.querySelector("#opportunityCategory"), categories);
renderProfessionals();
renderPublicProfile();
renderPlans();
renderMetrics();
renderNearby(currentOrigin);
attachForms();
initTabs();
initPwa();
initFirebasePlaceholder();
renderSession();
renderRoute();

onAuthStateChanged(auth, user => {
  if (!user) {
    setUser(null);
    startOpportunityListener();
    return;
  }
  const signedUser = userFromFirebase(user, "client");
  setUser(signedUser);
  loadUserProfile().then(() => {
    startOpportunityListener();
    renderPublicationLimit();
  });
  const route = getRoute();
  if (route === "entrar" || route === "acesso-cliente") {
    if (signedUser.role === "admin") routeTo("admin");
    else if (signedUser.role === "professional") routeTo("profissional");
    else routeClientAfterLogin();
  } else {
    renderRoute();
  }
});

[els.searchInput, els.cityFilter, els.categoryFilter, els.statusFilter].forEach(control => {
  control.addEventListener("input", renderProfessionals);
  control.addEventListener("change", renderProfessionals);
});

[els.opportunityCityFilter, els.opportunityCategoryFilter, els.opportunityStatusFilter].forEach(control => {
  control.addEventListener("change", renderOpportunityFeed);
});

els.searchButton.addEventListener("click", renderProfessionals);
els.searchInput.addEventListener("keydown", event => {
  if (event.key === "Enter") renderProfessionals();
});

els.loginNav.addEventListener("click", event => {
  if (state.user) {
    event.preventDefault();
    logout();
  }
});

els.backButton.addEventListener("click", () => {
  const route = getRoute();
  const dashboard = dashboardRoute();
  if (state.user && route !== dashboard) {
    routeTo(dashboard);
    return;
  }
  routeTo("inicio");
});

els.logoutButton.addEventListener("click", logout);
document.querySelectorAll("[data-account-logout]").forEach(button => button.addEventListener("click", logout));

window.addEventListener("hashchange", renderRoute);

document.querySelectorAll(".client-gate").forEach(link => {
  link.addEventListener("click", event => {
    pendingClientRoute = link.dataset.intent || "buscar";
    sessionStorage.setItem("disponivelJaPendingRoute", pendingClientRoute);
    if (state.user?.role === "client") {
      event.preventDefault();
      routeClientAfterLogin();
    }
  });
});
