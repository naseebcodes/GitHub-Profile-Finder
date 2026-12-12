/* =========================
   SELECT HTML ELEMENTS
========================= */

const searchForm = document.querySelector("#search-form");
const usernameInput = document.querySelector("#username-input");
const searchBtn = document.querySelector("#search-btn");

const loading = document.querySelector("#loading");
const errorMessage = document.querySelector("#error-message");
const profileSection = document.querySelector("#profile-section");

const avatar = document.querySelector("#avatar");
const name = document.querySelector("#name");
const username = document.querySelector("#username");
const bio = document.querySelector("#bio");

const locationElement = document.querySelector("#location");
const company = document.querySelector("#company");
const blog = document.querySelector("#blog");
const joined = document.querySelector("#joined");

const repos = document.querySelector("#repos");
const followers = document.querySelector("#followers");
const following = document.querySelector("#following");
const gists = document.querySelector("#gists");

const githubLink = document.querySelector("#github-link");
const repositories = document.querySelector("#repositories");

const menuBtn = document.querySelector("#menu-btn");
const navLinks = document.querySelector("#nav-links");

/* =========================
   SEARCH FORM EVENT
========================= */

searchForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const searchUsername = usernameInput.value.trim();

  if (searchUsername === "") {
    showError("Please enter a GitHub username.");
    return;
  }

  getUser(searchUsername);
});

/* =========================
   GET GITHUB USER
========================= */

async function getUser(user) {
  // Reset previous messages
  errorMessage.style.display = "none";
  profileSection.style.display = "none";

  // Show loading
  loading.style.display = "block";
  searchBtn.disabled = true;

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`);

    // Check API response
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("GitHub user not found. Please check the username.");
      }

      if (response.status === 403 || response.status === 429) {
        throw new Error("GitHub API rate limit reached. Please try again later.");
      }

      throw new Error("Something went wrong. Please try again.");
    }

    // Convert response into JSON
    const data = await response.json();

    // Display user profile
    displayUser(data);
    console.log(data);

    // Get user repositories
    await getRepositories(user);
  } catch (error) {
    showError(error.message);
  } finally {
    // Hide loading
    loading.style.display = "none";
    searchBtn.disabled = false;
  }
}

/* =========================
   DISPLAY USER PROFILE
========================= */

function displayUser(data) {
  // Profile image
  avatar.src = data.avatar_url;
  avatar.alt = `${data.login}'s GitHub avatar`;

  // User information
  name.textContent = data.name || data.login;

  username.textContent = `@${data.login}`;
  username.href = data.html_url;

  bio.textContent = data.bio || "No bio available.";

  // User details
  locationElement.textContent = data.location || "Not available";

  company.textContent = data.company || "Not available";

  // Website
  if (data.blog) {
    const website = data.blog.startsWith("http") ? data.blog : `https://${data.blog}`;

    blog.href = website;
    blog.textContent = data.blog;
    blog.style.pointerEvents = "auto";
  } else {
    blog.removeAttribute("href");
    blog.textContent = "Not available";
    blog.style.pointerEvents = "none";
  }

  // Joined date
  const date = new Date(data.created_at);

  joined.textContent = date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Statistics
  repos.textContent = data.public_repos.toLocaleString();
  followers.textContent = data.followers.toLocaleString();
  following.textContent = data.following.toLocaleString();
  gists.textContent = data.public_gists.toLocaleString();

  // GitHub profile link
  //   githubLink.href = data.html_url;

  // Display profile
  profileSection.style.display = "block";
}

/* =========================
   GET USER REPOSITORIES
========================= */

async function getRepositories(user) {
  repositories.innerHTML = "";

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=6`,
    );


    if (!response.ok) {
      throw new Error("Unable to load repositories.");
    }

    const data = await response.json();

    displayRepositories(data);
  } catch (error) {
    repositories.innerHTML = `
            <p class="empty-repos">
                ${error.message}
            </p>
        `;
  }
}

/* =========================
   DISPLAY REPOSITORIES
========================= */

function displayRepositories(data) {
  repositories.innerHTML = "";

  if (data.length === 0) {
    repositories.innerHTML = `
            <p class="empty-repos">
                This user has no public repositories.
            </p>
        `;

    return;
  }

  data.forEach(function (repo) {
    const repoCard = document.createElement("div");

    repoCard.classList.add("repo-card");

    repoCard.innerHTML = `
            <h3>
                <a
                    href="${repo.html_url}"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    <i class="fa-solid fa-book"></i>
                    ${escapeHTML(repo.name)}
                </a>
            </h3>

            <p>
                ${escapeHTML(repo.description || "No description available.")}
            </p>

            <div class="repo-meta">

                <span>
                    <i class="fa-solid fa-star"></i>
                    ${repo.stargazers_count}
                </span>

                <span>
                    <i class="fa-solid fa-code-fork"></i>
                    ${repo.forks_count}
                </span>

                <span>
                    <i class="fa-solid fa-code"></i>
                    ${escapeHTML(repo.language || "Unknown")}
                </span>

            </div>
        `;

    repositories.appendChild(repoCard);
  });
}

/* =========================
   ESCAPE HTML
========================= */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, function (char) {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}

/* =========================
   SHOW ERROR
========================= */

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.style.display = "block";

  profileSection.style.display = "none";
}

/* =========================
   MOBILE NAVBAR
========================= */

menuBtn.addEventListener("click", function () {
  navLinks.classList.toggle("show");

  const icon = menuBtn.querySelector("i");

  icon.classList.toggle("fa-bars");
  icon.classList.toggle("fa-xmark");
});

// Close mobile menu after clicking a link

navLinks.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.classList.remove("show");

    const icon = menuBtn.querySelector("i");

    icon.classList.add("fa-bars");
    icon.classList.remove("fa-xmark");
  });
});

/* =========================
   ACTIVE NAVIGATION LINK
========================= */

navLinks.querySelectorAll("a").forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.querySelectorAll("a").forEach(function (item) {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

/* =========================
   FOOTER YEAR
========================= */

document.querySelector("#year").textContent = new Date().getFullYear();
