import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { statusCase } from 'app/modules/feedback/form/FeedbackDetail'

import {
  Feedback,
  FeedbackBySubCategoriesParams,
  FeedbackFormReceivedParams,
  FeedbackResponse,
  FeedbackTypeParams,
  FeedbackTypeResponse,
  SortingType,
  params, ComparisonLocations,
} from './dashboard.model'
import DashboardService from './dashboardService'
import moment from 'moment'

export const defParamsDashType: FeedbackTypeParams = {
  feedbackTypeName: '',
  submittedDateFrom: '',
  submittedDateTo: '',
  type: '',
  selectedLocations: '',
  locationType: '',
  locationId: '',
  areaId: '',
  departmentId: ''
}
export const defParamsCategoryType: any = {
  feedbackTypeName: '',
  submittedDateFrom: '',
  submittedDateTo: '',
  type: '',
  locationId: '',
  areaId: '',
  departmentId: '',
  feedbackTypes: '',
}

export const defParamsDash: params = {
  status: '',
  submittedDateFrom: '',
  submittedDateTo: '',
  type: '',
  locationId: '',
  areaId: '',
  departmentId: '',
}

export const defParamsSubCat: FeedbackBySubCategoriesParams = {
  submittedDateFrom: '',
  submittedDateTo: '',
  locationId: '',
  areaId: '',
  departmentId: '',
  feedbackTypes: '',
  feedbackSubCategories: ''
}

interface DashboardState {
  allFeedbacks: FeedbackResponse
  activeFeedbacks: FeedbackResponse
  pendingFeedbacks: FeedbackResponse
  overdueFeedbacks: FeedbackResponse
  feedbackPiechart: FeedbackTypeResponse[]
  feedbackAreachart: FeedbackTypeResponse[]
  loading: boolean
  error: string
  order: SortingType
  comparisonLocations: ComparisonLocations[]
  selectedLocationIds: number[]
  selectedAreaIds: number[]
  selectedDeptIds: number[]
  feedbackFormReceived: any[]
  feedbackFormReceivedNew: {
    [key: string]: any
  }
  loadingFeedbackFormReceived: boolean
  loadingFeedbackFormReceivedComparison: boolean
  feedbackBySubCategories: any[]
  loadingFeedbackBySubCategories: boolean
  fromDate: string
  toDate: string
  timeFrame: string
}

const aprilOfCurrentYear = moment().month('April').startOf('month').startOf('day').local().format()
const marchOfNextYear = moment().add(1, 'y').month('March').endOf('month').endOf('day').local().format()
const currentYear = moment().format('YY')

const transactionYear = `FY${currentYear}/${Number(currentYear) + 1}`

const initialState: DashboardState = {
  selectedLocationIds: [],
  selectedAreaIds: [],
  selectedDeptIds: [],
  feedbackPiechart: [],
  feedbackAreachart: [],
  comparisonLocations: [],
  allFeedbacks: {
    count: 0,
    status: '',
    data: [],
    previousCount: 0,
  },
  activeFeedbacks: {
    count: 0,
    status: '',
    data: [],
    previousCount: 0,
  },
  pendingFeedbacks: {
    count: 0,
    status: '',
    data: [],
    previousCount: 0,
  },
  overdueFeedbacks: {
    count: 0,
    status: '',
    data: [],
    previousCount: 0,
  },
  loading: false,
  error: '',
  order: {
    sortDir: 'asc',
    sortBy: null,
  },
  feedbackFormReceived: [],
  feedbackFormReceivedNew: {},
  loadingFeedbackFormReceived: false,
  loadingFeedbackFormReceivedComparison: false,
  feedbackBySubCategories: [],
  loadingFeedbackBySubCategories: false,
  fromDate: aprilOfCurrentYear,
  toDate: marchOfNextYear,
  timeFrame: transactionYear
}
// Actions
export const fetchFeedbacksAreaChart = createAsyncThunk(
  'dashboard/fetchFeedbacksByFeedbackTypeAreaChart',
  async (parms: FeedbackTypeParams = defParamsDashType, thunkAPI) => {
    try {
      const {
        feedbackTypeName,
        submittedDateFrom,
        submittedDateTo,
        type,
        locationId,
        areaId,
        departmentId,
      } = parms
      const respsone: FeedbackTypeResponse[] = await DashboardService.getFeedbackByFeedbackType(
        feedbackTypeName,
        submittedDateFrom,
        submittedDateTo,
        type,
        locationId,
        areaId,
        departmentId
      )
      return respsone
    } catch (error) {
      return thunkAPI.rejectWithValue(error)
    }
  }
)

export const fetchFeedbacksPiechart = createAsyncThunk(
  'dashboard/fetchFeedbacksByFeedbackTypePiechart',
  async (parms: FeedbackTypeParams = defParamsDashType, thunkAPI) => {
    try {
      const {
        feedbackTypeName,
        submittedDateFrom,
        submittedDateTo,
        type,
        locationId,
        areaId,
        departmentId,
      } = parms
      const respsone: FeedbackTypeResponse[] = await DashboardService.getFeedbackByFeedbackType(
        feedbackTypeName,
        submittedDateFrom,
        submittedDateTo,
        type,
        locationId,
        areaId,
        departmentId
      )
      return respsone
    } catch (error) {
      return thunkAPI.rejectWithValue(error)
    }
  }
)

export const fetchFeedbacksByStatus = createAsyncThunk(
  'dashboard/fetchFeedbacks',
  async (parms: params = defParamsDash, thunkAPI) => {
    try {
      const { status, submittedDateFrom, submittedDateTo, type, locationId, areaId, departmentId } =
        parms
      const respsone: FeedbackResponse[] = await DashboardService.getFeedbackByMultiStatus(
        status,
        submittedDateFrom,
        submittedDateTo,
        type,
        locationId,
        areaId,
        departmentId
      )
      return respsone
    } catch (error) {
      return thunkAPI.rejectWithValue(error)
    }
  }
)

export const fetchAllFeedbacks = createAsyncThunk(
  'dashboard/fetchAllFeedbacks',
  async (parms: params = defParamsDash, thunkAPI) => {
    try {
      const { submittedDateFrom, submittedDateTo } = parms
      const respsone: Feedback[] = await DashboardService.getFeedbackAllStatus(
        submittedDateFrom,
        submittedDateTo
      )
      return respsone
    } catch (error) {
      return thunkAPI.rejectWithValue(error)
    }
  }
)

let prevFormParams: FeedbackFormReceivedParams | null = null;

export const fetchFeedbackFormReceived = createAsyncThunk(
  'dashboard/feedbackFormReceived',
  async (params: FeedbackFormReceivedParams = defParamsDashType, thunkAPI) => {
    try {
      const { submittedDateFrom, submittedDateTo, type, locationId, areaId, departmentId } =
        params;
      const response: any[] = await DashboardService.getFeedbackFormReceived(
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



let prevSubParams: FeedbackBySubCategoriesParams | null = null;

export const fetchFeedbackBySubCategories = createAsyncThunk(
  'dashboard/fetchFeedbackBySubCategories',
  async (params: FeedbackBySubCategoriesParams = defParamsCategoryType, thunkAPI) => {
    try {
      const { submittedDateFrom, submittedDateTo, locationId, areaId, departmentId, feedbackTypes, feedbackSubCategories } =
        params;
      const response: any[] = await DashboardService.getFeedbackGroupBySubCategories(
        submittedDateFrom,
        submittedDateTo,
        locationId,
        areaId,
        departmentId,
        feedbackTypes,
        feedbackSubCategories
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
      const paramsChanged = !prevSubParams || JSON.stringify(currentParams) !== JSON.stringify(prevSubParams);

      // Update the previous params to the current params
      prevSubParams = currentParams;

      // Dispatch the action only if the params have changed
      return paramsChanged;
    },
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: initialState,
  reducers: {
    setDashboardStateClear: () => initialState,
    setSelectedLocationIds: (state, action) => {
      state.selectedLocationIds = action.payload
    },
    setSelectedAreaIds: (state, action) => {
      state.selectedAreaIds = action.payload
    },
    setSelectedDeptIds: (state, action) => {
      state.selectedDeptIds = action.payload
    },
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
    builder.addCase(fetchFeedbacksByStatus.fulfilled, (state, action) => {
      // if (action.meta.arg.status === statusCase.CaseActive) state.activeFeedbacks = action.payload
      // if (action.meta.arg.status === statusCase.Pending) state.pendingFeedbacks = action.payload
      // if (action.meta.arg.status === statusCase.Overdue) state.overdueFeedbacks = action.payload

      const pending: FeedbackResponse | undefined = action.payload.find(
        (x) => x.status === statusCase.Pending
      )
      pending ? (state.pendingFeedbacks = pending) : {}

      const active: FeedbackResponse | undefined = action.payload.find(
        (x) => x.status === statusCase.CaseActive
      )
      active ? (state.activeFeedbacks = active) : {}

      const overdue: FeedbackResponse | undefined = action.payload.find(
        (x) => x.status === statusCase.Overdue
      )
      overdue ? (state.overdueFeedbacks = overdue) : {}

      console.log('response: ', action.payload)
    })
    // fetchFeedbacksByFeedbackType Piechart
    builder.addCase(fetchFeedbacksPiechart.fulfilled, (state, action) => {
      state.feedbackPiechart = action.payload
      state.loading = false
    })
    builder.addCase(fetchFeedbacksPiechart.rejected, (state) => {
      state.loading = false
    })
    builder.addCase(fetchFeedbacksPiechart.pending, (state) => {
      state.loading = true
    })
    // fetchFeedbacksByFeedbackType Areachart
    builder.addCase(fetchFeedbacksAreaChart.fulfilled, (state, action) => {
      state.feedbackAreachart = action.payload
      state.loading = false
    })
    builder.addCase(fetchFeedbacksAreaChart.rejected, (state) => {
      state.loading = false
    })
    builder.addCase(fetchFeedbacksAreaChart.pending, (state) => {
      state.loading = true
    })
    // fetchFeedbackFormReceived
    builder.addCase(fetchFeedbackFormReceived.fulfilled, (state, action) => {
      state.feedbackFormReceived = action.payload
      state.loadingFeedbackFormReceived = false
    })
    builder.addCase(fetchFeedbackFormReceived.rejected, (state) => {
      state.loadingFeedbackFormReceived = false
    })
    builder.addCase(fetchFeedbackFormReceived.pending, (state) => {
      state.loadingFeedbackFormReceived = true
    })
    // fetchFeedbackBySubCategories
    builder.addCase(fetchFeedbackBySubCategories.fulfilled, (state, action) => {
      state.feedbackBySubCategories = action.payload
      state.loadingFeedbackBySubCategories = false
    })
    builder.addCase(fetchFeedbackBySubCategories.rejected, (state) => {
      state.loadingFeedbackBySubCategories = false
    })
    builder.addCase(fetchFeedbackBySubCategories.pending, (state) => {
      state.loadingFeedbackBySubCategories = true
    })
  },
})

export default dashboardSlice

export const {
  setDashboardStateClear,
  setSelectedLocationIds,
  setSelectedAreaIds,
  setSelectedDeptIds,
  setFromDate,
  setToDate,
  setTimeFrame
} = dashboardSlice.actions

// advance
export const dashboardActions = dashboardSlice.actions
