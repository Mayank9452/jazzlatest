import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  getJazzPlayerTargets,
  postJazzTargetInfo,
  postJazzExitTargetMode,
} from "./jazzTargetAPI";
import { toast } from "@/hooks/use-toast";

export const fetchJazzPlayerTargetsThunk = createAsyncThunk(
  "jazzTarget/fetchPlayerTargets",
  async (_, { rejectWithValue }) => {
    try {
      return await getJazzPlayerTargets();
    } catch (error: any) {
      return rejectWithValue({
        code: error?.code ?? 500,
        message: error?.message ?? "Something went wrong",
      });
    }
  }
);

export const fetchJazzTargetInfoThunk = createAsyncThunk(
  "jazzTarget/fetchTargetInfo",
  async (
    arg: string | number | { gameId: string | number; type?: string },
    { rejectWithValue }
  ) => {
    try {
      const gameId = typeof arg === "object" ? arg.gameId : arg;
      const type = typeof arg === "object" ? arg.type || "target" : "target";
      return await postJazzTargetInfo(gameId, type);
    } catch (error: any) {
      return rejectWithValue({
        code: error?.code ?? 500,
        message: error?.message ?? "Something went wrong",
      });
    }
  }
);

export const exitJazzTargetModeThunk = createAsyncThunk(
  "jazzTarget/exitTargetMode",
  async (
    arg: { gameboostId: string | number; saveScoreTime?: string | null; type?: string },
    { rejectWithValue }
  ) => {
    try {
      const gameboostId = arg.gameboostId;
      const saveScoreTime = arg.saveScoreTime || "";
      const type = arg.type || "target";
      return await postJazzExitTargetMode(gameboostId, saveScoreTime, type);
    } catch (error: any) {
      return rejectWithValue({
        code: error?.code ?? 500,
        message: error?.message ?? "Something went wrong",
      });
    }
  }
);

const jazzTargetSlice = createSlice({
  name: "jazzTarget",
  initialState: {
    playerTargetsData: null as any,
    targetInfoData: null as any,
    exitTargetResult: null as any,
    targetsStatus: "idle" as "idle" | "loading" | "success" | "failed",
    targetInfoStatus: "idle" as "idle" | "loading" | "success" | "failed",
    exitTargetStatus: "idle" as "idle" | "loading" | "success" | "failed",
    error: null as string | null,
  },
  reducers: {
    resetJazzTargetInfo: (state) => {
      state.targetInfoData = null;
      state.targetInfoStatus = "idle";
      state.error = null;
    },
    resetJazzExitTarget: (state) => {
      state.exitTargetResult = null;
      state.exitTargetStatus = "idle";
      state.error = null;
    },
    resetJazzTarget: (state) => {
      state.playerTargetsData = null;
      state.targetInfoData = null;
      state.exitTargetResult = null;
      state.targetsStatus = "idle";
      state.targetInfoStatus = "idle";
      state.exitTargetStatus = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchJazzPlayerTargetsThunk.pending, (state) => {
        state.targetsStatus = "loading";
      })
      .addCase(fetchJazzPlayerTargetsThunk.fulfilled, (state, action) => {
        state.targetsStatus = "success";
        state.playerTargetsData = action.payload?.data || action.payload;
      })
      .addCase(fetchJazzPlayerTargetsThunk.rejected, (state, action) => {
        state.targetsStatus = "failed";
        const errorPayload = action.payload as any;
        state.error = errorPayload?.message ?? "Error fetching player targets";
        toast({
          title: state.error || "Failed to load target games",
          variant: "destructive",
        });
      })
      .addCase(fetchJazzTargetInfoThunk.pending, (state) => {
        state.targetInfoStatus = "loading";
      })
      .addCase(fetchJazzTargetInfoThunk.fulfilled, (state, action) => {
        state.targetInfoStatus = "success";
        state.targetInfoData = action.payload?.data || action.payload;
      })
      .addCase(fetchJazzTargetInfoThunk.rejected, (state, action) => {
        state.targetInfoStatus = "failed";
        const errorPayload = action.payload as any;
        state.error = errorPayload?.message ?? "Error fetching target game info";
        toast({
          title: state.error || "Failed to load target game details",
          variant: "destructive",
        });
      })
      .addCase(exitJazzTargetModeThunk.pending, (state) => {
        state.exitTargetStatus = "loading";
      })
      .addCase(exitJazzTargetModeThunk.fulfilled, (state, action) => {
        state.exitTargetStatus = "success";
        const payload = action.payload as any;
        state.exitTargetResult = payload?.data
          ? { status: payload.status, message: payload.message, ...payload.data }
          : payload;
      })
      .addCase(exitJazzTargetModeThunk.rejected, (state, action) => {
        state.exitTargetStatus = "failed";
        const errorPayload = action.payload as any;
        state.error = errorPayload?.message ?? "Error exiting target mode";
        toast({
          title: state.error || "Failed to exit target mode",
          variant: "destructive",
        });
      });
  },
});

export const {
  resetJazzTargetInfo,
  resetJazzExitTarget,
  resetJazzTarget,
} = jazzTargetSlice.actions;
export default jazzTargetSlice.reducer;
