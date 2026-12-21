// ============================================================================
// TicketFlix — Phase 4, Step 3: Movie Browsing, Showtimes, Seats & Booking
// Connects to:
//   - GET  /api/movies
//   - GET  /api/shows/movie/:movieId
//   - GET  /api/shows/:id/availability
//   - GET  /api/customers
//   - POST /api/customers
//   - POST /api/bookings
//   - DELETE /api/bookings/:id (rollback on partial failure)
// ============================================================================

const API_BASE_URL = 'https://ticketflix-api.vercel.app/api';
const SEATS_PER_ROW = 10;

const state = {
  movies: [],
  searchQuery: '',
  selectedGenre: 'all',
  isLoadingMovies: false,

  // Booking-flow state
  selectedMovie: null,
  shows: [],
  isLoadingShows: false,
  selectedShow: null,
  availability: null,
  isLoadingAvailability: false,
  selectedSeats: new Set(),

  // Step 3 checkout, demo payment & confirmation state
  matchedCustomer: null,
  validatedCustomerData: null,
  isSubmittingBooking: false,

  // Phase 4, Step 4: Booking History & Cancellation state
  bookingHistory: [],
  isLoadingHistory: false,
  historyEmailQuery: '',
  historyIdQuery: '',
  activeDetailBooking: null,
  pendingCancelBooking: null,
  isCancellingBooking: false,

  // Phase 4, Step 5: Admin Management Dashboard state
  adminMovies: [],
  adminShows: [],
  adminBookingsCount: 0,
  isLoadingAdmin: false,
  adminActiveTab: 'movies',
  editingMovieId: null,
  editingShowId: null,
  editingShowBookedSeats: 0,
  isSavingAdminRecord: false,
  pendingAdminDelete: null,
  isDeletingAdminRecord: false
};

const els = {
  // Navigation & Home/Movies sections
  navToggle: document.getElementById('navToggle'),
  primaryNav: document.getElementById('primaryNav'),
  apiStatusPill: document.getElementById('apiStatusPill'),
  apiStatusLabel: document.getElementById('apiStatusLabel'),
  heroSection: document.getElementById('home'),
  moviesSection: document.getElementById('movies'),
  heroMovieCount: document.getElementById('heroMovieCount'),
  heroShowCount: document.getElementById('heroShowCount'),
  heroGenreCount: document.getElementById('heroGenreCount'),
  heroRefreshBtn: document.getElementById('heroRefreshBtn'),
  featuredLoading: document.getElementById('featuredLoading'),
  featuredCard: document.getElementById('featuredCard'),
  featuredFallback: document.getElementById('featuredFallback'),
  featuredPoster: document.getElementById('featuredPoster'),
  featuredShowBadge: document.getElementById('featuredShowBadge'),
  featuredTitle: document.getElementById('featuredTitle'),
  featuredMeta: document.getElementById('featuredMeta'),
  featuredDesc: document.getElementById('featuredDesc'),
  featuredActionBtn: document.getElementById('featuredActionBtn'),
  refreshBtn: document.getElementById('refreshBtn'),
  retryBtn: document.getElementById('retryBtn'),
  resetFiltersBtn: document.getElementById('resetFiltersBtn'),
  searchInput: document.getElementById('searchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  genreFilters: document.getElementById('genreFilters'),
  resultsCount: document.getElementById('resultsCount'),
  loadingState: document.getElementById('loadingState'),
  errorState: document.getElementById('errorState'),
  errorMessage: document.getElementById('errorMessage'),
  emptyState: document.getElementById('emptyState'),
  emptyTitle: document.getElementById('emptyTitle'),
  emptyMessage: document.getElementById('emptyMessage'),
  moviesGrid: document.getElementById('moviesGrid'),

  // Showtimes & Seat Selection Workspace
  bookingFlowSection: document.getElementById('bookingFlowSection'),
  showtimesBlock: document.querySelector('.showtimes-block'),
  backToMoviesBtn: document.getElementById('backToMoviesBtn'),
  emptyBackToMoviesBtn: document.getElementById('emptyBackToMoviesBtn'),
  crumbShowtimes: document.getElementById('crumbShowtimes'),
  crumbSeats: document.getElementById('crumbSeats'),
  crumbCheckout: document.getElementById('crumbCheckout'),
  crumbPayment: document.getElementById('crumbPayment'),
  selectedMovieTitle: document.getElementById('selectedMovieTitle'),
  selectedMovieMeta: document.getElementById('selectedMovieMeta'),
  selectedMovieDesc: document.getElementById('selectedMovieDesc'),
  refreshShowsBtn: document.getElementById('refreshShowsBtn'),
  showsCountBadge: document.getElementById('showsCountBadge'),
  showsLoadingState: document.getElementById('showsLoadingState'),
  showsErrorState: document.getElementById('showsErrorState'),
  showsErrorMessage: document.getElementById('showsErrorMessage'),
  retryShowsBtn: document.getElementById('retryShowsBtn'),
  showsEmptyState: document.getElementById('showsEmptyState'),
  showsEmptyMessage: document.getElementById('showsEmptyMessage'),
  showtimesGrid: document.getElementById('showtimesGrid'),

  // Seat Map & Booking Summary
  seatWorkspace: document.getElementById('seatWorkspace'),
  seatShowSubtitle: document.getElementById('seatShowSubtitle'),
  seatAvailabilityBadge: document.getElementById('seatAvailabilityBadge'),
  refreshAvailabilityBtn: document.getElementById('refreshAvailabilityBtn'),
  seatsLoadingState: document.getElementById('seatsLoadingState'),
  seatsErrorState: document.getElementById('seatsErrorState'),
  seatsErrorMessage: document.getElementById('seatsErrorMessage'),
  retrySeatsBtn: document.getElementById('retrySeatsBtn'),
  seatStage: document.getElementById('seatStage'),
  seatGrid: document.getElementById('seatGrid'),
  summaryMovie: document.getElementById('summaryMovie'),
  summaryScreen: document.getElementById('summaryScreen'),
  summaryShowtime: document.getElementById('summaryShowtime'),
  summaryUnitPrice: document.getElementById('summaryUnitPrice'),
  summarySeatCount: document.getElementById('summarySeatCount'),
  summarySeatsEmpty: document.getElementById('summarySeatsEmpty'),
  summarySeatPills: document.getElementById('summarySeatPills'),
  summaryTotalPrice: document.getElementById('summaryTotalPrice'),
  clearSeatsBtn: document.getElementById('clearSeatsBtn'),
  proceedCheckoutBtn: document.getElementById('proceedCheckoutBtn'),

  // Step 3: Checkout, Customer Details & Review
  checkoutStage: document.getElementById('checkoutStage'),
  backToSeatsBtn: document.getElementById('backToSeatsBtn'),
  reviewModifySeatsBtn: document.getElementById('reviewModifySeatsBtn'),
  checkoutErrorBanner: document.getElementById('checkoutErrorBanner'),
  checkoutErrorTitle: document.getElementById('checkoutErrorTitle'),
  checkoutErrorText: document.getElementById('checkoutErrorText'),
  customerForm: document.getElementById('customerForm'),
  customerEmail: document.getElementById('customerEmail'),
  lookupEmailBtn: document.getElementById('lookupEmailBtn'),
  emailMatchHint: document.getElementById('emailMatchHint'),
  emailError: document.getElementById('emailError'),
  customerName: document.getElementById('customerName'),
  nameError: document.getElementById('nameError'),
  customerPhone: document.getElementById('customerPhone'),
  phoneError: document.getElementById('phoneError'),
  reviewCustomerName: document.getElementById('reviewCustomerName'),
  reviewCustomerEmail: document.getElementById('reviewCustomerEmail'),
  reviewCustomerPhone: document.getElementById('reviewCustomerPhone'),
  reviewMovie: document.getElementById('reviewMovie'),
  reviewScreen: document.getElementById('reviewScreen'),
  reviewShowtime: document.getElementById('reviewShowtime'),
  reviewSeatCount: document.getElementById('reviewSeatCount'),
  reviewUnitPrice: document.getElementById('reviewUnitPrice'),
  reviewSeatPills: document.getElementById('reviewSeatPills'),
  reviewTotalPrice: document.getElementById('reviewTotalPrice'),
  confirmBookingBtn: document.getElementById('confirmBookingBtn'),

  // Step 4: Demo Payment
  demoPaymentStage: document.getElementById('demoPaymentStage'),
  backToCustomerBtn: document.getElementById('backToCustomerBtn'),
  paymentErrorBanner: document.getElementById('paymentErrorBanner'),
  paymentErrorTitle: document.getElementById('paymentErrorTitle'),
  paymentErrorText: document.getElementById('paymentErrorText'),
  paymentModifySeatsBtn: document.getElementById('paymentModifySeatsBtn'),
  payModifySeatsBtn: document.getElementById('payModifySeatsBtn'),
  payMovieTitle: document.getElementById('payMovieTitle'),
  payShowtime: document.getElementById('payShowtime'),
  payCustomer: document.getElementById('payCustomer'),
  payTicketCount: document.getElementById('payTicketCount'),
  payUnitPrice: document.getElementById('payUnitPrice'),
  paySeatPills: document.getElementById('paySeatPills'),
  payTotalAmount: document.getElementById('payTotalAmount'),
  payNowBtn: document.getElementById('payNowBtn'),

  // Step 5: Final Booking Confirmation Stage
  confirmationStage: document.getElementById('confirmationStage'),
  confirmCustomerName: document.getElementById('confirmCustomerName'),
  confirmCustomerEmail: document.getElementById('confirmCustomerEmail'),
  confirmCustomerPhone: document.getElementById('confirmCustomerPhone'),
  confirmMovie: document.getElementById('confirmMovie'),
  confirmScreen: document.getElementById('confirmScreen'),
  confirmShowtime: document.getElementById('confirmShowtime'),
  confirmTicketList: document.getElementById('confirmTicketList'),
  confirmTotalSeats: document.getElementById('confirmTotalSeats'),
  confirmTotalPrice: document.getElementById('confirmTotalPrice'),
  bookMoreSeatsBtn: document.getElementById('bookMoreSeatsBtn'),
  confirmBackToMoviesBtn: document.getElementById('confirmBackToMoviesBtn'),

  // Ticket Confirmation Modal
  ticketModal: document.getElementById('ticketModal'),
  modalCloseTopBtn: document.getElementById('modalCloseTopBtn'),
  modalCloseBtn: document.getElementById('modalCloseBtn'),
  modalViewDetailsBtn: document.getElementById('modalViewDetailsBtn'),
  modalPrintBtn: document.getElementById('modalPrintBtn'),
  modalMovieTitle: document.getElementById('modalMovieTitle'),
  modalMovieMeta: document.getElementById('modalMovieMeta'),
  modalScreen: document.getElementById('modalScreen'),
  modalShowtime: document.getElementById('modalShowtime'),
  modalCustomerName: document.getElementById('modalCustomerName'),
  modalTicketCount: document.getElementById('modalTicketCount'),
  modalTicketsList: document.getElementById('modalTicketsList'),
  modalTotalAmount: document.getElementById('modalTotalAmount'),

  // Phase 4, Step 4: Booking History, Details & Cancellation
  bookingsSection: document.getElementById('bookingsSection'),
  historyBackToMoviesBtn: document.getElementById('historyBackToMoviesBtn'),
  historyCountBadge: document.getElementById('historyCountBadge'),
  refreshHistoryBtn: document.getElementById('refreshHistoryBtn'),
  bookingEmailSearchInput: document.getElementById('bookingEmailSearchInput'),
  clearBookingEmailBtn: document.getElementById('clearBookingEmailBtn'),
  bookingIdLookupForm: document.getElementById('bookingIdLookupForm'),
  bookingIdSearchInput: document.getElementById('bookingIdSearchInput'),
  findBookingIdBtn: document.getElementById('findBookingIdBtn'),
  clearBookingFiltersBtn: document.getElementById('clearBookingFiltersBtn'),
  historyFeedbackBanner: document.getElementById('historyFeedbackBanner'),
  historyFeedbackTitle: document.getElementById('historyFeedbackTitle'),
  historyFeedbackText: document.getElementById('historyFeedbackText'),
  historyLoadingState: document.getElementById('historyLoadingState'),
  historyErrorState: document.getElementById('historyErrorState'),
  historyErrorMessage: document.getElementById('historyErrorMessage'),
  retryHistoryBtn: document.getElementById('retryHistoryBtn'),
  historyEmptyState: document.getElementById('historyEmptyState'),
  historyEmptyTitle: document.getElementById('historyEmptyTitle'),
  historyEmptyMessage: document.getElementById('historyEmptyMessage'),
  resetHistoryFiltersBtn: document.getElementById('resetHistoryFiltersBtn'),
  bookingsGrid: document.getElementById('bookingsGrid'),

  bookingDetailsModal: document.getElementById('bookingDetailsModal'),
  detailsModalCloseTopBtn: document.getElementById('detailsModalCloseTopBtn'),
  detailsModalCloseBtn: document.getElementById('detailsModalCloseBtn'),
  detailsModalCancelBtn: document.getElementById('detailsModalCancelBtn'),
  detailBookingId: document.getElementById('detailBookingId'),
  detailCustomerName: document.getElementById('detailCustomerName'),
  detailCustomerEmail: document.getElementById('detailCustomerEmail'),
  detailCustomerPhone: document.getElementById('detailCustomerPhone'),
  detailMovieTitle: document.getElementById('detailMovieTitle'),
  detailScreenName: document.getElementById('detailScreenName'),
  detailShowtime: document.getElementById('detailShowtime'),
  detailSeatNumber: document.getElementById('detailSeatNumber'),
  detailTicketPrice: document.getElementById('detailTicketPrice'),
  detailBookingDate: document.getElementById('detailBookingDate'),

  cancelConfirmModal: document.getElementById('cancelConfirmModal'),
  cancelModalCloseTopBtn: document.getElementById('cancelModalCloseTopBtn'),
  cancelModalError: document.getElementById('cancelModalError'),
  cancelModalErrorText: document.getElementById('cancelModalErrorText'),
  cancelBookingId: document.getElementById('cancelBookingId'),
  cancelMovieTitle: document.getElementById('cancelMovieTitle'),
  cancelShowtime: document.getElementById('cancelShowtime'),
  cancelSeatNumber: document.getElementById('cancelSeatNumber'),
  cancelKeepBtn: document.getElementById('cancelKeepBtn'),
  confirmCancelBtn: document.getElementById('confirmCancelBtn'),

  // Phase 4, Step 5: Admin Management Dashboard
  adminSection: document.getElementById('adminSection'),
  adminBackToMoviesBtn: document.getElementById('adminBackToMoviesBtn'),
  refreshAdminBtn: document.getElementById('refreshAdminBtn'),
  adminTotalMovies: document.getElementById('adminTotalMovies'),
  adminTotalShows: document.getElementById('adminTotalShows'),
  adminTotalBookings: document.getElementById('adminTotalBookings'),
  adminFeedbackBanner: document.getElementById('adminFeedbackBanner'),
  adminFeedbackTitle: document.getElementById('adminFeedbackTitle'),
  adminFeedbackText: document.getElementById('adminFeedbackText'),
  adminLoadingState: document.getElementById('adminLoadingState'),
  adminErrorState: document.getElementById('adminErrorState'),
  adminErrorMessage: document.getElementById('adminErrorMessage'),
  retryAdminBtn: document.getElementById('retryAdminBtn'),
  adminWorkspace: document.getElementById('adminWorkspace'),
  tabMoviesBtn: document.getElementById('tabMoviesBtn'),
  tabShowsBtn: document.getElementById('tabShowsBtn'),
  adminMoviesPanel: document.getElementById('adminMoviesPanel'),
  adminShowsPanel: document.getElementById('adminShowsPanel'),
  openAddMovieBtn: document.getElementById('openAddMovieBtn'),
  adminMoviesEmpty: document.getElementById('adminMoviesEmpty'),
  adminMoviesTbody: document.getElementById('adminMoviesTbody'),
  openAddShowBtn: document.getElementById('openAddShowBtn'),
  adminShowsEmpty: document.getElementById('adminShowsEmpty'),
  adminShowsTbody: document.getElementById('adminShowsTbody'),

  adminMovieModal: document.getElementById('adminMovieModal'),
  movieModalKicker: document.getElementById('movieModalKicker'),
  movieModalTitle: document.getElementById('movieModalTitle'),
  movieModalCloseTopBtn: document.getElementById('movieModalCloseTopBtn'),
  movieModalError: document.getElementById('movieModalError'),
  movieModalErrorText: document.getElementById('movieModalErrorText'),
  adminMovieForm: document.getElementById('adminMovieForm'),
  movieTitleInput: document.getElementById('movieTitleInput'),
  movieTitleError: document.getElementById('movieTitleError'),
  movieGenreInput: document.getElementById('movieGenreInput'),
  movieGenreError: document.getElementById('movieGenreError'),
  movieLanguageInput: document.getElementById('movieLanguageInput'),
  movieLanguageError: document.getElementById('movieLanguageError'),
  movieDurationInput: document.getElementById('movieDurationInput'),
  movieDurationError: document.getElementById('movieDurationError'),
  movieReleaseDateInput: document.getElementById('movieReleaseDateInput'),
  movieReleaseDateError: document.getElementById('movieReleaseDateError'),
  moviePosterUrlInput: document.getElementById('moviePosterUrlInput'),
  moviePosterUrlError: document.getElementById('moviePosterUrlError'),
  movieDescriptionInput: document.getElementById('movieDescriptionInput'),
  movieModalCancelBtn: document.getElementById('movieModalCancelBtn'),
  movieModalSaveBtn: document.getElementById('movieModalSaveBtn'),

  adminShowModal: document.getElementById('adminShowModal'),
  showModalKicker: document.getElementById('showModalKicker'),
  showModalTitle: document.getElementById('showModalTitle'),
  showModalCloseTopBtn: document.getElementById('showModalCloseTopBtn'),
  showModalError: document.getElementById('showModalError'),
  showModalErrorText: document.getElementById('showModalErrorText'),
  adminShowForm: document.getElementById('adminShowForm'),
  showMovieSelect: document.getElementById('showMovieSelect'),
  showMovieError: document.getElementById('showMovieError'),
  showScreenInput: document.getElementById('showScreenInput'),
  showScreenError: document.getElementById('showScreenError'),
  showDatetimeInput: document.getElementById('showDatetimeInput'),
  showDatetimeError: document.getElementById('showDatetimeError'),
  showPriceInput: document.getElementById('showPriceInput'),
  showPriceError: document.getElementById('showPriceError'),
  showSeatsInput: document.getElementById('showSeatsInput'),
  showBookedSeatsHint: document.getElementById('showBookedSeatsHint'),
  showSeatsError: document.getElementById('showSeatsError'),
  showModalCancelBtn: document.getElementById('showModalCancelBtn'),
  showModalSaveBtn: document.getElementById('showModalSaveBtn'),

  adminDetailsModal: document.getElementById('adminDetailsModal'),
  adminDetailsKicker: document.getElementById('adminDetailsKicker'),
  adminDetailsTitle: document.getElementById('adminDetailsTitle'),
  adminDetailsCloseTopBtn: document.getElementById('adminDetailsCloseTopBtn'),
  adminDetailsList: document.getElementById('adminDetailsList'),
  adminDetailsCloseBtn: document.getElementById('adminDetailsCloseBtn'),

  adminDeleteModal: document.getElementById('adminDeleteModal'),
  adminDeleteTitle: document.getElementById('adminDeleteTitle'),
  adminDeleteCloseTopBtn: document.getElementById('adminDeleteCloseTopBtn'),
  adminDeleteWarning: document.getElementById('adminDeleteWarning'),
  adminDeleteError: document.getElementById('adminDeleteError'),
  adminDeleteErrorText: document.getElementById('adminDeleteErrorText'),
  adminDeleteSummary: document.getElementById('adminDeleteSummary'),
  adminDeleteCancelBtn: document.getElementById('adminDeleteCancelBtn'),
  adminDeleteConfirmBtn: document.getElementById('adminDeleteConfirmBtn'),

  toast: document.getElementById('toast')
};

let toastTimer = null;

/**
 * Smoothly scrolls an element into view after layout updates (respects CSS scroll-margin-top).
 */
function scrollToSection(element, block = 'start') {
  if (!element) return;
  requestAnimationFrame(() => {
    element.scrollIntoView({ behavior: 'smooth', block });
  });
}

/**
 * Displays a brief notification toast.
 */
function showToast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 3400);
}

/**
 * Updates the top-bar live connection status indicator.
 */
function setApiStatus(status, label) {
  if (!els.apiStatusPill || !els.apiStatusLabel) return;
  els.apiStatusPill.classList.remove('is-online', 'is-offline');
  if (status === 'online') els.apiStatusPill.classList.add('is-online');
  if (status === 'offline') els.apiStatusPill.classList.add('is-offline');
  els.apiStatusLabel.textContent = label;
}

/**
 * Fetches JSON from the backend and extracts clear error messages + HTTP status on failure.
 */
async function fetchJson(endpoint, options = {}) {
  const { method = 'GET', body } = options;
  const headers = { Accept: 'application/json' };
  const fetchOpts = { method, headers };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchOpts.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, fetchOpts);

  let payload = null;
  try {
    payload = await response.json();
  } catch (_) {
    // Non-JSON response body
  }

  if (!response.ok) {
    const errDetail =
      (payload && payload.error) || `Server returned HTTP ${response.status}.`;
    const err = new Error(errDetail);
    err.status = response.status;
    throw err;
  }

  return payload;
}

/**
 * Formats duration_minutes (e.g. 164) as "164 min (2h 44m)".
 */
function formatDuration(minutes) {
  const total = Number(minutes);
  if (!Number.isFinite(total) || total <= 0) return 'N/A';
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  return hrs > 0 ? `${total} min (${hrs}h ${mins}m)` : `${total} min`;
}

/**
 * Formats MySQL DATE or ISO timestamp strings safely for display.
 */
function formatReleaseDate(value) {
  if (!value) return 'Release TBA';
  const str = String(value).trim();
  const dateObj = /^\d{4}-\d{2}-\d{2}$/.test(str)
    ? new Date(`${str}T00:00:00`)
    : new Date(str);

  if (Number.isNaN(dateObj.getTime())) return 'Release TBA';
  return dateObj.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Formats show_datetime into separate readable date and time strings.
 */
function formatShowDateTime(value) {
  if (!value) return { date: 'Date TBA', time: 'Time TBA', full: 'TBA' };
  const raw = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(raw)
    ? raw.replace(' ', 'T')
    : raw;
  const dateObj = new Date(normalized);

  if (Number.isNaN(dateObj.getTime())) {
    return { date: raw, time: '', full: raw };
  }

  const date = dateObj.toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const time = dateObj.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit'
  });
  return { date, time, full: `${date} • ${time}` };
}

/**
 * Formats a numeric price in INR (matching seed ticket prices).
 */
function formatPrice(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '₹0.00';
  return `₹${num.toFixed(2)}`;
}

/**
 * Checks whether poster_url looks like an http(s) URL.
 */
function isValidPosterUrl(url) {
  if (typeof url !== 'string') return false;
  return /^https?:\/\/.+/i.test(url.trim());
}

/**
 * Helper to create a DOM element with optional className and textContent.
 */
function createEl(tag, className, textContent) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textContent !== undefined && textContent !== null) {
    node.textContent = textContent;
  }
  return node;
}

/**
 * Builds the dark-navy & electric-blue poster placeholder when poster_url is null or fails to load.
 */
function createPosterPlaceholder(movie) {
  const placeholder = createEl('div', 'poster-placeholder');

  const topRow = createEl('div', 'poster-top');
  topRow.appendChild(createEl('span', 'poster-badge poster-badge--blue', movie.genre || 'Film'));
  topRow.appendChild(createEl('span', 'poster-badge', movie.language || 'Original'));

  const centerRow = createEl('div', 'poster-center');
  centerRow.appendChild(createEl('div', 'poster-monogram', movie.title));

  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '42');
  svg.setAttribute('height', '42');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.6');
  svg.setAttribute('class', 'poster-film-icon');
  svg.setAttribute('aria-hidden', 'true');

  const rect = document.createElementNS(svgNS, 'rect');
  rect.setAttribute('x', '2');
  rect.setAttribute('y', '4');
  rect.setAttribute('width', '20');
  rect.setAttribute('height', '16');
  rect.setAttribute('rx', '2');
  svg.appendChild(rect);

  const play = document.createElementNS(svgNS, 'polygon');
  play.setAttribute('points', '10 9 16 12 10 15 10 9');
  svg.appendChild(play);

  centerRow.appendChild(svg);
  placeholder.appendChild(topRow);
  placeholder.appendChild(centerRow);

  return placeholder;
}

/**
 * Renders either a real poster image (with automatic placeholder fallback) or placeholder.
 */
function renderPosterMedia(container, movie) {
  if (isValidPosterUrl(movie.poster_url)) {
    const img = document.createElement('img');
    img.src = movie.poster_url.trim();
    img.alt = `${movie.title} poster`;
    img.loading = 'lazy';

    const overlay = createEl('div', 'poster-overlay-badges');
    overlay.appendChild(createEl('span', 'poster-badge poster-badge--blue', movie.genre));
    overlay.appendChild(createEl('span', 'poster-badge', movie.language));

    img.addEventListener('error', () => {
      container.replaceChildren(createPosterPlaceholder(movie));
    });

    container.replaceChildren(img, overlay);
  } else {
    container.replaceChildren(createPosterPlaceholder(movie));
  }
}

/**
 * Populates a metadata line with genre, language, duration, and release date.
 */
function renderMetaList(container, movie) {
  const items = [
    movie.genre,
    movie.language,
    formatDuration(movie.duration_minutes),
    formatReleaseDate(movie.release_date)
  ];
  const fragment = document.createDocumentFragment();
  items.forEach((value, idx) => {
    if (idx > 0) {
      fragment.appendChild(createEl('span', 'meta-dot', '•'));
    }
    fragment.appendChild(createEl('span', 'meta-pill', value));
  });
  container.replaceChildren(fragment);
}

/**
 * Formats show count label and badge class consistently.
 */
function getShowBadgeMeta(movie) {
  const hasShowCount = movie.show_count !== undefined && movie.show_count !== null;
  if (!hasShowCount) {
    return { label: 'Catalog Title', className: 'shows-badge shows-badge--none' };
  }
  const count = Number(movie.show_count);
  if (count === 1) {
    return { label: '1 Show Available', className: 'shows-badge shows-badge--available' };
  }
  if (count > 1) {
    return { label: `${count} Shows Available`, className: 'shows-badge shows-badge--available' };
  }
  return { label: 'No Shows Scheduled', className: 'shows-badge shows-badge--none' };
}

// ============================================================================
// Phase 4, Step 1: Movie Browsing
// ============================================================================

function renderFeaturedSpotlight(movies) {
  els.featuredLoading.hidden = true;

  if (!Array.isArray(movies) || movies.length === 0) {
    els.featuredCard.hidden = true;
    els.featuredFallback.hidden = false;
    return;
  }

  const featured = movies.find((m) => Number(m.show_count) > 0) || movies[0];

  els.featuredFallback.hidden = true;
  els.featuredCard.hidden = false;

  renderPosterMedia(els.featuredPoster, featured);
  const badge = getShowBadgeMeta(featured);
  els.featuredShowBadge.className = badge.className;
  els.featuredShowBadge.textContent = badge.label;

  els.featuredTitle.textContent = featured.title;
  renderMetaList(els.featuredMeta, featured);
  els.featuredDesc.textContent =
    featured.description && featured.description.trim().length > 0
      ? featured.description.trim()
      : 'Synopsis details will be updated soon.';

  els.featuredActionBtn.onclick = () => openMovieShowtimes(featured);
}

function createMovieCard(movie) {
  const card = createEl('article', 'movie-card');

  const posterBox = createEl('div', 'movie-poster');
  renderPosterMedia(posterBox, movie);

  const body = createEl('div', 'movie-body');
  body.appendChild(createEl('h3', 'movie-title', movie.title));

  const meta = createEl('div', 'movie-meta');
  renderMetaList(meta, movie);
  body.appendChild(meta);

  const descText =
    movie.description && movie.description.trim().length > 0
      ? movie.description.trim()
      : 'Synopsis details will be updated soon.';
  const desc = createEl('p', 'movie-description', descText);
  desc.title = descText;
  body.appendChild(desc);

  const footer = createEl('div', 'movie-footer');
  const badge = getShowBadgeMeta(movie);
  footer.appendChild(createEl('span', badge.className, badge.label));

  const actionBtn = createEl('button', 'btn btn-primary btn-card', 'View Shows');
  actionBtn.type = 'button';
  actionBtn.addEventListener('click', () => openMovieShowtimes(movie));
  footer.appendChild(actionBtn);

  body.appendChild(footer);
  card.appendChild(posterBox);
  card.appendChild(body);
  return card;
}

function updateHeroStats(movies) {
  els.heroMovieCount.textContent = String(movies.length);
  const totalShows = movies.reduce((sum, movie) => sum + (Number(movie.show_count) || 0), 0);
  els.heroShowCount.textContent = String(totalShows);
  const uniqueGenres = new Set(
    movies.map((m) => (m.genre ? m.genre.trim() : '')).filter(Boolean)
  );
  els.heroGenreCount.textContent = String(uniqueGenres.size);
}

function renderGenreFilters(movies) {
  const genres = Array.from(
    new Set(
      movies
        .map((m) => (m.genre ? m.genre.trim() : ''))
        .filter((g) => g.length > 0)
    )
  ).sort((a, b) => a.localeCompare(b));

  if (state.selectedGenre !== 'all' && !genres.includes(state.selectedGenre)) {
    state.selectedGenre = 'all';
  }

  const fragment = document.createDocumentFragment();
  const allBtn = createEl(
    'button',
    `filter-chip${state.selectedGenre === 'all' ? ' is-active' : ''}`,
    'All Genres'
  );
  allBtn.type = 'button';
  allBtn.dataset.genre = 'all';
  fragment.appendChild(allBtn);

  genres.forEach((genre) => {
    const btn = createEl(
      'button',
      `filter-chip${state.selectedGenre === genre ? ' is-active' : ''}`,
      genre
    );
    btn.type = 'button';
    btn.dataset.genre = genre;
    fragment.appendChild(btn);
  });

  els.genreFilters.replaceChildren(fragment);
}

function renderFilteredMovies() {
  const query = state.searchQuery.trim().toLowerCase();
  const genre = state.selectedGenre;

  const filtered = state.movies.filter((movie) => {
    const matchesTitle = !query || String(movie.title || '').toLowerCase().includes(query);
    const matchesGenre = genre === 'all' || String(movie.genre || '').trim() === genre;
    return matchesTitle && matchesGenre;
  });

  els.errorState.hidden = true;
  els.loadingState.hidden = true;

  if (state.movies.length === 0) {
    els.moviesGrid.replaceChildren();
    els.resultsCount.textContent = '0 movies available';
    els.emptyTitle.textContent = 'No Movies in Catalog Yet';
    els.emptyMessage.textContent =
      'The database currently has no movies. Add movies via the backend API and click Refresh.';
    els.resetFiltersBtn.hidden = true;
    els.emptyState.hidden = false;
    return;
  }

  if (filtered.length === 0) {
    els.moviesGrid.replaceChildren();
    els.resultsCount.textContent = `Showing 0 of ${state.movies.length} movies`;
    els.emptyTitle.textContent = 'No Matching Movies';
    els.emptyMessage.textContent =
      'No titles match your current search or genre filter.';
    els.resetFiltersBtn.hidden = false;
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.resultsCount.textContent =
    filtered.length === state.movies.length
      ? `Showing all ${state.movies.length} movies`
      : `Showing ${filtered.length} of ${state.movies.length} movies`;

  const fragment = document.createDocumentFragment();
  filtered.forEach((movie) => {
    fragment.appendChild(createMovieCard(movie));
  });
  els.moviesGrid.replaceChildren(fragment);
}

function setMoviesLoading(isLoading) {
  state.isLoadingMovies = isLoading;
  els.loadingState.hidden = !isLoading;
  els.refreshBtn.disabled = isLoading;
  els.heroRefreshBtn.disabled = isLoading;
  els.refreshBtn.classList.toggle('is-spinning', isLoading);

  if (isLoading) {
    setApiStatus('loading', 'Syncing...');
    els.errorState.hidden = true;
    els.emptyState.hidden = true;
    els.moviesGrid.replaceChildren();
    els.resultsCount.textContent = 'Loading catalog...';
    if (state.movies.length === 0) {
      els.featuredLoading.hidden = false;
      els.featuredCard.hidden = true;
      els.featuredFallback.hidden = true;
    }
  }
}

async function loadMovies() {
  if (state.isLoadingMovies) return;
  setMoviesLoading(true);

  try {
    const data = await fetchJson('/movies');
    if (!Array.isArray(data)) {
      throw new Error('Unexpected API response format: expected an array of movies.');
    }

    state.movies = data;
    setApiStatus('online', 'Box Office Live');
    updateHeroStats(state.movies);
    renderFeaturedSpotlight(state.movies);
    renderGenreFilters(state.movies);
    renderFilteredMovies();
  } catch (err) {
    state.movies = [];
    setApiStatus('offline', 'Offline');
    els.heroMovieCount.textContent = '--';
    els.heroShowCount.textContent = '--';
    els.heroGenreCount.textContent = '--';
    els.featuredLoading.hidden = true;
    els.featuredCard.hidden = true;
    els.featuredFallback.hidden = false;
    els.resultsCount.textContent = 'Backend unavailable';
    els.loadingState.hidden = true;
    els.emptyState.hidden = true;
    els.moviesGrid.replaceChildren();
    els.errorMessage.textContent =
      err.message === 'Failed to fetch'
        ? 'Could not reach the TicketFlix backend at http://localhost:5000. Start the backend server and try again.'
        : err.message;
    els.errorState.hidden = false;
  } finally {
    setMoviesLoading(false);
  }
}

function resetFilters() {
  state.searchQuery = '';
  state.selectedGenre = 'all';
  els.searchInput.value = '';
  els.clearSearchBtn.hidden = true;
  renderGenreFilters(state.movies);
  renderFilteredMovies();
}

// ============================================================================
// Phase 4, Step 2: Showtimes & Interactive Seat Selection
// ============================================================================

/**
 * Generates row letters (A..Z, AA..AZ, etc.) for rowIndex >= 0.
 */
function getRowLabel(rowIndex) {
  let n = rowIndex;
  let label = '';
  do {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return label;
}

/**
 * Generates all valid seat labels (e.g., A1..A10, B1..B10) up to totalSeats.
 */
function generateSeatRows(totalSeats, seatsPerRow = SEATS_PER_ROW) {
  const capacity = Math.max(0, Number(totalSeats) || 0);
  const rows = [];
  const totalRows = Math.ceil(capacity / seatsPerRow);

  for (let r = 0; r < totalRows; r += 1) {
    const rowLabel = getRowLabel(r);
    const seatsInThisRow = Math.min(seatsPerRow, capacity - r * seatsPerRow);
    const seats = [];
    for (let s = 1; s <= seatsInThisRow; s += 1) {
      seats.push(`${rowLabel}${s}`);
    }
    rows.push({ rowLabel, seats });
  }
  return rows;
}

/**
 * Sorts seat labels naturally by row prefix then numeric seat number (e.g. A2 before A10).
 */
function sortSeatNumbers(seatList) {
  return [...seatList].sort((a, b) => {
    const matchA = /^([A-Z]+)(\d+)$/.exec(a);
    const matchB = /^([A-Z]+)(\d+)$/.exec(b);
    if (!matchA || !matchB) return a.localeCompare(b);
    if (matchA[1] !== matchB[1]) {
      if (matchA[1].length !== matchB[1].length) {
        return matchA[1].length - matchB[1].length;
      }
      return matchA[1].localeCompare(matchB[1]);
    }
    return Number(matchA[2]) - Number(matchB[2]);
  });
}

/**
 * Updates active pill styling in the top navigation bar.
 */
function updateActiveNavLink(targetHash) {
  if (!els.primaryNav) return;
  els.primaryNav.querySelectorAll('.nav-link').forEach((link) => {
    const href = link.getAttribute('href');
    link.classList.toggle('is-active', href === `#${targetHash}`);
  });
}

/**
 * Switches between Movie Browsing view and Showtimes/Seats Workspace.
 */
function setBookingViewActive(isActive) {
  els.heroSection.hidden = isActive;
  els.moviesSection.hidden = isActive;
  els.bookingFlowSection.hidden = !isActive;
  if (isActive && els.bookingsSection) {
    els.bookingsSection.hidden = true;
  }
  if (isActive && els.adminSection) {
    els.adminSection.hidden = true;
  }
}

/**
 * Returns user to homepage movie browsing with existing search & filters preserved.
 */
function returnToMovieBrowsing(scrollTargetId) {
  if (els.bookingsSection) els.bookingsSection.hidden = true;
  if (els.adminSection) els.adminSection.hidden = true;
  closeBookingDetailsModal();
  closeCancelModal();
  closeAdminModals();
  setBookingViewActive(false);
  updateActiveNavLink(scrollTargetId === 'movies' ? 'movies' : 'home');
  if (scrollTargetId) {
    const target = document.getElementById(scrollTargetId);
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/**
 * Opens the showtimes workspace for a selected movie.
 */
function openMovieShowtimes(movie) {
  state.selectedMovie = movie;
  state.shows = [];
  state.selectedShow = null;
  state.availability = null;
  state.selectedSeats.clear();

  // Populate selected movie context banner
  els.selectedMovieTitle.textContent = movie.title;
  renderMetaList(els.selectedMovieMeta, movie);
  els.selectedMovieDesc.textContent =
    movie.description && movie.description.trim().length > 0
      ? movie.description.trim()
      : 'Synopsis details will be updated soon.';

  els.crumbShowtimes.classList.add('is-active');
  els.crumbSeats.classList.remove('is-active');
  els.crumbCheckout.classList.remove('is-active');
  els.crumbPayment.classList.remove('is-active');
  if (els.showtimesBlock) els.showtimesBlock.hidden = false;
  els.seatWorkspace.hidden = true;
  els.checkoutStage.hidden = true;
  els.demoPaymentStage.hidden = true;
  els.confirmationStage.hidden = true;
  closeTicketModal({ scrollToSummary: false });

  updateActiveNavLink('movies');
  setBookingViewActive(true);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  loadShowsForMovie(movie.movie_id);
}

function setShowsLoading(isLoading) {
  state.isLoadingShows = isLoading;
  els.showsLoadingState.hidden = !isLoading;
  els.refreshShowsBtn.disabled = isLoading;
  els.refreshShowsBtn.classList.toggle('is-spinning', isLoading);

  if (isLoading) {
    els.showsErrorState.hidden = true;
    els.showsEmptyState.hidden = true;
    els.showtimesGrid.replaceChildren();
    els.showsCountBadge.textContent = 'Loading showtimes...';
  }
}

/**
 * Loads scheduled shows for the selected movie via GET /api/shows/movie/:movieId.
 */
async function loadShowsForMovie(movieId) {
  if (state.isLoadingShows) return;
  setShowsLoading(true);

  try {
    const shows = await fetchJson(`/shows/movie/${movieId}`);
    if (!Array.isArray(shows)) {
      throw new Error('Unexpected API response format: expected an array of shows.');
    }

    state.shows = shows;
    setApiStatus('online', 'Box Office Live');
    renderShowtimes();
  } catch (err) {
    state.shows = [];
    els.showsCountBadge.textContent = 'Unable to load shows';
    els.showsEmptyState.hidden = true;
    els.showtimesGrid.replaceChildren();
    els.showsErrorMessage.textContent =
      err.message === 'Failed to fetch'
        ? 'Could not reach the backend server at http://localhost:5000. Ensure it is running and retry.'
        : err.message;
    els.showsErrorState.hidden = false;
  } finally {
    setShowsLoading(false);
  }
}

/**
 * Renders selectable showtime cards for state.shows.
 */
function renderShowtimes() {
  els.showsErrorState.hidden = true;
  els.showsLoadingState.hidden = true;

  if (state.shows.length === 0) {
    els.showtimesGrid.replaceChildren();
    els.showsCountBadge.textContent = '0 shows scheduled';
    const title = state.selectedMovie ? state.selectedMovie.title : 'this movie';
    els.showsEmptyMessage.textContent =
      `There are currently no scheduled shows for "${title}". Try another title from the catalog.`;
    els.showsEmptyState.hidden = false;
    els.seatWorkspace.hidden = true;
    return;
  }

  els.showsEmptyState.hidden = true;
  els.showsCountBadge.textContent =
    state.shows.length === 1 ? '1 show available' : `${state.shows.length} shows available`;

  const fragment = document.createDocumentFragment();

  state.shows.forEach((show) => {
    const isSelected = state.selectedShow && Number(state.selectedShow.show_id) === Number(show.show_id);
    const chip = createEl('button', `showtime-chip${isSelected ? ' is-selected' : ''}`);
    chip.type = 'button';
    chip.dataset.showId = String(show.show_id);
    chip.setAttribute('aria-pressed', String(Boolean(isSelected)));

    const top = createEl('div', 'showtime-chip-top');
    top.appendChild(createEl('span', 'showtime-screen', show.screen_name));
    top.appendChild(createEl('span', 'showtime-price', formatPrice(show.ticket_price)));
    chip.appendChild(top);

    const dt = formatShowDateTime(show.show_datetime);
    chip.appendChild(createEl('div', 'showtime-time', dt.time || dt.date));
    chip.appendChild(createEl('div', 'showtime-date', dt.date));
    chip.appendChild(
      createEl(
        'div',
        'showtime-movie-label',
        show.movie_title || (state.selectedMovie ? state.selectedMovie.title : '')
      )
    );

    const available = Number(show.available_seats);
    const total = Number(show.total_seats);
    const footer = createEl('div', 'showtime-chip-footer');
    footer.appendChild(createEl('span', '', `${total} total seats`));
    const availText = available > 0 ? `${available} available` : 'Sold Out';
    const availSpan = createEl(
      'span',
      available > 0 ? '' : 'showtime-avail--soldout',
      availText
    );
    footer.appendChild(availSpan);
    chip.appendChild(footer);

    chip.addEventListener('click', () => selectShow(show));
    fragment.appendChild(chip);
  });

  els.showtimesGrid.replaceChildren(fragment);
}

/**
 * Selects a showtime and loads its live seat availability.
 */
function selectShow(show) {
  const isDifferentShow =
    !state.selectedShow || Number(state.selectedShow.show_id) !== Number(show.show_id);

  state.selectedShow = show;
  if (isDifferentShow) {
    state.selectedSeats.clear();
  }

  els.crumbSeats.classList.add('is-active');
  renderShowtimes();
  els.seatWorkspace.hidden = false;

  const dt = formatShowDateTime(show.show_datetime);
  els.seatShowSubtitle.textContent = `${show.movie_title} • ${show.screen_name} • ${dt.full}`;

  loadShowAvailability(show.show_id, { isRefresh: !isDifferentShow });
  els.seatWorkspace.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function setAvailabilityLoading(isLoading) {
  state.isLoadingAvailability = isLoading;
  els.seatsLoadingState.hidden = !isLoading;
  els.refreshAvailabilityBtn.disabled = isLoading;
  els.refreshAvailabilityBtn.classList.toggle('is-spinning', isLoading);

  if (isLoading) {
    els.seatsErrorState.hidden = true;
    els.seatStage.hidden = true;
  }
}

/**
 * Fetches live seat availability via GET /api/shows/:id/availability.
 * Reconciles selected seats when availability refreshes.
 */
async function loadShowAvailability(showId, { isRefresh = false } = {}) {
  if (state.isLoadingAvailability) return;
  setAvailabilityLoading(true);

  try {
    const availability = await fetchJson(`/shows/${showId}/availability`);
    state.availability = availability;
    setApiStatus('online', 'Box Office Live');

    const seatRows = generateSeatRows(availability.total_seats, SEATS_PER_ROW);
    const validSeatSet = new Set(seatRows.flatMap((row) => row.seats));
    const occupiedSet = new Set(
      (availability.booked_seat_numbers || []).map((seat) => String(seat).trim().toUpperCase())
    );

    // Reconcile existing selections against latest backend availability
    const removedSeats = [];
    for (const seat of Array.from(state.selectedSeats)) {
      if (!validSeatSet.has(seat) || occupiedSet.has(seat)) {
        state.selectedSeats.delete(seat);
        removedSeats.push(seat);
      }
    }

    if (isRefresh && removedSeats.length > 0) {
      showToast(
        `Seat${removedSeats.length > 1 ? 's' : ''} ${removedSeats.join(', ')} became occupied and ${removedSeats.length > 1 ? 'were' : 'was'} removed from your selection.`
      );
    } else if (isRefresh) {
      showToast('Seat availability updated from the server.');
    }

    renderSeatMap(availability, seatRows, occupiedSet);
    renderBookingSummary();
  } catch (err) {
    els.seatStage.hidden = true;
    els.seatsErrorMessage.textContent =
      err.message === 'Failed to fetch'
        ? 'Could not reach the backend server to load seat availability.'
        : err.message;
    els.seatsErrorState.hidden = false;
  } finally {
    setAvailabilityLoading(false);
  }
}

/**
 * Creates a top-down cinema chair inline SVG icon for seat buttons.
 */
function createCinemaChairSvg() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 44 40');
  svg.setAttribute('class', 'chair-svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const leftArm = document.createElementNS(svgNS, 'rect');
  leftArm.setAttribute('class', 'chair-arm');
  leftArm.setAttribute('x', '2');
  leftArm.setAttribute('y', '9');
  leftArm.setAttribute('width', '6');
  leftArm.setAttribute('height', '22');
  leftArm.setAttribute('rx', '3');

  const rightArm = document.createElementNS(svgNS, 'rect');
  rightArm.setAttribute('class', 'chair-arm');
  rightArm.setAttribute('x', '36');
  rightArm.setAttribute('y', '9');
  rightArm.setAttribute('width', '6');
  rightArm.setAttribute('height', '22');
  rightArm.setAttribute('rx', '3');

  const cushion = document.createElementNS(svgNS, 'rect');
  cushion.setAttribute('class', 'chair-cushion');
  cushion.setAttribute('x', '8');
  cushion.setAttribute('y', '5');
  cushion.setAttribute('width', '28');
  cushion.setAttribute('height', '23');
  cushion.setAttribute('rx', '6');

  const backrest = document.createElementNS(svgNS, 'path');
  backrest.setAttribute('class', 'chair-back');
  backrest.setAttribute('d', 'M6 27 C6 24, 38 24, 38 27 L38 34 C38 37, 6 37, 6 34 Z');

  svg.appendChild(leftArm);
  svg.appendChild(rightArm);
  svg.appendChild(cushion);
  svg.appendChild(backrest);
  return svg;
}

/**
 * Computes a gentle parabolic curve offset (in px) for auditorium row curvature.
 */
function getSeatArcOffset(index, totalInRow) {
  if (totalInRow <= 2) return 0;
  const center = (totalInRow - 1) / 2;
  const normalized = (index - center) / center; // -1 .. +1
  return Math.round((1 - normalized * normalized) * 5 * 10) / 10;
}

/**
 * Renders the dynamic auditorium seat grid from total_seats and booked_seat_numbers.
 */
function renderSeatMap(availability, seatRows, occupiedSet) {
  const dt = formatShowDateTime(availability.show_datetime);
  els.seatShowSubtitle.textContent =
    `${availability.movie_title} • ${availability.screen_name} • ${dt.full}`;

  const availCount = Number(availability.available_seats);
  const totalSeats = Number(availability.total_seats);
  els.seatAvailabilityBadge.className =
    availCount > 0 ? 'shows-badge shows-badge--available' : 'shows-badge shows-badge--none';
  els.seatAvailabilityBadge.textContent = `${availCount} / ${totalSeats} Available`;

  const fragment = document.createDocumentFragment();

  seatRows.forEach(({ rowLabel, seats }) => {
    const rowEl = createEl('div', 'seat-row');
    rowEl.appendChild(createEl('span', 'seat-row-label', rowLabel));

    const cellsWrap = createEl('div', 'seat-row-cells');
    seats.forEach((seatNumber, idx) => {
      // Twin-aisle cinema block spacing (2 - 6 - 2) for standard 10-seat rows
      if (idx === 2 || idx === 8) {
        cellsWrap.appendChild(createEl('span', 'seat-aisle-gap'));
      }

      const isOccupied = occupiedSet.has(seatNumber);
      const isSelected = !isOccupied && state.selectedSeats.has(seatNumber);

      const btn = createEl('button', 'seat-cell');
      btn.type = 'button';
      btn.dataset.seat = seatNumber;
      btn.style.setProperty('--seat-arc-y', `${getSeatArcOffset(idx, SEATS_PER_ROW)}px`);
      btn.appendChild(createCinemaChairSvg());
      btn.appendChild(createEl('span', 'seat-number-label', seatNumber));

      if (isOccupied) {
        btn.classList.add('seat-cell--occupied');
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
        btn.setAttribute('aria-label', `Seat ${seatNumber}, occupied`);
        btn.title = `${seatNumber} — Occupied`;
      } else {
        btn.classList.add(isSelected ? 'seat-cell--selected' : 'seat-cell--available');
        btn.setAttribute('aria-pressed', String(isSelected));
        btn.setAttribute('aria-label', `Seat ${seatNumber}, ${isSelected ? 'selected' : 'available'}`);
        btn.title = isSelected ? `${seatNumber} — Selected (click to deselect)` : `${seatNumber} — Available`;
        btn.addEventListener('click', () => toggleSeatSelection(seatNumber, btn));
      }

      cellsWrap.appendChild(btn);
    });

    rowEl.appendChild(cellsWrap);
    rowEl.appendChild(createEl('span', 'seat-row-label', rowLabel));
    fragment.appendChild(rowEl);
  });

  els.seatGrid.replaceChildren(fragment);
  els.seatsErrorState.hidden = true;
  els.seatStage.hidden = false;
}

/**
 * Selects or deselects an available seat and updates the booking summary immediately.
 */
function toggleSeatSelection(seatNumber, btnEl) {
  if (state.selectedSeats.has(seatNumber)) {
    state.selectedSeats.delete(seatNumber);
    btnEl.classList.remove('seat-cell--selected');
    btnEl.classList.add('seat-cell--available');
    btnEl.setAttribute('aria-pressed', 'false');
    btnEl.setAttribute('aria-label', `Seat ${seatNumber}, available`);
    btnEl.title = `${seatNumber} — Available`;
  } else {
    state.selectedSeats.add(seatNumber);
    btnEl.classList.remove('seat-cell--available');
    btnEl.classList.add('seat-cell--selected');
    btnEl.setAttribute('aria-pressed', 'true');
    btnEl.setAttribute('aria-label', `Seat ${seatNumber}, selected`);
    btnEl.title = `${seatNumber} — Selected (click to deselect)`;
  }

  renderBookingSummary();
}

/**
 * Updates the Booking Summary panel with current show details, selected seats, and estimated total.
 */
function renderBookingSummary() {
  const avail = state.availability;
  if (!avail) {
    els.summaryMovie.textContent = '--';
    els.summaryScreen.textContent = '--';
    els.summaryShowtime.textContent = '--';
    els.summaryUnitPrice.textContent = '--';
    els.summarySeatCount.textContent = '0';
    els.summarySeatsEmpty.hidden = false;
    els.summarySeatPills.hidden = true;
    els.summarySeatPills.replaceChildren();
    els.summaryTotalPrice.textContent = formatPrice(0);
    els.clearSeatsBtn.disabled = true;
    els.proceedCheckoutBtn.disabled = true;
    return;
  }

  const unitPrice = Number(avail.ticket_price) || 0;
  const sortedSeats = sortSeatNumbers(state.selectedSeats);
  const count = sortedSeats.length;
  const total = count * unitPrice;
  const dt = formatShowDateTime(avail.show_datetime);

  els.summaryMovie.textContent = avail.movie_title;
  els.summaryScreen.textContent = avail.screen_name;
  els.summaryShowtime.textContent = dt.full;
  els.summaryUnitPrice.textContent = formatPrice(unitPrice);
  els.summarySeatCount.textContent = String(count);
  els.summaryTotalPrice.textContent = formatPrice(total);

  if (count === 0) {
    els.summarySeatsEmpty.hidden = false;
    els.summarySeatPills.hidden = true;
    els.summarySeatPills.replaceChildren();
  } else {
    els.summarySeatsEmpty.hidden = true;
    els.summarySeatPills.hidden = false;
    const pillsFragment = document.createDocumentFragment();
    sortedSeats.forEach((seat) => {
      pillsFragment.appendChild(createEl('span', 'summary-seat-pill', seat));
    });
    els.summarySeatPills.replaceChildren(pillsFragment);
  }

  els.clearSeatsBtn.disabled = count === 0;
  els.proceedCheckoutBtn.disabled = count === 0;
}

/**
 * Clears all currently selected seats in the UI.
 */
function clearSelectedSeats() {
  if (state.selectedSeats.size === 0) return;
  state.selectedSeats.clear();

  els.seatGrid.querySelectorAll('.seat-cell--selected').forEach((btn) => {
    btn.classList.remove('seat-cell--selected');
    btn.classList.add('seat-cell--available');
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', `Seat ${btn.dataset.seat}, available`);
    btn.title = `${btn.dataset.seat} — Available`;
  });

  renderBookingSummary();
}

// ============================================================================
// Phase 4, Step 3: Customer Registration/Reuse, Review & Booking Submission
// ============================================================================

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function isValidEmailFormat(email) {
  return email.length > 0 && email.length <= 150 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function clearFieldError(inputEl, errorEl) {
  inputEl.classList.remove('is-invalid');
  errorEl.textContent = '';
  errorEl.hidden = true;
}

function setFieldError(inputEl, errorEl, message) {
  inputEl.classList.add('is-invalid');
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function hideCheckoutError() {
  els.checkoutErrorBanner.hidden = true;
  els.checkoutErrorText.textContent = '';
}

function showCheckoutError(title, message) {
  els.checkoutErrorTitle.textContent = title;
  els.checkoutErrorText.textContent = message;
  els.checkoutErrorBanner.hidden = false;
  scrollToSection(els.checkoutErrorBanner, 'nearest');
}

function hidePaymentError() {
  els.paymentErrorBanner.hidden = true;
  els.paymentErrorText.textContent = '';
}

function showPaymentError(title, message) {
  els.paymentErrorTitle.textContent = title;
  els.paymentErrorText.textContent = message;
  els.paymentErrorBanner.hidden = false;
  scrollToSection(els.paymentErrorBanner, 'nearest');
}

/**
 * Updates the Final Review panel dynamically from customer inputs + selected show/seats.
 */
function renderCheckoutReview() {
  const avail = state.availability;
  if (!avail) return;

  const matched = state.matchedCustomer;
  const typedName = els.customerName.value.trim();
  const typedEmail = normalizeEmail(els.customerEmail.value);
  const typedPhone = els.customerPhone.value.trim();

  els.reviewCustomerName.textContent = matched ? matched.customer_name : (typedName || '--');
  els.reviewCustomerEmail.textContent = matched ? matched.email : (typedEmail || '--');
  els.reviewCustomerPhone.textContent = matched ? matched.phone : (typedPhone || '--');

  const unitPrice = Number(avail.ticket_price) || 0;
  const sortedSeats = sortSeatNumbers(state.selectedSeats);
  const count = sortedSeats.length;
  const dt = formatShowDateTime(avail.show_datetime);

  els.reviewMovie.textContent = avail.movie_title;
  els.reviewScreen.textContent = avail.screen_name;
  els.reviewShowtime.textContent = dt.full;
  els.reviewSeatCount.textContent = String(count);
  els.reviewUnitPrice.textContent = formatPrice(unitPrice);
  els.reviewTotalPrice.textContent = formatPrice(count * unitPrice);

  const pillsFrag = document.createDocumentFragment();
  sortedSeats.forEach((seat) => {
    pillsFrag.appendChild(createEl('span', 'summary-seat-pill', seat));
  });
  els.reviewSeatPills.replaceChildren(pillsFrag);
}

/**
 * Transitions from Seat Selection to Customer Details & Final Review,
 * scrolling directly to the customer-details section below the sticky navbar.
 */
function openCheckoutStage() {
  if (!state.availability || state.selectedSeats.size === 0) {
    showToast('Please select at least one available seat first.');
    return;
  }

  hideCheckoutError();
  hidePaymentError();
  clearFieldError(els.customerEmail, els.emailError);
  clearFieldError(els.customerName, els.nameError);
  clearFieldError(els.customerPhone, els.phoneError);

  if (els.showtimesBlock) els.showtimesBlock.hidden = true;
  els.seatWorkspace.hidden = true;
  els.demoPaymentStage.hidden = true;
  els.confirmationStage.hidden = true;
  els.checkoutStage.hidden = false;

  els.crumbSeats.classList.add('is-active');
  els.crumbCheckout.classList.add('is-active');
  els.crumbPayment.classList.remove('is-active');

  renderCheckoutReview();
  if (els.customerEmail.value.trim()) {
    lookupCustomerByEmail({ showFeedbackOnNew: false });
  }
  scrollToSection(els.checkoutStage, 'start');
}

/**
 * Returns from Checkout or Demo Payment back to Seat Selection while preserving selected seats.
 */
function returnToSeatSelection() {
  if (state.isSubmittingBooking) return;
  els.checkoutStage.hidden = true;
  els.demoPaymentStage.hidden = true;
  els.confirmationStage.hidden = true;
  if (els.showtimesBlock) els.showtimesBlock.hidden = false;
  els.seatWorkspace.hidden = false;
  els.crumbCheckout.classList.remove('is-active');
  els.crumbPayment.classList.remove('is-active');
  scrollToSection(els.seatWorkspace, 'start');
}

/**
 * Returns from Demo Payment back to Customer Details while preserving entered values.
 */
function returnToCustomerDetails() {
  if (state.isSubmittingBooking) return;
  hidePaymentError();
  els.demoPaymentStage.hidden = true;
  els.confirmationStage.hidden = true;
  els.checkoutStage.hidden = false;
  els.crumbPayment.classList.remove('is-active');
  renderCheckoutReview();
  scrollToSection(els.checkoutStage, 'start');
}

/**
 * Looks up an existing customer by normalized email via GET /api/customers.
 */
async function lookupCustomerByEmail({ showFeedbackOnNew = false } = {}) {
  const email = normalizeEmail(els.customerEmail.value);
  if (!isValidEmailFormat(email)) {
    state.matchedCustomer = null;
    els.emailMatchHint.hidden = true;
    renderCheckoutReview();
    return null;
  }

  try {
    const customers = await fetchJson('/customers');
    const existing = Array.isArray(customers)
      ? customers.find((c) => normalizeEmail(c.email) === email)
      : null;

    if (existing) {
      state.matchedCustomer = existing;
      if (!els.customerName.value.trim()) {
        els.customerName.value = existing.customer_name;
        clearFieldError(els.customerName, els.nameError);
      }
      if (!els.customerPhone.value.trim()) {
        els.customerPhone.value = existing.phone;
        clearFieldError(els.customerPhone, els.phoneError);
      }
      els.emailMatchHint.classList.remove('is-new');
      els.emailMatchHint.textContent =
        `Existing customer found: ${existing.customer_name} (ID #${existing.customer_id}) — profile will be reused.`;
      els.emailMatchHint.hidden = false;
    } else {
      state.matchedCustomer = null;
      if (showFeedbackOnNew) {
        els.emailMatchHint.classList.add('is-new');
        els.emailMatchHint.textContent =
          'No existing customer with this email. A new customer profile will be registered.';
        els.emailMatchHint.hidden = false;
      } else {
        els.emailMatchHint.hidden = true;
      }
    }

    renderCheckoutReview();
    return existing || null;
  } catch (err) {
    state.matchedCustomer = null;
    if (showFeedbackOnNew) {
      showToast(`Could not check email: ${err.message}`);
    }
    return null;
  }
}

/**
 * Validates Customer Details form fields before API calls.
 */
function validateCustomerForm() {
  let firstInvalid = null;

  const email = normalizeEmail(els.customerEmail.value);
  const name = els.customerName.value.trim();
  const phone = els.customerPhone.value.trim();

  clearFieldError(els.customerEmail, els.emailError);
  clearFieldError(els.customerName, els.nameError);
  clearFieldError(els.customerPhone, els.phoneError);

  if (!isValidEmailFormat(email)) {
    setFieldError(els.customerEmail, els.emailError, 'Please enter a valid email address (max 150 characters).');
    firstInvalid = firstInvalid || els.customerEmail;
  }

  if (!name || name.length > 100) {
    setFieldError(els.customerName, els.nameError, 'Full name is required (1–100 characters).');
    firstInvalid = firstInvalid || els.customerName;
  }

  const digitCount = phone.replace(/\D/g, '').length;
  if (!phone || phone.length > 15 || !/^[+\d\s()-]+$/.test(phone) || digitCount < 7) {
    setFieldError(
      els.customerPhone,
      els.phoneError,
      'Enter a valid phone number (7–15 digits/characters, e.g. 9876543210).'
    );
    firstInvalid = firstInvalid || els.customerPhone;
  }

  if (firstInvalid) {
    firstInvalid.focus({ preventScroll: true });
    firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return null;
  }

  return { customer_name: name, email, phone };
}

function setBookingSubmitting(isSubmitting) {
  state.isSubmittingBooking = isSubmitting;
  const avail = state.availability;
  const totalPayable = avail
    ? formatPrice(state.selectedSeats.size * (Number(avail.ticket_price) || 0))
    : formatPrice(0);

  els.payNowBtn.disabled = isSubmitting;
  els.payNowBtn.textContent = isSubmitting
    ? 'Processing Demo Payment & Booking...'
    : `Pay ${totalPayable}`;
  els.confirmBookingBtn.disabled = isSubmitting;
  els.backToCustomerBtn.disabled = isSubmitting;
  els.payModifySeatsBtn.disabled = isSubmitting;
  els.paymentModifySeatsBtn.disabled = isSubmitting;
  els.backToSeatsBtn.disabled = isSubmitting;
  els.reviewModifySeatsBtn.disabled = isSubmitting;
  els.lookupEmailBtn.disabled = isSubmitting;
  els.customerEmail.disabled = isSubmitting;
  els.customerName.disabled = isSubmitting;
  els.customerPhone.disabled = isSubmitting;
}

/**
 * Opens the Step 4 Demo Payment Review stage after customer validation passes.
 */
function openDemoPaymentStage(formData) {
  const avail = state.availability;
  if (!avail || state.selectedSeats.size === 0) {
    showCheckoutError('No Seats Selected', 'Please return to seat selection and pick at least one seat.');
    return;
  }

  state.validatedCustomerData = formData;
  hidePaymentError();

  const sortedSeats = sortSeatNumbers(state.selectedSeats);
  const ticketCount = sortedSeats.length;
  const unitPrice = Number(avail.ticket_price) || 0;
  const totalAmount = ticketCount * unitPrice;
  const dt = formatShowDateTime(avail.show_datetime);

  const displayName = state.matchedCustomer ? state.matchedCustomer.customer_name : formData.customer_name;
  const displayEmail = state.matchedCustomer ? state.matchedCustomer.email : formData.email;

  els.payMovieTitle.textContent = avail.movie_title;
  els.payShowtime.textContent = `${avail.screen_name} • ${dt.full}`;
  els.payCustomer.textContent = `${displayName} (${displayEmail})`;
  els.payTicketCount.textContent = String(ticketCount);
  els.payUnitPrice.textContent = formatPrice(unitPrice);
  els.payTotalAmount.textContent = formatPrice(totalAmount);
  els.payNowBtn.textContent = `Pay ${formatPrice(totalAmount)}`;

  const pillsFrag = document.createDocumentFragment();
  sortedSeats.forEach((seat) => {
    pillsFrag.appendChild(createEl('span', 'summary-seat-pill', seat));
  });
  els.paySeatPills.replaceChildren(pillsFrag);

  if (els.showtimesBlock) els.showtimesBlock.hidden = true;
  els.seatWorkspace.hidden = true;
  els.checkoutStage.hidden = true;
  els.confirmationStage.hidden = true;
  els.demoPaymentStage.hidden = false;

  els.crumbCheckout.classList.add('is-active');
  els.crumbPayment.classList.add('is-active');

  scrollToSection(els.demoPaymentStage, 'start');
}

/**
 * Resolves an existing customer by normalized email or creates a new one via POST /api/customers.
 */
async function resolveOrCreateCustomer(formData) {
  const customers = await fetchJson('/customers');
  const existing = Array.isArray(customers)
    ? customers.find((c) => normalizeEmail(c.email) === formData.email)
    : null;

  if (existing) {
    state.matchedCustomer = existing;
    return existing;
  }

  try {
    const created = await fetchJson('/customers', {
      method: 'POST',
      body: {
        customer_name: formData.customer_name,
        email: formData.email,
        phone: formData.phone
      }
    });
    state.matchedCustomer = created;
    return created;
  } catch (err) {
    // Handle concurrent duplicate-email race by re-fetching existing customer
    if (err.status === 409) {
      const retryList = await fetchJson('/customers');
      const matched = Array.isArray(retryList)
        ? retryList.find((c) => normalizeEmail(c.email) === formData.email)
        : null;
      if (matched) {
        state.matchedCustomer = matched;
        return matched;
      }
    }
    throw err;
  }
}

/**
 * Cancels any partial bookings created prior to a mid-sequence failure.
 */
async function rollbackPartialBookings(createdBookings) {
  const cancelledIds = [];
  const failedCancelIds = [];

  for (const booking of createdBookings) {
    try {
      await fetchJson(`/bookings/${booking.booking_id}`, { method: 'DELETE' });
      cancelledIds.push(booking.booking_id);
    } catch (_) {
      failedCancelIds.push(booking.booking_id);
    }
  }

  return { cancelledIds, failedCancelIds };
}

/**
 * Populates the final Booking Confirmation stage AND opens the BookMyShow-inspired
 * Ticket Confirmation Modal after all seats succeed.
 */
function renderConfirmationScreen(customer, createdBookings, availability) {
  const first = createdBookings[0];
  const dt = formatShowDateTime(first.show_datetime || availability.show_datetime);
  const totalPrice = createdBookings.reduce(
    (sum, b) => sum + (Number(b.ticket_price) || Number(availability.ticket_price) || 0),
    0
  );
  const sortedSeats = sortSeatNumbers(createdBookings.map((b) => b.seat_number));

  const customerName = first.customer_name || customer.customer_name;
  const customerEmail = first.email || customer.email;
  const customerPhone = first.phone || customer.phone;
  const movieTitle = first.movie_title || availability.movie_title;
  const screenName = first.screen_name || availability.screen_name;

  // Populate persistent confirmation stage behind modal
  els.confirmCustomerName.textContent = customerName;
  els.confirmCustomerEmail.textContent = customerEmail;
  els.confirmCustomerPhone.textContent = customerPhone;
  els.confirmMovie.textContent = movieTitle;
  els.confirmScreen.textContent = screenName;
  els.confirmShowtime.textContent = dt.full;

  const listFrag = document.createDocumentFragment();
  sortedSeats.forEach((seatNum) => {
    const match = createdBookings.find((b) => b.seat_number === seatNum);
    const row = createEl('div', 'confirm-ticket-item');
    row.appendChild(createEl('span', 'confirm-ticket-seat', `Seat ${seatNum}`));
    row.appendChild(createEl('span', 'confirm-ticket-id', `Booking #${match ? match.booking_id : '--'}`));
    listFrag.appendChild(row);
  });
  els.confirmTicketList.replaceChildren(listFrag);

  els.confirmTotalSeats.textContent = String(createdBookings.length);
  els.confirmTotalPrice.textContent = formatPrice(totalPrice);

  if (els.showtimesBlock) els.showtimesBlock.hidden = true;
  els.seatWorkspace.hidden = true;
  els.checkoutStage.hidden = true;
  els.demoPaymentStage.hidden = true;
  els.confirmationStage.hidden = false;

  // Populate & open Ticket Confirmation Modal
  const movieObj = state.selectedMovie;
  const movieMetaParts = [];
  if (movieObj && movieObj.language) movieMetaParts.push(movieObj.language);
  if (movieObj && movieObj.genre) movieMetaParts.push(movieObj.genre);
  if (movieObj && movieObj.duration_minutes) movieMetaParts.push(formatDuration(movieObj.duration_minutes));

  els.modalMovieTitle.textContent = movieTitle;
  els.modalMovieMeta.textContent = movieMetaParts.length > 0 ? movieMetaParts.join(' • ') : 'Cinema Screening';
  els.modalScreen.textContent = screenName;
  els.modalShowtime.textContent = dt.full;
  els.modalCustomerName.textContent = customerName;
  els.modalTicketCount.textContent =
    createdBookings.length === 1 ? '1 Ticket' : `${createdBookings.length} Tickets`;
  els.modalTotalAmount.textContent = formatPrice(totalPrice);

  const modalTicketsFrag = document.createDocumentFragment();
  sortedSeats.forEach((seatNum) => {
    const match = createdBookings.find((b) => b.seat_number === seatNum);
    const chip = createEl('div', 'modal-ticket-chip');
    chip.appendChild(createEl('strong', '', seatNum));
    chip.appendChild(createEl('span', '', `#${match ? match.booking_id : '--'}`));
    modalTicketsFrag.appendChild(chip);
  });
  els.modalTicketsList.replaceChildren(modalTicketsFrag);

  openTicketModal();
}

function openTicketModal() {
  if (!els.ticketModal) return;
  els.ticketModal.hidden = false;
  syncBodyModalLock();
  if (els.modalViewDetailsBtn) {
    els.modalViewDetailsBtn.focus();
  }
}

function closeTicketModal({ scrollToSummary = true } = {}) {
  if (!els.ticketModal || els.ticketModal.hidden) return;
  els.ticketModal.hidden = true;
  syncBodyModalLock();
  if (scrollToSummary && !els.confirmationStage.hidden) {
    scrollToSection(els.confirmationStage, 'start');
  }
}

/**
 * Handles Step 3 form submit -> validates customer details and opens Demo Payment Review.
 */
function handleCustomerProceedToPayment(event) {
  event.preventDefault();
  if (state.isSubmittingBooking) return;

  hideCheckoutError();

  if (!state.selectedShow || !state.availability || state.selectedSeats.size === 0) {
    showCheckoutError('No Seats Selected', 'Please return to seat selection and pick at least one seat.');
    return;
  }

  const formData = validateCustomerForm();
  if (!formData) return;

  openDemoPaymentStage(formData);
}

/**
 * Handles Step 4 Demo Payment confirmation ("Pay ₹..."):
 *  1. Uses validated customer details (reusing existing customer or registering new)
 *  2. Refreshes show availability and verifies all selected seats remain free
 *  3. Submits one POST /api/bookings record per seat sequentially
 *  4. Rolls back via DELETE /api/bookings/:id if any seat insertion fails
 *  5. Only opens Ticket Confirmation Popup once EVERY selected seat succeeds
 */
async function executeDemoPaymentAndBooking() {
  if (state.isSubmittingBooking) return;

  hidePaymentError();

  if (!state.selectedShow || !state.availability || state.selectedSeats.size === 0) {
    showPaymentError('No Seats Selected', 'Please modify your seat selection and choose at least one seat.');
    return;
  }

  const formData = state.validatedCustomerData || validateCustomerForm();
  if (!formData) {
    returnToCustomerDetails();
    return;
  }

  const showId = Number(state.selectedShow.show_id);
  const seatsToBook = sortSeatNumbers(state.selectedSeats);

  setBookingSubmitting(true);

  let createdBookings = [];

  try {
    // 1. Resolve or register customer
    const customer = await resolveOrCreateCustomer(formData);

    // 2. Refresh availability right before submitting any booking
    const freshAvailability = await fetchJson(`/shows/${showId}/availability`);
    state.availability = freshAvailability;

    const seatRows = generateSeatRows(freshAvailability.total_seats, SEATS_PER_ROW);
    const validSeatSet = new Set(seatRows.flatMap((row) => row.seats));
    const occupiedSet = new Set(
      (freshAvailability.booked_seat_numbers || []).map((s) => String(s).trim().toUpperCase())
    );

    const unavailableSeats = seatsToBook.filter(
      (seat) => !validSeatSet.has(seat) || occupiedSet.has(seat)
    );

    if (unavailableSeats.length > 0 || Number(freshAvailability.available_seats) < seatsToBook.length) {
      unavailableSeats.forEach((seat) => state.selectedSeats.delete(seat));
      renderSeatMap(freshAvailability, seatRows, occupiedSet);
      renderBookingSummary();
      renderCheckoutReview();

      const conflictList =
        unavailableSeats.length > 0
          ? unavailableSeats.join(', ')
          : 'selected seats';
      showPaymentError(
        'Seat Availability Changed',
        `Seat(s) ${conflictList} became unavailable before booking submission and were removed from your selection. Click "Modify Seat Selection" to choose different seats.`
      );
      return;
    }

    // 3. Submit each seat sequentially (one row in BOOKINGS per seat)
    for (const seatNumber of seatsToBook) {
      const booking = await fetchJson('/bookings', {
        method: 'POST',
        body: {
          customer_id: customer.customer_id,
          show_id: showId,
          seat_number: seatNumber
        }
      });
      createdBookings.push(booking);
    }

    // 4. All seats booked successfully -> clear selections, refresh live state, show ticket popup
    state.selectedSeats.clear();
    await loadShowAvailability(showId, { isRefresh: false });
    loadMovies();
    renderConfirmationScreen(customer, createdBookings, state.availability);
  } catch (err) {
    let rollbackNotice = '';
    if (createdBookings.length > 0) {
      const { cancelledIds, failedCancelIds } = await rollbackPartialBookings(createdBookings);
      if (failedCancelIds.length === 0) {
        rollbackNotice =
          ` All ${cancelledIds.length} previously created booking(s) (ID: ${cancelledIds.join(', ')}) were automatically cancelled so no partial booking remains.`;
      } else {
        rollbackNotice =
          ` Rollback partially succeeded (cancelled IDs: ${cancelledIds.join(', ') || 'none'}), ` +
          `but booking ID(s) ${failedCancelIds.join(', ')} could NOT be cancelled automatically — please review and cancel manually.`;
      }
    }

    // Refresh seat availability so user sees accurate live state
    try {
      await loadShowAvailability(showId, { isRefresh: false });
      renderCheckoutReview();
    } catch (_) {
      // Ignore secondary refresh failure if backend is unreachable
    }

    const baseMessage =
      err.message === 'Failed to fetch'
        ? 'Network error: could not reach the TicketFlix backend at http://localhost:5000.'
        : err.message;

    showPaymentError(
      err.status === 409 ? 'Seat Booking Conflict' : 'Booking Failed',
      `${baseMessage}${rollbackNotice} No demo payment was finalized.`
    );
  } finally {
    setBookingSubmitting(false);
  }
}

// ============================================================================
// Phase 4, Step 4: Booking History, Details & Cancellation
// Connects to:
//   - GET /api/bookings
//   - GET /api/bookings/:id
//   - DELETE /api/bookings/:id
// ============================================================================

function syncBodyModalLock() {
  const anyModalOpen =
    (els.ticketModal && !els.ticketModal.hidden) ||
    (els.bookingDetailsModal && !els.bookingDetailsModal.hidden) ||
    (els.cancelConfirmModal && !els.cancelConfirmModal.hidden) ||
    (els.adminMovieModal && !els.adminMovieModal.hidden) ||
    (els.adminShowModal && !els.adminShowModal.hidden) ||
    (els.adminDetailsModal && !els.adminDetailsModal.hidden) ||
    (els.adminDeleteModal && !els.adminDeleteModal.hidden);
  document.body.classList.toggle('modal-open', Boolean(anyModalOpen));
}

function hideHistoryFeedback() {
  if (!els.historyFeedbackBanner) return;
  els.historyFeedbackBanner.hidden = true;
  els.historyFeedbackBanner.classList.remove('checkout-alert--success', 'checkout-alert--error');
}

function showHistoryFeedback(type, title, message) {
  if (!els.historyFeedbackBanner) return;
  els.historyFeedbackBanner.classList.remove('checkout-alert--success', 'checkout-alert--error');
  els.historyFeedbackBanner.classList.add(
    type === 'success' ? 'checkout-alert--success' : 'checkout-alert--error'
  );
  els.historyFeedbackTitle.textContent = title;
  els.historyFeedbackText.textContent = message;
  els.historyFeedbackBanner.hidden = false;
}

function openBookingsSection() {
  closeTicketModal({ scrollToSummary: false });
  closeBookingDetailsModal();
  closeCancelModal();
  closeAdminModals();

  els.heroSection.hidden = true;
  els.moviesSection.hidden = true;
  els.bookingFlowSection.hidden = true;
  if (els.adminSection) els.adminSection.hidden = true;
  els.bookingsSection.hidden = false;

  updateActiveNavLink('bookings');
  hideHistoryFeedback();
  scrollToSection(els.bookingsSection, 'start');
  loadBookingHistory();
}

function setHistoryLoading(isLoading) {
  state.isLoadingHistory = isLoading;
  els.historyLoadingState.hidden = !isLoading;
  els.refreshHistoryBtn.disabled = isLoading;
  els.refreshHistoryBtn.classList.toggle('is-spinning', isLoading);

  if (isLoading) {
    els.historyErrorState.hidden = true;
    els.historyEmptyState.hidden = true;
    els.bookingsGrid.replaceChildren();
    els.historyCountBadge.textContent = 'Loading bookings...';
  }
}

async function loadBookingHistory() {
  if (state.isLoadingHistory) return;
  setHistoryLoading(true);

  try {
    const bookings = await fetchJson('/bookings');
    if (!Array.isArray(bookings)) {
      throw new Error('Unexpected API response format: expected an array of bookings.');
    }

    state.bookingHistory = bookings;
    setApiStatus('online', 'Box Office Live');
    renderBookingHistory();
  } catch (err) {
    state.bookingHistory = [];
    els.historyCountBadge.textContent = 'Unable to load bookings';
    els.historyEmptyState.hidden = true;
    els.bookingsGrid.replaceChildren();
    els.historyErrorMessage.textContent =
      err.message === 'Failed to fetch'
        ? 'Could not reach the TicketFlix backend at http://localhost:5000. Ensure it is running and retry.'
        : err.message;
    els.historyErrorState.hidden = false;
  } finally {
    setHistoryLoading(false);
  }
}

function createBookingCard(booking) {
  const card = createEl('article', 'booking-history-card');

  const top = createEl('div', 'booking-card-top');
  top.appendChild(createEl('span', 'booking-id-pill', `Booking #${booking.booking_id}`));
  top.appendChild(createEl('span', 'booking-price-tag', formatPrice(booking.ticket_price)));
  card.appendChild(top);

  card.appendChild(createEl('h3', 'booking-card-movie', booking.movie_title));

  const showDt = formatShowDateTime(booking.show_datetime);
  const bookedDt = formatShowDateTime(booking.booking_datetime);

  const meta = createEl('dl', 'booking-card-meta');
  const fields = [
    { label: 'Customer', value: booking.customer_name },
    { label: 'Email', value: booking.email },
    { label: 'Screen', value: booking.screen_name },
    { label: 'Showtime', value: showDt.full },
    { label: 'Seat', value: booking.seat_number, isSeat: true },
    { label: 'Booked On', value: bookedDt.full }
  ];

  fields.forEach(({ label, value, isSeat }) => {
    const item = createEl('div', `booking-card-field${isSeat ? ' booking-card-field--seat' : ''}`);
    item.appendChild(createEl('dt', '', label));
    const dd = createEl('dd', '', value);
    dd.title = String(value || '');
    item.appendChild(dd);
    meta.appendChild(item);
  });
  card.appendChild(meta);

  const actions = createEl('div', 'booking-card-actions');
  const detailsBtn = createEl('button', 'btn btn-secondary btn-sm', 'View Details');
  detailsBtn.type = 'button';
  detailsBtn.addEventListener('click', () => openBookingDetails(booking.booking_id));

  const cancelBtn = createEl('button', 'btn btn-danger btn-sm', 'Cancel Booking');
  cancelBtn.type = 'button';
  cancelBtn.addEventListener('click', () => openCancelModal(booking));

  actions.appendChild(detailsBtn);
  actions.appendChild(cancelBtn);
  card.appendChild(actions);

  return card;
}

function renderBookingHistory() {
  els.historyErrorState.hidden = true;
  els.historyLoadingState.hidden = true;

  const emailQ = state.historyEmailQuery.trim().toLowerCase();
  const idQ = state.historyIdQuery.trim().replace(/^#/, '');
  const hasActiveFilter = emailQ.length > 0 || idQ.length > 0;
  els.clearBookingFiltersBtn.hidden = !hasActiveFilter;

  const filtered = state.bookingHistory.filter((booking) => {
    const matchesEmail =
      !emailQ || String(booking.email || '').toLowerCase().includes(emailQ);
    const matchesId =
      !idQ || String(booking.booking_id) === idQ;
    return matchesEmail && matchesId;
  });

  if (state.bookingHistory.length === 0) {
    els.bookingsGrid.replaceChildren();
    els.historyCountBadge.textContent = '0 bookings recorded';
    els.historyEmptyTitle.textContent = 'No Bookings Yet';
    els.historyEmptyMessage.textContent =
      'There are currently no confirmed bookings in the TicketFlix database.';
    els.resetHistoryFiltersBtn.hidden = true;
    els.historyEmptyState.hidden = false;
    return;
  }

  if (filtered.length === 0) {
    els.bookingsGrid.replaceChildren();
    els.historyCountBadge.textContent = `Showing 0 of ${state.bookingHistory.length} bookings`;
    els.historyEmptyTitle.textContent = 'No Matching Bookings';
    els.historyEmptyMessage.textContent =
      'No bookings match the entered Booking ID or customer email.';
    els.resetHistoryFiltersBtn.hidden = false;
    els.historyEmptyState.hidden = false;
    return;
  }

  els.historyEmptyState.hidden = true;
  els.historyCountBadge.textContent =
    filtered.length === state.bookingHistory.length
      ? `Showing all ${state.bookingHistory.length} bookings`
      : `Showing ${filtered.length} of ${state.bookingHistory.length} bookings`;

  const fragment = document.createDocumentFragment();
  filtered.forEach((booking) => {
    fragment.appendChild(createBookingCard(booking));
  });
  els.bookingsGrid.replaceChildren(fragment);
}

function resetBookingHistoryFilters() {
  state.historyEmailQuery = '';
  state.historyIdQuery = '';
  els.bookingEmailSearchInput.value = '';
  els.bookingIdSearchInput.value = '';
  els.clearBookingEmailBtn.hidden = true;
  els.clearBookingFiltersBtn.hidden = true;
  hideHistoryFeedback();
  renderBookingHistory();
}

/**
 * Queries GET /api/bookings/:id when searching by Booking ID (Enter or Find ID button),
 * surfacing clear validation or 404 errors for invalid/non-existent IDs.
 */
async function handleBookingIdLookup(event) {
  event.preventDefault();
  hideHistoryFeedback();

  const raw = els.bookingIdSearchInput.value.trim().replace(/^#/, '');
  if (!raw) {
    state.historyIdQuery = '';
    renderBookingHistory();
    return;
  }

  if (!/^[1-9]\d*$/.test(raw)) {
    showHistoryFeedback(
      'error',
      'Invalid Booking ID',
      'Please enter a valid positive numeric Booking ID (for example: 1 or 25).'
    );
    return;
  }

  els.findBookingIdBtn.disabled = true;
  try {
    const booking = await fetchJson(`/bookings/${raw}`);
    state.historyIdQuery = String(booking.booking_id);
    renderBookingHistory();
    populateAndOpenDetailsModal(booking);
  } catch (err) {
    state.historyIdQuery = raw;
    renderBookingHistory();
    showHistoryFeedback(
      'error',
      'Booking Not Found',
      err.message === 'Failed to fetch'
        ? 'Could not reach the backend server to look up that Booking ID.'
        : err.message
    );
  } finally {
    els.findBookingIdBtn.disabled = false;
  }
}

function populateAndOpenDetailsModal(booking) {
  state.activeDetailBooking = booking;

  const showDt = formatShowDateTime(booking.show_datetime);
  const bookedDt = formatShowDateTime(booking.booking_datetime);

  els.detailBookingId.textContent = `#${booking.booking_id}`;
  els.detailCustomerName.textContent = booking.customer_name;
  els.detailCustomerEmail.textContent = booking.email;
  els.detailCustomerPhone.textContent = booking.phone;
  els.detailMovieTitle.textContent = booking.movie_title;
  els.detailScreenName.textContent = booking.screen_name;
  els.detailShowtime.textContent = showDt.full;
  els.detailSeatNumber.textContent = booking.seat_number;
  els.detailTicketPrice.textContent = formatPrice(booking.ticket_price);
  els.detailBookingDate.textContent = bookedDt.full;

  els.bookingDetailsModal.hidden = false;
  syncBodyModalLock();
}

async function openBookingDetails(bookingId) {
  hideHistoryFeedback();
  try {
    const booking = await fetchJson(`/bookings/${bookingId}`);
    populateAndOpenDetailsModal(booking);
  } catch (err) {
    showHistoryFeedback(
      'error',
      'Unable to Load Booking Details',
      err.message === 'Failed to fetch'
        ? 'Could not reach the backend server.'
        : err.message
    );
    if (err.status === 404) {
      loadBookingHistory();
    }
  }
}

function closeBookingDetailsModal() {
  if (!els.bookingDetailsModal || els.bookingDetailsModal.hidden) return;
  els.bookingDetailsModal.hidden = true;
  state.activeDetailBooking = null;
  syncBodyModalLock();
}

function openCancelModal(booking) {
  state.pendingCancelBooking = booking;
  els.cancelModalError.hidden = true;
  els.cancelModalErrorText.textContent = '';

  const showDt = formatShowDateTime(booking.show_datetime);
  els.cancelBookingId.textContent = `#${booking.booking_id}`;
  els.cancelMovieTitle.textContent = booking.movie_title;
  els.cancelShowtime.textContent = `${booking.screen_name} • ${showDt.full}`;
  els.cancelSeatNumber.textContent = booking.seat_number;

  els.cancelConfirmModal.hidden = false;
  syncBodyModalLock();
}

function closeCancelModal() {
  if (state.isCancellingBooking) return;
  if (!els.cancelConfirmModal || els.cancelConfirmModal.hidden) return;
  els.cancelConfirmModal.hidden = true;
  state.pendingCancelBooking = null;
  syncBodyModalLock();
}

function setCancellingState(isCancelling) {
  state.isCancellingBooking = isCancelling;
  els.confirmCancelBtn.disabled = isCancelling;
  els.confirmCancelBtn.textContent = isCancelling ? 'Cancelling...' : 'Confirm Cancellation';
  els.cancelKeepBtn.disabled = isCancelling;
  els.cancelModalCloseTopBtn.disabled = isCancelling;
}

/**
 * Executes DELETE /api/bookings/:id, updates history list, and synchronizes live seat availability.
 */
async function executeBookingCancellation() {
  const booking = state.pendingCancelBooking;
  if (!booking || state.isCancellingBooking) return;

  els.cancelModalError.hidden = true;
  setCancellingState(true);

  try {
    await fetchJson(`/bookings/${booking.booking_id}`, { method: 'DELETE' });

    // Remove cancelled booking from local history immediately
    state.bookingHistory = state.bookingHistory.filter(
      (b) => Number(b.booking_id) !== Number(booking.booking_id)
    );

    setCancellingState(false);
    closeCancelModal();
    closeBookingDetailsModal();
    renderBookingHistory();

    showHistoryFeedback(
      'success',
      'Booking Cancelled',
      `Booking #${booking.booking_id} (${booking.movie_title}, Seat ${booking.seat_number}) was permanently cancelled. Seat ${booking.seat_number} is now available.`
    );
    showToast(`Booking #${booking.booking_id} cancelled. Seat ${booking.seat_number} released.`);

    // Synchronize seat availability and show counts in-memory without a page reload
    loadMovies();
    if (state.selectedMovie && Number(state.selectedMovie.movie_id) === Number(booking.movie_id)) {
      loadShowsForMovie(state.selectedMovie.movie_id);
    }
    if (
      (state.selectedShow && Number(state.selectedShow.show_id) === Number(booking.show_id)) ||
      (state.availability && Number(state.availability.show_id) === Number(booking.show_id))
    ) {
      loadShowAvailability(booking.show_id, { isRefresh: false });
    }
  } catch (err) {
    setCancellingState(false);
    els.cancelModalErrorText.textContent =
      err.message === 'Failed to fetch'
        ? 'Network error: could not reach the backend server to cancel this booking.'
        : err.message;
    els.cancelModalError.hidden = false;

    if (err.status === 404) {
      loadBookingHistory();
    }
  }
}

// ============================================================================
// Phase 4, Step 5: Admin Management Dashboard
// Connects to:
//   - GET/POST/PUT/DELETE /api/movies
//   - GET/POST/PUT/DELETE /api/shows & GET /api/shows/:id/availability
//   - GET /api/bookings
// ============================================================================

function toLocalDateInputValue(value) {
  if (!value) return '';
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function toLocalDatetimeInputValue(value) {
  if (!value) return '';
  const raw = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(raw)
    ? raw.replace(' ', 'T')
    : raw;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

function hideAdminFeedback() {
  if (!els.adminFeedbackBanner) return;
  els.adminFeedbackBanner.hidden = true;
  els.adminFeedbackBanner.classList.remove('checkout-alert--success', 'checkout-alert--error');
}

function showAdminFeedback(type, title, message) {
  if (!els.adminFeedbackBanner) return;
  els.adminFeedbackBanner.classList.remove('checkout-alert--success', 'checkout-alert--error');
  els.adminFeedbackBanner.classList.add(
    type === 'success' ? 'checkout-alert--success' : 'checkout-alert--error'
  );
  els.adminFeedbackTitle.textContent = title;
  els.adminFeedbackText.textContent = message;
  els.adminFeedbackBanner.hidden = false;
}

function closeAdminModals() {
  if (els.adminMovieModal) els.adminMovieModal.hidden = true;
  if (els.adminShowModal) els.adminShowModal.hidden = true;
  if (els.adminDetailsModal) els.adminDetailsModal.hidden = true;
  if (els.adminDeleteModal) els.adminDeleteModal.hidden = true;
  state.editingMovieId = null;
  state.editingShowId = null;
  state.pendingAdminDelete = null;
  syncBodyModalLock();
}

function openAdminSection() {
  closeTicketModal({ scrollToSummary: false });
  closeBookingDetailsModal();
  closeCancelModal();
  closeAdminModals();

  els.heroSection.hidden = true;
  els.moviesSection.hidden = true;
  els.bookingFlowSection.hidden = true;
  els.bookingsSection.hidden = true;
  els.adminSection.hidden = false;

  updateActiveNavLink('admin');
  hideAdminFeedback();
  scrollToSection(els.adminSection, 'start');
  loadAdminDashboard();
}

function switchAdminTab(tabName) {
  state.adminActiveTab = tabName === 'shows' ? 'shows' : 'movies';
  const isMovies = state.adminActiveTab === 'movies';

  els.tabMoviesBtn.classList.toggle('is-active', isMovies);
  els.tabShowsBtn.classList.toggle('is-active', !isMovies);
  els.tabMoviesBtn.setAttribute('aria-selected', String(isMovies));
  els.tabShowsBtn.setAttribute('aria-selected', String(!isMovies));

  els.adminMoviesPanel.hidden = !isMovies;
  els.adminShowsPanel.hidden = isMovies;
}

function setAdminLoading(isLoading) {
  state.isLoadingAdmin = isLoading;
  els.adminLoadingState.hidden = !isLoading;
  els.refreshAdminBtn.disabled = isLoading;
  els.refreshAdminBtn.classList.toggle('is-spinning', isLoading);

  if (isLoading) {
    els.adminErrorState.hidden = true;
    els.adminWorkspace.hidden = true;
  }
}

/**
 * Loads dashboard KPIs, movies, and shows dynamically from existing APIs.
 */
async function loadAdminDashboard() {
  if (state.isLoadingAdmin) return;
  setAdminLoading(true);

  try {
    const [movies, shows, bookings] = await Promise.all([
      fetchJson('/movies'),
      fetchJson('/shows'),
      fetchJson('/bookings')
    ]);

    state.adminMovies = Array.isArray(movies) ? movies : [];
    state.adminShows = Array.isArray(shows) ? shows : [];
    state.adminBookingsCount = Array.isArray(bookings) ? bookings.length : 0;

    setApiStatus('online', 'Box Office Live');

    els.adminTotalMovies.textContent = String(state.adminMovies.length);
    els.adminTotalShows.textContent = String(state.adminShows.length);
    els.adminTotalBookings.textContent = String(state.adminBookingsCount);

    renderAdminMoviesTable();
    renderAdminShowsTable();

    els.adminErrorState.hidden = true;
    els.adminWorkspace.hidden = false;
    switchAdminTab(state.adminActiveTab);
  } catch (err) {
    els.adminWorkspace.hidden = true;
    els.adminErrorMessage.textContent =
      err.message === 'Failed to fetch'
        ? 'Could not reach the TicketFlix backend at http://localhost:5000.'
        : err.message;
    els.adminErrorState.hidden = false;
  } finally {
    setAdminLoading(false);
  }
}

/**
 * Synchronizes customer-facing movie browsing, showtimes, and seat map after admin edits.
 */
async function syncCustomerViewsAfterAdminChange() {
  await loadMovies();

  if (state.selectedMovie) {
    const updatedMovie = state.movies.find(
      (m) => Number(m.movie_id) === Number(state.selectedMovie.movie_id)
    );
    if (updatedMovie) {
      state.selectedMovie = updatedMovie;
      els.selectedMovieTitle.textContent = updatedMovie.title;
      renderMetaList(els.selectedMovieMeta, updatedMovie);
      els.selectedMovieDesc.textContent =
        updatedMovie.description && updatedMovie.description.trim().length > 0
          ? updatedMovie.description.trim()
          : 'Synopsis details will be updated soon.';
      await loadShowsForMovie(updatedMovie.movie_id);
    } else {
      state.selectedMovie = null;
      state.shows = [];
      state.selectedShow = null;
      state.availability = null;
      state.selectedSeats.clear();
    }
  }

  if (state.selectedShow) {
    const showStillExists = state.adminShows.some(
      (s) => Number(s.show_id) === Number(state.selectedShow.show_id)
    );
    if (showStillExists) {
      await loadShowAvailability(state.selectedShow.show_id, { isRefresh: false });
    } else {
      state.selectedShow = null;
      state.availability = null;
      state.selectedSeats.clear();
      els.seatWorkspace.hidden = true;
    }
  }
}

function renderAdminMoviesTable() {
  if (state.adminMovies.length === 0) {
    els.adminMoviesTbody.replaceChildren();
    els.adminMoviesEmpty.hidden = false;
    return;
  }

  els.adminMoviesEmpty.hidden = true;
  const frag = document.createDocumentFragment();

  state.adminMovies.forEach((movie) => {
    const tr = document.createElement('tr');
    tr.appendChild(createEl('td', 'admin-cell-num', `#${movie.movie_id}`));
    tr.appendChild(createEl('td', 'admin-cell-title', movie.title));
    tr.appendChild(createEl('td', '', movie.genre));
    tr.appendChild(createEl('td', '', movie.language));
    tr.appendChild(createEl('td', 'admin-cell-num', `${movie.duration_minutes} min`));
    tr.appendChild(createEl('td', '', formatReleaseDate(movie.release_date)));
    tr.appendChild(createEl('td', 'admin-cell-num', String(Number(movie.show_count) || 0)));

    const actionTd = document.createElement('td');
    const wrap = createEl('div', 'admin-row-actions');

    const viewBtn = createEl('button', 'btn btn-ghost btn-xs', 'View');
    viewBtn.type = 'button';
    viewBtn.addEventListener('click', () => viewAdminMovieDetails(movie.movie_id));

    const editBtn = createEl('button', 'btn btn-secondary btn-xs', 'Edit');
    editBtn.type = 'button';
    editBtn.addEventListener('click', () => openEditMovieModal(movie.movie_id));

    const delBtn = createEl('button', 'btn btn-danger btn-xs', 'Delete');
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => openAdminDeleteModal('movie', movie));

    wrap.appendChild(viewBtn);
    wrap.appendChild(editBtn);
    wrap.appendChild(delBtn);
    actionTd.appendChild(wrap);
    tr.appendChild(actionTd);
    frag.appendChild(tr);
  });

  els.adminMoviesTbody.replaceChildren(frag);
}

function renderAdminShowsTable() {
  if (state.adminShows.length === 0) {
    els.adminShowsTbody.replaceChildren();
    els.adminShowsEmpty.hidden = false;
    return;
  }

  els.adminShowsEmpty.hidden = true;
  const frag = document.createDocumentFragment();

  state.adminShows.forEach((show) => {
    const tr = document.createElement('tr');
    const dt = formatShowDateTime(show.show_datetime);

    tr.appendChild(createEl('td', 'admin-cell-num', `#${show.show_id}`));
    tr.appendChild(createEl('td', 'admin-cell-title', show.movie_title));
    tr.appendChild(createEl('td', '', show.screen_name));
    tr.appendChild(createEl('td', '', dt.full));
    tr.appendChild(createEl('td', 'admin-cell-num', formatPrice(show.ticket_price)));
    tr.appendChild(createEl('td', 'admin-cell-num', String(show.total_seats)));
    tr.appendChild(
      createEl(
        'td',
        'admin-cell-num',
        `${show.available_seats} / ${show.total_seats}`
      )
    );

    const actionTd = document.createElement('td');
    const wrap = createEl('div', 'admin-row-actions');

    const viewBtn = createEl('button', 'btn btn-ghost btn-xs', 'View');
    viewBtn.type = 'button';
    viewBtn.addEventListener('click', () => viewAdminShowDetails(show.show_id));

    const editBtn = createEl('button', 'btn btn-secondary btn-xs', 'Edit');
    editBtn.type = 'button';
    editBtn.addEventListener('click', () => openEditShowModal(show.show_id));

    const delBtn = createEl('button', 'btn btn-danger btn-xs', 'Delete');
    delBtn.type = 'button';
    delBtn.addEventListener('click', () => openAdminDeleteModal('show', show));

    wrap.appendChild(viewBtn);
    wrap.appendChild(editBtn);
    wrap.appendChild(delBtn);
    actionTd.appendChild(wrap);
    tr.appendChild(actionTd);
    frag.appendChild(tr);
  });

  els.adminShowsTbody.replaceChildren(frag);
}

// --- Movie CRUD Modals ---

function clearMovieModalErrors() {
  els.movieModalError.hidden = true;
  els.movieModalErrorText.textContent = '';
  clearFieldError(els.movieTitleInput, els.movieTitleError);
  clearFieldError(els.movieGenreInput, els.movieGenreError);
  clearFieldError(els.movieLanguageInput, els.movieLanguageError);
  clearFieldError(els.movieDurationInput, els.movieDurationError);
  clearFieldError(els.movieReleaseDateInput, els.movieReleaseDateError);
  clearFieldError(els.moviePosterUrlInput, els.moviePosterUrlError);
}

function openAddMovieModal() {
  state.editingMovieId = null;
  clearMovieModalErrors();
  els.movieModalKicker.textContent = 'Movie Catalog';
  els.movieModalTitle.textContent = 'Add Movie';
  els.movieModalSaveBtn.textContent = 'Add Movie';

  els.movieTitleInput.value = '';
  els.movieGenreInput.value = '';
  els.movieLanguageInput.value = '';
  els.movieDurationInput.value = '';
  els.movieReleaseDateInput.value = '';
  els.moviePosterUrlInput.value = '';
  els.movieDescriptionInput.value = '';

  els.adminMovieModal.hidden = false;
  syncBodyModalLock();
  els.movieTitleInput.focus();
}

async function openEditMovieModal(movieId) {
  clearMovieModalErrors();
  try {
    const movie = await fetchJson(`/movies/${movieId}`);
    state.editingMovieId = movie.movie_id;
    els.movieModalKicker.textContent = `Editing Movie #${movie.movie_id}`;
    els.movieModalTitle.textContent = 'Edit Movie';
    els.movieModalSaveBtn.textContent = 'Save Changes';

    els.movieTitleInput.value = movie.title || '';
    els.movieGenreInput.value = movie.genre || '';
    els.movieLanguageInput.value = movie.language || '';
    els.movieDurationInput.value = String(movie.duration_minutes || '');
    els.movieReleaseDateInput.value = toLocalDateInputValue(movie.release_date);
    els.moviePosterUrlInput.value = movie.poster_url || '';
    els.movieDescriptionInput.value = movie.description || '';

    els.adminMovieModal.hidden = false;
    syncBodyModalLock();
    els.movieTitleInput.focus();
  } catch (err) {
    showAdminFeedback('error', 'Unable to Load Movie', err.message);
  }
}

function validateMovieForm() {
  clearMovieModalErrors();
  let firstInvalid = null;

  const title = els.movieTitleInput.value.trim();
  const genre = els.movieGenreInput.value.trim();
  const language = els.movieLanguageInput.value.trim();
  const durationRaw = els.movieDurationInput.value.trim();
  const duration = Number(durationRaw);
  const releaseDate = els.movieReleaseDateInput.value.trim();
  const posterUrl = els.moviePosterUrlInput.value.trim();
  const description = els.movieDescriptionInput.value.trim();

  if (!title || title.length > 100) {
    setFieldError(els.movieTitleInput, els.movieTitleError, 'Title is required (1–100 characters).');
    firstInvalid = firstInvalid || els.movieTitleInput;
  }
  if (!genre || genre.length > 50) {
    setFieldError(els.movieGenreInput, els.movieGenreError, 'Genre is required (1–50 characters).');
    firstInvalid = firstInvalid || els.movieGenreInput;
  }
  if (!language || language.length > 40) {
    setFieldError(els.movieLanguageInput, els.movieLanguageError, 'Language is required (1–40 characters).');
    firstInvalid = firstInvalid || els.movieLanguageInput;
  }
  if (!durationRaw || !Number.isInteger(duration) || duration <= 0) {
    setFieldError(els.movieDurationInput, els.movieDurationError, 'Duration must be a positive whole number.');
    firstInvalid = firstInvalid || els.movieDurationInput;
  }
  if (releaseDate) {
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(releaseDate)
      ? new Date(`${releaseDate}T00:00:00Z`)
      : null;
    if (!parsedDate || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== releaseDate) {
      setFieldError(els.movieReleaseDateInput, els.movieReleaseDateError, 'Enter a valid calendar date (YYYY-MM-DD).');
      firstInvalid = firstInvalid || els.movieReleaseDateInput;
    }
  }
  if (posterUrl) {
    if (posterUrl.length > 500 || !/^https?:\/\/.+/i.test(posterUrl)) {
      setFieldError(
        els.moviePosterUrlInput,
        els.moviePosterUrlError,
        'Poster URL must start with http:// or https:// (max 500 characters).'
      );
      firstInvalid = firstInvalid || els.moviePosterUrlInput;
    }
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }

  return {
    title,
    genre,
    duration_minutes: duration,
    language,
    release_date: releaseDate || null,
    poster_url: posterUrl || null,
    description: description || null
  };
}

async function handleSaveMovie(event) {
  event.preventDefault();
  if (state.isSavingAdminRecord) return;

  const payload = validateMovieForm();
  if (!payload) return;

  const isEdit = Boolean(state.editingMovieId);
  const endpoint = isEdit ? `/movies/${state.editingMovieId}` : '/movies';
  const method = isEdit ? 'PUT' : 'POST';

  state.isSavingAdminRecord = true;
  els.movieModalSaveBtn.disabled = true;
  els.movieModalSaveBtn.textContent = isEdit ? 'Saving...' : 'Adding...';

  try {
    const saved = await fetchJson(endpoint, { method, body: payload });
    closeAdminModals();
    await loadAdminDashboard();
    await syncCustomerViewsAfterAdminChange();
    showAdminFeedback(
      'success',
      isEdit ? 'Movie Updated' : 'Movie Added',
      `"${saved.title}" (ID #${saved.movie_id}) was saved successfully.`
    );
  } catch (err) {
    els.movieModalErrorText.textContent = err.message;
    els.movieModalError.hidden = false;
  } finally {
    state.isSavingAdminRecord = false;
    els.movieModalSaveBtn.disabled = false;
    els.movieModalSaveBtn.textContent = isEdit ? 'Save Changes' : 'Add Movie';
  }
}

async function viewAdminMovieDetails(movieId) {
  try {
    const movie = await fetchJson(`/movies/${movieId}`);
    els.adminDetailsKicker.textContent = `Movie #${movie.movie_id}`;
    els.adminDetailsTitle.textContent = movie.title;

    const rows = [
      ['Movie ID', `#${movie.movie_id}`],
      ['Title', movie.title],
      ['Genre', movie.genre],
      ['Language', movie.language],
      ['Duration', formatDuration(movie.duration_minutes)],
      ['Release Date', formatReleaseDate(movie.release_date)],
      ['Poster URL', isValidPosterUrl(movie.poster_url) ? movie.poster_url : 'None (Cinema placeholder active)'],
      ['Description', movie.description || 'No description provided.']
    ];
    populateAdminDetailsList(rows);
    els.adminDetailsModal.hidden = false;
    syncBodyModalLock();
  } catch (err) {
    showAdminFeedback('error', 'Unable to Load Movie Details', err.message);
  }
}

// --- Show CRUD Modals ---

function clearShowModalErrors() {
  els.showModalError.hidden = true;
  els.showModalErrorText.textContent = '';
  clearFieldError(els.showMovieSelect, els.showMovieError);
  clearFieldError(els.showScreenInput, els.showScreenError);
  clearFieldError(els.showDatetimeInput, els.showDatetimeError);
  clearFieldError(els.showPriceInput, els.showPriceError);
  clearFieldError(els.showSeatsInput, els.showSeatsError);
}

function populateShowMovieOptions(selectedMovieId = '') {
  const frag = document.createDocumentFragment();
  const placeholderOpt = document.createElement('option');
  placeholderOpt.value = '';
  placeholderOpt.textContent =
    state.adminMovies.length > 0 ? 'Select a movie...' : 'No movies available (add a movie first)';
  frag.appendChild(placeholderOpt);

  state.adminMovies.forEach((m) => {
    const opt = document.createElement('option');
    opt.value = String(m.movie_id);
    opt.textContent = `${m.title} (${m.language})`;
    if (String(m.movie_id) === String(selectedMovieId)) {
      opt.selected = true;
    }
    frag.appendChild(opt);
  });

  els.showMovieSelect.replaceChildren(frag);
}

function openAddShowModal() {
  state.editingShowId = null;
  state.editingShowBookedSeats = 0;
  clearShowModalErrors();
  populateShowMovieOptions();

  els.showModalKicker.textContent = 'Show Scheduling';
  els.showModalTitle.textContent = 'Add Show';
  els.showModalSaveBtn.textContent = 'Add Show';
  els.showBookedSeatsHint.hidden = true;

  els.showScreenInput.value = '';
  els.showDatetimeInput.value = '';
  els.showPriceInput.value = '';
  els.showSeatsInput.value = '';
  els.showSeatsInput.min = '1';

  els.adminShowModal.hidden = false;
  syncBodyModalLock();
  els.showMovieSelect.focus();
}

async function openEditShowModal(showId) {
  clearShowModalErrors();
  try {
    const [show, availability] = await Promise.all([
      fetchJson(`/shows/${showId}`),
      fetchJson(`/shows/${showId}/availability`)
    ]);

    state.editingShowId = show.show_id;
    state.editingShowBookedSeats = Number(availability.booked_seats) || 0;

    populateShowMovieOptions(show.movie_id);
    els.showModalKicker.textContent = `Editing Show #${show.show_id}`;
    els.showModalTitle.textContent = 'Edit Show';
    els.showModalSaveBtn.textContent = 'Save Changes';

    els.showScreenInput.value = show.screen_name || '';
    els.showDatetimeInput.value = toLocalDatetimeInputValue(show.show_datetime);
    els.showPriceInput.value = String(Number(show.ticket_price));
    els.showSeatsInput.value = String(show.total_seats);
    els.showSeatsInput.min = String(Math.max(1, state.editingShowBookedSeats));

    els.showBookedSeatsHint.textContent =
      `Already booked seats: ${state.editingShowBookedSeats}. Total seats cannot be lower than ${state.editingShowBookedSeats}.`;
    els.showBookedSeatsHint.hidden = false;

    els.adminShowModal.hidden = false;
    syncBodyModalLock();
    els.showScreenInput.focus();
  } catch (err) {
    showAdminFeedback('error', 'Unable to Load Show', err.message);
  }
}

function validateShowForm() {
  clearShowModalErrors();
  let firstInvalid = null;

  const movieId = Number(els.showMovieSelect.value);
  const screenName = els.showScreenInput.value.trim();
  const datetimeVal = els.showDatetimeInput.value.trim();
  const price = Number(els.showPriceInput.value);
  const totalSeatsRaw = els.showSeatsInput.value.trim();
  const totalSeats = Number(totalSeatsRaw);

  if (!Number.isInteger(movieId) || movieId <= 0) {
    setFieldError(els.showMovieSelect, els.showMovieError, 'Please select a valid movie.');
    firstInvalid = firstInvalid || els.showMovieSelect;
  }
  if (!screenName || screenName.length > 30) {
    setFieldError(els.showScreenInput, els.showScreenError, 'Screen name is required (1–30 characters).');
    firstInvalid = firstInvalid || els.showScreenInput;
  }
  if (!datetimeVal || Number.isNaN(new Date(datetimeVal).getTime())) {
    setFieldError(els.showDatetimeInput, els.showDatetimeError, 'Please enter a valid show date and time.');
    firstInvalid = firstInvalid || els.showDatetimeInput;
  }
  if (!Number.isFinite(price) || price <= 0) {
    setFieldError(els.showPriceInput, els.showPriceError, 'Ticket price must be greater than 0.');
    firstInvalid = firstInvalid || els.showPriceInput;
  }
  if (!totalSeatsRaw || !Number.isInteger(totalSeats) || totalSeats <= 0) {
    setFieldError(els.showSeatsInput, els.showSeatsError, 'Total seats must be a positive whole number.');
    firstInvalid = firstInvalid || els.showSeatsInput;
  } else if (state.editingShowId && totalSeats < state.editingShowBookedSeats) {
    setFieldError(
      els.showSeatsInput,
      els.showSeatsError,
      `Cannot reduce capacity below ${state.editingShowBookedSeats} already booked seat(s).`
    );
    firstInvalid = firstInvalid || els.showSeatsInput;
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }

  // Format datetime-local 'YYYY-MM-DDTHH:MM' as 'YYYY-MM-DD HH:MM:00'
  const formattedDt = datetimeVal.includes('T')
    ? `${datetimeVal.replace('T', ' ')}:00`.slice(0, 19)
    : datetimeVal;

  return {
    movie_id: movieId,
    screen_name: screenName,
    show_datetime: formattedDt,
    ticket_price: Math.round(price * 100) / 100,
    total_seats: totalSeats
  };
}

async function handleSaveShow(event) {
  event.preventDefault();
  if (state.isSavingAdminRecord) return;

  const payload = validateShowForm();
  if (!payload) return;

  const isEdit = Boolean(state.editingShowId);
  const endpoint = isEdit ? `/shows/${state.editingShowId}` : '/shows';
  const method = isEdit ? 'PUT' : 'POST';

  state.isSavingAdminRecord = true;
  els.showModalSaveBtn.disabled = true;
  els.showModalSaveBtn.textContent = isEdit ? 'Saving...' : 'Adding...';

  try {
    const saved = await fetchJson(endpoint, { method, body: payload });
    closeAdminModals();
    await loadAdminDashboard();
    await syncCustomerViewsAfterAdminChange();
    showAdminFeedback(
      'success',
      isEdit ? 'Show Updated' : 'Show Scheduled',
      `Show #${saved.show_id} for "${saved.movie_title}" on ${saved.screen_name} was saved.`
    );
  } catch (err) {
    els.showModalErrorText.textContent = err.message;
    els.showModalError.hidden = false;
  } finally {
    state.isSavingAdminRecord = false;
    els.showModalSaveBtn.disabled = false;
    els.showModalSaveBtn.textContent = isEdit ? 'Save Changes' : 'Add Show';
  }
}

async function viewAdminShowDetails(showId) {
  try {
    const [show, avail] = await Promise.all([
      fetchJson(`/shows/${showId}`),
      fetchJson(`/shows/${showId}/availability`)
    ]);
    const dt = formatShowDateTime(show.show_datetime);
    els.adminDetailsKicker.textContent = `Show #${show.show_id}`;
    els.adminDetailsTitle.textContent = show.movie_title;

    const rows = [
      ['Show ID', `#${show.show_id}`],
      ['Movie', show.movie_title],
      ['Screen', show.screen_name],
      ['Show Date & Time', dt.full],
      ['Ticket Price', formatPrice(show.ticket_price)],
      ['Total Seats', String(show.total_seats)],
      ['Booked Seats', String(avail.booked_seats)],
      ['Available Seats', String(avail.available_seats)],
      [
        'Occupied Seat Numbers',
        avail.booked_seat_numbers && avail.booked_seat_numbers.length > 0
          ? avail.booked_seat_numbers.join(', ')
          : 'None'
      ]
    ];
    populateAdminDetailsList(rows);
    els.adminDetailsModal.hidden = false;
    syncBodyModalLock();
  } catch (err) {
    showAdminFeedback('error', 'Unable to Load Show Details', err.message);
  }
}

function populateAdminDetailsList(rows) {
  const frag = document.createDocumentFragment();
  rows.forEach(([label, val]) => {
    const row = createEl('div', 'summary-row');
    row.appendChild(createEl('dt', '', label));
    row.appendChild(createEl('dd', '', val));
    frag.appendChild(row);
  });
  els.adminDetailsList.replaceChildren(frag);
}

// --- Safe Deletion Modal ---

function openAdminDeleteModal(type, record) {
  state.pendingAdminDelete = { type, record };
  els.adminDeleteError.hidden = true;
  els.adminDeleteErrorText.textContent = '';

  const summaryRows = [];
  if (type === 'movie') {
    const showCount = Number(record.show_count) || 0;
    els.adminDeleteTitle.textContent = `Delete Movie #${record.movie_id}?`;
    els.adminDeleteWarning.textContent =
      showCount > 0
        ? `Warning: "${record.title}" currently has ${showCount} scheduled show(s). TicketFlix enforces ON DELETE RESTRICT and will block deletion while dependent shows exist.`
        : `Are you sure you want to permanently delete "${record.title}" from MOVIES? This movie currently has 0 scheduled shows.`;
    summaryRows.push(['Movie ID', `#${record.movie_id}`]);
    summaryRows.push(['Title', record.title]);
    summaryRows.push(['Scheduled Shows', String(showCount)]);
  } else {
    const bookedCount = Number(record.booked_seats) || 0;
    const dt = formatShowDateTime(record.show_datetime);
    els.adminDeleteTitle.textContent = `Delete Show #${record.show_id}?`;
    els.adminDeleteWarning.textContent =
      bookedCount > 0
        ? `Warning: Show #${record.show_id} currently has ${bookedCount} active booking(s). TicketFlix enforces ON DELETE RESTRICT and will not cascade-delete existing bookings.`
        : `Are you sure you want to permanently delete Show #${record.show_id} (${record.movie_title})? This show currently has 0 bookings.`;
    summaryRows.push(['Show ID', `#${record.show_id}`]);
    summaryRows.push(['Movie', record.movie_title]);
    summaryRows.push(['Screen & Time', `${record.screen_name} • ${dt.full}`]);
    summaryRows.push(['Active Bookings', String(bookedCount)]);
  }

  const frag = document.createDocumentFragment();
  summaryRows.forEach(([k, v]) => {
    const row = createEl('div', 'summary-row');
    row.appendChild(createEl('dt', '', k));
    row.appendChild(createEl('dd', '', v));
    frag.appendChild(row);
  });
  els.adminDeleteSummary.replaceChildren(frag);

  els.adminDeleteModal.hidden = false;
  syncBodyModalLock();
}

async function executeAdminDelete() {
  const target = state.pendingAdminDelete;
  if (!target || state.isDeletingAdminRecord) return;

  const { type, record } = target;
  const endpoint = type === 'movie' ? `/movies/${record.movie_id}` : `/shows/${record.show_id}`;

  state.isDeletingAdminRecord = true;
  els.adminDeleteConfirmBtn.disabled = true;
  els.adminDeleteConfirmBtn.textContent = 'Deleting...';
  els.adminDeleteCancelBtn.disabled = true;
  els.adminDeleteError.hidden = true;

  try {
    await fetchJson(endpoint, { method: 'DELETE' });
    closeAdminModals();
    await loadAdminDashboard();
    await syncCustomerViewsAfterAdminChange();
    showAdminFeedback(
      'success',
      type === 'movie' ? 'Movie Deleted' : 'Show Deleted',
      type === 'movie'
        ? `"${record.title}" (Movie #${record.movie_id}) was safely deleted.`
        : `Show #${record.show_id} (${record.movie_title}) was safely deleted.`
    );
  } catch (err) {
    els.adminDeleteErrorText.textContent =
      err.status === 409
        ? `${err.message} Remove dependent records first if appropriate — existing bookings are never cascade-deleted.`
        : err.message;
    els.adminDeleteError.hidden = false;
  } finally {
    state.isDeletingAdminRecord = false;
    els.adminDeleteConfirmBtn.disabled = false;
    els.adminDeleteConfirmBtn.textContent = 'Confirm Delete';
    els.adminDeleteCancelBtn.disabled = false;
  }
}

// ============================================================================
// Event Listeners & Initialization
// ============================================================================

function initEventListeners() {
  // Search & filter controls
  els.searchInput.addEventListener('input', (event) => {
    state.searchQuery = event.target.value;
    els.clearSearchBtn.hidden = state.searchQuery.length === 0;
    if (!state.isLoadingMovies && els.errorState.hidden) {
      renderFilteredMovies();
    }
  });

  els.clearSearchBtn.addEventListener('click', () => {
    state.searchQuery = '';
    els.searchInput.value = '';
    els.clearSearchBtn.hidden = true;
    els.searchInput.focus();
    if (!state.isLoadingMovies && els.errorState.hidden) {
      renderFilteredMovies();
    }
  });

  els.genreFilters.addEventListener('click', (event) => {
    const chip = event.target.closest('.filter-chip');
    if (!chip) return;
    state.selectedGenre = chip.dataset.genre || 'all';
    renderGenreFilters(state.movies);
    if (!state.isLoadingMovies && els.errorState.hidden) {
      renderFilteredMovies();
    }
  });

  els.refreshBtn.addEventListener('click', loadMovies);
  els.heroRefreshBtn.addEventListener('click', () => {
    document.getElementById('movies').scrollIntoView({ behavior: 'smooth' });
    loadMovies();
  });
  els.retryBtn.addEventListener('click', loadMovies);
  els.resetFiltersBtn.addEventListener('click', resetFilters);

  // Showtimes & Seat selection navigation/controls
  els.backToMoviesBtn.addEventListener('click', () => returnToMovieBrowsing('movies'));
  els.emptyBackToMoviesBtn.addEventListener('click', () => returnToMovieBrowsing('movies'));

  els.refreshShowsBtn.addEventListener('click', () => {
    if (state.selectedMovie) {
      loadShowsForMovie(state.selectedMovie.movie_id);
    }
  });
  els.retryShowsBtn.addEventListener('click', () => {
    if (state.selectedMovie) {
      loadShowsForMovie(state.selectedMovie.movie_id);
    }
  });

  els.refreshAvailabilityBtn.addEventListener('click', () => {
    if (state.selectedShow) {
      loadShowAvailability(state.selectedShow.show_id, { isRefresh: true });
    }
  });
  els.retrySeatsBtn.addEventListener('click', () => {
    if (state.selectedShow) {
      loadShowAvailability(state.selectedShow.show_id, { isRefresh: true });
    }
  });

  els.clearSeatsBtn.addEventListener('click', clearSelectedSeats);
  els.proceedCheckoutBtn.addEventListener('click', openCheckoutStage);

  // Step 3 Checkout & Confirmation listeners
  els.backToSeatsBtn.addEventListener('click', returnToSeatSelection);
  els.reviewModifySeatsBtn.addEventListener('click', returnToSeatSelection);
  els.lookupEmailBtn.addEventListener('click', () => lookupCustomerByEmail({ showFeedbackOnNew: true }));
  els.customerEmail.addEventListener('blur', () => lookupCustomerByEmail({ showFeedbackOnNew: false }));

  els.customerEmail.addEventListener('input', () => {
    state.matchedCustomer = null;
    els.emailMatchHint.hidden = true;
    clearFieldError(els.customerEmail, els.emailError);
    renderCheckoutReview();
  });

  els.customerName.addEventListener('input', () => {
    clearFieldError(els.customerName, els.nameError);
    renderCheckoutReview();
  });

  els.customerPhone.addEventListener('input', () => {
    clearFieldError(els.customerPhone, els.phoneError);
    renderCheckoutReview();
  });

  els.customerForm.addEventListener('submit', handleCustomerProceedToPayment);

  // Step 4 Demo Payment listeners
  els.backToCustomerBtn.addEventListener('click', returnToCustomerDetails);
  els.payModifySeatsBtn.addEventListener('click', returnToSeatSelection);
  els.paymentModifySeatsBtn.addEventListener('click', returnToSeatSelection);
  els.payNowBtn.addEventListener('click', executeDemoPaymentAndBooking);

  // Ticket Confirmation Modal listeners
  els.modalCloseTopBtn.addEventListener('click', () => closeTicketModal({ scrollToSummary: true }));
  els.modalCloseBtn.addEventListener('click', () => closeTicketModal({ scrollToSummary: true }));
  els.modalViewDetailsBtn.addEventListener('click', () => closeTicketModal({ scrollToSummary: true }));
  els.modalPrintBtn.addEventListener('click', () => window.print());

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (els.adminDeleteModal && !els.adminDeleteModal.hidden) {
      if (!state.isDeletingAdminRecord) closeAdminModals();
    } else if (els.adminDetailsModal && !els.adminDetailsModal.hidden) {
      closeAdminModals();
    } else if (els.adminShowModal && !els.adminShowModal.hidden) {
      if (!state.isSavingAdminRecord) closeAdminModals();
    } else if (els.adminMovieModal && !els.adminMovieModal.hidden) {
      if (!state.isSavingAdminRecord) closeAdminModals();
    } else if (els.cancelConfirmModal && !els.cancelConfirmModal.hidden) {
      closeCancelModal();
    } else if (els.bookingDetailsModal && !els.bookingDetailsModal.hidden) {
      closeBookingDetailsModal();
    } else if (els.ticketModal && !els.ticketModal.hidden) {
      closeTicketModal({ scrollToSummary: true });
    }
  });

  // Booking History & Cancellation listeners
  els.historyBackToMoviesBtn.addEventListener('click', () => returnToMovieBrowsing('movies'));
  els.refreshHistoryBtn.addEventListener('click', () => {
    hideHistoryFeedback();
    loadBookingHistory();
  });
  els.retryHistoryBtn.addEventListener('click', loadBookingHistory);
  els.resetHistoryFiltersBtn.addEventListener('click', resetBookingHistoryFilters);
  els.clearBookingFiltersBtn.addEventListener('click', resetBookingHistoryFilters);

  els.bookingEmailSearchInput.addEventListener('input', (event) => {
    state.historyEmailQuery = event.target.value;
    els.clearBookingEmailBtn.hidden = state.historyEmailQuery.length === 0;
    hideHistoryFeedback();
    if (!state.isLoadingHistory && els.historyErrorState.hidden) {
      renderBookingHistory();
    }
  });

  els.clearBookingEmailBtn.addEventListener('click', () => {
    state.historyEmailQuery = '';
    els.bookingEmailSearchInput.value = '';
    els.clearBookingEmailBtn.hidden = true;
    els.bookingEmailSearchInput.focus();
    if (!state.isLoadingHistory && els.historyErrorState.hidden) {
      renderBookingHistory();
    }
  });

  els.bookingIdSearchInput.addEventListener('input', (event) => {
    state.historyIdQuery = event.target.value.trim().replace(/^#/, '');
    hideHistoryFeedback();
    if (!state.isLoadingHistory && els.historyErrorState.hidden) {
      renderBookingHistory();
    }
  });

  els.bookingIdLookupForm.addEventListener('submit', handleBookingIdLookup);

  // Booking Details Modal listeners
  els.detailsModalCloseTopBtn.addEventListener('click', closeBookingDetailsModal);
  els.detailsModalCloseBtn.addEventListener('click', closeBookingDetailsModal);
  els.detailsModalCancelBtn.addEventListener('click', () => {
    if (state.activeDetailBooking) {
      openCancelModal(state.activeDetailBooking);
    }
  });

  // Cancellation Confirmation Modal listeners
  els.cancelModalCloseTopBtn.addEventListener('click', closeCancelModal);
  els.cancelKeepBtn.addEventListener('click', closeCancelModal);
  els.confirmCancelBtn.addEventListener('click', executeBookingCancellation);

  // Admin Dashboard listeners
  els.adminBackToMoviesBtn.addEventListener('click', () => returnToMovieBrowsing('movies'));
  els.refreshAdminBtn.addEventListener('click', () => {
    hideAdminFeedback();
    loadAdminDashboard();
  });
  els.retryAdminBtn.addEventListener('click', loadAdminDashboard);
  els.tabMoviesBtn.addEventListener('click', () => switchAdminTab('movies'));
  els.tabShowsBtn.addEventListener('click', () => switchAdminTab('shows'));
  els.openAddMovieBtn.addEventListener('click', openAddMovieModal);
  els.openAddShowBtn.addEventListener('click', openAddShowModal);

  els.movieModalCloseTopBtn.addEventListener('click', closeAdminModals);
  els.movieModalCancelBtn.addEventListener('click', closeAdminModals);
  els.adminMovieForm.addEventListener('submit', handleSaveMovie);

  els.showModalCloseTopBtn.addEventListener('click', closeAdminModals);
  els.showModalCancelBtn.addEventListener('click', closeAdminModals);
  els.adminShowForm.addEventListener('submit', handleSaveShow);

  els.adminDetailsCloseTopBtn.addEventListener('click', closeAdminModals);
  els.adminDetailsCloseBtn.addEventListener('click', closeAdminModals);

  els.adminDeleteCloseTopBtn.addEventListener('click', () => {
    if (!state.isDeletingAdminRecord) closeAdminModals();
  });
  els.adminDeleteCancelBtn.addEventListener('click', () => {
    if (!state.isDeletingAdminRecord) closeAdminModals();
  });
  els.adminDeleteConfirmBtn.addEventListener('click', executeAdminDelete);

  els.bookMoreSeatsBtn.addEventListener('click', () => {
    els.confirmationStage.hidden = true;
    if (els.showtimesBlock) els.showtimesBlock.hidden = false;
    els.seatWorkspace.hidden = false;
    els.crumbCheckout.classList.remove('is-active');
    els.crumbPayment.classList.remove('is-active');
    if (state.selectedShow) {
      loadShowAvailability(state.selectedShow.show_id, { isRefresh: false });
    }
    scrollToSection(els.seatWorkspace, 'start');
  });

  els.confirmBackToMoviesBtn.addEventListener('click', () => returnToMovieBrowsing('movies'));

  // Mobile menu toggle
  els.navToggle.addEventListener('click', () => {
    const isOpen = els.primaryNav.classList.toggle('is-open');
    els.navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Top-level nav links (return from booking flow when Home/Movies clicked) & placeholders
  document.addEventListener('click', (event) => {
    const placeholderLink = event.target.closest('a[data-placeholder]');
    if (placeholderLink) {
      event.preventDefault();
      showToast(`${placeholderLink.dataset.placeholder} view will be implemented in an upcoming step.`);
    }

    const hashNavLink = event.target.closest('a[href="#home"], a[href="#movies"], a[href="#bookings"], a[href="#admin"]');
    if (hashNavLink) {
      const href = hashNavLink.getAttribute('href');
      if (href === '#bookings') {
        event.preventDefault();
        openBookingsSection();
      } else if (href === '#admin') {
        event.preventDefault();
        openAdminSection();
      } else if (!els.bookingFlowSection.hidden || !els.bookingsSection.hidden || !els.adminSection.hidden) {
        event.preventDefault();
        returnToMovieBrowsing(href.slice(1));
      } else {
        updateActiveNavLink(href.slice(1));
      }
    }

    if (event.target.closest('.nav-link') && els.primaryNav.classList.contains('is-open')) {
      els.primaryNav.classList.remove('is-open');
      els.navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initEventListeners();
  loadMovies();
});
