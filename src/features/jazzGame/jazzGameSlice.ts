import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { postJazzPlayGame } from "./jazzGameAPI";
import { toast } from "@/hooks/use-toast";

export const playJazzGameThunk = createAsyncThunk(
  "jazzGame/playGame",
  async (
    arg: string | number | { gameId: string | number; type?: string },
    { rejectWithValue }
  ) => {
    try {
      const gameId = typeof arg === "object" ? arg.gameId : arg;
      const type = typeof arg === "object" ? arg.type || "free_game" : "free_game";
      return await postJazzPlayGame(gameId, type);
    } catch (error: any) {
      return rejectWithValue({
        code: error?.code ?? 500,
        message: error?.message ?? "Something went wrong",
      });
    }
  }
);

const jazzGameSlice = createSlice({
  name: "jazzGame",
  initialState: {
    gamePlayDetails: null,
    saveScoreTime: null as string | null,
    status: "idle",
    error: null,
  },
  reducers: {
    resetJazzGame: (state) => {
      state.gamePlayDetails = null;
      state.saveScoreTime = null;
      state.status = "idle";
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(playJazzGameThunk.pending, (state) => {
        state.status = "loading";
      })
      .addCase(playJazzGameThunk.fulfilled, (state, action) => {
        state.status = "success";
        state.gamePlayDetails = action.payload?.data || action.payload;
        state.saveScoreTime =
          action.payload?.saveScoreTime ??
          action.payload?.data?.saveScoreTime ??
          null;
      })
      .addCase(playJazzGameThunk.rejected, (state, action) => {
        state.status = "failed";
        const errorPayload = action.payload as any;
        state.error = errorPayload?.message ?? "Error playing game";
        toast({
          title: state.error || "Failed to launch game",
          variant: "destructive",
        });
      });
  },
});

export const { resetJazzGame } = jazzGameSlice.actions;
export default jazzGameSlice.reducer;
