import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ChevronRight, Bell, Shield, FileText,
    LogOut, Check, Phone, Calendar, Zap, Trophy,
    ArrowLeft, MessageSquare, Pencil, Gamepad2, Coins, Clock
} from "lucide-react";
import { useTheme } from "next-themes";
import { TopBar } from "./TopBar";
import { BottomNavBar } from "./BottomNavBar";
import { useLanguage } from "./context/LanguageContext";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { getProfileInfo, unsubscribeUser } from "@/features/bidProfile/profileSlice";
import {
    fetchJazzProfileThunk,
    changeJazzProfileImageThunk,
} from "@/features/jazzProfile/jazzProfileSlice";
import WaitLoader from "./GameLoader";
import { HexagonalAvatarFrame } from "./HexagonalAvatarFrame";
import PopupAvatarSelector from "./PopupAvatarSelector";
import PopupBannerUnsubscribe from "./PopupBannerUnsubscribe";
import { TopBarUpdated } from "./TopBarUpdated";
import { TopBarUpdatedNew } from "./TopBarUpdatedNew";
import { BottomNavBarNew } from "./BottomNavBarNew";
import PopupAvatarSelectorNew, { AvatarSaveResult } from "./PopupAvatarSelectorNew";
import { resolveUserAvatar } from "@/utils/userUtils";
// Helper function to format phone number
const phoneShowFormat = (phone: string | undefined): string => {
    if (!phone) return "";
    if (phone.length <= 6) return phone;
    const first = phone.slice(0, 3);
    const last = phone.slice(-3);
    const masked = "•".repeat(phone.length - 6);
    return `${first}${masked}${last}`;
};
const formatJoinedDate = (dateStr?: string | null): string => {
    if (!dateStr) return "-";
    const normalized = String(dateStr).replace(" ", "T");
    const parsed = new Date(normalized);
    if (Number.isNaN(parsed.getTime())) return String(dateStr);
    return parsed.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export default function SettingsPageNewStatic() {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { t } = useLanguage();
    const { theme, setTheme, resolvedTheme } = useTheme();
    const { data: jazzHomeData } = useAppSelector((state) => state.jazzHome);
    const { profileInfo, profileStatus } = useAppSelector((state) => state.jazzProfile);
    const activeProfile = (profileInfo as any) || (jazzHomeData as any);
    const user = activeProfile?.userInfo;
    const [showModal, setShowModal] = useState(false);
    const [showUnsubscribeModal, setShowUnsubscribeModal] = useState(false);
    const [selectedAvatar, setSelectedAvatar] = useState<string>("1.png");
    const [currentAvatar, setCurrentAvatar] = useState<string>("1.png");
    const [userCoins, setUserCoins] = useState<number>(0);
    const [showUnsubscribePopup, setShowUnsubscribePopup] = useState(false);

    useEffect(() => {
        dispatch(fetchJazzProfileThunk());
    }, [dispatch]);

    const confirmUnsubscribe = async () => {
        try {
            await dispatch(unsubscribeUser() as any).unwrap();
            setSubStatus("Unsubscribed");
        } catch (e) {
            console.error("Unsubscribe error:", e);
            setSubStatus("Unsubscribed");
        }
    };
    const [loading, setLoading] = useState(false);
    // Cover image URL state & error handling (285x380 portrait gaming banner)
    const [coverImg, setCoverImg] = useState<string>("https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&h=800&q=80");

    // Account Information details (Daily or Weekly pack, Subscribed or Unsubscribed status)
    const [subPack, setSubPack] = useState<"Daily" | "Weekly">("Daily");
    const [subStatus, setSubStatus] = useState<"Subscribed" | "Unsubscribed">("Subscribed");
    const isDark = resolvedTheme === "dark";
    useEffect(() => {
        const resolvedImg = resolveUserAvatar(profileInfo, jazzHomeData);
        setSelectedAvatar(resolvedImg);
        setCurrentAvatar(resolvedImg);

        const rawRewardCoins =
            user?.user_reward_coins ?? activeProfile?.user_reward_coins;
        if (rawRewardCoins !== undefined && rawRewardCoins !== null) {
            const coinsNum = Number(String(rawRewardCoins).replace(/,/g, ""));
            if (!Number.isNaN(coinsNum)) {
                setUserCoins(coinsNum);
            }
        }

        const plan = String(activeProfile?.subscriptionPlan || "").toLowerCase();
        if (plan) {
            setSubPack(plan.includes("week") ? "Weekly" : "Daily");
        }

        const rawSubStatus = String(user?.user_subscription_status || "").toLowerCase();
        if (rawSubStatus) {
            setSubStatus(
                rawSubStatus === "sub" || user?.is_subscribed === "1"
                    ? "Subscribed"
                    : "Unsubscribed"
            );
        }
    }, [user, activeProfile?.subscriptionPlan]);

    const handleSaveAvatar = async (
        imgUrlName: string,
        cost: number,
        imageId?: string | number
    ): Promise<AvatarSaveResult> => {
        try {
            const imgName = imageId ?? imgUrlName.split(".")[0];
            const res: any = await dispatch(changeJazzProfileImageThunk(imgName)).unwrap();
            const isSuccess =
                res?.status === "success" || res?.status === true || res?.status === 1;

            if (!isSuccess) {
                return {
                    success: false,
                    message: res?.message || "Failed to update profile image.",
                };
            }

            const rawImg = res?.user_image || imgUrlName;
            const finalImg = String(rawImg).endsWith(".png")
                ? String(rawImg)
                : `${rawImg}.png`;

            setSelectedAvatar(finalImg);
            setCurrentAvatar(finalImg);

            const updatedRawRewardCoins =
                res?.user_reward_coins ??
                res?.data?.user_reward_coins ??
                res?.data?.userInfo?.user_reward_coins;
            if (updatedRawRewardCoins !== undefined && updatedRawRewardCoins !== null) {
                const updatedCoins = Number(String(updatedRawRewardCoins).replace(/,/g, ""));
                if (!Number.isNaN(updatedCoins)) {
                    setUserCoins(updatedCoins);
                }
            } else {
                setUserCoins((prev) => Math.max(0, prev - cost));
            }

            dispatch(fetchJazzProfileThunk());

            return {
                success: true,
                description:
                    res?.user_image_description ||
                    res?.message ||
                    "Your profile avatar has been updated.",
            };
        } catch (e: any) {
            console.error("Failed to update profile image:", e);
            return {
                success: false,
                message: e?.message || "Failed to update profile image.",
            };
        }
    };
    const avatars = Array.from({ length: 22 }, (_, i) => `${i + 1}.png`);
    return (
        <>
            <TopBarUpdatedNew />
            <div className="theme-page relative overflow-x-hidden min-h-screen pb-8">
                {/* Glow effects for glassmorphism backdrop (hidden in dark mode) */}
                <div className="absolute top-[300px] -left-20 w-80 h-80 bg-brand-gold-100/10 rounded-full blur-[120px] pointer-events-none z-0 dark:hidden" />
                <div className="absolute top-[600px] -right-20 w-80 h-80 bg-brand-yellow-100/10 rounded-full blur-[120px] pointer-events-none z-0 dark:hidden" />

                {/* Absolute Banner Background (285x380 portrait aspect ratio template) */}
                <div className="absolute top-0 left-0 w-full aspect-[285/380] min-h-[300px] max-h-[460px] bg-brand-black-100 overflow-hidden z-0">
                    <img
                        src={coverImg}
                        onError={() => {
                            // Fallback to secondary internet gaming banner if primary fails
                            setCoverImg("https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&h=800&q=80");
                        }}
                        alt="Cover banner"
                        className="w-full h-full object-cover opacity-60"
                    />
                    {/* Theme-aware overlay over cover image */}
                    <div className={`absolute inset-0 z-10 ${isDark
                        ? "bg-black/70"
                        : "bg-gradient-to-b from-white/25 via-white/55 to-[var(--page-bg)]"
                        }`}
                    />
                </div>

                {/* Foreground Content Container */}
                <div className="relative z-10">
                    {/* Navigation and Top Bar Icons */}
                    <div className="pt-4 px-4 flex items-center justify-center">
                        <h1 className="font-bold text-lg select-none text-foreground relative flex flex-col items-center">
                            {t?.myProfile || "My Profile"}
                            <span className="w-8 h-1 bg-brand-yellow-100 mt-1.5 rounded-full" />
                        </h1>
                    </div>

                    {/* Profile Picture Section */}
                    <div className="mt-4 flex flex-col items-center">
                        <HexagonalAvatarFrame
                            imageUrl={`/assets/users/${currentAvatar}`}
                            onEditClick={() => {
                                setSelectedAvatar(currentAvatar);
                                setShowModal(true);
                            }}
                            isDark={isDark}
                        />
                    </div>

                    {/* User Name & Details Section */}
                    <div className="mt-4 text-center flex flex-col items-center px-4 relative z-10">
                        <div className="px-5 py-2 rounded-2xl bg-brand-gradient border-2 border-white dark:shadow-md flex items-center gap-2.5">
                            <span className="text-[14px] font-black tracking-wider text-brand-black-100 select-none">
                                {phoneShowFormat(user?.user_phone) || "959xxxx879"}
                            </span>
                        </div>
                    </div>
                    {/* Statistics Section */}
                    <div className="px-4 mt-6 max-w-md mx-auto grid grid-cols-2 gap-2.5">
                        {/* Total Reward Coins */}
                        <div className="theme-glass-card p-3 rounded-2xl flex items-center gap-3 transition-all duration-200 relative z-10">
                            <div className="p-2 shrink-0 rounded-xl bg-brand-yellow-100/15 text-brand-gold-100 dark:text-brand-yellow-100">
                                <Coins className="h-5 w-5" />
                            </div>
                            <div className="text-left flex flex-col justify-center leading-none">
                                <p className="text-sm font-bold text-muted-foreground tracking-wide">Coins</p>
                                <p className="text-base font-bold text-foreground">{userCoins}</p>
                            </div>
                        </div>

                        {/* Joined Date */}
                        <div className="theme-glass-card p-3 rounded-2xl flex items-center gap-3 transition-all duration-200 relative z-10">
                            <div className="p-2 shrink-0 rounded-xl bg-brand-yellow-100/15 text-brand-gold-100 dark:text-brand-yellow-100">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <div className="text-left flex flex-col justify-center leading-none">
                                <p className="text-sm font-bold text-muted-foreground tracking-wide">Joined Date</p>
                                <p className="text-base font-bold text-foreground whitespace-nowrap">
                                    {formatJoinedDate(user?.added_on)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Account Information Card */}
                    <div className="px-4 mt-6 max-w-md mx-auto">
                        <div className="theme-glass-card p-5 rounded-3xl relative z-10 transition-all duration-200">
                            <h3 className="text-center text-base font-bold tracking-[1px] text-muted-foreground mb-4">
                                Account Information
                            </h3>

                            <div className="flex flex-col gap-4">
                                {/* Subscription Pack */}
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">Subscription Pack</p>
                                        <p className="text-xs font-medium text-muted-foreground mt-0.5">Your active billing cycle</p>
                                    </div>
                                    {/* Pack Selection Buttons */}
                                    <div className="theme-tab-track flex p-1 rounded-full flex-shrink-0">
                                        <button
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold tracking-wide transition-all ${subPack === "Daily"
                                                ? "bg-brand-yellow-100 text-brand-black-100 shadow-md"
                                                : "text-muted-foreground hover:text-foreground"
                                                }`}
                                        >
                                            Daily
                                        </button>
                                        <button
                                            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold tracking-wide transition-all ${subPack === "Weekly"
                                                ? "bg-brand-yellow-100 text-brand-black-100 shadow-md"
                                                : "text-muted-foreground hover:text-foreground"
                                                }`}
                                        >
                                            Weekly
                                        </button>
                                    </div>
                                </div>
                                {/* Decorative Divider */}
                                <div className="h-px bg-border" />
                                {/* Subscription Status */}
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">Subscription Status</p>
                                        <p className="text-xs font-medium text-muted-foreground mt-0.5">Current access status</p>
                                    </div>
                                    {/* Status Toggle Badge */}
                                    <button
                                        onClick={() => setSubStatus(subStatus === "Subscribed" ? "Unsubscribed" : "Subscribed")}
                                        className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider border transition-all flex-shrink-0 ${subStatus === "Subscribed"
                                            ? "bg-brand-yellow-100/15 border-brand-gold-100/40 dark:border-brand-yellow-100/30 text-brand-gold-100 dark:text-brand-yellow-100 shadow-sm"
                                            : "bg-muted border-border text-muted-foreground shadow-sm"
                                            }`}
                                    >
                                        {subStatus}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Navigation Menu Links */}
                    <div className="px-4 mt-6 max-w-md mx-auto flex flex-col gap-3">

                        {/* Unsubscribe */}
                        <button
                            onClick={() => setShowUnsubscribePopup(true)}
                            className="theme-glass-card w-full p-4 flex items-center justify-between rounded-2xl transition-all duration-200 active:scale-[0.98] group relative z-10 hover:border-red-500/30"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="p-2 rounded-xl bg-brand-yellow-100/15 text-brand-gold-100 dark:text-brand-yellow-100 transition-colors duration-200">
                                    <LogOut className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-base font-semibold tracking-wide theme-accent-text transition-colors duration-200">Unsubscribe</p>
                                    <p className="text-sm font-medium mt-0.5 text-muted-foreground">Leave the gaming service</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-0.5 text-muted-foreground" />
                        </button>

                        {/* Notifications */}
                        <button
                            onClick={() => navigate("/notification")}
                            className="theme-glass-card w-full p-4 flex items-center justify-between rounded-2xl transition-all duration-200 active:scale-[0.98] group relative z-10"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="p-2 rounded-xl bg-brand-yellow-100/15 text-brand-gold-100 dark:text-brand-yellow-100 transition-colors duration-200">
                                    <Bell className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-base font-semibold tracking-wide text-foreground">Notifications</p>
                                    <p className="text-sm font-medium text-muted-foreground mt-0.5">Rewards and winnings</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                        {/* Tournament History */}
                        <button
                            onClick={() => navigate("/tournament-history")}
                            className="theme-glass-card w-full p-4 flex items-center justify-between rounded-2xl transition-all duration-200 active:scale-[0.98] group relative z-10"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="p-2 rounded-xl bg-brand-yellow-100/15 text-brand-gold-100 dark:text-brand-yellow-100 transition-colors duration-200">
                                    <Trophy className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-base font-semibold tracking-wide text-foreground">Tournament History</p>
                                    <p className="text-sm font-medium text-muted-foreground mt-0.5">Your past match records</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                        {/* Privacy Policy */}
                        <button
                            onClick={() => navigate("/privacy-policy")}
                            className="theme-glass-card w-full p-4 flex items-center justify-between rounded-2xl transition-all duration-200 active:scale-[0.98] group relative z-10"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="p-2 rounded-xl bg-brand-yellow-100/15 text-brand-gold-100 dark:text-brand-yellow-100 transition-colors duration-200">
                                    <Shield className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-base font-semibold tracking-wide text-foreground">Privacy Policy</p>
                                    <p className="text-sm font-medium text-muted-foreground mt-0.5">Guidelines & user rules</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                        {/* Terms & Conditions */}
                        <button
                            onClick={() => navigate("/terms")}
                            className="theme-glass-card w-full p-4 flex items-center justify-between rounded-2xl transition-all duration-200 active:scale-[0.98] group relative z-10"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="p-2 rounded-xl bg-brand-yellow-100/15 text-brand-gold-100 dark:text-brand-yellow-100 transition-colors duration-200">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p className="text-base font-semibold tracking-wide text-foreground">Terms & Conditions</p>
                                    <p className="text-sm font-medium text-muted-foreground mt-0.5">User agreement documentation</p>
                                </div>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>

                    </div>

                </div>
            </div>
            {/* Avatar Modal */}
            <PopupAvatarSelectorNew
                isShow={showModal}
                onClose={() => {
                    setSelectedAvatar(currentAvatar);
                    setShowModal(false);
                }}
                selectedAvatar={selectedAvatar}
                currentAvatar={currentAvatar}
                onSelect={(avatar) => setSelectedAvatar(avatar)}
                onSave={handleSaveAvatar}
                userCoins={userCoins}
                userImages={activeProfile?.userImages}
            />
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
            {(loading || (profileStatus === "loading" && !profileInfo)) && <WaitLoader isOverlay />}
            <BottomNavBarNew />
        </>
    );
}
