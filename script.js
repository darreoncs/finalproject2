
let movies = [];
let genres = [];
let selectedMovie = null;

let myList = JSON.parse(localStorage.getItem("myList")) || [];

const search = document.getElementById("search");
const genreFilter = document.getElementById("genreFilter");
const movieContainer = document.getElementById("movieContainer");
const modal = document.getElementById("movieModal");
const listButton = document.getElementById("listButton");


fetch("movies-1.json")
    .then(response => response.json())
    .then(data => {
        movies = data.movies;

        
        movies.forEach(movie => {
            if (!genres.includes(movie.genre)) {
                genres.push(movie.genre);
            }
        });

        genres.forEach(genre => {
            let option = document.createElement("option");
            option.value = genre;
            option.textContent = genre;
            genreFilter.appendChild(option);
        });

        showFeatured();
        displayMovies();
    })
    .catch(error => {
        console.log("Error loading movies:", error);

        document.getElementById("noResults").textContent =
            "Unable to load movies.";

        document.getElementById("noResults").hidden = false;
    });



function showFeatured() {
    if (movies.length === 0) {
        return;
    }

    let featured = movies[0];

    document.getElementById("heroTitle").textContent =
        featured.title;

    document.getElementById("heroDescription").textContent =
        featured.description;

    document.getElementById("hero").style.backgroundImage =
        `linear-gradient(90deg, #141218 15%, rgba(20,18,24,0.4)),
        url("${featured.poster}")`;

    document.getElementById("moreInfo").disabled = false;

    document.getElementById("moreInfo").onclick = function () {
        openModal(featured);
    };
}



function createCard(movie) {
    let card = document.createElement("button");

    card.className = "movie-card";

    card.innerHTML = `
        <img src="${movie.poster}" alt="${movie.title}">
        <h3>${movie.title}</h3>
        <p>${movie.year} | ${movie.genre}</p>
    `;

    card.addEventListener("click", function () {
        openModal(movie);
    });

    return card;
}


function displayMovies() {
    movieContainer.innerHTML = "";

    let searchText = search.value.toLowerCase().trim();
    let selectedGenre = genreFilter.value;

    let filteredMovies = movies.filter(movie => {
        let matchesSearch =
            movie.title.toLowerCase().includes(searchText);

        let matchesGenre =
            selectedGenre === "All" ||
            movie.genre === selectedGenre;

        return matchesSearch && matchesGenre;
    });

    genres.forEach(genre => {
        let genreMovies = filteredMovies.filter(movie => {
            return movie.genre === genre;
        });

        
        if (genreMovies.length > 0) {
            let section = document.createElement("section");
            section.className = "movie-row";

            let heading = document.createElement("h2");
            heading.textContent = genre;

            let cards = document.createElement("div");
            cards.className = "movie-cards";

            genreMovies.forEach(movie => {
                cards.appendChild(createCard(movie));
            });

            section.appendChild(heading);
            section.appendChild(cards);

            movieContainer.appendChild(section);
        }
    });

    document.getElementById("noResults").hidden =
        filteredMovies.length !== 0;

    displayMyList(filteredMovies);
}



function openModal(movie) {
    selectedMovie = movie;

    document.getElementById("modalTitle").textContent =
        movie.title;

    document.getElementById("modalPoster").src =
        movie.poster;

    document.getElementById("modalPoster").alt =
        movie.title;

    document.getElementById("modalDetails").textContent =
        movie.year + " | " + movie.genre;

    document.getElementById("modalDescription").textContent =
        movie.description;

    document.getElementById("modalCast").textContent =
        "Cast: " + movie.cast.join(", ");

    updateListButton();

    modal.hidden = false;
}



function closeModal() {
    modal.hidden = true;
    selectedMovie = null;
}

document.getElementById("closeModal").addEventListener(
    "click", closeModal
);



modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeModal();
    }
});



document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) {
        closeModal();
    }
});



function updateListButton() {
    if (myList.includes(selectedMovie.title)) {
        listButton.textContent = "Remove from My List";
    } else {
        listButton.textContent = "Add to My List";
    }
}



listButton.addEventListener("click", function () {
    if (selectedMovie === null) {
        return;
    }

    let title = selectedMovie.title;

    if (myList.includes(title)) {
        myList = myList.filter(movieTitle => {
            return movieTitle !== title;
        });
    } else {
        myList.push(title);
    }

    localStorage.setItem("myList", JSON.stringify(myList));

    updateListButton();
    displayMovies();
});



function displayMyList(filteredMovies) {
    let listSection = document.getElementById("myListSection");
    let listCards = document.getElementById("myListCards");

    listCards.innerHTML = "";

    let savedMovies = filteredMovies.filter(movie => {
        return myList.includes(movie.title);
    });

    savedMovies.forEach(movie => {
        listCards.appendChild(createCard(movie));
    });

    listSection.hidden = savedMovies.length === 0;
}



search.addEventListener("input", displayMovies);



genreFilter.addEventListener("change", displayMovies);
