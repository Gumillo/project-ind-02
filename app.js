const settings = {
  dbUrl: window.location.origin + '/api',
  routes: {
    home: '#/home',
    search: '#/search',
    discover: '#/discover',
  },
};

const app = {
  songs: [],
  activeCategory: null,
  categories: [],
  playStats: {},
  authors: {
    1: 'David Renda',
    2: 'David Fesliyan',
    3: 'Steve Oxen',
  },
  dom: {},

  init() {
    this.getElements();
    this.bindEvents();
    this.applyUppercaseText();
    this.setRouteFromLocation();
    this.loadSongs();
  },

  getElements() {
    this.dom.navLinks = [...document.querySelectorAll('.nav-link')];
    this.dom.pages = [...document.querySelectorAll('[data-page]')];
    this.dom.homeCategories = document.querySelector('#home-categories');
    this.dom.homeSongs = document.querySelector('#home-songs');
    this.dom.searchForm = document.querySelector('#search-form');
    this.dom.searchInput = document.querySelector('#search-input');
    this.dom.searchCategory = document.querySelector('#search-category');
    this.dom.searchResults = document.querySelector('#search-results');
    this.dom.discoverResult = document.querySelector('#discover-result');
    this.dom.discoverButton = document.querySelector('#discover-random');
  },

  bindEvents() {
    window.addEventListener('hashchange', () => this.setRouteFromLocation());

    this.dom.searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      this.searchSongs();
    });

    this.dom.homeCategories.addEventListener('click', (event) => {
      const clickedLink = event.target.closest('[data-category-link]');
      if (!clickedLink) {
        return;
      }

      event.preventDefault();
      const clickedCategory = clickedLink.dataset.categoryLink;
      this.toggleCategoryFilter(clickedCategory);
    });

    this.dom.discoverButton.addEventListener('click', () => {
      this.renderDiscoverSong();
    });

    document.addEventListener(
      'play',
      (event) => {
        const player = event.target;
        if (!player.matches('audio[data-song-id]')) {
          return;
        }

        const songId = Number(player.dataset.songId);
        if (!songId) {
          return;
        }

        this.registerSongPlay(songId);
      },
      true
    );
  },

  async loadSongs() {
    try {
      const response = await fetch(`${settings.dbUrl}/songs`);
      if (!response.ok) {
        throw new Error('Nie mozna pobrac piosenek z API.');
      }

      this.songs = await response.json();
      this.categories = this.getAllCategories();
      this.renderCategoriesBar();
      this.renderSearchCategoryOptions();
      this.renderHomeSongs();
      this.renderSongs(this.songs, this.dom.searchResults);
      this.renderDiscoverSong();
    } catch (error) {
      this.renderError(this.dom.homeCategories, error.message);
      this.renderError(this.dom.homeSongs, error.message);
      this.renderError(this.dom.searchResults, error.message);
      this.renderError(this.dom.discoverResult, error.message);
    }
  },

  setRouteFromLocation() {
    const hash = window.location.hash || settings.routes.home;
    const activePage = hash.replace('#/', '');

    this.dom.pages.forEach((page) => {
      page.classList.toggle('hidden', page.dataset.page !== activePage);
    });

    this.dom.navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === hash);
    });

    if (!window.location.hash) {
      window.location.hash = settings.routes.home;
    }
  },

  renderHomeSongs() {
    const songsToRender = this.activeCategory
      ? this.songs.filter((song) => song.categories.includes(this.activeCategory))
      : this.songs;

    if (!songsToRender.length) {
      this.dom.homeSongs.innerHTML = '<p>Brak piosenek dla tej kategorii.</p>';
      return;
    }

    this.renderSongs(songsToRender, this.dom.homeSongs);
  },

  toggleCategoryFilter(category) {
    this.activeCategory = this.activeCategory === category ? null : category;
    this.renderCategoriesBar();
    this.renderHomeSongs();
  },

  renderCategoriesBar() {
    if (!this.categories.length) {
      this.dom.homeCategories.innerHTML = '<p>Categories: brak kategorii</p>';
      return;
    }

    const linksMarkup = this.categories
      .map((category) => {
        const activeClass = this.activeCategory === category ? 'is-active' : '';
        return `<a href="#" data-category-link="${category}" class="category-link ${activeClass}">${category}</a>`;
      })
      .join(', ');

    this.dom.homeCategories.innerHTML = `<p class="categories-label"><strong>Categories:</strong> ${linksMarkup}</p>`;
  },

  renderSearchCategoryOptions() {
    const options = ['<option value=""></option>']
      .concat(
        this.categories.map((category) => `<option value="${category}">${category}</option>`)
      )
      .join('');

    this.dom.searchCategory.innerHTML = options;
  },

  searchSongs() {
    if (!this.songs.length) {
      return;
    }

    const phrase = this.dom.searchInput.value.trim().toLowerCase();
    const selectedCategory = this.dom.searchCategory.value;

    const filteredSongs = this.songs.filter((song) => {
      const titleMatch = song.title.toLowerCase().includes(phrase);
      const authorName = this.getAuthorName(song.author).toLowerCase();
      const authorMatch = authorName.includes(phrase);
      const namePass = !phrase || titleMatch || authorMatch;
      const categoryPass = !selectedCategory || song.categories.includes(selectedCategory);

      return namePass && categoryPass;
    });

    if (!filteredSongs.length) {
      this.dom.searchResults.innerHTML = '<p>Brak wynikow dla podanych filtrow.</p>';
      return;
    }

    this.renderSongs(filteredSongs, this.dom.searchResults);
  },

  renderDiscoverSong() {
    if (!this.songs.length) {
      return;
    }

    const preferredCategory = this.getMostPlayedCategory();
    const sourceSongs = preferredCategory
      ? this.songs.filter((song) => song.categories.includes(preferredCategory))
      : this.songs;

    const randomIndex = Math.floor(Math.random() * sourceSongs.length);
    const song = sourceSongs[randomIndex];
    this.renderSongs([song], this.dom.discoverResult);
  },

  registerSongPlay(songId) {
    const song = this.songs.find((item) => item.id === songId);
    if (!song) {
      return;
    }

    song.categories.forEach((category) => {
      this.playStats[category] = (this.playStats[category] || 0) + 1;
    });
  },

  getMostPlayedCategory() {
    const entries = Object.entries(this.playStats);
    if (!entries.length) {
      return null;
    }

    const maxCount = Math.max(...entries.map((entry) => entry[1]));
    const bestCategories = entries
      .filter((entry) => entry[1] === maxCount)
      .map((entry) => entry[0]);

    const randomIndex = Math.floor(Math.random() * bestCategories.length);
    return bestCategories[randomIndex];
  },

  getAllCategories() {
    const categorySet = new Set();
    this.songs.forEach((song) => {
      song.categories.forEach((category) => categorySet.add(category));
    });

    return [...categorySet];
  },

  renderSongs(songs, targetElement) {
    const html = songs.map((song) => this.generateSongMarkup(song)).join('');
    targetElement.innerHTML = html;
    this.initAudioPlayers(targetElement);
  },

  generateSongMarkup(song) {
    const author = this.getAuthorName(song.author);
    const categories = song.categories.join(', ');
    const ranking = `#${song.ranking} in the ranking`;

    return `
      <article class="song-card">
        <h3 class="song-title">${author} <span>-</span> ${song.title}</h3>
        <div class="player">
          <audio data-song-id="${song.id}" controls preload="none">
            <source src="songs/${song.filename}" type="audio/mpeg" />
            Twoja przegladarka nie wspiera odtwarzacza audio.
          </audio>
        </div>
        <p class="song-meta">
          <span><strong>Categories:</strong> ${categories}</span>
          <span>${ranking}</span>
        </p>
      </article>
    `;
  },

  getAuthorName(authorId) {
    return this.authors[authorId] || 'Unknown artist';
  },

  initAudioPlayers(rootElement) {
    const players = [...rootElement.querySelectorAll('.player:not(.is-player-ready)')];
    if (!players.length || typeof GreenAudioPlayer === 'undefined') {
      return;
    }

    players.forEach((player) => {
      player.classList.add('is-player-ready');
      player.classList.add('player-init-pending');
    });

    GreenAudioPlayer.init({
      selector: '.player.player-init-pending',
      stopOthersOnPlay: true,
    });

    players.forEach((player) => player.classList.remove('player-init-pending'));
  },

  renderError(targetElement, message) {
    targetElement.innerHTML = `<p>${message}</p>`;
  },

  applyUppercaseText() {
    const uppercaseElements = document.querySelectorAll('[data-uppercase="true"]');
    uppercaseElements.forEach((element) => {
      element.textContent = element.textContent.toUpperCase();
    });
  },
};

document.addEventListener('DOMContentLoaded', () => app.init());
