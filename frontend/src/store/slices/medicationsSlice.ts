import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import apiClient from '@/lib/api-client';
import { getTodayDate } from '@/lib/utils';
import type {
  MedicationsState,
  MedicationWithStatus,
  Medication,
  AddMedicationPayload,
} from '@/types';

// ─── Thunks ───────────────────────────────────────────────────────────────

export const fetchTodayMedications = createAsyncThunk<
  MedicationWithStatus[],
  void,
  { rejectValue: string }
>('medications/fetchToday', async (_, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get<MedicationWithStatus[]>(
      `/medications/today?date=${getTodayDate()}`
    );
    return data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load medications');
  }
});

export const fetchAllMedications = createAsyncThunk<
  Medication[],
  void,
  { rejectValue: string }
>('medications/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get<Medication[]>('/medications');
    return data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load medications');
  }
});

export const addMedication = createAsyncThunk<
  Medication,
  AddMedicationPayload,
  { rejectValue: string }
>('medications/add', async (payload, { rejectWithValue }) => {
  try {
    const body = {
      ...payload,
      time_of_day: payload.time_of_day.length === 5
        ? payload.time_of_day + ':00'
        : payload.time_of_day,
    };
    const { data } = await apiClient.post<Medication>('/medications', body);
    return data;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to add medication');
  }
});

export const deleteMedication = createAsyncThunk<
  number,
  number,
  { rejectValue: string }
>('medications/delete', async (id, { rejectWithValue }) => {
  try {
    await apiClient.delete(`/medications/${id}`);
    return id;
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to delete');
  }
});

export const markMedicationTaken = createAsyncThunk<
  { medication_id: number; taken_time: string },
  number,
  { rejectValue: string }
>('medications/markTaken', async (medication_id, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post<{ taken_time: string }>(
      '/logs/mark-taken',
      { medication_id }
    );
    return { medication_id, taken_time: data.taken_time };
  } catch (err) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to mark as taken');
  }
});

// ─── Slice ────────────────────────────────────────────────────────────────

const initialState: MedicationsState = {
  todayList: [],
  allList: [],
  isLoading: false,
  isActionLoading: false,
  error: null,
};

const medicationsSlice = createSlice({
  name: 'medications',
  initialState,
  reducers: {
    clearMedicationError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // fetchToday
    builder
      .addCase(fetchTodayMedications.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTodayMedications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.todayList = action.payload;
      })
      .addCase(fetchTodayMedications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Error';
      });

    // fetchAll
    builder
      .addCase(fetchAllMedications.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchAllMedications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.allList = action.payload;
      })
      .addCase(fetchAllMedications.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Error';
      });

    // addMedication
    builder
      .addCase(addMedication.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(addMedication.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.allList.push(action.payload);
        // Add to today's list as not taken
        state.todayList.push({
          ...action.payload,
          is_taken: false,
          taken_time: null,
          log_status: null,
        });
      })
      .addCase(addMedication.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = action.payload ?? 'Error';
      });

    // deleteMedication
    builder
      .addCase(deleteMedication.pending, (state) => {
        state.isActionLoading = true;
      })
      .addCase(deleteMedication.fulfilled, (state, action) => {
        state.isActionLoading = false;
        state.allList = state.allList.filter((m) => m.id !== action.payload);
        state.todayList = state.todayList.filter((m) => m.id !== action.payload);
      })
      .addCase(deleteMedication.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = action.payload ?? 'Error';
      });

    // markTaken
    builder
      .addCase(markMedicationTaken.pending, (state) => {
        state.isActionLoading = true;
        state.error = null;
      })
      .addCase(markMedicationTaken.fulfilled, (state, action) => {
        state.isActionLoading = false;
        const med = state.todayList.find((m) => m.id === action.payload.medication_id);
        if (med) {
          med.is_taken = true;
          med.taken_time = action.payload.taken_time;
          med.log_status = 'taken';
        }
      })
      .addCase(markMedicationTaken.rejected, (state, action) => {
        state.isActionLoading = false;
        state.error = action.payload ?? 'Error';
      });
  },
});

export const { clearMedicationError } = medicationsSlice.actions;
export default medicationsSlice.reducer;
