"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/button";
import { PopupCorners } from "./ui/PopupCorners";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";

const PopupBannerStaticUpdated = ({ data, isShow }) => {
  const [isVisible, setIsVisible] = useState(true);
  const navigate = useNavigate();
  const { language } = useAppSelector((state) => state?.config);

  useEffect(() => {
    setIsVisible(true);
  }, [isShow]);

  useEffect(() => {
    if (!isShow) return;
    if (!data?.autoCloseTimer || data.autoCloseTimer <= 0) return;

    const timer = setTimeout(() => {
      setIsVisible(false);
    }, data.autoCloseTimer * 1000); // seconds → ms

    return () => clearTimeout(timer);
  }, [isShow, data?.autoCloseTimer]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="popup-banner"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="theme-popup-backdrop fixed inset-0 z-[1000] flex items-center justify-center"
          style={{ marginTop: "0px" }}
        >
          <img
            src="/assets/images/jackpot.gif"
            className="h-[100vh] fixed object-cover top-0 max-w-[480px] mx-auto"
            loading="lazy"
            alt=""
          />
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="theme-popup-card relative rounded-[2.5rem] max-w-sm w-[90%] p-5 overflow-hidden"
          >
            <PopupCorners />
            {/* Close Button */}
            <button
              onClick={() => setIsVisible(false)}
              className="theme-popup-close absolute z-10 top-2 right-2 rounded-full p-1.5"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Image */}
            {data?.image && (
              <div className="w-full overflow-hidden rounded-xl">
                <div
                  className="w-full relative"
                  style={{
                    aspectRatio: data.imageAspect || "16/9",
                  }}
                >
                  <img
                    src={data.image}
                    alt={data.title || "Popup Banner"}
                    className="absolute inset-0 w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            )}

            {/* Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="mt-4 text-center"
            >
              {data?.title && (
                <h2 className="text-xl font-bold theme-accent-text leading-tight mb-3">
                  {data.title}
                </h2>
              )}
              {data?.description && (
                <p className="text-sm theme-muted-text font-semibold leading-relaxed">
                  {data.description}
                </p>
              )}
              {data?.handle && (
                <Button
                  className="h-10 px-8 w-full bg-gradient-to-br from-yellow-700 via-yellow-200 to-yellow-700 text-orange-950 text-lg font-bold shadow-[0_0_8px_1.5px_rgba(0,24,43,1)] mt-4"
                  // disabled={spin?.pendingSpins !== 0 && spin?.pendingSpinPlays === 0}
                  // onClick={() => {
                  //   navigate(`/prospinner/${data?.handle}`);
                  // }}
                  onClick={() => setIsVisible(false)}
                >
                  <span className="animate-scale-pulse">
                    {language == "my" ? "အိုကေ" : "OK"}
                  </span>
                </Button>
              )}
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PopupBannerStaticUpdated;
