import { useAppDispatch, useAppSelector } from "@/app/hooks"
import { Button } from "@/components/ui/button"
import { Coins, Trophy, Bell, FileText, Sun, Moon, RotateCw, LogOut, ShieldCheck, User, Menu, X, Play, Compass, Flag, Puzzle, Grid, Flame, Gamepad2, LoaderPinwheel } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useLanguage } from "./context/LanguageContext"
import { useTheme } from "next-themes"
import { unsubscribeUser } from "@/features/bidProfile/profileSlice"
import PopupBannerUnsubscribe from "./PopupBannerUnsubscribe"
import { resolveUserAvatar } from "@/utils/userUtils"

const formatCompactNumber = (number?: number) => {
    if (number === undefined || number === null) return 0;
    if (number >= 100000) {
        const kValue = Math.floor(number / 100) / 10;
        return `${kValue}k`;
    }
    return number.toLocaleString();
};

export const phoneShowFormat = (phone: string | undefined): string => {
    if (!phone) return "";
    if (phone.length <= 6) return phone;

    const first = phone.slice(0, 3);
    const last = phone.slice(-3);
    const masked = "*".repeat(phone.length - 6);

    return `${first}${masked}${last}`;
};

export function TopBarUpdatedNew() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { resolvedTheme, setTheme } = useTheme();
    const isDark = resolvedTheme === "dark";

    const { data: response } = useAppSelector((state) => state.jazzHome);
    const { profileInfo } = useAppSelector((state) => state.jazzProfile);
    const { data: profileData } = useAppSelector((state) => state.profile);

    const profileUser = (profileInfo as any)?.userInfo;
    const homeUser = response?.userInfo || response?.data?.userInfo;
    const userInfo = profileUser || homeUser;
    const rawRewardCoins =
        profileUser?.user_reward_coins ??
        (profileInfo as any)?.user_reward_coins ??
        homeUser?.user_reward_coins ??
        response?.user_reward_coins ??
        response?.data?.diamonds ??
        profileData?.data?.userPoints ??
        0;
    const user_reward_coins = Number(String(rawRewardCoins).replace(/,/g, "")) || 0;
    const user_phone = userInfo?.user_phone;
    const userName = userInfo?.user_name || "";
    const avatar = resolveUserAvatar(profileInfo, response);

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [showUnsubscribePopup, setShowUnsubscribePopup] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const confirmUnsubscribe = async () => {
        try {
            await dispatch(unsubscribeUser() as any).unwrap();
        } catch (e) {
            console.error("Unsubscribe error in TopBar:", e);
        }
    };

    const handleRedeem = () => {
        navigate("/profile", {
            state: {
                coins: user_reward_coins,
            },
        });
    };

    return (
        <>
            <div className="sticky top-0 z-[99] w-full">
                <div
                    className="theme-topbar h-[70px] flex items-center justify-between px-2 w-full transition-all duration-300 relative z-10"
                >
                    {/* Left Section: Navigation Toggler & Coins Chip */}
                    <div className="flex items-center gap-2 relative z-20">
                        {/* Hamburger Button */}
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="theme-header-btn w-9 h-9 rounded-xl flex items-center justify-center active:scale-95 transition-all shrink-0"
                            title="Open Navigation"
                        >
                            <Menu className="w-5 h-5" />
                        </button>

                        {/* Coins Chip (Left Side, Smaller Layout) */}
                        <div
                            // onClick={handleRedeem}
                            className="theme-coins-chip flex flex-col items-center justify-center h-12 px-4 rounded-lg transition-all shadow-inner cursor-pointer shrink-0"
                            title="Coins"
                        >
                            {/* Top Row: Coin Icon and Coins Text */}
                            <div className="flex items-center gap-1">
                                <Coins className="h-4 w-4" style={{ color: "var(--coins-chip-label)" }} />
                                <span className="text-xs font-semibold leading-none" style={{ color: "var(--coins-chip-label)" }}>Coins</span>
                            </div>
                            {/* Bottom Row: Value */}
                            <span className="text-sm font-semibold leading-none mt-1" style={{ color: "var(--coins-chip-value)" }}>
                                {formatCompactNumber(user_reward_coins)}
                            </span>
                        </div>
                    </div>

                    {/* Center Section: Absolutely Centered Logo */}
                    <div className="absolute left-1/2 -translate-x-1/2 z-10 flex items-center justify-center">
                        <Link to="/" className="flex items-center">
                            <img
                                src={isDark ? "/assets/images/gamenow.png" : "/assets/images/gamenow-logo.png"}
                                alt="GameNow Logo"
                                width={75}
                                height={32}
                                decoding="async"
                                className="w-[75px] object-contain transition-transform duration-300 hover:scale-105"
                            />
                        </Link>
                    </div>

                    {/* Right Section: Toggles & Actions */}
                    <div className="flex items-center gap-2 relative z-20">

                        {/* Notification Bell */}
                        <button
                            onClick={() => navigate("/notification")}
                            className="theme-header-btn relative w-9 h-9 rounded-xl flex items-center justify-center active:scale-95 transition-all shrink-0"
                            title="Notifications"
                        >
                            <Bell className="h-4.5 w-4.5" />
                            <span
                                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full border shadow-md animate-pulse"
                                style={{ backgroundColor: "var(--notif-dot-bg)", borderColor: "var(--notif-dot-border)" }}
                            />
                        </button>

                        {/* Theme Toggler */}
                        <button
                            onClick={() => setTheme(isDark ? "light" : "dark")}
                            className="theme-header-btn w-9 h-9 rounded-xl flex items-center justify-center active:scale-95 transition-all shrink-0"
                            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                        >
                            {mounted && isDark ? (
                                <Sun className="h-4.5 w-4.5 text-brand-yellow-100 drop-shadow-[0_0_8px_rgba(255,202,32,0.5)]" />
                            ) : (
                                <Moon className="h-4.5 w-4.5" />
                            )}
                        </button>

                        {/* Profile Image Avatar */}
                        <button
                            onClick={() => navigate("/settingsStatic")}
                            className="w-12 h-12 cursor-pointer active:scale-95 transition-all shrink-0"
                            title="My Account"
                        >
                            <img src={`/assets/users/${avatar}`} alt="Avatar" width={48} height={48} decoding="async" className="w-full h-full object-contain" />
                        </button>
                    </div>
                </div>
            </div>

            {/* SIDEBAR DRAWER (React offcanvas equivalent) */}
            <div
                className={`fixed inset-0 z-[1000] transition-opacity duration-300 ${sidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                    }`}
            >
                {/* Backdrop overlay */}
                <div
                    className="absolute inset-0 bg-black/60"
                    onClick={() => setSidebarOpen(false)}
                />

                {/* Drawer content */}
                <div
                    className={`theme-sidebar-drawer absolute top-0 left-0 bottom-0 w-[75%] max-w-[320px] h-full shadow-2xl flex flex-col backdrop-blur-xl transition-transform duration-300 ease-out transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                        }`}
                >
                    {/* Header */}
                        <div className="theme-topbar flex items-center justify-between p-4">
                            <span className="font-bold text-base whitespace-nowrap">Gamenow Premier League</span>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSidebarOpen(false)}
                                className="theme-muted-text hover:text-foreground rounded-full h-8 w-8 p-0"
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Sidenav Profile */}
                        <div className="p-4 border-b flex flex-col gap-3" style={{ borderColor: "var(--sidebar-drawer-border)" }}>
                            <div className="flex items-center gap-3">
                                <div className="w-20 h-20 rounded-full overflow-hidden">
                                    <img src={`/assets/users/${avatar}`} alt="Avatar" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex flex-col text-start">
                                    <h6 className="text-sm font-black m-0 leading-tight">
                                        {userName === "null" || !userName ? "Player" : userName}
                                    </h6>
                                    <span className="theme-muted-text text-xs font-semibold mt-0.5">
                                        {user_phone}
                                    </span>
                                </div>
                            </div>

                            {/* Sidenav Coins Display Box */}
                            <div className="theme-subcard rounded-xl p-3 flex items-center justify-between w-full">
                                <div className="theme-muted-text text-base font-semibold">Coins</div>
                                <div className="flex items-center gap-1.5">
                                    <Coins className="h-5 w-5 text-brand-gold-100 dark:text-brand-gold-200" />
                                    <span className="text-base font-semibold leading-none">
                                        {formatCompactNumber(user_reward_coins)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Sidenav Navigation Links */}
                        <div className="flex-1 overflow-y-auto py-4 px-2 space-y-4">
                            <ul className="list-none pl-0 space-y-1.5">
                                <li>
                                    <Link
                                        to="/settingsStatic"
                                        onClick={() => setSidebarOpen(false)}
                                        className="theme-sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all font-semibold text-sm"
                                    >
                                        <User className="h-4.5 w-4.5 text-brand-gold-100 dark:text-brand-yellow-100" />
                                        My Profile
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/spinandwin"
                                        onClick={() => setSidebarOpen(false)}
                                        className="theme-sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all font-semibold text-sm"
                                    >
                                        <LoaderPinwheel className="h-4.5 w-4.5 text-brand-gold-100 dark:text-brand-yellow-100" />
                                        Spin & Win
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/games"
                                        onClick={() => setSidebarOpen(false)}
                                        className="theme-sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all font-semibold text-sm"
                                    >
                                        <Gamepad2 className="h-4.5 w-4.5 text-brand-gold-100 dark:text-brand-yellow-100" />
                                        Play More Games
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/tournament-history"
                                        onClick={() => setSidebarOpen(false)}
                                        className="theme-sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all font-semibold text-sm"
                                    >
                                        <Trophy className="h-4.5 w-4.5 text-brand-gold-100 dark:text-brand-yellow-100" />
                                        Tournament History
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/notification"
                                        onClick={() => setSidebarOpen(false)}
                                        className="theme-sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all font-semibold text-sm"
                                    >
                                        <Bell className="h-4.5 w-4.5 text-brand-gold-100 dark:text-brand-yellow-100" />
                                        Notifications
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/privacy-policy"
                                        onClick={() => setSidebarOpen(false)}
                                        className="theme-sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all font-semibold text-sm"
                                    >
                                        <ShieldCheck className="h-4.5 w-4.5 text-brand-gold-100 dark:text-brand-yellow-100" />
                                        Privacy Policy
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/terms"
                                        onClick={() => setSidebarOpen(false)}
                                        className="theme-sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all font-semibold text-sm"
                                    >
                                        <FileText className="h-4.5 w-4.5 text-brand-gold-100 dark:text-brand-yellow-100" />
                                        Terms and Conditions
                                    </Link>
                                </li>

                                <li>
                                    <button
                                        onClick={() => {
                                            setSidebarOpen(false);
                                            setShowUnsubscribePopup(true);
                                        }}
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-brand-gold-100 hover:bg-brand-yellow-100/10 dark:text-brand-yellow-100 dark:hover:bg-brand-yellow-100/10 transition-all font-semibold text-sm"
                                    >
                                        <LogOut className="h-4.5 w-4.5" />
                                        Unsubscribe
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <PopupBannerUnsubscribe
                    isShow={showUnsubscribePopup}
                    onClose={() => setShowUnsubscribePopup(false)}
                    onConfirm={confirmUnsubscribe}
                    confirmText="Confirm Unsubscribe"
                    data={{
                        title: "Unsubscribe",
                        description: "Do you really want to unsubscribe? You will lose access to all your coins and leaderboard benefits.",
                    }}
                />
            </>
            );
}
