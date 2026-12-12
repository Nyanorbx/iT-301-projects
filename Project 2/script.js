const firebaseConfig = {
  apiKey: "AIzaSyA4LnxYH-IBx6f-4U9KVw0qwp9Tmg9xV9c",
  authDomain: "mood-tracker-bf607.firebaseapp.com",
  projectId: "mood-tracker-bf607",
  storageBucket: "mood-tracker-bf607.firebasestorage.app",
  messagingSenderId: "683648926460",
  appId: "1:683648926460:web:9bfa0185f02d5c6d7c4d79"
};

// Initialize Firebase & Firestore
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();


const moodForm = document.getElementById("mood-form");
const moodSelect = document.getElementById("mood-select");
const ratingInput = document.getElementById("rating-input");
const noteInput = document.getElementById("note-input");
const colorInput = document.getElementById("color-input");
const quoteDisplay = document.getElementById("quote-display");
const filterMood = document.getElementById("filter-mood");
const entriesList = document.getElementById("entries-list");
const totalEntries = document.getElementById("total-entries");
const avgScore = document.getElementById("avg-score");
const errorMsg = document.getElementById("error-msg");


// Save Mood Entry
moodForm.addEventListener("submit", async function(event) {
    event.preventDefault();
    const rating = Number(ratingInput.value);

    // Validate User Input
    if (moodSelect.value === "") {
        errorMsg.textContent = "Please select a mood.";
        return;
    } else if (isNaN(rating) || rating < 1 || rating > 10) {
        errorMsg.textContent = "Please enter a rating from 1 to 10.";
        return;
    } else if (noteInput.value.trim() === "") {
        errorMsg.textContent = "Please enter a note.";
        return;
    }

    errorMsg.textContent = "";

    // Save to Firebase
    await db.collection("moods").add({
        mood: moodSelect.value,
        rating: rating,
        note: noteInput.value,
        color: colorInput.value
    });

    moodSelect.value = "";
    ratingInput.value = "";
    noteInput.value = "";
    colorInput.value = "#f48fb1";

    loadEntries();
});


// Get Mood Entries
async function loadEntries() {
    const snapshot = await db.collection("moods").get();

    entriesList.textContent = "";

    let total = 0;
    let totalScore = 0;

    snapshot.forEach(function(doc) {
        const entry = doc.data();

        total = total + 1;
        totalScore = totalScore + entry.rating;

        if (filterMood.value === "All" ||
            filterMood.value === entry.mood) {

            const card = document.createElement("div");
            card.className = "mood-entry";
            card.style.borderLeftColor = entry.color;

            const title = document.createElement("h3");
            title.textContent = entry.mood;

            const rating = document.createElement("p");
            rating.textContent = "Rating: " + entry.rating + "/10";

            const note = document.createElement("p");
            note.textContent = entry.note;

            // Edit Button
            const editBtn = document.createElement("button");
            editBtn.textContent = "Edit";
            editBtn.className = "edit-btn";

            editBtn.addEventListener("click", async function() {
                const newNote = prompt("Edit your note:", entry.note);
                const newRating = prompt("Edit your rating:", entry.rating);

                if (newNote !== null && newRating !== null) {
                    if (Number(newRating) >= 1 &&
                        Number(newRating) <= 10 &&
                        newNote.trim() !== "") {

                        await db.collection("moods").doc(doc.id).update({
                            note: newNote,
                            rating: Number(newRating)
                        });

                        loadEntries();

                    } else {
                        alert("Enter a note and a rating from 1 to 10.");
                    }
                }
            });

            // Delete Button
            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", async function() {
                await db.collection("moods").doc(doc.id).delete();

                loadEntries();
            });

            card.appendChild(title);
            card.appendChild(rating);
            card.appendChild(note);
            card.appendChild(editBtn);
            card.appendChild(deleteBtn);
            
            entriesList.appendChild(card);
        }
    });

    // Update Summary
    totalEntries.textContent = total;

    if (total === 0) {
        avgScore.textContent = 0;
    } else {
        avgScore.textContent = (totalScore / total).toFixed(1);
    }
}

// Filter Mood Entries
filterMood.addEventListener("change", function() {
    loadEntries();
});


// Load Saved Entries
loadEntries();