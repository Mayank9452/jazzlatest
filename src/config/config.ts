const logoHigh = "/assets/images/logo-high.png";
const logoLow = "/assets/images/logo.png";
const logo = "/assets/images/logo.png";
const DEFAULT_BACKEND_URL = "https://jazzgplapi.gamenow.com.pk";
const DEFAULT_IGPL_BASE_URL = "https://games.igpl.pro/xml-api/gpl/apis";

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || DEFAULT_BACKEND_URL).replace(/\/+$/, "");
const API_URL = BACKEND_URL ? `${BACKEND_URL}/` : "/";
const OTHER_API_URL = import.meta.env.VITE_OTHER_API_URL || API_URL;

const frontendAPI = {
  login: `${API_URL}/login`,
  signup: `${API_URL}auth/register`,
  signupAtom: `${API_URL}auth/atomregister`,
  checkAuthByIP: `${API_URL}auth/check-ip`,
  unsubscribeUser: `${API_URL}auth/unsubscribe`,
  updateUser: `${API_URL}user/update`,
  profile: `${API_URL}profile`,
  dashboard: `${API_URL}user/dashboard`,
  spinner: `${API_URL}user/spinners`,
  rewards: `${API_URL}user/rewards`,
  claimReward: `${API_URL}user/rewards/claim`,
  startGames: `${API_URL}user/other-games/start`,
  stopGames: `${API_URL}user/other-games/stop`,
  userSpins: `${API_URL}user`,
  // ================= HOME =================
  //   home: `${API_URL}HomeAPI`, // ✅ FIXED (removed extra slash)
  home: (id: number) => `${API_URL}APIData/homeTest?id=${id}`, // ✅ dynamic

  // ================= BIDBLAST APIs (NEW) =================
  bidInfo: (id: string) => `${API_URL}PlayBidAPI/${id}`, // ✅ dynamic
  placeBid: `${API_URL}PlaceBidAPI`,
  checkUniqueNumbers: `${API_URL}CheckUniqueNumbersAPI`,
  leaderboard: `${API_URL}LeaderBoardAPI`,
  notification: `${API_URL}NotificationsAPI`,
  getProfileInfo: `${API_URL}ManageProfileAPI`,
  games: `${API_URL}FreeGamesAPI`,
  playGames: `${API_URL}PlayGame`,
  setProfileImage: `${API_URL}SetProfileImage`,
  unsubAPI: `${API_URL}UnsubAPI`,
};

const gamesFrontendAPI = {
  games: `${OTHER_API_URL}user/freeGames`,
  gamesByCategory: `${OTHER_API_URL}user/freeCategoryGames`,
  gameByID: `${OTHER_API_URL}user/playFreeGame`,
};

const store = {
  name: "Spin Zone",
  logo: "/assets/images/logo.png",
  logoHigh: "/assets/images/logo-high.png",
};

const storage = {
  auth: "auth",
};

// #171835     238 39% 15%    rgb(23, 24, 53)
// #054D8C     208 93% 28%    rgb(5, 76, 138)
// #4EBFE2     194 72% 60%    rgb(80, 192, 226)
// #FFFFFF     194 0% 100%    rgb(255, 255, 255)

// ================= JAZZ PORTAL (NEW) =================
const JAZZ_BASE_URL = (import.meta.env.VITE_JAZZ_BASE_URL || BACKEND_URL).replace(/\/+$/, "");
const SITE_API_V1_BASE_URL = `${JAZZ_BASE_URL}/SiteAPI_V1`;
const IGPL_BASE_URL = (import.meta.env.VITE_IGPL_BASE_URL || DEFAULT_IGPL_BASE_URL).replace(/\/+$/, "");
const IGPL_USERNAME = import.meta.env.VITE_IGPL_USERNAME || "";
const IGPL_PASSWORD = import.meta.env.VITE_IGPL_PASSWORD || "";
const IGPL_AUTH_HEADER =
  IGPL_USERNAME || IGPL_PASSWORD
    ? "Basic " + btoa(`${IGPL_USERNAME}:${IGPL_PASSWORD}`)
    : "";

const jazzFrontendAPI = {
  // Base URLs
  baseUrl: JAZZ_BASE_URL,
  siteApiV1: SITE_API_V1_BASE_URL,

  // 1. Auth & Home
  testUser: `${JAZZ_BASE_URL}/apis/v1/testUser`,
  homepage: `${SITE_API_V1_BASE_URL}/index_api`,
  homepageData: (id: string | number) =>
    `${JAZZ_BASE_URL}/site/testUser/?id=${id}`,

  // 2. Tournaments
  liveTournament: `${SITE_API_V1_BASE_URL}/liveTournament`,
  playLiveTournament: `${SITE_API_V1_BASE_URL}/playLiveTournament`,
  updateLiveTournamentPlayerScore: `${SITE_API_V1_BASE_URL}/updateLiveTournamentPlayerScore`,
  liveTournamentLeaderboard: `${SITE_API_V1_BASE_URL}/liveTournamentLeaderboard`,
  tournamentHistory: `${SITE_API_V1_BASE_URL}/tournamentHistory`,

  // 3. Spin & Win
  getSpinJSON: `${SITE_API_V1_BASE_URL}/getSpinJSON`,
  processSpinWin: `${SITE_API_V1_BASE_URL}/processSpinWin`,
  spinWheel: `${SITE_API_V1_BASE_URL}/spinWheel`,

  // 4. Profile & Notifications
  manageProfile: `${SITE_API_V1_BASE_URL}/manageProfile`,
  setProfileImage: `${SITE_API_V1_BASE_URL}/setProfileImage`,
  manageNotifications: `${SITE_API_V1_BASE_URL}/manageNotifications`,
  deleteNotification: `${SITE_API_V1_BASE_URL}/deleteNotification`,
  clearNotifications: `${SITE_API_V1_BASE_URL}/clearNotifications`,

  // 5. Games & Categories
  trendingGamesList: `${SITE_API_V1_BASE_URL}/trendingGamesList`,
  playGame: `${SITE_API_V1_BASE_URL}/playGame`,
  getGamesList: `${SITE_API_V1_BASE_URL}/getGamesList`,
  getAllCategoriesGames: `${SITE_API_V1_BASE_URL}/getAllCategoriesGames`,
  categories: `${IGPL_BASE_URL}/categories`,
  suggestedGames: `${JAZZ_BASE_URL}/site/getGamesData`,
  instantGames: `${JAZZ_BASE_URL}/site/getGamesData`,

  // 6. Coins
  redeemCoins: `${SITE_API_V1_BASE_URL}/redeemCoins`,
  convertRewardCoins: `${SITE_API_V1_BASE_URL}/convertRewardCoins`,

  // 7. Player Targets
  getPlayerTargets: `${SITE_API_V1_BASE_URL}/getPlayerTargets`,
  getTargetInfo: `${SITE_API_V1_BASE_URL}/getTargetInfo`,
  exitTargetMode: `${SITE_API_V1_BASE_URL}/exitTargetMode`,
};

export {
  BACKEND_URL,
  logoHigh,
  logoLow,
  logo,
  store,
  frontendAPI,
  storage,
  gamesFrontendAPI,
  OTHER_API_URL,
  JAZZ_BASE_URL,
  IGPL_AUTH_HEADER,
  jazzFrontendAPI,
};
