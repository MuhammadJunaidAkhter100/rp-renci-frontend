import { Box, Divider, Paper, Stack } from '@mui/material'
import { useClientSize } from 'app/helpers/CommonFunction'
import { useAppSelector } from 'app/redux/store'
import moment from 'moment'
import { useMemo, useRef } from 'react'
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'

export const timeFrameOptions = () => {
  const options = []
  const baseYear = 22
  const currentYear = Number(moment().format('YY'))
  for (let i = baseYear; i <= currentYear; i++) {
    const opt = `FY${i}/${i + 1}`
    options.push(opt)
  }
  return options
}

const WithFeedbackReceivedChart = () => {
  const {
    selectedLocationIds,
    selectedAreaIds,
    selectedDeptIds,
  } = useAppSelector((state) => state.dashboard)
  const { fromDate, toDate, timeFrame, feedbackFormReceivedNew } = useAppSelector((state) => state.comparison)
  const {
    dataTable: dataTableLocation,
    type,
    areaList,
    departmentList,
  } = useAppSelector((state) => state.location)

  const withSubmittedDate = useMemo(() => {
    const mergedResult: any = {}
    Object.entries(feedbackFormReceivedNew).forEach(([key, array]) => {
      if (array)
        array.forEach((item: { submitDateTime: string; count: number }) => {
          const { submitDateTime, count } = item
          let feedbackFor = ''
          switch (type) {
            case 'location':
              feedbackFor =
                dataTableLocation.find((item) => item.id.toString() === key.toString())?.name ||
                key.toString()
              break
            case 'area':
              feedbackFor =
                areaList.find((item) => item.id.toString() === key.toString())?.label ||
                key.toString()
              break
            case 'department':
              feedbackFor =
                departmentList.find((item) => item.id.toString() === key.toString())?.label ||
                key.toString()
              break
          }
          if (!mergedResult[submitDateTime]) {
            mergedResult[submitDateTime] = { submittedDate: moment(submitDateTime).format('MMM') }
            mergedResult[submitDateTime][feedbackFor] = count
          }
          mergedResult[submitDateTime][feedbackFor] = item.count
        })
    })
    return Object.values(mergedResult)
  }, [feedbackFormReceivedNew])

  const paperRef = useRef<any>(null)
  const size = useClientSize(paperRef, 270)
  const renderLines = () => {
    let selectedFeedBack: any[] = []
    switch (type) {
      case 'location':
        selectedFeedBack = dataTableLocation.filter((item) => selectedLocationIds.includes(item.id))
        break
      case 'area':
        selectedFeedBack = areaList.filter((item) => selectedAreaIds.includes(item.id))
        break
      case 'department':
        selectedFeedBack = departmentList.filter((item) => selectedDeptIds.includes(item.id))
        break
    }
    const colors = [
      '#121212',
      '#8884d8',
      '#ff7f0e',
      '#2ca02c',
      '#9467bd',
      '#8c564b',
      '#FF5733',
      '#A569BD',
      '#3498DB',
      '#F1C40F',
      '#E74C3C',
      '#27AE60',
      '#9B59B6',
      '#2980B9',
      '#D35400',
      '#1ABC9C',
      '#8E44AD',
      '#2ECC71',
      '#E67E22',
      '#16A085',
      '#F39C12',
      '#2C3E50',
      '#C0392B',
      '#7F8C8D',
      '#D35400',
      '#34495E',
      '#E74C3C',
      '#3498DB',
      '#F1C40F',
      '#27AE60',
      '#9B59B6',
      '#2980B9',
      '#FF5733',
      '#A569BD',
      '#1ABC9C',
      '#8E44AD',
      '#2ECC71',
      '#E67E22',
      '#16A085',
      '#F39C12',
      '#2C3E50',
      '#C0392B',
      '#7F8C8D',
      '#D35400',
      '#34495E',
      '#E74C3C',
      '#3498DB',
      '#F1C40F',
    ]
    return selectedFeedBack.map((location, index) => {
      return (
        <Line
          key={index}
          isAnimationActive={false}
          dataKey={location.name || location.label || ''}
          stroke={colors[index]}
          fill='#121212'
          activeDot={{
            fill: '#3F99F7',
            stroke: '#fff',
            strokeWidth: 3,
            r: 11,
            className: 'boxShadow',
          }}
          dot={{ fill: '#3F99F7', stroke: '#fff', strokeWidth: 2, r: 7, className: 'boxShadow' }}
        />
      )
    })
  }

  return (
    <Paper elevation={0} sx={{ mt: '30px', px: 2, py: 2 }}>
      <Stack direction='row' gap={3} flexWrap='wrap'>
        <Box minWidth='240px'>
          <div className='text-[#3F4254] text-[18px] font-[600]'>Feedback received</div>
          {timeFrame.includes('FY') ? (
            <div className='text-[#3F4254] text-[18px] font-[600]'>{timeFrame}</div>
          ) : (
            <div className='text-[#3F4254] text-[18px] font-[600]'>
              {moment(fromDate).format('DD MMM YYYY')}
              {' to '}
              {moment(toDate).format('DD MMM YYYY')}
            </div>
          )}
        </Box>
      </Stack>
      <Divider sx={{ mt: 2 }} />
      {
        <Box ref={paperRef} pt={3} pr={2}>
          <LineChart
            {...size}
            data={withSubmittedDate}
            margin={{
              top: 10,
              right: 30,
              left: 0,
              bottom: 0,
            }}
          >
            <CartesianGrid vertical={false} strokeDasharray='3 3' />
            <XAxis dataKey='submittedDate' />
            <YAxis />
            <Tooltip />
            {renderLines()}
          </LineChart>
        </Box>
      }
    </Paper>
  )
}

export default WithFeedbackReceivedChart
