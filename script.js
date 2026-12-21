const STORAGE_KEY = "self_media_shelf_v1";

    const SAMPLE_ITEMS = [
      {
        id: crypto.randomUUID(),
        title: "Hades",
        type: "game",
        creator: "Supergiant Games",
        status: "Completed",
        rating: 9.5,
        notes: "Tight combat loop and story woven naturally into every run."
      },
      {
        id: crypto.randomUUID(),
        title: "Outer Wilds",
        type: "game",
        creator: "Mobius Digital",
        status: "Completed",
        rating: 10,
        notes: "Curiosity-driven space mystery where knowledge unlocks every path."
      },
      {
        id: crypto.randomUUID(),
        title: "Celeste",
        type: "game",
        creator: "Maddy Makes Games",
        status: "In Progress",
        rating: 9.0,
        notes: "Crisp platforming controls paired with a sincere story about persistence."
      },
      {
        id: crypto.randomUUID(),
        title: "Project Hail Mary",
        type: "book",
        creator: "Andy Weir",
        status: "Completed",
        rating: 9.0,
        notes: "Fast-paced problem solving with an unforgettable partnership."
      },
      {
        id: crypto.randomUUID(),
        title: "Piranesi",
        type: "book",
        creator: "Susanna Clarke",
        status: "Completed",
        rating: 8.5,
        notes: "Dreamlike, atmospheric mystery set inside an endless tidal house."
      },
      {
        id: crypto.randomUUID(),
        title: "The Left Hand of Darkness",
        type: "book",
        creator: "Ursula K. Le Guin",
        status: "Queued",
        rating: "",
        notes: "Classic speculative fiction on winter diplomacy, trust, and culture."
      },
      {
        id: crypto.randomUUID(),
        title: "Arrival",
        type: "movie",
        creator: "Denis Villeneuve",
        status: "Completed",
        rating: 9.5,
        notes: "Quiet, thoughtful sci-fi focused on language and time."
      },
      {
        id: crypto.randomUUID(),
        title: "Past Lives",
        type: "movie",
        creator: "Celine Song",
        status: "Completed",
        rating: 9.0,
        notes: "Restrained, moving drama about memory, timing, and paths not taken."
      },
      {
        id: crypto.randomUUID(),
        title: "Spider-Man: Into the Spider-Verse",
        type: "movie",
        creator: "Bob Persichetti, Peter Ramsey & Rodney Rothman",
        status: "Queued",
        rating: "",
        notes: "Vibrant comic-book animation and soundtrack worth rewatching on a big screen."
      }
    ];

    let items = loadItems();
    let activeFilter = "all";
    let editingId = null;

    const mediaGrid = document.getElementById("mediaGrid");
    const managerPanel = document.getElementById("managerPanel");
    const toggleManageBtn = document.getElementById("toggleManageBtn");
    const mediaForm = document.getElementById("mediaForm");
    const formTitle = document.getElementById("formTitle");
    const submitBtn = document.getElementById("submitBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");
    const searchInput = document.getElementById("searchInput");
    const exportJsonBtn = document.getElementById("exportJsonBtn");
    const resetSampleBtn = document.getElementById("resetSampleBtn");

    const titleInput = document.getElementById("titleInput");
    const typeInput = document.getElementById("typeInput");
    const creatorInput = document.getElementById("creatorInput");
    const statusInput = document.getElementById("statusInput");
    const ratingInput = document.getElementById("ratingInput");
    const notesInput = document.getElementById("notesInput");

    function loadItems() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [...SAMPLE_ITEMS];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [...SAMPLE_ITEMS];
      } catch {
        return [...SAMPLE_ITEMS];
      }
    }

    function saveItems() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    function escapeHtml(str) {
      return String(str ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
    }

    function render() {
      const query = searchInput.value.trim().toLowerCase();
      const filtered = items.filter((item) => {
        const matchesType = activeFilter === "all" || item.type === activeFilter;
        const haystack = `${item.title} ${item.creator} ${item.status} ${item.notes}`.toLowerCase();
        const matchesQuery = !query || haystack.includes(query);
        return matchesType && matchesQuery;
      });

      if (filtered.length === 0) {
        mediaGrid.innerHTML = `<div class="empty">No matching games, books, or movies found.</div>`;
        return;
      }

      mediaGrid.innerHTML = filtered
        .map((item) => {
          const ratingText = item.rating !== "" && item.rating !== null && item.rating !== undefined
            ? `<div class="rating">★ ${escapeHtml(item.rating)} / 10</div>`
            : "";

          return `
            <article class="card">
              <div>
                <div class="card-top">
                  <span class="badge ${escapeHtml(item.type)}">${escapeHtml(item.type)}</span>
                  <span class="status">${escapeHtml(item.status)}</span>
                </div>
                <h3>${escapeHtml(item.title)}</h3>
                ${item.creator ? `<div class="meta">${escapeHtml(item.creator)}</div>` : ""}
                ${ratingText}
                ${item.notes ? `<p class="notes">${escapeHtml(item.notes)}</p>` : ""}
              </div>
              <div class="card-actions">
                <button type="button" data-action="edit" data-id="${escapeHtml(item.id)}">Edit</button>
                <button type="button" class="danger" data-action="delete" data-id="${escapeHtml(item.id)}">Delete</button>
              </div>
            </article>
          `;
        })
        .join("");
    }

    function resetForm() {
      editingId = null;
      mediaForm.reset();
      formTitle.textContent = "Add New Media Item";
      submitBtn.textContent = "Save Item";
      cancelEditBtn.style.display = "none";
    }

    toggleManageBtn.addEventListener("click", () => {
      const isOpen = managerPanel.classList.toggle("open");
      document.body.classList.toggle("managing", isOpen);
      toggleManageBtn.textContent = isOpen ? "Done Managing" : "Manage Shelf";
    });

    document.querySelectorAll(".tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tabs button").forEach((b) => b.classList.remove("active-tab"));
        btn.classList.add("active-tab");
        activeFilter = btn.dataset.filter;
        render();
      });
    });

    searchInput.addEventListener("input", render);

    mediaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const entry = {
        id: editingId || crypto.randomUUID(),
        title: titleInput.value.trim(),
        type: typeInput.value,
        creator: creatorInput.value.trim(),
        status: statusInput.value,
        rating: ratingInput.value === "" ? "" : Number(ratingInput.value),
        notes: notesInput.value.trim()
      };

      if (!entry.title) return;

      if (editingId) {
        items = items.map((item) => (item.id === editingId ? entry : item));
      } else {
        items = [entry, ...items];
      }

      saveItems();
      resetForm();
      render();
    });

    cancelEditBtn.addEventListener("click", resetForm);

    mediaGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;

      if (action === "delete") {
        items = items.filter((item) => item.id !== id);
        saveItems();
        if (editingId === id) resetForm();
        render();
      } else if (action === "edit") {
        const target = items.find((item) => item.id === id);
        if (!target) return;
        editingId = target.id;
        titleInput.value = target.title;
        typeInput.value = target.type;
        creatorInput.value = target.creator || "";
        statusInput.value = target.status || "Completed";
        ratingInput.value = target.rating ?? "";
        notesInput.value = target.notes || "";
        formTitle.textContent = "Edit Media Item";
        submitBtn.textContent = "Update Item";
        cancelEditBtn.style.display = "inline-block";
        managerPanel.classList.add("open");
        document.body.classList.add("managing");
        toggleManageBtn.textContent = "Done Managing";
        titleInput.focus();
      }
    });

    exportJsonBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "media-shelf.json";
      a.click();
      URL.revokeObjectURL(url);
    });

    resetSampleBtn.addEventListener("click", () => {
      items = [...SAMPLE_ITEMS];
      saveItems();
      resetForm();
      render();
    });

    render();
