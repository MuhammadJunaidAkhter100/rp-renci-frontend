import { Box, Grid, Paper } from '@mui/material'
import CustomDatePicker2 from 'app/common/date-picker2'
import CustomSelect from 'app/common/select'
import { setFromDate, setTimeFrame, setToDate } from 'app/http/report/comparisonSlice'
import { useAppDispatch, useAppSelector } from 'app/redux/store'
import moment from 'moment'

import { timeFrameOptions } from './WithFeedbackReceivedChart'

interface IProps {
  reloadChartData: (date: {
    fromDate: string
    toDate: string
  }, type: string, selectedLocationIds: number[], selectedAreaIds: number[], selectedDeptIds: number[]) => void
}

const WithTimeFrame = (props: IProps ) => {
  const dispatch = useAppDispatch()
  const { fromDate, toDate, timeFrame } = useAppSelector((state) => state.comparison)
  const { type } = useAppSelector((state) => state.location)
  const { selectedLocationIds, selectedAreaIds, selectedDeptIds } = useAppSelector((state) => state.dashboard)

  const handleStartDateChange = (value: any) => {
    if (value === null) {
      dispatch(setFromDate(''))
    } else {
      dispatch(setFromDate(moment(value).startOf('day').local().format()))
    }
    props.reloadChartData({
      fromDate,
      toDate
    },type, selectedLocationIds, selectedAreaIds, selectedDeptIds);
  }
  const handleEndDateChange = (value: any) => {
    if (value === null) {
      dispatch(setToDate(''))
    } else {
      dispatch(setToDate(moment(value).endOf('day').local().format()))
    }
    props.reloadChartData({
      fromDate,
      toDate
    },type, selectedLocationIds, selectedAreaIds, selectedDeptIds);
  }
  const handleTimeFrameChange = (e: any) => {
    const frame = e.target.value
    dispatch(setTimeFrame(frame))
    const fromYear = Number(frame.slice(2, 4))
    const toYear = Number(frame.slice(5, 7))
    const fromDate = moment()
        .year(Number(`20${fromYear}`))
        .month('April')
        .startOf('month')
        .startOf('day')
        .local()
        .format()
    const toDate = moment()
        .year(Number(`20${toYear}`))
        .month('March')
        .endOf('month')
        .endOf('day')
        .local()
        .format()
    dispatch(setFromDate(fromDate))
    dispatch(setToDate(toDate))
    props.reloadChartData({
      fromDate,
      toDate
    },type, selectedLocationIds, selectedAreaIds, selectedDeptIds);
  }

  return (
      <Paper elevation={0} sx={{ mt: '30px', px: 2, py: 2 }}>
        <Grid container spacing={2}>
          <Grid item sm={12} md={4} lg={4} className='w-full'>
            <CustomSelect
                label={'Time Frame'}
                none={'false'}
                height={'h-10'}
                options={[...timeFrameOptions(), 'Custom Time Range']}
                value={timeFrame}
                handleChange={handleTimeFrameChange}
            />
          </Grid>
          <Grid item sm={12} md={4} lg={4} className='w-full'>
            <CustomDatePicker2
                label='Start Date'
                handleChange={handleStartDateChange}
                labelStyles={'pt-1'}
                date={fromDate}
                disabled={timeFrame.includes('FY')}
            />
          </Grid>
          <Grid item sm={12} md={4} lg={4} className='w-full'>
            <CustomDatePicker2
                label='End Date'
                handleChange={handleEndDateChange}
                labelStyles={'pt-1'}
                date={toDate}
                disabled={timeFrame.includes('FY')}
            />
          </Grid>
        </Grid>
      </Paper>
  )
}

export default WithTimeFrame
