const initialEmails = [
  { id: 1, sender: "GitHub", email: "noreply@github.com", initials: "GH", color: "#303b62", subject: "Your repository has a new activity", preview: "There was recent activity in your project repository.", category: "Updates", date: "10:42 AM", unread: true, starred: true, folder: "inbox" },
  { id: 2, sender: "LinkedIn", email: "jobs-noreply@linkedin.com", initials: "in", color: "#174d79", subject: "3 new job recommendations for you", preview: "Explore roles that match your engineering profile.", category: "Social", date: "09:18 AM", unread: true, starred: false, folder: "inbox" },
  { id: 3, sender: "PT. Example Engineering", email: "recruitment@example.com", initials: "EE", color: "#315b56", subject: "Undangan interview – Electrical Engineer", preview: "We would like to invite you to an interview session...", category: "Work", date: "08:35 AM", unread: true, starred: true, folder: "inbox" },
  { id: 4, sender: "Google", email: "no-reply@accounts.google.com", initials: "G", color: "#594a35", subject: "Security alert for your Google Account", preview: "Your account security information was updated.", category: "Updates", date: "Yesterday", unread: true, starred: false, folder: "inbox" },
  { id: 5, sender: "Tokopedia", email: "notification@tokopedia.com", initials: "T", color: "#315e4e", subject: "Your monthly transaction summary", preview: "Here is a quick look at your recent transactions.", category: "Finance", date: "Yesterday", unread: false, starred: false, folder: "inbox" },
  { id: 6, sender: "Microsoft", email: "account-security@microsoft.com", initials: "MS", color: "#31516b", subject: "Unusual sign-in activity", preview: "We noticed something unusual about a recent sign-in.", category: "Updates", date: "Nov 27", unread: true, starred: false, folder: "inbox" },
  { id: 7, sender: "Festo", email: "news@festo.com", initials: "F", color: "#5a4b36", subject: "Automation technology – November news", preview: "Discover the latest updates in industrial automation.", category: "Work", date: "Nov 27", unread: false, starred: true, folder: "inbox" },
  { id: 8, sender: "Canva", email: "team@canva.com", initials: "C", color: "#4d426f", subject: "Your design is ready to share", preview: "Your latest design has been successfully saved.", category: "Social", date: "Nov 26", unread: true, starred: false, folder: "inbox" },
  { id: 9, sender: "Coursera", email: "no-reply@coursera.org", initials: "Co", color: "#60454a", subject: "Continue learning this week", preview: "Pick up where you left off in your course.", category: "Updates", date: "Nov 25", unread: false, starred: false, folder: "inbox" },
  { id: 10, sender: "Bank Example", email: "info@bank-example.test", initials: "B", color: "#5d5237", subject: "Monthly account statement", preview: "Your account statement is now available.", category: "Finance", date: "Nov 24", unread: true, starred: false, folder: "inbox" },
  { id: 11, sender: "Wimatic Team", email: "team@wimatic.example", initials: "WT", color: "#3b4d68", subject: "Weekly project coordination", preview: "Please review the updated project schedule.", category: "Work", date: "Nov 23", unread: false, starred: false, folder: "inbox" },
  { id: 12, sender: "YouTube", email: "no-reply@youtube.com", initials: "Y", color: "#693b48", subject: "New videos from channels you follow", preview: "There are new videos waiting for you.", category: "Social", date: "Nov 22", unread: true, starred: false, folder: "inbox" }
];

let emails = initialEmails.map(email => ({ ...email }));
let activeFolder = "inbox";
let selectedIds = new Set();
let toastTimer;

const $ = (id) => document.getElementById(id);
const emailList = $("emailList");
const deleteDialog = $("deleteDialog");

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function getVisibleEmails() {
  const query = $("searchInput").value.trim().toLowerCase();
  return emails.filter(email => {
    const inFolder = activeFolder === "inbox" ? email.folder === "inbox"
      : activeFolder === "starred" ? email.starred && email.folder !== "trash"
      : email.folder === activeFolder;
    const matches = !query || [email.sender, email.email, email.subject, email.preview, email.category]
      .some(value => value.toLowerCase().includes(query));
    return inFolder && matches;
  });
}

function renderEmails() {
  const visible = getVisibleEmails();
  emailList.innerHTML = visible.map(email => {
    const selected = selectedIds.has(email.id);
    const categoryClass = email.category.toLowerCase();
    return `<tr class="${email.unread ? "unread" : ""} ${selected ? "selected" : ""}" data-row-id="${email.id}">
      <td><input type="checkbox" class="row-check" data-id="${email.id}" aria-label="Select email from ${escapeHTML(email.sender)}" ${selected ? "checked" : ""}></td>
      <td><button class="star-btn ${email.starred ? "starred" : ""}" data-star-id="${email.id}" aria-label="${email.starred ? "Unstar" : "Star"} email">${email.starred ? "★" : "☆"}</button></td>
      <td><div class="sender-cell"><span class="sender-avatar" style="background:${email.color}">${escapeHTML(email.initials)}</span><span class="sender-name">${escapeHTML(email.sender)}</span></div></td>
      <td class="subject-cell"><span class="subject-main">${escapeHTML(email.subject)}</span><span class="subject-preview">— ${escapeHTML(email.preview)}</span>${email.unread ? '<span class="unread-dot"></span>' : ""}</td>
      <td><span class="category-pill ${categoryClass}">${escapeHTML(email.category)}</span></td>
      <td class="date-cell">${escapeHTML(email.date)}</td>
    </tr>`;
  }).join("");

  $("emptyState").hidden = visible.length !== 0;
  $("emailTotal").textContent = `${visible.length} ${visible.length === 1 ? "message" : "messages"}`;
  $("showingText").textContent = visible.length ? `Showing 1–${visible.length} of ${visible.length}` : "Showing 0 messages";
  const allSelected = visible.length > 0 && visible.every(email => selectedIds.has(email.id));
  $("selectAll").checked = allSelected;
  $("selectAll").indeterminate = !allSelected && visible.some(email => selectedIds.has(email.id));
  updateBulkToolbar();
  updateStats();
}

function updateBulkToolbar() {
  const count = selectedIds.size;
  $("bulkToolbar").hidden = count === 0;
  $("selectedCount").textContent = count;
}

function updateStats() {
  const activeEmails = emails.filter(email => email.folder === "inbox");
  $("totalStat").textContent = activeEmails.length;
  $("unreadStat").textContent = activeEmails.filter(email => email.unread).length;
  $("starredStat").textContent = emails.filter(email => email.starred && email.folder !== "trash").length;
  $("inboxCount").textContent = activeEmails.filter(email => email.unread).length;
  $("trashCount").textContent = emails.filter(email => email.folder === "trash").length;
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function setFolder(folder) {
  activeFolder = folder;
  selectedIds.clear();
  const labels = { inbox: "Inbox", starred: "Starred", sent: "Sent", drafts: "Drafts", archive: "Archive", trash: "Trash" };
  $("currentFolder").textContent = labels[folder];
  $("pageTitle").innerHTML = `${labels[folder]}<span class="title-period">.</span>`;
  $("listTitle").textContent = folder === "inbox" ? "All inbox" : labels[folder];
  $("searchInput").value = "";
  document.querySelectorAll(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.folder === folder));
  renderEmails();
}

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => setFolder(button.dataset.folder));
});

$("selectAll").addEventListener("change", event => {
  const visible = getVisibleEmails();
  if (event.target.checked) visible.forEach(email => selectedIds.add(email.id));
  else visible.forEach(email => selectedIds.delete(email.id));
  renderEmails();
});

emailList.addEventListener("change", event => {
  if (!event.target.matches(".row-check")) return;
  const id = Number(event.target.dataset.id);
  if (event.target.checked) selectedIds.add(id);
  else selectedIds.delete(id);
  renderEmails();
});

emailList.addEventListener("click", event => {
  const starButton = event.target.closest("[data-star-id]");
  if (starButton) {
    const email = emails.find(item => item.id === Number(starButton.dataset.starId));
    if (email) {
      email.starred = !email.starred;
      renderEmails();
      showToast(email.starred ? "Email added to Starred." : "Email removed from Starred.");
    }
    return;
  }
  const row = event.target.closest("tr[data-row-id]");
  if (row && !event.target.closest("input,button")) {
    const email = emails.find(item => item.id === Number(row.dataset.rowId));
    if (email && email.unread) {
      email.unread = false;
      renderEmails();
      showToast("Email marked as read.");
    } else if (email) {
      showInfo("Email preview", `${email.sender}: ${email.subject}\n\n${email.preview}\n\nThis is sample content. Email detail view will be added in a later step.`);
    }
  }
});

$("searchInput").addEventListener("input", () => {
  selectedIds.clear();
  renderEmails();
});

$("clearSelectionBtn").addEventListener("click", () => {
  selectedIds.clear();
  renderEmails();
});

$("markReadBtn").addEventListener("click", () => {
  emails.forEach(email => { if (selectedIds.has(email.id)) email.unread = false; });
  const count = selectedIds.size;
  selectedIds.clear();
  renderEmails();
  showToast(`${count} email marked as read.`);
});

$("archiveBtn").addEventListener("click", () => {
  const count = selectedIds.size;
  emails.forEach(email => { if (selectedIds.has(email.id) && email.folder !== "trash") email.folder = "archive"; });
  selectedIds.clear();
  renderEmails();
  showToast(`${count} email moved to Archive.`);
});

$("deleteBtn").addEventListener("click", () => {
  if (!selectedIds.size) return;
  $("deleteMessage").textContent = `${selectedIds.size} ${selectedIds.size === 1 ? "message" : "messages"} will be moved to Trash.`;
  deleteDialog.showModal();
});

$("cancelDeleteBtn").addEventListener("click", () => deleteDialog.close());

$("confirmDeleteBtn").addEventListener("click", () => {
  const count = selectedIds.size;
  emails.forEach(email => { if (selectedIds.has(email.id)) email.folder = "trash"; });
  selectedIds.clear();
  deleteDialog.close();
  renderEmails();
  showToast(`${count} email moved to Trash. (Demo only)`);
});

$("refreshBtn").addEventListener("click", () => {
  selectedIds.clear();
  renderEmails();
  showToast("Demo inbox is up to date.");
});

function showInfo(title, message) {
  $("infoTitle").textContent = title;
  $("infoText").textContent = message;
  $("infoDialog").showModal();
}
$("closeInfoBtn").addEventListener("click", () => $("infoDialog").close());
$("okInfoBtn").addEventListener("click", () => $("infoDialog").close());
$("composeBtn").addEventListener("click", () => showInfo("Compose email", "The compose window will be added when we build the next frontend feature."));
$("addAccountBtn").addEventListener("click", () => showInfo("Connect Gmail", "Gmail connection requires a secure backend and Google OAuth. This preview does not request or store your password."));
$("helpBtn").addEventListener("click", () => showInfo("MAIL CENTER demo", "This is a frontend-only preview using sample email data. No Gmail account is connected and no real email can be changed."));
$("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));

document.addEventListener("click", event => {
  if (window.innerWidth <= 760 && $("sidebar").classList.contains("open") &&
      !$("sidebar").contains(event.target) && !$("menuBtn").contains(event.target)) {
    $("sidebar").classList.remove("open");
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    $("searchInput").focus();
  }
  if (event.key.toLowerCase() === "c" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    $("composeBtn").click();
  }
  if (event.key === "Escape" && $("sidebar").classList.contains("open")) $("sidebar").classList.remove("open");
});

$("todayDate").textContent = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(new Date());
renderEmails();
