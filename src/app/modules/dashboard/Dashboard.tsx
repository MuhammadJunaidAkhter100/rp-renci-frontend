
import ModuleHeader from 'app/components/ModuleHeader'
import { MODULES } from 'app/constants/module-permission'
import { fetchFeedback, getFeedbackOverviewReportData } from 'app/http/feedbacks/feedBackSlice'
import { useAppDispatch, useAppSelector } from 'app/redux/store'
import { useEffect, useState } from 'react'

import FeedbackDetail from '../feedback/form/FeedbackDetail'
import FeedbackFormModal from '../feedback/form/FeedbackFormModal'
import MoreFilterFormModal from '../feedback/form/MoreFilterFormModal'
import RecentActivityFormModal from '../feedback/form/RecentActivityFormModal'
import ShareFeedbackFormModal from '../feedback/form/ShareFeedbackFormModal'
import TagAssignFeedbackFormModal from '../feedback/form/TagAssignFeedbackFormModal'
import FeedbackTable from '../feedback/table/FeedbackTable'
import WithLocationDropdown from './hooks/WithLocationDropdown'
import WithFeedbackReceivedChart from './hooks/WithFeedbackReceivedChart'
import WithReportByCategory from './hooks/WithReportByCategory'
import WithReportBySubCategory from './hooks/WithReportBySubCategory'
import { Box } from '@mui/material'
import WithTimeFrame from './hooks/WithTimeFrame'
import moment from 'moment'
import { ReportTypes } from '../../constants/report'
import { fetchFeedbackBySubCategories } from '../../http/dashboard/dashboardSlice'


type RedirectLocationState = {
  has: string
  key: string
  pathname: string
  search: string
}

const Dashboard = () => {
  const dispatch = useAppDispatch()
  const {
    activeFeedBackForm,
    activeFilterForm,
    activeTagAssignFeedBackForm,
    activeShareFeedBackForm,
    activeFeedBackDetail,
    activeFeedBackActivity,
  } = useAppSelector((state) => state.feedback)

  const {
    selectedLocationIds,
    selectedAreaIds,
    selectedDeptIds,
    fromDate,
    toDate,
  } = useAppSelector((state) => state.dashboard)

  const { permissions } = useAppSelector((state) => state.user.currentUser?.userInfo.role!)
  const canViewFeedbackTbl = Boolean(permissions.find(
    (a) => a.code === MODULES.DashboardViewFeedbackFunc.code
  ))

  const currentUser = useAppSelector((state) => state.user.currentUser)
  const [feedbackTypes, setFeedbackTypes] = useState(ReportTypes)
  const [category, setCategory] = useState<any>([])

  useEffect(() => {
    if(canViewFeedbackTbl) {
      dispatch(fetchFeedback())
    }
  }, [canViewFeedbackTbl])

  useEffect(()=> {
    dispatch(
      getFeedbackOverviewReportData({
        feedbackTypeName: feedbackTypes.length === 0 ? undefined : feedbackTypes,
        submittedDateFrom: fromDate,
        submittedDateTo: moment(toDate).local().format(),
        type: 'monthly',
        locationIds: selectedLocationIds.toString(),
        areaIds: selectedAreaIds.toString(),
        departmentIds: selectedDeptIds.toString()
      })
    )
  },[ fromDate, toDate,feedbackTypes.length, selectedLocationIds.length, selectedAreaIds.length, selectedDeptIds.length])

  useEffect(() => {
    dispatch(
      fetchFeedbackBySubCategories({
        submittedDateFrom: fromDate,
        submittedDateTo: moment(toDate).local().format(),
        locationId: selectedLocationIds.toString(),
        areaId: selectedAreaIds.toString(),
        departmentId: selectedDeptIds.toString(),
        feedbackTypes: feedbackTypes.toString(),
        feedbackSubCategories: category.toString()
      })
    )
  }, [ fromDate, toDate, selectedLocationIds.length, selectedAreaIds.length, selectedDeptIds.length, feedbackTypes.length, category.length])

  return (
    <div className='max-w-[1120px] w-full mx-auto'>
      <ModuleHeader header='Dashboard' subHeader={`  | ${currentUser?.userInfo.role?.name}`} />
      <WithLocationDropdown />
      <Box>
        <WithTimeFrame />
      </Box>
      {/* <Box>
        <WithSimpleAreaChart />
      </Box> */}
      <WithFeedbackReceivedChart />
      <WithReportByCategory feedbackTypes={feedbackTypes} setFeedbackTypes={setFeedbackTypes} />
      <WithReportBySubCategory category={category} setCategory={setCategory} />
      {/* <Grid container spacing={5} className='mt-1 mb-1'>
        <Grid item xs={12} sm={7.8}>
          <WithMultipleAreaChart />
        </Grid>
        <Grid item xs={12} sm={4.2}>
          <WithFeedbackSection />
        </Grid>
      </Grid> */}

      {canViewFeedbackTbl && (
        <div className='mt-8'>
          <ModuleHeader header='Latest Feedback' />
          <FeedbackTable title='Feedback Overview' forDashboard hideSorting hideCheckbox />
          {/* Form */}
          {activeFeedBackForm && <FeedbackFormModal />}
          {/* Filter */}
          {activeFilterForm && <MoreFilterFormModal title='Feedback Overview' />}
          {/* Assign */}
          {activeTagAssignFeedBackForm && <TagAssignFeedbackFormModal />}
          {/* Share */}
          {activeShareFeedBackForm && <ShareFeedbackFormModal />}
          {/* Activity */}
          {activeFeedBackActivity && <RecentActivityFormModal />}
          {/* Feedback Detail */}
          {activeFeedBackDetail && <FeedbackDetail />}
        </div>
      )}
    </div>
  )
}

export default Dashboard
