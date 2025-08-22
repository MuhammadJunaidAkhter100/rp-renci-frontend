import { Box, Divider, Paper, Stack } from "@mui/material"
import { useClientSize } from "app/helpers/CommonFunction"
import { fetchFeedbackFormReceived } from "app/http/dashboard/dashboardSlice"
import { useAppDispatch, useAppSelector } from "app/redux/store"
import moment from "moment"
import { useEffect, useMemo, useRef } from "react"
import { CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts"

export const timeFrameOptions = ()=> {
  const options = []
  const baseYear = 22
  const currentYear = Number(moment().format('YY'))
  for(let i = baseYear; i <= currentYear; i++) {
    const opt = `FY${i}/${i + 1}`
    options.push(opt)
  }
  return options
}


const WithFeedbackReceivedChart = () => {
  const dispatch = useAppDispatch()
  const {
    feedbackFormReceived,
    loadingFeedbackFormReceived,
    selectedLocationIds,
    selectedAreaIds,
    selectedDeptIds,
    fromDate,
    toDate,
    timeFrame
  } = useAppSelector((state) => state.dashboard)

  useEffect(() => {
    dispatch(fetchFeedbackFormReceived({
      submittedDateFrom: fromDate,
      submittedDateTo: toDate,
      type: 'monthly',
      locationId: selectedLocationIds.toString(),
      areaId: selectedAreaIds.toString(),
      departmentId: selectedDeptIds.toString()
    }))
  }, [fromDate, toDate, selectedLocationIds, selectedAreaIds, selectedDeptIds])

  const withSubmittedDate = useMemo(() => {
    const dataPoint = feedbackFormReceived?.map((feedback) => ({
      feedback: feedback.count,
      submittedDate: moment(feedback.submitDateTime).format('MMM'),
    }))
    return dataPoint
  }, [feedbackFormReceived])

  const paperRef = useRef<any>(null)
  const size = useClientSize(paperRef, 270)

  return (
    <Paper elevation={0} sx={{mt: "30px", px: 2, py: 2}} >
      <Stack direction="row" gap={3} flexWrap="wrap" >
        <Box minWidth="240px" >
          <div className="text-[#3F4254] text-[18px] font-[600]" >
            Feedback received
          </div>
          {
            timeFrame.includes('FY') ?
            <div className="text-[#3F4254] text-[18px] font-[600]" >
              {timeFrame}
            </div>
            :
            <div className="text-[#3F4254] text-[18px] font-[600]" >
              {moment(fromDate).format('DD MMM YYYY')}
              {" to "}
              {moment(toDate).format('DD MMM YYYY')}
            </div>
            }
        </Box>
      </Stack>
      <Divider sx={{mt: 2}} />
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
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis dataKey="submittedDate" />
            <YAxis />
            <Tooltip />
            <Line
              isAnimationActive={false}
              dataKey="feedback"
              stroke="#121212"
              fill="#121212"
              activeDot={{ fill: '#3F99F7', stroke:'#fff', strokeWidth: 3, r: 11, className: "boxShadow" }}
              dot={{ fill: '#3F99F7', stroke:'#fff', strokeWidth: 2, r: 7, className: "boxShadow" }}
            />
          </LineChart>
        </Box>
      }
    </Paper>
  )
}

export default WithFeedbackReceivedChart