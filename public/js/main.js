const form = document.getElementById("postForm");
const titleEl = document.getElementById("title");
const bodyEl = document.getElementById("body");
const authorEl = document.getElementById("author");
const errorEl = document.getElementById("error");
const outputEl = document.getElementById("output");
const loadBtn = document.getElementById("loadBtn");
const clearBtn = document.getElementById("clearBtn");
const listEl = document.getElementById("list");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const saveBtn = document.getElementById("saveBtn");

let editingId = null;

function show(obj) {
  if (!outputEl) return;
  outputEl.textContent = JSON.stringify(obj, null, 2);
}

function setError(msg = "") {
  if (!errorEl) return;
  errorEl.textContent = msg;

  if (errorEl.classList.contains("alert")) {
    if (!msg) errorEl.classList.add("d-none");
    else errorEl.classList.remove("d-none");
  }
}

function validate() {
  if (!titleEl.value.trim()) return "Title is required.";
  if (!bodyEl.value.trim()) return "Body is required.";
  return null;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function enterEditMode(blog) {
  editingId = blog._id;

  titleEl.value = blog.title || "";
  bodyEl.value = blog.body || "";
  authorEl.value = blog.author && blog.author !== "Anonymous" ? blog.author : "";

  if (saveBtn) saveBtn.textContent = "Update";
  if (cancelEditBtn) cancelEditBtn.classList.remove("d-none");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function exitEditMode() {
  editingId = null;
  form.reset();
  setError("");
  if (saveBtn) saveBtn.textContent = "Save";
  if (cancelEditBtn) cancelEditBtn.classList.add("d-none");
}

async function fetchBlogs() {
  setError("");
  try {
    const res = await fetch("/blogs");
    const data = await res.json();

    if (!res.ok) {
      setError(data?.message || "Failed to load blogs");
      show(data);
      return;
    }

    renderBlogs(data);
    show(data);
  } catch (err) {
    setError("Network/server error while loading blogs.");
    show({ error: err.message });
  }
}

function renderBlogs(blogs) {
  if (!listEl) return;

  const countBadge = document.getElementById("countBadge");
  if (countBadge) {
    countBadge.textContent = Array.isArray(blogs) ? blogs.length : 0;
  }

  if (!Array.isArray(blogs) || blogs.length === 0) {
    listEl.innerHTML = `
      <div class="alert alert-info mb-0">
        No blogs yet. Create your first post 🙂
      </div>
    `;
    return;
  }

  listEl.innerHTML = blogs
    .map(
      (b) => `
      <div class="card mb-3">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start gap-3">
            <div class="w-100">
              <h5 class="card-title mb-1">${escapeHtml(b.title)}</h5>
              <p class="card-text">${escapeHtml(b.body)}</p>

              <div class="small text-muted">
                <div><strong>Author:</strong> ${escapeHtml(b.author || "Anonymous")}</div>
                <div><strong>createdAt:</strong> ${escapeHtml(b.createdAt)}</div>
                <div><strong>updatedAt:</strong> ${escapeHtml(b.updatedAt)}</div>
                <div><strong>ID:</strong> ${escapeHtml(b._id)}</div>
              </div>
            </div>

            <div class="d-flex flex-column gap-2">
              <button class="btn btn-outline-primary btn-sm edit-btn"
                data-blog='${escapeHtml(JSON.stringify(b))}'>
                Edit
              </button>

              <button class="btn btn-outline-danger btn-sm del-btn" data-id="${escapeHtml(b._id)}">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    `
    )
    .join("");

 
  document.querySelectorAll(".del-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await deleteBlog(btn.dataset.id);
    });
  });


  document.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      try {
        const blog = JSON.parse(btn.dataset.blog);
        enterEditMode(blog);
      } catch {
        setError("Failed to open edit mode.");
      }
    });
  });
}

async function createBlog(payload) {
  const res = await fetch("/blogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res;
}

async function updateBlog(id, payload) {
  const res = await fetch(`/blogs/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res;
}

async function deleteBlog(id) {
  setError("");
  try {
    const res = await fetch(`/blogs/${encodeURIComponent(id)}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data?.message || "Failed to delete blog");
      show(data);
      return;
    }

    if (editingId === id) exitEditMode();

    show(data);
    fetchBlogs();
  } catch (err) {
    setError("Network/server error while deleting blog.");
    show({ error: err.message });
  }
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setError("");

  const err = validate();
  if (err) {
    setError(err);
    return;
  }

  const payload = {
    title: titleEl.value.trim(),
    body: bodyEl.value.trim(),
    author: authorEl.value.trim()
  };

  try {
    const res = editingId ? await updateBlog(editingId, payload) : await createBlog(payload);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data?.message || (editingId ? "Failed to update blog" : "Failed to create blog"));
      show(data);
      return;
    }

    show(data);
    exitEditMode();
    fetchBlogs();
  } catch (err) {
    setError("Network/server error while saving blog.");
    show({ error: err.message });
  }
});

loadBtn.addEventListener("click", () => fetchBlogs());

clearBtn.addEventListener("click", () => exitEditMode());

if (cancelEditBtn) {
  cancelEditBtn.addEventListener("click", () => exitEditMode());
}

fetchBlogs();
