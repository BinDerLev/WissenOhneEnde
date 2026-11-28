// ============================================
// GAMEHUB - INTERACTIVE FUNCTIONALITY
// ============================================
// Smooth scroll behavior
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

const gameCatalog = [
    {
        id: 'gefangen-unter-wasser',
        href: 'games/gefangen-unter-wasser/index.html',
        image: 'games/gefangen-unter-wasser/logo.png',
        imageAlt: 'Gefangen Unter Wasser',
        title: 'Gefangen Unter Wasser',
        type: 'Abenteuer • Puzzle',
        description: 'Tauche in eine mysteriöse Unterwasserwelt ein, löse drei Rätsel und find den Schatz! Das Abenteuer wartet auf dich.',
        rating: '⭐⭐⭐⭐',
        score: '4/5',
        categories: ['adventure'],
        tags: ['Abenteuer', 'Rätsel', 'Textabenteuer']
    },
    {
        id: 'chess',
        href: 'games/chess/index.html',
        image: 'games/chess/logo.png',
        imageAlt: 'Schach',
        title: 'Schach',
        type: 'Strategie',
        description: 'Spiele gegen eine intelligente KI in drei verschiedenen Schwierigkeitsstufen! Der Klassiker unter den Strategiespielen.',
        rating: '⭐⭐⭐⭐⭐',
        score: '5/5',
        categories: ['strategy'],
        tags: ['Strategie', 'KI', 'Klassiker']
    },
    {
        id: 'snake',
        href: 'games/snake/index.html',
        image: 'games/snake/logo.png',
        imageAlt: 'Snake Game',
        title: 'Snake Game',
        type: 'Action • Klassiker',
        description: 'Das legendäre Snake-Spiel! Lenke die Schlange und sammle so viel Futter wie möglich. Benutze Tages-Challenge für Herausforderungen und Highscores.',
        rating: '⭐⭐⭐⭐',
        score: '4/5',
        categories: ['action'],
        tags: ['Klassiker', 'Action',]
    },
    {
        id: 'breakout',
        href: 'games/breakout/index.html',
        image: 'games/breakout/logo.png',
        imageAlt: 'Breakout',
        title: 'Breakout - Brick Breaker',
        type: 'Action',
        description: 'Zerstöre alle Blöcke mit dem Ball! Pass auf das der Ball nicht ins Aus geht. Der Klassiker unter den Arcade-Spielen.',
        rating: '⭐⭐⭐⭐⭐',
        score: '5/5',
        categories: ['action'],
        tags: ['Action', 'Arcade']
    },
    {
        id: '2048',
        href: 'games/2048/index.html',
        image: 'games/2048/logo.png',
        imageAlt: '2048',
        title: '2048',
        type: 'Puzzle • Strategie',
        description: 'Kombiniere Zahlen um 2048 zu erreichen! Der echte Klassiker unter den Puzzlespielen. Realisiere deine Strategie und knacke deinen Highscore!',
        rating: '⭐⭐⭐',
        score: '3/5',
        categories: ['puzzle'],
        tags: ['Puzzle', 'Zahlen']
    },
    {
        id: 'memory',
        href: 'games/memory/index.html',
        image: 'games/memory/logo.png',
        imageAlt: 'Memory',
        title: 'Memory',
        type: 'Puzzle • Konzentration',
        description: 'Finde alle Kartenpaare und knacke deinen persönlichen Punkte-Rekord! Drei Schwierigkeitsstufen warten auf dich.',
        rating: '⭐⭐⭐⭐⭐',
        score: '5/5',
        categories: ['puzzle'],
        tags: ['Puzzle', 'Klassiker']
    },
    {
        id: 'asteroids',
        href: 'games/asteroids/index.html',
        image: 'games/asteroids/logo.png',
        imageAlt: 'Asteroids',
        title: 'Asteroids',
        type: 'Action • Arcade',
        description: 'Klassisches Weltraum-Abenteuer! Schieße auf Asteroiden und überlebe jede Wave!',
        rating: '⭐⭐⭐⭐⭐',
        score: '5/5',
        categories: ['action'],
        tags: ['Action', 'Weltraum']
    },
    {
        id: 'neon-runner',
        href: 'games/neon-runner/index.html',
        image: 'games/neon-runner/logo.png',
        imageAlt: 'Neon Runner',
        title: 'Neon Runner',
        type: 'Action • Arcade',
        description: 'Springe durch eine neonfarbene Stadt, sammle Kristalle und überlebe so lange wie möglich!',
        rating: '⭐⭐⭐⭐',
        score: '4/5',
        categories: ['action'],
        tags: ['Action', 'Speedrun']
    },
    {
        id: 'sky-stack',
        href: 'games/sky-stack/index.html',
        image: 'games/sky-stack/logo.png',
        imageAlt: 'Sky Stack',
        title: 'Sky Stack',
        type: 'Action • Arcade',
        description: 'Setze bewegliche Blöcke präzise aufeinander und übertriff deinen Highscore!',
        rating: '⭐⭐⭐⭐⭐',
        score: '5/5',
        categories: ['action'],
        tags: ['Arcade', 'Skill']
    },
    {
        id: 'tictactoe-connect4',
        href: 'games/tictactoe-connect4/index.html',
        image: 'games/tictactoe-connect4/logo.png',
        imageAlt: 'Tic-Tac-Toe & Vier Gewinnt',
        title: 'Tic-Tac-Toe & Vier Gewinnt',
        type: 'Strategie',
        description: 'Zwei klassische Strategiespiele! Spiele gegen einen anderen Spieler oder gegen die KI.',
        rating: '⭐⭐⭐⭐',
        score: '4/5',
        categories: ['strategy'],
        tags: ['Strategie', 'Klassiker']
    },
    {
        id: 'tower-defense',
        href: 'games/tower-defense/index.html',
        image: 'games/tower-defense/logo.png',
        imageAlt: 'Tower Defense',
        title: 'Tower Defense',
        type: 'Strategie • Action',
        description: 'Verteidige deinen Weg mit clever platzierten Türmen gegen immer stärkere Gegnerwellen.',
        rating: '⭐⭐⭐⭐⭐',
        score: '5/5',
        categories: ['strategy', 'action'],
        tags: ['Strategie', 'Tower Defense']
    }
];

const progressStorageKey = 'gamehub-progress-v1';
const favoritesStorageKey = 'gamehub-favorites-v1';
const validGameIds = new Set(gameCatalog.map(game => game.id));
const gameIdByHref = new Map(gameCatalog.map(game => [game.href, game.id]));
// Alte Katalogpfade vor dem Umbau auf die feste Spiel-ID abbilden,
// damit Favoriten und Verlauf aus Browserdaten erhalten bleiben.
const legacyGamePaths = {
    'gefangen_unter_wasser/index.html': 'gefangen-unter-wasser',
    'chess/index.html': 'chess',
    'snake_game/index.html': 'snake',
    'Brick-Bracker/index.html': 'breakout',
    '2048_game/index.html': '2048',
    'memory/index.html': 'memory',
    'asteroid_game/index.html': 'asteroids',
    'neon_runner/index.html': 'neon-runner',
    'sky_stack/index.html': 'sky-stack',
    'tictactoe_connect4/index.html': 'tictactoe-connect4',
    'tower_defense/index.html': 'tower-defense',
    'merge_garden/index.html': 'merge-garden'
};

const recordDefinitions = [
    { id: '2048', key: '2048_bestScore', label: '2048', suffix: 'Punkte' },
    { id: 'snake', key: 'snakeHighScore', label: 'Snake Game', suffix: 'Punkte' },
    { id: 'asteroids', key: 'asteroid_bestScore', label: 'Asteroids', suffix: 'Punkte' },
    { id: 'neon-runner', key: 'neon-runner-best', label: 'Neon Runner', suffix: 'Punkte' },
    { id: 'sky-stack', key: 'sky-stack-best', label: 'Sky Stack', suffix: 'Punkte' },
    { id: 'memory', key: 'memory-best-score', label: 'Memory', suffix: 'Punkte' }
];

function readLocalStorage(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        return null;
    }
}

function normalizeGameKey(entry) {
    if (typeof entry !== 'string') return null;
    if (validGameIds.has(entry)) return entry;
    const legacyId = legacyGamePaths[entry];
    if (legacyId && validGameIds.has(legacyId)) return legacyId;
    return gameIdByHref.get(entry) || null;
}

function latestTimestamp(first, second) {
    if (!first) return second;
    if (!second) return first;
    return Date.parse(second) > Date.parse(first) ? second : first;
}

function readProgress() {
    const raw = readLocalStorage(progressStorageKey);
    if (!raw) return { totalPlays: 0, games: {}, recent: [] };
    try {
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('Ungültiges Fortschrittsformat');
        }
        const games = {};
        Object.entries(parsed.games && typeof parsed.games === 'object' ? parsed.games : {}).forEach(([key, value]) => {
            const id = normalizeGameKey(key);
            if (!id || !value || typeof value !== 'object') return;
            const count = Number(value.count);
            if (!Number.isFinite(count) || count < 0) return;
            const lastPlayed = typeof value.lastPlayed === 'string' && Number.isFinite(Date.parse(value.lastPlayed))
                ? value.lastPlayed
                : '';
            // Alte Pfade und neue IDs können dasselbe Spiel beschreiben;
            // der höhere Zähler und der jüngste Zeitstempel gewinnen.
            const existing = games[id];
            games[id] = {
                count: Math.max(existing ? existing.count : 0, Math.floor(count)),
                lastPlayed: latestTimestamp(existing ? existing.lastPlayed : '', lastPlayed)
            };
        });
        const recent = Array.isArray(parsed.recent)
            ? [...new Set(parsed.recent.map(normalizeGameKey).filter(Boolean))].slice(0, gameCatalog.length)
            : [];
        const totalPlays = Number(parsed.totalPlays);
        return {
            totalPlays: Number.isFinite(totalPlays) && totalPlays >= 0 ? Math.floor(totalPlays) : 0,
            games,
            recent
        };
    } catch (error) {
        console.warn('GameHub-Fortschritt konnte nicht gelesen werden; Standardwerte werden verwendet.', error);
        return { totalPlays: 0, games: {}, recent: [] };
    }
}

let gameProgress = readProgress();

function readFavorites() {
    const raw = readLocalStorage(favoritesStorageKey);
    if (!raw) return new Set();
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return new Set();
        return new Set(parsed.map(normalizeGameKey).filter(Boolean));
    } catch (error) {
        return new Set();
    }
}

let favoriteGames = readFavorites();

function saveFavorites() {
    try {
        localStorage.setItem(favoritesStorageKey, JSON.stringify([...favoriteGames]));
    } catch (error) {
        console.warn('GameHub-Favoriten konnten nicht gespeichert werden.', error);
    }
}

function saveProgress() {
    try {
        localStorage.setItem(progressStorageKey, JSON.stringify(gameProgress));
    } catch (error) {
        console.warn('GameHub-Fortschritt konnte nicht gespeichert werden.', error);
    }
}

function renderProgress() {
    const recordList = document.getElementById('recordList');
    const achievementList = document.getElementById('achievementList');
    const recentList = document.getElementById('recentList');
    if (!recordList || !achievementList || !recentList) return;

    const availableRecords = recordDefinitions.map(record => {
        const value = Number(readLocalStorage(record.key));
        return { ...record, value };
    }).filter(record => Number.isFinite(record.value) && record.value > 0);
    recordList.innerHTML = availableRecords.length
        ? availableRecords.map(record => `
            <li><span>${escapeHTML(record.label)}</span><strong>${escapeHTML(record.value)} ${escapeHTML(record.suffix)}</strong></li>
        `).join('')
        : '<li class="progress-empty">Noch keine Rekorde – starte ein Spiel und leg los!</li>';

    const playedIds = Object.keys(gameProgress.games).filter(id => gameProgress.games[id].count > 0);
    const categoriesPlayed = new Set(playedIds.flatMap(id =>
        (gameCatalog.find(game => game.id === id) || { categories: [] }).categories
    ));
    const achievements = [
        { title: 'Erster Start', description: 'Spiele dein erstes Game.', progress: Math.min(gameProgress.totalPlays, 1), target: 1 },
        { title: 'Stammspieler', description: 'Starte insgesamt 10 Spiele.', progress: Math.min(gameProgress.totalPlays, 10), target: 10 },
        { title: 'Spiele-Sammler', description: 'Probiere 5 verschiedene Spiele aus.', progress: Math.min(playedIds.length, 5), target: 5 },
        { title: 'Genre-Entdecker', description: 'Spiele aus allen 4 Genres.', progress: Math.min(categoriesPlayed.size, 4), target: 4 }
    ];
    achievementList.innerHTML = achievements.map(achievement => {
        const earned = achievement.progress >= achievement.target;
        return `<li class="achievement-item${earned ? ' earned' : ''}">
            <span class="achievement-icon" aria-hidden="true">${earned ? '🏅' : '🔒'}</span>
            <span class="achievement-copy"><strong>${escapeHTML(achievement.title)}</strong>
            <span>${escapeHTML(achievement.description)}</span>
            <span class="achievement-progress">${achievement.progress} / ${achievement.target}</span></span>
            <span class="sr-only">${earned ? 'Erreicht' : 'Noch nicht erreicht'}</span>
        </li>`;
    }).join('');

    const recentGames = gameProgress.recent
        .map(id => gameCatalog.find(game => game.id === id))
        .filter(Boolean);
    recentList.innerHTML = recentGames.length
        ? recentGames.map(game => `
            <li><a class="recent-game-link" href="${escapeHTML(game.href)}" data-game-href="${escapeHTML(game.href)}">
                <span>${escapeHTML(game.title)}</span><span aria-hidden="true">►</span>
            </a></li>
        `).join('')
        : '<li class="progress-empty">Deine zuletzt gespielten Games erscheinen hier.</li>';
}

function recordGameLaunch(id) {
    const game = gameCatalog.find(item => item.id === id);
    if (!game) return;
    const timestamp = new Date().toISOString();
    const current = gameProgress.games[id] || { count: 0, lastPlayed: '' };
    gameProgress.games[id] = { count: current.count + 1, lastPlayed: timestamp };
    gameProgress.totalPlays += 1;
    gameProgress.recent = [id, ...gameProgress.recent.filter(item => item !== id)].slice(0, gameCatalog.length);
    saveProgress();
    renderProgress();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

const gamesGrid = document.getElementById('gamesGrid');
if (gamesGrid) {
    gamesGrid.innerHTML = gameCatalog.map(game => `
        <article class="game-card" data-game-href="${escapeHTML(game.href)}" data-category="${escapeHTML(game.categories.join(' '))}">
            <a href="${escapeHTML(game.href)}" class="game-card-link" data-game-href="${escapeHTML(game.href)}">
                <div class="game-image">
                    <img src="${escapeHTML(game.image)}" alt="${escapeHTML(game.imageAlt)}">
                </div>
                <div class="game-info">
                    <h3>${escapeHTML(game.title)}</h3>
                    <p class="game-type">${escapeHTML(game.type)}</p>
                    <p class="game-desc">${escapeHTML(game.description)}</p>
                    <div class="game-rating" aria-label="Bewertung: ${escapeHTML(game.score)}">
                        <span aria-hidden="true">${escapeHTML(game.rating)}</span> (${escapeHTML(game.score)})
                    </div>
                    <div class="game-tags">
                        ${game.tags.map(tag => `<span class="tag">${escapeHTML(tag)}</span>`).join('')}
                    </div>
                </div>
                <span class="game-action">► Spielen</span>
            </a>
            <button class="favorite-toggle" type="button" data-game-id="${escapeHTML(game.id)}"
                aria-label="${favoriteGames.has(game.id) ? 'Aus Favoriten entfernen: ' : 'Zu Favoriten hinzufügen: '}${escapeHTML(game.title)}"
                aria-pressed="${favoriteGames.has(game.id)}">
                <span aria-hidden="true">${favoriteGames.has(game.id) ? '♥' : '♡'}</span>
                <span>${favoriteGames.has(game.id) ? 'Gemerkt' : 'Merken'}</span>
            </button>
        </article>
    `).join('');
}
renderProgress();

// Filter functionality
const filterButtons = document.querySelectorAll('.filter-btn');
const gameCards = document.querySelectorAll('.game-card');
const searchInput = document.getElementById('gameSearch');
const favoritesOnlyButton = document.getElementById('favoritesOnly');
const gamesEmptyState = document.getElementById('gamesEmptyState');
let selectedCategory = 'all';

function applyGameFilters() {
    const query = searchInput ? searchInput.value.trim().toLocaleLowerCase('de') : '';
    let visibleCount = 0;
    gameCards.forEach((card, index) => {
        const game = gameCatalog[index];
        const searchableText = [
            game.title,
            game.type,
            game.description,
            ...game.categories,
            ...game.tags
        ].join(' ').toLocaleLowerCase('de');
        const matchesQuery = !query || searchableText.includes(query);
        const matchesCategory = selectedCategory === 'all' || game.categories.includes(selectedCategory);
        const matchesFavorites = !favoritesOnlyButton || favoritesOnlyButton.getAttribute('aria-pressed') !== 'true'
            || favoriteGames.has(game.id);
        const isVisible = matchesQuery && matchesCategory && matchesFavorites;
        card.style.display = isVisible ? 'flex' : 'none';
        card.style.opacity = isVisible ? '1' : '0';
        if (isVisible) visibleCount += 1;
    });
    if (gamesEmptyState) gamesEmptyState.hidden = visibleCount > 0;
}

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        filterButtons.forEach(btn => {
            btn.classList.remove('active');
            btn.setAttribute('aria-pressed', 'false');
        });
        button.classList.add('active');
        button.setAttribute('aria-pressed', 'true');
        selectedCategory = button.getAttribute('data-filter');
        applyGameFilters();
    });
});
if (searchInput) searchInput.addEventListener('input', applyGameFilters);
if (favoritesOnlyButton) {
    favoritesOnlyButton.addEventListener('click', () => {
        const showFavorites = favoritesOnlyButton.getAttribute('aria-pressed') !== 'true';
        favoritesOnlyButton.setAttribute('aria-pressed', String(showFavorites));
        favoritesOnlyButton.textContent = `${showFavorites ? '♥' : '♡'} Nur Favoriten`;
        applyGameFilters();
    });
}
document.querySelectorAll('.favorite-toggle').forEach(button => {
    button.addEventListener('click', () => {
        const gameId = button.dataset.gameId;
        const game = gameCatalog.find(item => item.id === gameId);
        if (!game) return;
        if (favoriteGames.has(gameId)) {
            favoriteGames.delete(gameId);
        } else {
            favoriteGames.add(gameId);
        }
        saveFavorites();
        const isFavorite = favoriteGames.has(gameId);
        button.setAttribute('aria-pressed', String(isFavorite));
        button.setAttribute('aria-label', `${isFavorite ? 'Aus Favoriten entfernen: ' : 'Zu Favoriten hinzufügen: '}${game.title}`);
        button.innerHTML = `<span aria-hidden="true">${isFavorite ? '♥' : '♡'}</span><span>${isFavorite ? 'Gemerkt' : 'Merken'}</span>`;
        applyGameFilters();
    });
});
applyGameFilters();
// Navigation active state on scroll
window.addEventListener('scroll', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section, header');
    let current = '';
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').slice(1) === current) {
            link.classList.add('active');
        }
    });
});
// Game card click tracking
document.querySelectorAll('.game-card-link').forEach(card => {
    card.addEventListener('click', (e) => {
        createRipple(e, card);
    });
});
// Ripple effect for game cards
function createRipple(e, element) {
    const rect = element.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ripple = document.createElement('span');
    ripple.style.width = ripple.style.height = '20px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.position = 'absolute';
    ripple.style.background = 'rgba(0, 212, 255, 0.5)';
    ripple.style.borderRadius = '50%';
    ripple.style.pointerEvents = 'none';
    ripple.style.transform = 'scale(1)';
    ripple.style.animation = 'rippleEffect 0.6s ease-out';
    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
}
// Add ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
// Hover effect for game cards
gameCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-15px) scale(1.02)';
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
    });
});
// Hamburger menu toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');
if (hamburger) {
    hamburger.addEventListener('click', () => {
        const open = hamburger.getAttribute('aria-expanded') !== 'true';
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
        navMenu.classList.toggle('is-open', open);
    });
    navMenu.addEventListener('click', (event) => {
        if (event.target.closest('a')) {
            navMenu.classList.remove('is-open');
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.setAttribute('aria-label', 'Menü öffnen');
        }
    });
}
// Intersection Observer for animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);
// Observe game cards
gameCards.forEach((card, index) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    card.style.transitionDelay = `${index * 0.1}s`;
    observer.observe(card);
});
// Parallax effect for hero section
const hero = document.querySelector('.hero');
if (hero) {
    window.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth) * 10;
        const y = (e.clientY / window.innerHeight) * 10;
        hero.style.backgroundPosition = `${x}px ${y}px`;
    });
}
// Performance: Add will-change for animations
gameCards.forEach(card => {
    card.style.willChange = 'transform, opacity';
});
if (document.readyState !== 'loading') {
    document.body.style.opacity = '1';
} else {
    document.addEventListener('DOMContentLoaded', () => {
        document.body.style.opacity = '1';
    });
}

const platformLockedNotice = document.getElementById('platformLockedNotice');

// Kompatibilitätsschlüssel dürfen ihre Fehler weder Behandlung noch
// Navigation abbrechen.
function safeSetItem(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {}
}

// Anzeige und Sperre folgen stets dem Stand aus dem gemeinsamen Modul,
// damit Laden, Spielstart und spätere Aktualisierungen dieselbe
// Entscheidung treffen.
function refreshPlatformLock() {
    if (!platformLockedNotice) return;
    if (LernCoins.isUnlocked()) {
        platformLockedNotice.classList.add('hidden-platform');
        if (gamesGrid) {
            gamesGrid.style.opacity = '1';
            gamesGrid.style.filter = 'none';
            gamesGrid.style.pointerEvents = 'auto';
        }
    } else {
        LernCoins.lockPlatform();
        platformLockedNotice.classList.remove('hidden-platform');
        if (gamesGrid) {
            gamesGrid.style.opacity = '0.4';
            gamesGrid.style.filter = 'grayscale(0.6)';
            gamesGrid.style.pointerEvents = 'none';
        }
    }
}
refreshPlatformLock();
// Eine Gutschrift in einem anderen Tab feuert storage in diesem Tab;
// focus sichert Browser ab, die das Ereignis beim Zurückkehren melden.
window.addEventListener('storage', refreshPlatformLock);
window.addEventListener('focus', refreshPlatformLock);

function handleGameLaunch(event, link) {
    // Der Klick entscheidet anhand des Ergebnisses der aktuellen Abbuchung;
    // der Stand wird erneut berechnet, weil er sich seit dem Rendern
    // geändert haben kann.
    const spendResult = LernCoins.spendCoin();
    if (!spendResult.ok) {
        event.preventDefault();
        LernCoins.lockPlatform();
        window.location.href = '../Lern-App/index.html';
        return;
    }
    const game = gameCatalog.find(item => item.href === link.dataset.gameHref);
    if (game) recordGameLaunch(game.id);
    const remaining = LernCoins.readBalance();
    if (remaining !== null && remaining <= 0) {
        // Auch die letzte Münze öffnet das Spiel. Der Lernfortschritt wird
        // zurückgesetzt, damit die Lern-App wieder Münzen vergibt; die
        // Sperre setzt der nächste GameHub-Aufruf.
        safeSetItem('gamehub-lern-app-progress', JSON.stringify([]));
    }
}

// Beide Klickwege laufen über dieselbe Startentscheidung; der Delegationshörer
// erfasst auch beim Rendern neu erzeugte Zuletzt-Links.
document.addEventListener('click', (event) => {
    const link = event.target?.closest?.('.game-card-link, .recent-game-link');
    if (link) handleGameLaunch(event, link);
});
