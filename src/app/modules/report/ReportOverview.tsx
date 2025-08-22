import { Box, Grid, Typography } from "@mui/material"
import { Stack } from "@mui/system"
import CustomDatePicker2 from "app/common/date-picker2"
import CustomSelect from "app/common/select"
import Loading from "app/components/Loading"
import ModuleHeader from "app/components/ModuleHeader"
import { DAILY, MONTHLY, ReportTypes, ReportTypesColor, TimeFrames, WEEKLY, YEARLY } from "app/constants/report"
import { getFeedbackOverviewReportData } from "app/http/feedbacks/feedBackSlice"
import {  fetchLocations } from "app/http/locations/locationSlice"
import { useAppDispatch, useAppSelector } from "app/redux/store"
import moment from "moment"
import { createRef, useCallback, useEffect, useState } from "react"
import { BsFillCircleFill } from "react-icons/bs"
import DashboardConst from "../dashboard/constants/dashboard.const"
import OverviewChart from "./overview/OverviewChart"
import { useScreenshot, createFileName } from "use-react-screenshot";
import jsPDF from "jspdf";
import { LoadingButton } from "@mui/lab"
import DownloadPercentPopup from "app/common/DownloadPercentPopup"
import CustomMultipleSelect4, { DropdownOptions } from "app/common/MultipleSelect4"
import CustomMultipleSelect2 from "app/common/MultipleSelect2"
import { fetchUserById } from "app/http/users/userSlice"
import { defLocationDetailsApi } from "../dashboard/model/feedback.model"
import useLocationDetails from "../dashboard/hooks/useLocationDetails"
import { getPercent } from "app/helpers/CommonFunction"
import CategoryChart from "../dashboard/components/category-chart/CategoryChart"

export const ReportFormat = ['jpg', 'pdf']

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

const ReportOverview = () => {
  // end of day + 1 is done in handleEndDateChange
  const startOfDay = moment().subtract(6, 'd').startOf('day').local().format()
  const toDay = moment().endOf('day').local().format()
  const startOfWeek = moment().startOf('week').subtract(6, 'w').add(1, 'd').local().format()
  const startOfMonth = moment().startOf('year').local().format()
  const startOfYear = moment().startOf('year').subtract(2, 'y').local().format()

  const [reportTypes, setReportTypes] = useState<Array<string>>([])
  const [selectedLocationIds, setSelectedLocationIds] = useState<number[]>([])
  const [selectedAreaIds, setSelectedAreaIds] = useState<number[]>([])
  const [selectedDepIds, setSelectedDepIds] = useState<number[]>([])
  const { dataTable: dataTableLocation } = useAppSelector((state) => state.location)
  const [submittedFromDate, setSubmittedFromDate] = useState(startOfMonth)
  const [submittedToDate, setSubmittedToDate] = useState(toDay)
  const [timeFrame, setTimeFrame] = useState('monthly')
  const [chartData, setChartData] = useState([])
  const [reportFormat, setReportFormat] = useState('jpg')
  const [downloading, setDownloading] = useState(false)
  const [downloadProgress, setDownloadProgress] = useState<any>(null)

  const locationDetailIds = useAppSelector((state) => state.user.locationDetailIds)
  const userId = useAppSelector((state) => state.user.currentUser?.userInfo.id)

  // current options to display
  const [locationDropdown, setLocationDropdown] = useState<DropdownOptions[]>([])
  const [areaDropdown, setAreaDropdown] = useState<DropdownOptions[]>([])
  const [deptDropdown, setDeptDropdown] = useState<DropdownOptions[]>([])

  const [locationPlaceholder, setLocationPlaceholder] = useState(DashboardConst.LOCATION_DEFAULT)
  const [areaPlaceholder, setAreaPlaceholder] = useState(DashboardConst.LOCATION_FIRST)
  const [deptPlaceholder, setDeptPlaceholder] = useState(DashboardConst.LOCATION_FIRST)

  // last saved selected option
  const [selectedLoc, setSelectedLoc] = useState<number[]>([])

  // APIs
  const initFetchUserLocation = useCallback(async () => {
    await dispatch(fetchUserById(userId))
  }, [userId])

  const initLocation = useCallback(async () => {
    await dispatch(fetchLocations(defLocationDetailsApi))
  }, [])

  // Step1: Fetch list of locations allowed by user
  useEffect(() => {
    initLocation()
  }, [])

  useEffect(() => {
    initFetchUserLocation()
  }, [userId])

  // UI: Location dropdown option
  useEffect(() => {
    if (!locationDetailIds || !dataTableLocation) return
    const temp: DropdownOptions[] = []

    if (locationDetailIds.length) {
      locationDetailIds.forEach((location) => {
        temp.push({
          id: location.locationId,
          label: location.locationName,
        })
      })
    } else {
      dataTableLocation.forEach((location) => {
        temp.push({
          id: location.id,
          label: location.name,
        })
      })
    }
    setLocationDropdown(temp)
  }, [locationDetailIds, dataTableLocation])

  // UI: Area dropdown option
  const handleLocationChange = async (ids: any[]) => {
    // console.log('handleLocationChange: ', ids)
    setSelectedLocationIds(ids)
    setSelectedLoc(ids)

    if (ids.length === 0) {
      // reset selection
      setAreaPlaceholder(DashboardConst.LOCATION_FIRST)
      setAreaDropdown([])
      setDeptPlaceholder(DashboardConst.AREA_FIRST)
      setDeptDropdown([])
      return
    }

    if (ids.length > 0) {
      setAreaPlaceholder(DashboardConst.AREA_DEFAULT)
      setDeptPlaceholder(DashboardConst.AREA_FIRST)
      // set area dropdown
      const temp: DropdownOptions[] = await useLocationDetails.getAreas(locationDetailIds, ids)
      // console.log('set area dropdown: ', temp)
      setAreaDropdown(temp)
      return
    }
  }

  // on Area change
  const handleAreaChange = async (ids: any[]) => {
    // console.log('handleAreaChange: ', ids)
    setSelectedAreaIds(ids)

    if (ids.length === 0) {
      setDeptPlaceholder(DashboardConst.AREA_FIRST)
      setDeptDropdown([])
      return
    }

    if (ids.length > 0) {
      setDeptPlaceholder(DashboardConst.DEPT_DEFAULT)
      // set dept dropdown
      const temp: DropdownOptions[] = await useLocationDetails.getDepts(
        locationDetailIds,
        selectedLoc,
        ids
      )
      setDeptDropdown(temp)
      return
    }
  }

  // on Department change
  const handleDeptChange = (ids: any[]) => {
    // console.log('handleDeptChange: ', ids)
    setSelectedDepIds(ids)
  }

  const dispatch = useAppDispatch()

  const handleReportTypeChange = (e: any, options: any) => {
    const value = e.target.value
    // console.log(value)
    if (value[value.length - 1] === 'ALL') {
      setReportTypes(
        reportTypes.length === options.length ? [] : options.map((item: any) => item.id)
      )
      return
    }
    setReportTypes(typeof value === 'string' ? value.split(',') : value)
  }
  const handleTimeFrameChange = (e: any) => {
    switch (e.target.value) {
      case DAILY:
        // console.log('on Daily')
        setSubmittedFromDate(startOfDay)
        setSubmittedToDate(toDay)
        break
      case WEEKLY:
        // console.log('on weekly')
        setSubmittedFromDate(startOfWeek)
        setSubmittedToDate(toDay)
        break
      case MONTHLY:
        // console.log('on monthly')
        setSubmittedFromDate(startOfMonth)
        setSubmittedToDate(toDay)
        break
      case YEARLY:
        // console.log('on yearly')
        setSubmittedFromDate(startOfYear)
        setSubmittedToDate(toDay)
        break
    }
    setTimeFrame(e.target.value)
  }
  const handleStartDateChange = (value: any) => {
    // console.log(`handleStartDateChange => ${value}`)
    if (value === null) {
      // setFromDate('')
      setSubmittedFromDate('')
    } else {
      // setFromDate(moment(value).format('DD MMM YYYY'))
      setSubmittedFromDate(moment(value).startOf('day').local().format())
    }
  }
  const handleEndDateChange = (value: any) => {
    // console.log(`handleEndDateChange => ${value}`)
    if (value === null) {
      // setToDate('')
      setSubmittedToDate('')
    } else {
      // setToDate(` to ${moment(value).format('DD MMM YYYY')}`)
      setSubmittedToDate(moment(value).endOf('day').local().format())
    }
  }

  const { feedbackReportOverviewData, feedbackReportOverviewLoading } = useAppSelector((state) => state.feedback)

  useEffect(()=> {
    dispatch(
      getFeedbackOverviewReportData({
        feedbackTypeName: reportTypes.length === 0 ? undefined : reportTypes,
        submittedDateFrom: submittedFromDate,
        submittedDateTo: moment(submittedToDate).local().format(),
        type: timeFrame,
        locationIds: selectedLocationIds.toString(),
        areaIds: selectedAreaIds.toString(),
        departmentIds: selectedDepIds.toString()
      })
    )
  },[reportTypes, submittedFromDate, submittedToDate, timeFrame, selectedLocationIds, selectedAreaIds, selectedDepIds])

  useEffect(() => {
    if (!feedbackReportOverviewData?.dates) return
    const areaChartDataArr: any = []
    feedbackReportOverviewData?.dates?.forEach((api: any) => {
      const totalReceived = Number(getWithinTATSum(api)) + Number(getTATSum(api))
      const areaChartData: any = {
        submittedDate: moment(api.submitDateTime).format(timeFrame === YEARLY ? "YYYY" : timeFrame === MONTHLY ? 'MMM' :  "D MMM"),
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

  const ref = createRef();

  const [image, takeScreenShot] = useScreenshot({
    type: "image/jpeg",
    quality: 1.0
  });

  const download = (image: any, { name = `Report-Overall-${moment(submittedFromDate).format('DDMMYYYY')}-${moment(submittedToDate).format('DDMMYYYY')}`} = {}) => {
    if(reportFormat === 'jpg') {
      const a = document.createElement("a");
      a.href = image;
      a.download = createFileName('jpg', name);
      a.click();
    }
    else {
      const pdf = new jsPDF();
      pdf.addImage(image, 'jpg', 5, 0, 200, 0)
      pdf.save(`${name}.pdf`);
    }
    setDownloadProgress(100)
    setTimeout(()=> {
      setDownloading(false)
    }, 500)
  };

  const downloadScreenshot = () => {
    setDownloading(true)
    setDownloadProgress(0)
    const el: any = document.getElementById("report_hide")
    const el2: any = document.getElementById("report_unhide")
    const el3: any = document.getElementById("report_unhide1")
    const el4: any = document.getElementById("report_unhide2")
    el.style.display= "block";
    el2.style.display= "none";
    el3.style.display= "none";
    el4.style.display= "none";
    takeScreenShot(ref.current).then(download)
    el.style.display= "none";
    el2.style.display= "block";
    el3.style.display= "block";
    el4.style.display= "block";
  };


  return(
    <Box className='max-w-[1120px] w-full mx-auto md:pt-10'>
      <ModuleHeader header='Reports' />
      <Box>
        <Box className='flex justify-center md:justify-between items-center bg-white px-6 py-8 rounded-xl flex-wrap'>
          <Grid container spacing={2}>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <CustomMultipleSelect2
                value={reportTypes}
                placeholderText={'Report Type'}
                label='Report Type'
                handleChange={handleReportTypeChange}
                enableAllSelect
                options={ReportTypes.map((label) => ({
                  id: label,
                  label,
                }))}
              />
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <CustomMultipleSelect4
                label='Location'
                handleChange={handleLocationChange}
                placeholderText={locationPlaceholder}
                enableAllSelect
                multiple={true}
                options={locationDropdown}
              />
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <CustomMultipleSelect4
                label='Area'
                handleChange={handleAreaChange}
                placeholderText={areaPlaceholder}
                enableAllSelect
                multiple={true}
                options={areaDropdown}
              />
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <CustomMultipleSelect4
                label='Department'
                placeholderText={deptPlaceholder}
                handleChange={handleDeptChange}
                enableAllSelect
                multiple={true}
                options={deptDropdown}
              />
            </Grid>
          </Grid>
        </Box>

        <Box ref={ref}>
          <Box className='flex justify-center md:justify-between items-center bg-white px-6 py-8 rounded-xl flex-wrap mt-5'>
            <div style={{display: "none"}} id="report_hide">
              <div className="mb-3">
                <p className="font-bold text-[#3F4254]">Report Type:</p>
                <div className="px-5">
                  {reportTypes.length === 0 ?
                  <p>All</p>
                  :
                  reportTypes
                  .reduce((a, b) => a + ' ' + b + ',', '')
                  }
                </div>
              </div>
              <div className="mb-3">
                <p className="font-bold text-[#3F4254]">Location:</p>
                <div className="px-5">
                  {selectedLocationIds.length === 0 ?
                  <p>All</p>
                  :
                  selectedLocationIds.map((item: any, i: any)=> dataTableLocation?.find((f: any)=> f.id === item)?.name)
                  .reduce((a, b) => a + ' ' + b + ',', '')
                  }
                </div>
              </div>
              <div className="mb-3">
                <p className="font-bold text-[#3F4254]">Area:</p>
                <div className="px-5">
                  {selectedAreaIds.length === 0 ?
                  <p>All</p>
                  :
                  selectedAreaIds.map((item: any, i: any)=> areaDropdown?.find((f: any)=> f.id === item)?.label)
                  .reduce((a, b) => a + ' ' + b + ',', '')
                  }
                </div>
              </div>
              <div className="mb-3">
                <p className="font-bold text-[#3F4254]">Department:</p>
                <div className="px-5">
                  {selectedDepIds.length === 0 ?
                  <p>All</p>
                  :
                  selectedDepIds.map((item: any, i: any)=> deptDropdown?.find((f: any)=> f.id === item)?.label)
                  .reduce((a, b) => a + ' ' + b + ',', '')
                  }
                </div>
              </div>
              <div className="mb-3">
                <p className="font-bold text-[#3F4254]">Time Frame:</p>
                <div className="px-5">
                  <p>{timeFrame}</p>
                </div>
              </div>
            </div>
            <Box className="w-full pb-5 border-b">
              <Grid container spacing={2}>
                <Grid item sm={12} md={6} lg={3} className='w-full'>
                  <div className='flex flex-col text-[#3F4254] font-bold'>
                    <span>Report Period</span>
                    <span>
                      {moment(submittedFromDate).format('DD MMM YYYY')}
                      {" to "}
                      {moment(submittedToDate).format('DD MMM YYYY')}
                    </span>
                  </div>
                </Grid>
                <Grid item sm={12} md={6} lg={3} id="report_unhide" className='w-full'>
                  <CustomSelect
                    label={'Time Frame'}
                    none={'false'}
                    height={'h-10'}
                    options={TimeFrames}
                    value={timeFrame}
                    handleChange={handleTimeFrameChange}
                  />
                </Grid>
                <Grid item sm={12} md={6} lg={3} id="report_unhide1" className='w-full'>
                  <CustomDatePicker2
                    label='Start Date'
                    handleChange={handleStartDateChange}
                    labelStyles={'pt-1'}
                    date={submittedFromDate}
                  />
                </Grid>
                <Grid item sm={12} md={6} lg={3} id="report_unhide2" className='w-full'>
                  <CustomDatePicker2
                    label='End Date'
                    handleChange={handleEndDateChange}
                    labelStyles={'pt-1'}
                    date={submittedToDate}
                  />
                </Grid>
              </Grid>
            </Box>
            {
              feedbackReportOverviewLoading &&
              <Box className="w-full p-10 ">
                <Loading />
              </Box>
            }
            {
              feedbackReportOverviewData && !feedbackReportOverviewLoading &&
              <Box className="w-full pt-5">
                <Grid container spacing={2}>
                  <Grid item xs={12} md={9} lg={9}>
                    <CategoryChart data={chartData} selectedTypes={reportTypes} />
                  </Grid>
                  <Grid item xs={12} md={3} lg={3}>
                    <Box>
                      <Box className="rounded-lg bg-[#F3F6F9] w-full p-[15px]">
                        {
                          ReportTypes.map((item: any, index: number)=> {
                            return(
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  fontSize: '18px',
                                  fontWeight: 'bold',
                                  padding: '5px',
                                  cursor: 'pointer',
                                  my: '5px',
                                }}
                                key={index}
                              >
                                <BsFillCircleFill color={ReportTypesColor[item]} size={12} />
                                <Typography className="ml-3">{item}</Typography>
                              </Box>
                            )
                          })
                        }
                      </Box>
                      <Box className="rounded-lg bg-[#F3F6F9] w-full p-[15px] mt-5">
                        <Stack direction="row" alignItems="center" justifyContent="space-between" className="mb-5">
                          <Typography>Total feedback received </Typography>
                          <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                            {feedbackReportOverviewData?.summary?.total}
                          </Box>
                        </Stack>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" className="mb-5">
                          <Typography>Average number of feedback per month </Typography>
                          <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                            {Math.floor(feedbackReportOverviewData?.summary?.average)}
                          </Box>
                        </Stack>
                        <Stack direction="row" alignItems="center" justifyContent="space-between" className="mb-5">
                          <Typography>Total exceeded TAT </Typography>
                          <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                            {feedbackReportOverviewData?.summary?.totalOverTAT}
                          </Box>
                        </Stack>
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <Typography>Within TAT </Typography>
                          <Box className="min-w-[80px] h-[50px] bg-[#D9D9D9] rounded flex items-center justify-center ml-2">
                            {feedbackReportOverviewData?.summary?.totalWithinTAT}
                          </Box>
                        </Stack>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            }
          </Box>
        </Box>
      </Box>
      <Box className='mt-7 flex justify-end items-center border-t bg-white rounded-xl px-5 py-6'>
        <CustomSelect
          none={'false'}
          maxWidth={'w-[150px]'}
          itemStyles={'uppercase'}
          inputStyles={'uppercase'}
          options={ReportFormat}
          value={reportFormat}
          handleChange={()=> setReportFormat((prev) => prev === 'jpg' ? 'pdf' : 'jpg')}
        />
        <LoadingButton
          variant='contained'
          className='bg-[#2BA579] hover:bg-[#2BA579] focus:bg-[#2BA579] normal-case h-[42px] ml-5'
          onClick={downloadScreenshot}
          loading={downloading}
          loadingPosition='center'
          loadingIndicator={<span className="text-white">Downloading...</span>}
        >
          Download Report
        </LoadingButton>
        <DownloadPercentPopup
          open={downloading}
          onClose={() => setDownloadProgress(null)}
          progress={downloadProgress}
        />
      </Box>
    </Box>
  )
}

export default ReportOverview


