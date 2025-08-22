import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import moment from 'moment'
import { FeedbackFormReceivedParams } from '../dashboard/dashboard.model'
import DashboardService from '../dashboard/dashboardService'
import { defParamsDashType } from '../dashboard/dashboardSlice'
import ComparisonService from './comparisonService'


const aprilOfCurrentYear = moment().month('April').startOf('month').startOf('day').local().format()
const marchOfNextYear = moment().add(1, 'y').month('March').endOf('month').endOf('day').local().format()
const currentYear = moment().format('YY')

const transactionYear = `FY${currentYear}/${Number(currentYear) + 1}`

let prevFormParams: FeedbackFormReceivedParams | null = null;
export const fetchFeedbackFormReceivedComparison = createAsyncThunk(
  'dashboard/feedbackFormReceivedComparison',
  async (params: FeedbackFormReceivedParams = defParamsDashType, thunkAPI) => {
    try {
      const { submittedDateFrom, submittedDateTo, type, locationId, areaId, departmentId } =
        params;
      const response: any[] = await ComparisonService.getFeedbackFormReceived(
        submittedDateFrom,
        submittedDateTo,
        type,
        locationId,
        areaId,
        departmentId
      );
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error);
    }
  },
  {
    condition: (_, thunkAPI: any) => {
      // Check if the current params are different from the previous params
      const currentParams = thunkAPI.arg;
      const paramsChanged = !prevFormParams || JSON.stringify(currentParams) !== JSON.stringify(prevFormParams);

      // Update the previous params to the current params
      prevFormParams = currentParams;

      // Dispatch the action only if the params have changed
      return paramsChanged;
    },
  }
);



interface ComparisonState {
  fromDate: string
  toDate: string
  timeFrame: string
  feedbackFormReceived: any[]
  feedbackFormReceivedNew: {
    [key: string]: any
  }
  loadingFeedbackFormReceived: boolean
  loadingFeedbackFormReceivedComparison: boolean
}

const initialState: ComparisonState = {
  fromDate: aprilOfCurrentYear,
  toDate: marchOfNextYear,
  timeFrame: transactionYear,
  feedbackFormReceived: [],
  feedbackFormReceivedNew: {},
  loadingFeedbackFormReceived: false,
  loadingFeedbackFormReceivedComparison: false,
}
// Actions

const comparisonSlice = createSlice({
  name: 'comparison',
  initialState: initialState,
  reducers: {
    setFromDate: (state, action) => {
      state.fromDate = action.payload
    },
    setToDate: (state, action) => {
      state.toDate = action.payload
    },
    setTimeFrame: (state, action) => {
      state.timeFrame = action.payload
    },
  },
  extraReducers: (builder) => {
    // fetchFeedbackFormReceivedComparison
    builder.addCase(fetchFeedbackFormReceivedComparison.fulfilled, (state, action) => {
      state.feedbackFormReceivedNew = action.payload
      state.loadingFeedbackFormReceivedComparison = false
    })
    builder.addCase(fetchFeedbackFormReceivedComparison.rejected, (state) => {
      state.loadingFeedbackFormReceivedComparison = false
    })
    builder.addCase(fetchFeedbackFormReceivedComparison.pending, (state) => {
      state.loadingFeedbackFormReceivedComparison = true
    })
  },
})

export default comparisonSlice

export const {
  setFromDate,
  setToDate,
  setTimeFrame
} = comparisonSlice.actions

// advance
export const comparisonActions = comparisonSlice.actions
