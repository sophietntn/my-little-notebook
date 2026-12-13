
// ==================================
// 1. GET HTML ELEMENTS
// ==================================

const notesContainer =
    document.getElementById("notesContainer");

const noteForm =
    document.getElementById("noteForm");

const noteTitle =
    document.getElementById("noteTitle");

const noteContent =
    document.getElementById("noteContent");

const noteCategory =
    document.getElementById("noteCategory");

const noteTags =
    document.getElementById("noteTags");

const searchInput =
    document.getElementById("searchInput");

const sortSelect =
    document.getElementById("sortSelect");


// ==================================
// 2. DATA STRUCTURES
// ==================================

let notes = [];

try {
    const savedNotes =
        JSON.parse(localStorage.getItem("myNotebook"));

    notes = Array.isArray(savedNotes)
        ? savedNotes
        : [];

} catch (error) {
    notes = [];
}

let editingId = null;
let currentView = "all";
let currentCategory = null;


// ==================================
// 3. SAVE DATA
// ==================================

function saveData() {

    localStorage.setItem(
        "myNotebook",
        JSON.stringify(notes)
    );

}


// ==================================
// 4. DASHBOARD COUNTS
// ==================================

function updateDashboard() {

    document.getElementById("totalNotes")
        .textContent = notes.length;

    document.getElementById("favoriteCount")
        .textContent =
            notes.filter(n => n.favorite).length;

    document.getElementById("pinnedCount")
        .textContent =
            notes.filter(n => n.pinned).length;

}


// ==================================
// 5. DATE
// ==================================

function showDate() {

    const today = new Date();

    document.getElementById("todayDate")
        .textContent =
            today.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            });

}


// ==================================
// 6. DISPLAY NOTES
// ==================================

function displayNotes() {

    notesContainer.innerHTML = "";

    const keyword =
        searchInput.value.toLowerCase().trim();

    let filteredNotes = notes.filter(note => {

        const text =
            `${note.title} ${note.content} ${note.tags || ""}`
            .toLowerCase();

        const matchesSearch =
            text.includes(keyword);

        const matchesCategory =
            !currentCategory ||
            note.category === currentCategory;

        const matchesView =
            currentView === "all" ||
            (currentView === "favorites" && note.favorite) ||
            (currentView === "pinned" && note.pinned);

        return matchesSearch &&
            matchesCategory &&
            matchesView;

    });


    // SORT NOTES

    if (sortSelect.value === "newest") {

        filteredNotes.sort(
            (a, b) => b.createdAt - a.createdAt
        );

    } else if (sortSelect.value === "oldest") {

        filteredNotes.sort(
            (a, b) => a.createdAt - b.createdAt
        );

    } else if (sortSelect.value === "az") {

        filteredNotes.sort(
            (a, b) => a.title.localeCompare(b.title)
        );

    }


    // EMPTY MESSAGE

    if (filteredNotes.length === 0) {

        const empty = document.createElement("p");

        empty.className = "empty-message";

        empty.textContent =
            "☁️ No notes found. Create a new note!";

        notesContainer.appendChild(empty);

    }


    // CREATE NOTE CARDS

    filteredNotes.forEach(note => {

        const card =
            document.createElement("article");

        card.className = "note-card";


        const title =
            document.createElement("h3");

        title.textContent = note.title;


        const category =
            document.createElement("span");

        category.className = "note-category";

        category.textContent = note.category;


        const content =
            document.createElement("p");

        content.textContent = note.content;


        const date =
            document.createElement("div");

        date.className = "note-meta";

        date.textContent =
            new Date(note.createdAt).toLocaleString();


        const tags =
            document.createElement("div");

        tags.className = "note-tags";

        tags.textContent = note.tags
            ? "🏷️ " + note.tags
            : "";


        // ACTION BUTTONS

        const actions =
            document.createElement("div");

        actions.className = "note-actions";


        const pinBtn =
            document.createElement("button");

        pinBtn.textContent =
            note.pinned ? "📌 Unpin" : "📍 Pin";

        pinBtn.onclick = () => togglePin(note.id);


        const favBtn =
            document.createElement("button");

        favBtn.textContent =
            note.favorite ? "💙 Liked" : "🤍 Like";

        favBtn.onclick = () => toggleFavorite(note.id);


        const editBtn =
            document.createElement("button");

        editBtn.textContent = "✏️ Edit";

        editBtn.onclick = () => editNote(note.id);


        const deleteBtn =
            document.createElement("button");

        deleteBtn.textContent = "🗑 Delete";

        deleteBtn.onclick = () => deleteNote(note.id);


        actions.append(
            pinBtn,
            favBtn,
            editBtn,
            deleteBtn
        );


        card.append(
            date,
            title,
            category,
            content,
            tags,
            actions
        );


        notesContainer.appendChild(card);

    });


    // UPDATE RESULT COUNT

    document.getElementById("resultCount")
        .textContent =
            `${filteredNotes.length} notes`;


    updateDashboard();

}


// ==================================
// 7. OPEN NEW NOTE FORM
// ==================================

document.getElementById("addBtn").onclick = () => {

    editingId = null;

    document.getElementById("formHeading")
        .textContent = "Create New Note ✨";

    noteTitle.value = "";
    noteContent.value = "";
    noteTags.value = "";

    noteCategory.value = "Personal";

    noteForm.classList.remove("hidden");

    noteTitle.focus();

};


// ==================================
// 8. SAVE NOTE
// ==================================

document.getElementById("saveBtn").onclick = () => {

    const title = noteTitle.value.trim();

    const content = noteContent.value.trim();

    const category = noteCategory.value;

    const tags = noteTags.value.trim();


    if (!title || !content) {

        alert("Please enter your title and note! 🩵");

        return;

    }


    if (editingId !== null) {

        const note = notes.find(
            n => n.id === editingId
        );

        if (note) {

            note.title = title;
            note.content = content;
            note.category = category;
            note.tags = tags;

        }

    } else {

        const newNote = {

            id: Date.now(),

            title: title,

            content: content,

            category: category,

            tags: tags,

            favorite: false,

            pinned: false,

            createdAt: Date.now()

        };

        notes.unshift(newNote);

    }


    saveData();

    closeForm();

    displayNotes();

};


// ==================================
// 9. EDIT NOTE
// ==================================

function editNote(id) {

    const note = notes.find(
        n => n.id === id
    );

    if (!note) return;


    editingId = id;

    noteTitle.value = note.title;

    noteContent.value = note.content;

    noteCategory.value = note.category;

    noteTags.value = note.tags || "";


    document.getElementById("formHeading")
        .textContent = "Edit Your Note ✏️";


    noteForm.classList.remove("hidden");

    noteTitle.focus();

}


// ==================================
// 10. DELETE NOTE
// ==================================

function deleteNote(id) {

    const answer = confirm(
        "Are you sure you want to delete this note?"
    );

    if (!answer) return;


    notes = notes.filter(
        n => n.id !== id
    );

    saveData();

    displayNotes();

}


// ==================================
// 11. FAVORITE
// ==================================

function toggleFavorite(id) {

    const note = notes.find(
        n => n.id === id
    );

    if (!note) return;

    note.favorite = !note.favorite;

    saveData();

    displayNotes();

}


// ==================================
// 12. PIN NOTES
// ==================================

function togglePin(id) {

    const note = notes.find(
        n => n.id === id
    );

    if (!note) return;

    note.pinned = !note.pinned;

    saveData();

    displayNotes();

}


// ==================================
// 13. SEARCH
// ==================================

searchInput.addEventListener(
    "input",
    displayNotes
);


// ==================================
// 14. SORT
// ==================================

sortSelect.addEventListener(
    "change",
    displayNotes
);


// ==================================
// 15. SIDEBAR NAVIGATION
// ==================================

document.querySelectorAll(".nav-btn").forEach(btn => {

    if (
        btn.dataset.view ||
        btn.dataset.category
    ) {

        btn.addEventListener("click", () => {

            currentView =
                btn.dataset.view || "all";

            currentCategory =
                btn.dataset.category || null;


            document.querySelectorAll(".nav-btn")
                .forEach(b => b.classList.remove("active"));

            btn.classList.add("active");


            const titles = {

                all: "All Notes",

                favorites: "Favorite Notes",

                pinned: "Pinned Notes"

            };

            document.getElementById("viewTitle")
                .textContent =
                    currentCategory ||
                    titles[currentView];


            document.getElementById("noteSubtitle")
                .textContent =
                    currentCategory
                    ? "Notes in " + currentCategory
                    : "Your memories in one place.";


            displayNotes();

        });

    }

});


// ==================================
// 16. CLOSE FORM
// ==================================

function closeForm() {

    noteForm.classList.add("hidden");

    editingId = null;

}


document.getElementById("cancelBtn").onclick =
    closeForm;


// ==================================
// 17. DARK MODE
// ==================================

document.getElementById("themeBtn").onclick = () => {

    document.body.classList.toggle("dark");

    const dark =
        document.body.classList.contains("dark");

    document.getElementById("themeBtn")
        .textContent =
            dark ? "☀️ Light Mode" : "🌙 Dark Mode";

};


// ==================================
// 18. BACKUP NOTES
// ==================================

document.getElementById("exportBtn").onclick = () => {

    const backup = new Blob(
        [JSON.stringify(notes, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(backup);

    const link = document.createElement("a");

    link.href = url;

    link.download = "my-notebook-backup.json";

    link.click();

    URL.revokeObjectURL(url);

};


// ==================================
// 19. RESTORE NOTES
// ==================================

document.getElementById("importBtn").onclick = () => {

    document.getElementById("importFile").click();

};


document.getElementById("importFile")
    .addEventListener("change", event => {

        const file = event.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = () => {

            try {

                const imported =
                    JSON.parse(reader.result);

                const valid =
                    Array.isArray(imported) &&
                    imported.every(note =>
                        note &&
                        typeof note.id === "number" &&
                        typeof note.title === "string" &&
                        typeof note.content === "string" &&
                        typeof note.category === "string"
                    );

                if (!valid) {
                    throw new Error("Invalid backup");
                }

                if (!confirm(
                    "Restore backup? Current notes will be replaced."
                )) {
                    return;
                }

                notes = imported;

                saveData();

                displayNotes();

                alert("Your notes have been restored! 🩵");

            } catch (error) {

                alert("Invalid backup file!");

            }

            event.target.value = "";

        };

        reader.readAsText(file);

    });


// ==================================
// 20. INITIALIZE APP
// ==================================

showDate();

displayNotes();
