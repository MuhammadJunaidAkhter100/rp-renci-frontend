import { Box, Divider, Grid, Paper, Stack, Typography } from "@mui/material"
import CustomDatePicker2 from "app/common/date-picker2"
import CustomSelect from "app/common/select"
import { getFeedbackOverviewReportData } from "app/http/feedbacks/feedBackSlice"
import { useAppDispatch, useAppSelector } from "app/redux/store"
import moment from "moment"
import { useCallback, useEffect, useState } from "react"
import DashboardConst from "../constants/dashboard.const"
import { ReportTypes } from "app/constants/report"
import CategoryChart from "../components/category-chart/CategoryChart"
import FeedbackLabel from "app/components/FeedbackLabel"
import { colors } from "../components/multiple-area-chart/MultipleAreaChart"
import { timeFrameOptions } from "./WithFeedbackReceivedChart"
import { getPercent } from "app/helpers/CommonFunction"

const getFeedbackSum = (api: any, type: string) => {
  const item = api.data
    .find((item: any) => item.feedbackType === type)

  let count = 0
  if(item?.count) {
    count += item?.count
  }
  if(item?.overTATCount)
    count += item?.overTATCount
  else if(item?.overTATcount)
    count += item?.overTATcount
  return count
}
const getTATSum = (api: any) => {
  let count = 0
  api.data.forEach((item: any) => {

    if(item.overTATCount) {
      count += item.overTATCount
    }
    else if(item.overTATcount) {
      count += item.overTATcount
    }
  });
  return count
}
const getWithinTATSum = (api: any) => {
  const sum = api.data
    .map((item: any) => item.count)
    .reduce((partialSum: any, a: any) => partialSum + a, 0)
    .toString()
  return sum === "NaN" ? 0 : sum
}

interface Props {
  setFeedbackTypes: (e: string[]) => void;
  feedbackTypes: string[]
}
const WithReportByCategory = (props: Props) => {
  const { feedbackReportOverviewData, feedbackReportOverviewLoading, feedbackTypeList } = useAppSelector((state) => state.feedback)
  const {
    fromDate,
    toDate,
    timeFrame
  } = useAppSelector((state) => state.dashboard)

  const [chartData, setChartData] = useState([])

  useEffect(() => {
    if (!feedbackReportOverviewData?.dates) return
    const areaChartDataArr: any = []
    feedbackReportOverviewData?.dates?.forEach((api: any) => {
      const totalReceived = Number(getWithinTATSum(api)) + Number(getTATSum(api))
      const areaChartData: any = {
        submittedDate: moment(api.submitDateTime).format('MMM'),
        "Appeals/MP letters": getFeedbackSum(api, DashboardConst.APPEAL.backendCode),
        // "Appreciations": getFeedbackSum(api, DashboardConst.APPRECIATION.backendCode),
        "Complaints": getFeedbackSum(api, DashboardConst.COMPLAINT.backendCode),
        "Compliments": getFeedbackSum(api, DashboardConst.COMPLIMENT.backendCode),
        "Suggestions": getFeedbackSum(api, DashboardConst.SUGGESTION.backendCode),
        withinTAT: getWithinTATSum(api),
        withinTATPercent: `${getPercent(getWithinTATSum(api), totalReceived)}%`,
        exceededTAT: getTATSum(api),
        exceededTATPercent: `${getPercent(getTATSum(api), totalReceived)}%`,
        received: totalReceived
      }
      areaChartDataArr.push(areaChartData)
    })
    setChartData(areaChartDataArr)
  }, [feedbackReportOverviewData])

  const feedbackChangeHandler = (value: any) => {
    const newArr = [...props.feedbackTypes]
    const index = newArr.indexOf(value)
    if (index === -1) {
      newArr.push(value)
    } else {
      newArr.splice(index, 1)
    }
    props.setFeedbackTypes(newArr)
  }

  return (
    <Paper elevation={0} sx={{mt: "30px", px: 2, py: 2}} >
      <Stack direction="row" gap={3} flexWrap="wrap" >
        <Box minWidth="240px" >
          <div className="text-[#3F4254] text-[18px] font-[600]" >
            Report period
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
      <Box>
      {
        <Box className="w-full pt-5">
          <Grid container spacing={2}>
            <Grid item xs={12} md={9} lg={9}>
              <Box mt={3}>
                <CategoryChart data={chartData} selectedTypes={props.feedbackTypes} />
              </Box>
            </Grid>
            <Grid item xs={12} md={3} lg={3}>
              <Box>
                <Box className="rounded-lg bg-[#F3F6F9] w-full p-[2px]">
                {feedbackTypeList && (
                  <Box sx={{ backgroundColor: '#F3F6F9', width: '100%', padding: '15px' }}>
                    {feedbackTypeList?.map((item: any, index: number) => {
                      return (
                        <FeedbackLabel
                          key={index+ 'fdf'}
                          color={colors[index]}
                          label={item.name}
                          selected={props.feedbackTypes.includes(item.name)}
                          onClick={() => feedbackChangeHandler(item.name)}
                        />
                      )
                    })}
                  </Box>
                )}
                </Box>
                <Box className="rounded-lg bg-[#F3F6F9] w-full p-[15px] mt-5">
                  <Stack direction="row" alignItems="center" justifyContent="space-between" className="mb-5">
                    <Typography>Total number of feedback received </Typography>
                    <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                      {feedbackReportOverviewData?.summary?.total}
                    </Box>
                  </Stack>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" className="mb-5">
                    <Typography>Average number of feedback received per month </Typography>
                    <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                      {Math.floor(feedbackReportOverviewData?.summary?.average)}
                    </Box>
                  </Stack>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" className="mb-5">
                    <Typography>Total number of feedback closed which exceeded TAT (Turn Around Time) </Typography>
                    <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                      {feedbackReportOverviewData?.summary?.totalOverTAT}
                    </Box>
                  </Stack>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography>Total number of feedback closed within TAT (Turn Around Time) </Typography>
                    <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                      {feedbackReportOverviewData?.summary?.totalWithinTAT}
                    </Box>
                  </Stack>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" className="mb-5">
                    <Typography>Ratio of total number of compliments to complaints received </Typography>
                    <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                      {feedbackReportOverviewData?.summary?.complimentsToComplaints}
                    </Box>
                  </Stack>
                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Typography>Range of total number of feedback received per month </Typography>
                    <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                      {feedbackReportOverviewData?.summary?.totalMinPerMonth}-{feedbackReportOverviewData?.summary?.totalMaxPerMonth}
                    </Box>
                  </Stack>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Box>
            }
      </Box>
    </Paper>
  )
}

export default WithReportByCategory
