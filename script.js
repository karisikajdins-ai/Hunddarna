// --- Robust bildhantering ---
// 1) Primär bild (Wikimedia)
// 2) Backup-bild (placedog.net)
// 3) Sista fallback: inbyggd SVG med rasnamn (offline)
const PLACEHOLDER = "https://via.placeholder.com/800x450?text=Hund";
 
function svgPlaceholder(name) {
  const svg = `
  <svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'>
    <rect width='100%' height='100%' fill='#eeeeee'/>
    <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
      fill='#666666' font-size='36' font-family='Segoe UI, Verdana, sans-serif'>
      ${name}
    </text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
 
const dogs = [
  {
    name: "Chihuahua", size: "liten", activity: "låg", kids: "nej", allergy: "ja", lifestyle: "ensamboende",
    description: "En liten, livlig hund som trivs i lägenhet. Kräver inte mycket motion.",
    img: "https://upload.wikimedia.org/wikipedia/commons/6/65/Chihuahua1_bvdb.jpg",
    imgBackup: "https://placedog.net/800/450?id=1"
  },
  {
    name: "Labrador Retriever", size: "stor", activity: "hög", kids: "ja", allergy: "nej", lifestyle: "familj",
    description: "En glad och aktiv hund som älskar barn och behöver mycket motion.",
    img: "https://upload.wikimedia.org/wikipedia/commons/7/70/Labrador_Chocolate.jpg",
    imgBackup: "https://placedog.net/800/450?id=2"
  },
  {
    name: "Fransk Bulldog", size: "medel", activity: "låg", kids: "ja", allergy: "nej", lifestyle: "ensamboende",
    description: "Charmig, lugn och perfekt för stadsmiljö.",
    img: "https://upload.wikimedia.org/wikipedia/commons/7/71/French_Bulldog_in_India.jpg",
    imgBackup: "https://placedog.net/800/450?id=3"
  },
  {
    name: "Border Collie", size: "medel", activity: "hög", kids: "ja", allergy: "nej", lifestyle: "familj",
    description: "Extremt intelligent hund som behöver mycket träning och aktivering.",
    img: "https://upload.wikimedia.org/wikipedia/commons/8/85/Border_collie_liver_portrait.jpg",
    imgBackup: "https://placedog.net/800/450?id=4"
  },
  {
    name: "Pudel (Toy)", size: "liten", activity: "medel", kids: "ja", allergy: "ja", lifestyle: "familj",
    description: "Allergivänlig hund med hög intelligens och vänlig personlighet.",
    img: "https://upload.wikimedia.org/wikipedia/commons/9/9c/Toy_Poodle_black.jpg",
    imgBackup: "https://placedog.net/800/450?id=5"
  },
  {
    name: "Golden Retriever", size: "stor", activity: "hög", kids: "ja", allergy: "nej", lifestyle: "familj",
    description: "Snäll, lojal och aktiv – en klassisk familjehund.",
    img: "https://upload.wikimedia.org/wikipedia/commons/1/15/Golden_retriever_eating_pigs_foot.jpg",
    imgBackup: "https://placedog.net/800/450?id=6"
  },
  {
    name: "Mops", size: "liten", activity: "låg", kids: "ja", allergy: "nej", lifestyle: "ensamboende",
    description: "Charmig och rolig sällskapshund. Passar bra i mindre bostäder.",
    img: "https://upload.wikimedia.org/wikipedia/commons/f/f0/Mops_oct09_cropped2.jpg",
    imgBackup: "https://placedog.net/800/450?id=7"
  },
  {
    name: "Siberian Husky", size: "stor", activity: "hög", kids: "ja", allergy: "nej", lifestyle: "familj",
    description: "Energisk hund med stark flockkänsla. Kräver mycket motion.",
    img: "https://upload.wikimedia.org/wikipedia/commons/1/15/White_Siberian_Husky_with_Blue_Eyes.jpg",
    imgBackup: "https://placedog.net/800/450?id=8"
  },
  {
    name: "Shih Tzu", size: "liten", activity: "låg", kids: "ja", allergy: "ja", lifestyle: "familj",
    description: "Liten, lugn och allergivänlig. Passar både äldre och familjer.",
    img: "https://upload.wikimedia.org/wikipedia/commons/1/16/Shih-Tzu.JPG",
    imgBackup: "https://placedog.net/800/450?id=9"
  },
  {
    name: "Dobermann", size: "stor", activity: "hög", kids: "nej", allergy: "nej", lifestyle: "ensamboende",
    description: "Lojal och beskyddande – bäst för erfarna ägare.",
    img: "https://upload.wikimedia.org/wikipedia/commons/8/8a/Dobermann_puppy.jpg",
    imgBackup: "https://placedog.net/800/450?id=10"
  },
  {
    name: "Beagle", size: "medel", activity: "medel", kids: "ja", allergy: "nej", lifestyle: "familj",
    description: "Vänlig och nyfiken hund med stark nos.",
    img: "https://upload.wikimedia.org/wikipedia/commons/5/55/Beagle_600.jpg",
    imgBackup: "https://placedog.net/800/450?id=11"
  },
  {
    name: "Dachshund (Tax)", size: "liten", activity: "medel", kids: "ja", allergy: "nej", lifestyle: "ensamboende",
    description: "Modig och livlig – stor personlighet i liten kropp.",
    img: "https://upload.wikimedia.org/wikipedia/commons/7/71/Dachshund_chocolate_and_tan.jpg",
    imgBackup: "https://placedog.net/800/450?id=12"
  }
];
 
// DOM-element
const dogContainer    = document.getElementById("dogContainer");
const searchInput     = document.getElementById("search");
const sizeFilter      = document.getElementById("sizeFilter");
const activityFilter  = document.getElementById("activityFilter");
const kidsFilter      = document.getElementById("kidsFilter");
const allergyFilter   = document.getElementById("allergyFilter");
const lifestyleFilter = document.getElementById("lifestyleFilter");
const favoriteList    = document.getElementById("favoriteList");
 
// Favoriter i localStorage
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");
function saveFavorites(){ localStorage.setItem("favorites", JSON.stringify(favorites)); }
 
// Rendera kort
function renderDogs() {
  const q   = (searchInput?.value || "").toLowerCase();
  const sz  = sizeFilter?.value || "";
  const act = activityFilter?.value || "";
  const kid = kidsFilter?.value || "";
  const all = allergyFilter?.value || "";
  const life= lifestyleFilter?.value || "";
 
  dogContainer.innerHTML = "";
 
  const filtered = dogs.filter(d =>
    d.name.toLowerCase().includes(q) &&
    (sz   === "" || d.size      === sz) &&
    (act  === "" || d.activity  === act) &&
    (kid  === "" || d.kids      === kid) &&
    (all  === "" || d.allergy   === all) &&
    (life === "" || d.lifestyle === life)
  );
 
  if (filtered.length === 0) {
    dogContainer.innerHTML = `<p class="empty">Inga hundraser matchar dina kriterier.</p>`;
    return;
  }
 
  for (const dog of filtered) {
    const isFav = favorites.some(f => f.name === dog.name);
 
    // Bygg kortet
    const card = document.createElement("div");
    card.className = "card";
 
    // Bild med robust fallback: primär -> backup -> SVG
    const imgEl = document.createElement("img");
    imgEl.alt = dog.name;
    imgEl.src = dog.img;
    imgEl.onerror = () => {
      imgEl.onerror = () => { imgEl.src = svgPlaceholder(dog.name); };
      imgEl.src = dog.imgBackup || PLACEHOLDER;
    };
 
    const content = document.createElement("div");
    content.className = "card-content";
    content.innerHTML = `
      <h3>${dog.name}</h3>
      <p>${dog.description}</p>
      <div class="meta">
        <span><b>Storlek:</b> ${dog.size}</span>
        <span><b>Aktivitet:</b> ${dog.activity}</span>
        <span><b>Barnvänlig:</b> ${dog.kids === "ja" ? "Ja" : "Nej"}</span>
        <span><b>Allergivänlig:</b> ${dog.allergy === "ja" ? "Ja" : "Nej"}</span>
        <span><b>Passar:</b> ${dog.lifestyle}</span>
      </div>
    `;
 
    const btn = document.createElement("button");
    btn.className = `favorite-btn ${isFav ? "active" : ""}`;
    btn.setAttribute("aria-pressed", String(isFav));
    btn.innerHTML = `<span class="heart">❤️</span> ${isFav ? "Sparad" : "Spara"}`;
    btn.addEventListener("click", () => toggleFavorite(dog.name));
 
    // Montera
    content.appendChild(btn);
    card.appendChild(imgEl);
    card.appendChild(content);
    dogContainer.appendChild(card);
  }
}
 
function toggleFavorite(name) {
  const exists = favorites.find(f => f.name === name);
  if (exists) {
    favorites = favorites.filter(f => f.name !== name);
  } else {
    const dog = dogs.find(d => d.name === name);
    if (dog) favorites.push(dog);
  }
  saveFavorites();
  renderDogs();
  renderFavorites();
}
 
function renderFavorites() {
  favoriteList.innerHTML = "";
  if (favorites.length === 0) {
    favoriteList.innerHTML = `<p class="empty">Inga favoriter ännu ❤️</p>`;
    return;
  }
  for (const dog of favorites) {
    const card = document.createElement("div");
    card.className = "fav-card";
 
    const imgEl = document.createElement("img");
    imgEl.alt = dog.name;
    imgEl.src = dog.img;
    imgEl.onerror = () => {
      imgEl.onerror = () => { imgEl.src = svgPlaceholder(dog.name); };
      imgEl.src = dog.imgBackup || PLACEHOLDER;
    };
 
    const title = document.createElement("h4");
    title.textContent = dog.name;
 
    card.appendChild(imgEl);
    card.appendChild(title);
    favoriteList.appendChild(card);
  }
}
 
// Event-lyssnare
[searchInput, sizeFilter, activityFilter, kidsFilter, allergyFilter, lifestyleFilter]
  .forEach(el => el && el.addEventListener("input", renderDogs));
sizeFilter.addEventListener("change", renderDogs);
activityFilter.addEventListener("change", renderDogs);
kidsFilter.addEventListener("change", renderDogs);
allergyFilter.addEventListener("change", renderDogs);
lifestyleFilter.addEventListener("change", renderDogs);
 
// Init
renderDogs();
renderFavorites();