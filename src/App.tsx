import React, { lazy, useEffect, useState, Suspense } from "react";

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import ScrollToTop from "./components/ScrollToTop";
import { routes } from "./routes/routes";
import { useAppDispatch, useAppSelector } from "./app/hooks";
import { fetchJazzHomeDataThunk } from "./features/jazzHome/jazzHomeSlice";
import { fetchJazzProfileThunk } from "./features/jazzProfile/jazzProfileSlice";
import Home from "./pages/home/index";

import GameLoader from "./components/GameLoader";
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App: React.FC = () => {
  const dispatch = useAppDispatch();

  const jazzHome = useAppSelector(
    (state) => state.jazzHome
  );

  const [authToken, setAuthToken] =
    useState<string | null>(() => sessionStorage.getItem("authToken"));

  // ✅ Capture testId once
  const [initialTestId] = useState(() => {
    const url = new URL(window.location.href);

    const urlTestId = url.searchParams.get("testId");

    if (urlTestId) {
      console.log("testId", urlTestId);
      sessionStorage.setItem("testId", urlTestId);

      return urlTestId;
    }

    return sessionStorage.getItem("testId");
  });

  // ✅ Initial APIs
  useEffect(() => {
    const activeTestId = initialTestId || sessionStorage.getItem("testId") || "Mg==";
    const hasExistingToken = Boolean(sessionStorage.getItem("authToken"));

    if (hasExistingToken) {
      dispatch(fetchJazzProfileThunk());
    }

    // ✅ JAZZ API
    dispatch(fetchJazzHomeDataThunk(activeTestId)).then(() => {
      if (!hasExistingToken && sessionStorage.getItem("authToken")) {
        dispatch(fetchJazzProfileThunk());
      }
    });
  }, [dispatch, initialTestId]);

  // ✅ Clean testId query param without overwriting current route or history state
  useEffect(() => {
    if (jazzHome.status === "success") {
      const currentUrl = new URL(window.location.href);
      if (currentUrl.searchParams.has("testId")) {
        currentUrl.searchParams.delete("testId");
        const cleanSearch = currentUrl.searchParams.toString();
        const nextUrl =
          currentUrl.pathname +
          (cleanSearch ? `?${cleanSearch}` : "") +
          currentUrl.hash;
        window.history.replaceState(window.history.state, "", nextUrl);
      }
    }
  }, [jazzHome.status]);


  // ✅ JAZZ sessionStorage authToken setup
  useEffect(() => {
    const jazzData = jazzHome?.data;

    if (jazzHome.status === "success" && jazzData) {
      const existingToken = sessionStorage.getItem("authToken");
      const token = existingToken || jazzData?.authToken || "";
      if (!existingToken && token) {
        sessionStorage.setItem("authToken", token);
      }

      // ✅ Update token in state to allow routing access for Jazz
      setAuthToken(token);
    }
  }, [jazzHome]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="dark"
        enableSystem
        disableTransitionOnChange={false}
      >
        <TooltipProvider>
          <Toaster />

          <Sonner />

          <div className="mobile-container overflow-hidden">
            <BrowserRouter>
              <ScrollToTop />

              {/* {authToken && (
                <PopupBannerUpdated />
              )} */}

              <Suspense
                fallback={<GameLoader />}
              >
                <Routes>
                  <Route
                    path="/"
                    element={
                      authToken ? (
                        jazzHome?.data ? (
                          <Home />
                        ) : (
                          <Navigate
                            to="/dashboard"
                            replace
                          />
                        )
                      ) : (
                        <GameLoader />
                      )
                    }
                  />

                  {authToken &&
                    routes.map(
                      (item, index) => (
                        <Route
                          key={index}
                          path={item.path}
                          element={item.element}
                        />
                      )
                    )}

                  <Route
                    path="*"
                    element={authToken ? <NotFound /> : <GameLoader />

                    }
                  />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </div>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;