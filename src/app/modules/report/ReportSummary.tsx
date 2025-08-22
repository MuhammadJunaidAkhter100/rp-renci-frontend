import { LoadingButton } from '@mui/lab'
import { Box, Grid } from '@mui/material'
import CustomMultipleSelect2 from 'app/common/MultipleSelect2'
import CustomDatePicker2 from 'app/common/date-picker2'
import CustomSelect from 'app/common/select'
import ModuleHeader from 'app/components/ModuleHeader'
import { DAILY, MONTHLY, ReportFormat, TimeFrames, WEEKLY, YEARLY } from 'app/constants/report'
import {
  defParamsForm,
  fetchFeedbackForm,
  setOrder,
} from 'app/http/feedback-form/feedBackFormSlice'
import FeedbackService from 'app/http/feedbacks/feedBackService'
import { fetchLocations } from 'app/http/locations/locationSlice'
import { useAppDispatch, useAppSelector } from 'app/redux/store'
import FileSaver from 'file-saver'
import { useFormik } from 'formik'
import moment from 'moment'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'

import FormsTable from '../forms/components/FormsTable'
import { initValues, reportSummaryValidateSchema } from './model/ReportSummary.model'
import DownloadPercentPopup from 'app/common/DownloadPercentPopup'
import CustomMultipleSelect3, { DropdownOptions } from 'app/common/MultipleSelect3'
import DashboardConst from '../dashboard/constants/dashboard.const'
import { fetchUserById } from 'app/http/users/userSlice'
import { defLocationDetailsApi } from '../dashboard/model/feedback.model'
import useLocationDetails from '../dashboard/hooks/useLocationDetails'

const ReportSummary = () => {
  const startOfDaily = moment(new Date()).subtract(6, 'days').startOf('day').toDate()
  const endOfDaily = moment(new Date()).toDate()
  const startOfWeekly = moment(new Date()).startOf('month').toDate()
  const endOfWeekly = moment(new Date()).endOf('month').toDate()
  const startOfMonthly = moment(new Date()).startOf('year').toDate()
  const endOfMonthly = moment(new Date()).endOf('year').toDate()
  const startOfYearly = moment(new Date()).startOf('year').subtract(2, 'years').toDate()
  const endOfYearly = moment(new Date()).endOf('year').toDate()

  const [selectedLocationIds, setSelectedLocationIds] = useState<number[]>([])
  const [selectedAreaIds, setSelectedAreaIds] = useState<number[]>([])
  const { dataTable: dataTableLocation } = useAppSelector((state) => state.location)
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [reportFormat, setReportFormat] = useState('')

  const [feedbackType, setFeedbackType] = useState<any>([])
  const [category, setCategory] = useState<any>([])
  const [categoryOpt, setCategoryOpt] = useState<any>([])

  // initial value we set daily on UI
  const [timeFrame, setTimeFrame] = useState('')
  const [startDate, setStartDate] = useState<Date | ''>('')
  const [endDate, setEndDate] = useState<Date | ''>('')

  const dispatch = useAppDispatch()

  const [downloadProgress, setDownloadProgress] = useState<any>(null)
  const [progressOn, setProgressOn] = useState<boolean>(false)

  const locationDetailIds = useAppSelector((state) => state.user.locationDetailIds)
  const userId = useAppSelector((state) => state.user.currentUser?.userInfo.id)

  // current options to display
  const [locationDropdown, setLocationDropdown] = useState<DropdownOptions[]>([])
  const [areaDropdown, setAreaDropdown] = useState<DropdownOptions[]>([])

  const [locationPlaceholder, setLocationPlaceholder] = useState(DashboardConst.LOCATION_DEFAULT)
  const [areaPlaceholder, setAreaPlaceholder] = useState(DashboardConst.LOCATION_FIRST)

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
      return
    }

    if (ids.length > 0) {
      setAreaPlaceholder(DashboardConst.AREA_DEFAULT)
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
  }

  const {
    order,
    page,
    limit,
    selected: selectedFormIds,
  } = useAppSelector((state) => state.feedbackForm)

  const { feedbackTypeList, feedbackTypeLoading } = useAppSelector(
    (state) => state.feedback
  )

  const feedbackTypeOptions = useMemo(()=> {
    return feedbackTypeList?.map((item) => ({id: item.name, label: item.name}))
  }, [feedbackTypeList])

  useEffect(()=> {
    let tempArr: any = []
    const tempCategories = feedbackTypeList?.filter((item) => feedbackType.includes(item.name))
    for(let i =0; i < tempCategories.length; i++) {
      tempArr = tempArr.concat(tempCategories[i].subCategories)
    }
    const set: any = new Set(tempArr)
    setCategoryOpt([...set]?.map((a: any)=> ({id: a, label: a})))
  }, [feedbackType])

  useEffect(() => {
    dispatch(fetchFeedbackForm(defParamsForm))
    dispatch(
      fetchFeedbackForm({
        ...defParamsForm,
        page,
        limit,
        order,
      }) as any
    )
  }, [order, page, limit])

  // initial state
  useEffect(() => {

    setTimeFrame(DAILY)
    formik.setFieldValue('type', DAILY)

    setStartDate(startOfDaily)
    setFromDate(moment(startOfDaily).format('DD MMM YYYY'))

    setEndDate(endOfDaily)
    setToDate(` to ${moment(endOfDaily).format('DD MMM YYYY')}`)

    setReportFormat(ReportFormat[0])
  }, [])

  useEffect(() => {
    formik.setFieldValue('submittedDateFrom', moment(startDate).startOf('day').local().format())
  }, [startDate])

  useEffect(() => {
    formik.setFieldValue('submittedDateTo', moment(endDate).local().format())
  }, [endDate])

  useEffect(() => {
    formik.setFieldValue('type', DAILY)
  }, [timeFrame])

  useEffect(() => {
    formik.setFieldValue('type', timeFrame)
  }, [timeFrame])

  useEffect(() => {
    formik.setFieldValue('locationIds', selectedLocationIds)
  }, [selectedLocationIds])

  useEffect(() => {
    formik.setFieldValue('areaIds', selectedAreaIds)
  }, [selectedAreaIds])

  useEffect(() => {
    formik.setFieldValue('exportFormat', reportFormat)
  }, [reportFormat])

  // action
  const handleStartDateChange = (value: any) => {
    if (value === null) {
      setFromDate('')
    } else {
      setFromDate(moment(value).format('DD MMM YYYY'))
    }
    setStartDate(value)
  }
  const handleEndDateChange = (value: any) => {
    if (value === null) {
      setToDate('')
    } else {
      setToDate(` to ${moment(value).format('DD MMM YYYY')}`)
    }
    setEndDate(value)
  }

  // action
  const handleTimeFrameChange = (e: any) => {
    switch (e.target.value) {
      case DAILY:
        setStartDate(startOfDaily)
        setEndDate(endOfDaily)
        setFromDate(moment(startOfDaily).format('DD MMM YYYY'))
        setToDate(` to ${moment(endOfDaily).format('DD MMM YYYY')}`)
        break
      case WEEKLY:
        setStartDate(startOfWeekly)
        setEndDate(endOfWeekly)
        setFromDate(moment(startOfWeekly).format('DD MMM YYYY'))
        setToDate(` to ${moment(endOfWeekly).format('DD MMM YYYY')}`)
        break
      case MONTHLY:
        setStartDate(startOfMonthly)
        setEndDate(endOfMonthly)
        setFromDate(moment(startOfMonthly).format('DD MMM YYYY'))
        setToDate(` to ${moment(endOfMonthly).format('DD MMM YYYY')}`)
        break
      case YEARLY:
        setStartDate(startOfYearly)
        setEndDate(endOfYearly)
        setFromDate(moment(startOfYearly).format('DD MMM YYYY'))
        setToDate(` to ${moment(endOfYearly).format('DD MMM YYYY')}`)
        break
    }
    setTimeFrame(e.target.value)
  }

  const handleFeedbacktypeChange = (e: any, options: any) => {
    const value = e.target.value
    setCategory([])
    if (value[value.length - 1] === 'ALL') {
      setFeedbackType(feedbackType.length === options.length ? [] : options.map((item: any) => item.id))
      return
    }
    setFeedbackType(typeof value === 'string' ? value.split(',') : value)
  }
  const handleCategoryChange = (e: any, options: any) => {
    const value = e.target.value
    if (value[value.length - 1] === 'ALL') {
      setCategory(category.length === options.length ? [] : options.map((item: any) => item.id))
      return
    }
    setCategory(typeof value === 'string' ? value.split(',') : value)
  }

  useEffect(() => {
    formik.setFieldValue(
      'formIds',
      selectedFormIds.map((item) => item.feedbackFormCode)
    )
  }, [selectedFormIds])

  const handleReportFormatChange = (e: any) => {
    setReportFormat(e.target.value)
  }

  const onDownloadProgress = (progress: any) => {
    setDownloadProgress(progress)
    if(progress === 100) {
      setTimeout(() => {
        setProgressOn(false)
      }, 500)
    }
  }

  const formik = useFormik({
    initialValues: initValues,
    enableReinitialize: true,
    validationSchema: reportSummaryValidateSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setDownloadProgress(0)
      setProgressOn(true)
      try {
        const response = await FeedbackService.getFeedbackSummaryReportAxios({
          submittedDateFrom: values.submittedDateFrom,
          submittedDateTo: values.submittedDateTo,
          type: values.type,
          locationIds: values?.locationIds?.toString(),
          areaIds: values?.areaIds?.toString(),
          exportFormat: values.exportFormat,
          formIds: values.formIds,
          feedbackTypes: feedbackType.toString(),
          feedbackSubCategories: category.toString(),
          onDownloadProgress
        })

        const blob = new Blob([response.data], {
          type: response.headers['content-type'],
        })

        const filename =
          'Feedback Summary ' +
          moment(values.submittedDateFrom).format('DD-MM-yyyy') +
          ' to ' +
          moment(values.submittedDateTo).format('DD-MM-yyyy')

        if (values.exportFormat === ReportFormat[0]) {
          // Download as excel file
          const fileFullName = `${filename}.xlsx`
          FileSaver.saveAs(blob, fileFullName)
          toast.success('Success')
        } else if (values.exportFormat === ReportFormat[1]) {
          // Download as pdf file
          const fileFullName = `${filename}.pdf`
          FileSaver.saveAs(blob, fileFullName)
          toast.success('Success')
        }
      } catch (err: any) {
        toast.error(`Error ${err?.status}! ${err?.data?.message}`)
        setSubmitting(false)
      }
    },
  })

  return (
    <form noValidate autoComplete='off'>
      <Box className='max-w-[1120px] w-full mx-auto md:pt-10'>
        <ModuleHeader header='Reports' />
        <Box className='flex justify-center md:justify-between items-center bg-white px-6 py-8 rounded-xl flex-wrap'>
          <Grid container spacing={2}>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <div
                onBlur={() => {
                  formik.setTouched({ ...formik.touched, locationIds: true })
                }}
              >
                <CustomMultipleSelect3
                  label='Location'
                  handleChange={handleLocationChange}
                  placeholderText={locationPlaceholder}
                  enableAllSelect
                  multiple={true}
                  options={locationDropdown}
                />
                {formik.touched.locationIds && formik.errors.locationIds && (
                  <div className='text-red-600 text-sm align-text-bottom absolute ml-2'>
                    <span role='alert'>{formik.errors.locationIds}</span>
                  </div>
                )}
              </div>
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <div
                onBlur={() => {
                  formik.setTouched({ ...formik.touched, areaIds: true })
                }}
              >
                <CustomMultipleSelect3
                  label='Area'
                  handleChange={handleAreaChange}
                  placeholderText={areaPlaceholder}
                  enableAllSelect
                  multiple={true}
                  options={areaDropdown}
                />
                {formik.touched.areaIds && formik.errors.areaIds && (
                  <div className='text-red-600 text-sm align-text-bottom absolute ml-2'>
                    <span role='alert'>{formik.errors.areaIds}</span>
                  </div>
                )}
              </div>
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <CustomMultipleSelect2
                value={feedbackType}
                placeholderText={'By Feedback Type'}
                label='By Feedback Type'
                handleChange={handleFeedbacktypeChange}
                enableAllSelect
                options={feedbackTypeOptions}
              />
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <CustomMultipleSelect2
                value={category}
                placeholderText={'By Category'}
                label='By Category'
                handleChange={handleCategoryChange}
                enableAllSelect
                options={categoryOpt}
              />
            </Grid>
          </Grid>
        </Box>
        <Box
          className='flex justify-center md:justify-between items-center
         bg-white   rounded-xl py-8 flex-wrap mt-5'
        >
          {/* header section */}
          <Grid container spacing={2} className='px-6'>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <div className='flex flex-col text-[#3F4254] font-bold'>
                <span>Report Period</span>
                <span>
                  {fromDate}
                  {toDate}
                </span>
              </div>
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <div
                onBlur={() => {
                  formik.setTouched({ ...formik.touched, type: true })
                }}
              >
                <CustomSelect
                  label={'Group By'}
                  none={'false'}
                  height={'h-10'}
                  value={timeFrame}
                  options={TimeFrames}
                  handleChange={handleTimeFrameChange}
                />
                {formik.touched.type && formik.errors.type && (
                  <div className='text-red-600 text-sm align-text-bottom absolute ml-2'>
                    <span role='alert'>{formik.errors.type}</span>
                  </div>
                )}
              </div>
            </Grid>
            <div className='pt-1 hidden'></div>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <div
                onBlur={() => {
                  formik.setTouched({ ...formik.touched, submittedDateFrom: true })
                }}
              >
                <CustomDatePicker2
                  label='Start Date'
                  handleChange={handleStartDateChange}
                  labelStyles={'pt-1'}
                  date={startDate}
                />
                {formik.touched.submittedDateFrom && formik.errors.submittedDateFrom && (
                  <div className='text-red-600 text-sm align-text-bottom absolute ml-2'>
                    <span role='alert'>{formik.errors.submittedDateFrom}</span>
                  </div>
                )}
              </div>
            </Grid>
            <Grid item sm={12} md={6} lg={3} className='w-full'>
              <div
                onBlur={() => {
                  formik.setTouched({ ...formik.touched, submittedDateTo: true })
                }}
              >
                <CustomDatePicker2
                  label='End Date'
                  handleChange={handleEndDateChange}
                  labelStyles={'pt-1'}
                  date={endDate}
                />
                {formik.touched.submittedDateTo && formik.errors.submittedDateTo && (
                  <div className='text-red-600 text-sm align-text-bottom absolute ml-2'>
                    <span role='alert'>{formik.errors.submittedDateTo}</span>
                  </div>
                )}
              </div>
            </Grid>
          </Grid>

          {/* table section */}
          <div
            className='bg-white w-full mt-10 border-t-2
           border-b-2 border-gray-200 flex flex-col'
            onBlur={() => {
              formik.setTouched({ ...formik.touched, formIds: true })
            }}
          >
            <div className='flex items-start'>
              <FormsTable
                readOnly={true}
                sortDir={order.sortDir}
                setSortOrder={(val) => dispatch(setOrder(val))}
                sortBy={order.sortBy}
              />
            </div>
            {formik.touched.formIds && formik.errors.formIds && (
              <div className='text-red-600 text-sm align-text-bottom ml-2'>
                <span role='alert'>{formik.errors.formIds}</span>
              </div>
            )}
          </div>

          {/* footer section */}
          <div
            className='bg-white h-full w-full mt-5 
               px-6 flex items-center justify-start md:justify-end gap-3 flex-wrap'
          >
            <span className='text-black font-semibold'>
              Download Report Format
              <span className='text-red-700 font-bold'> *</span>
            </span>

            {/* Report Format */}
            <div
              onBlur={() => {
                formik.setTouched({ ...formik.touched, exportFormat: true })
              }}
            >
              <CustomSelect
                none={'false'}
                maxWidth={'w-[150px]'}
                options={ReportFormat}
                value={reportFormat}
                handleChange={handleReportFormatChange}
              />
              {formik.touched.exportFormat && formik.errors.exportFormat && (
                <div className='text-red-600 text-sm align-text-bottom absolute ml-2'>
                  <span role='alert'>{formik.errors.exportFormat}</span>
                </div>
              )}
            </div>
            <LoadingButton
              variant='contained'
              className='bg-[#2BA579] hover:bg-[#2BA579] focus:bg-[#2BA579] h-[42px] ml-2 normal-case'
              onClick={(e) => {
                e.preventDefault()
                formik.handleSubmit()
              }}
              loading={formik.isSubmitting}
              loadingPosition='center'
              loadingIndicator={<span className='text-white'>Downloading...</span>}
            >
              Download Report
            </LoadingButton>
          </div>
        </Box>
        <DownloadPercentPopup
          open={progressOn}
          onClose={() => setDownloadProgress(null)}
          progress={downloadProgress}
        />
      </Box>
    </form>
  )
}

export default ReportSummary
