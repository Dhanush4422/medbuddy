import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '@/lib/api-client';
import type { LogsState, MedicationLog } from '@/types';

export const fetchLogs = createAsyncThunk<
  MedicationLog[],
  void,
  { rejectValue: string }
>('logs/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get<MedicationLog[]>('/logs/history');
    return data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load history');
  }
});

const initialState: LogsState = {
  history: [],
  isLoading: false,
  error: null,
};

const logsSlice = createSlice({
  name: 'logs',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLogs.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLogs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.history = action.payload;
      })
      .addCase(fetchLogs.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Error';
      });
  },
});

export default logsSlice.reducer;
