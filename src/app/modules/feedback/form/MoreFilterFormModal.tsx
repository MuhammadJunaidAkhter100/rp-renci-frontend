import { Checkbox, Dialog } from '@mui/material'
import LocationDetailCustom from 'app/components/LocationDetailCustomV3'
import MulitSelectDropdown from 'app/components/MulitSelectDropdown'
import {
  fetchArchiveFeedback,
  fetchFeedback,
  setActiveFilterForm,
  setFromToDate,
  setMoreFilter,
  setReset,
} from 'app/http/feedbacks/feedBackSlice'
import { LocationDetailFormScheam } from 'app/http/location-datas/locationDetail.model'
import { useAppDispatch, useAppSelector } from 'app/redux/store'
import moment from 'moment'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { TbChevronsUpLeft } from 'react-icons/tb'

const MoreFilterFormModal = (parms: any) => {
  const reportFilters = parms?.reportFilters;
  const dispatch = useAppDispatch()
  const {
    feedbackTypeList,
    sourceList,
    salutationList,
    tatList,
    page,
    limit,
    text,
    feedbackType,
    source: sourceData,
    salutation,
    status,
    order,
  } = useAppSelector((state) => state.feedback)
  const {
    selectedLocationIds,
    selectedAreaIds,
    selectedDeptIds,
  } = useAppSelector((state) => state.dashboard)

  const [sources, setSources] = useState<Array<string>>([])
  const [subCategories, setSubCategories] = useState<Array<string | undefined>>([])
  const [tat, setTat] = useState<Array<string>>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [location, setLocation] = useState<LocationDetailFormScheam>({
    locationId: 0,
    areaId: 0,
    departmentId: 0,
    address: '',
  })

  useEffect(() => {
    if (reportFilters && sourceList?.length > 0) {
      const tats = tatList?.map((item: { title: string }) => item?.title)
      const allCategories = feedbackTypeList?.flatMap(obj => obj?.subCategories);
      const uniqueCategoriesSet = new Set(allCategories);
      const uniqueCategoriesArray = Array.from(uniqueCategoriesSet);

      setSubCategories(uniqueCategoriesArray);
      // setSources(sourceList)
    }
  }, [reportFilters, sourceList])

  const getFromToDate = (tat: any) => {
    let start = 0
    let end = 0
    if (tat.length > 0) {
      tat.forEach((data: any) => {
        const tempStart = isNaN(Number(data.replace(' Days', '').split('-')[0]))
          ? Number(data.replace(' and more', '-').split('-')[0])
          : Number(data.replace(' Days', '').split('-')[0])

        const tempEnd = isNaN(Number(data.replace(' Days', '').split('-')[1]))
          ? Number(data.replace(' and more', '-').split('-')[0])
          : Number(data.replace(' Days', '').split('-')[1])

        // console.log(`tempStart => ${tempStart}`)
        // console.log(`tempEnd => ${tempEnd}`)
        if (start == 0) start = tempStart
        else {
          start = start > tempStart ? tempStart : start
        }
        if (end == 0) end = tempEnd
        else {
          end = end < tempEnd ? tempEnd : end
        }
      })
      // console.log(`start - ${start} - end - ${end}`)
      setFrom(moment(moment().add(1, 'days').add(-end, 'days')).format('YYYY-MM-DD'))
      setTo(moment(moment().add(1, 'days').add(-start, 'days')).format('YYYY-MM-DD'))
    } else {
      setFrom('')
      setTo('')
    }
  }

  const SourceComp = useMemo(
    () => (
      <MulitSelectDropdown
        title='Source'
        datas={sourceList}
        values={sources}
        setValues={setSources}
        isObject={false}
        labelStyle={"font-roboto font-medium text-base text-slate-800 mb-4"}
        valueStyle={"text-sm"}
      />
    ),
    [sources]
  )
  const SubCategoriesComp = useMemo(
    () => (
      <MulitSelectDropdown
        title='Sub Category'
        datas={subCategories}
        values={[reportFilters?.subCategory]}
        setValues={() => { }}
        isObject={false}
        disabled
      />
    ),
    [subCategories]
  )
  const TATComp = useMemo(
    () => (
      <MulitSelectDropdown
        title='TAT'
        datas={tatList}
        values={tat}
        setValues={setTat}
        isObject={true}
        labelStyle={"font-roboto font-medium text-base text-slate-800 mb-4"}
        valueStyle={"text-sm"}
      />
    ),
    [tat]
  )

  // const updateLocationDetail = (data : any) =>{
  //   console.log(`updateLocationDetail...${JSON.stringify(data)}`)
  //   setLocation(data)
  // }
  const updateLocationDetail = useCallback((data: any) => {

    // console.log(`updateLocationDetail...${JSON.stringify(data)}`)
    setLocation(data)
  }, [])

  useEffect(() => {
    // console.log(`location change....`)
  }, [location])

  useEffect(() => {
    // console.log(`tat => ${tat.toString()}`)
    getFromToDate(tat)
  }, [tat])
  // Action
  // const updateLocationDetail = useCallback(
  //   (data: any) => {
  //     console.log(`updateLocationDetail...${JSON.stringify(data)}`)
  //     setLocation(data)
  //   },
  //   [location]
  // )
  const initialSetup = () => {
    setSources([])
    setTat([])
    setFrom('')
    setTo('')

    setLocation({
      locationId: 0,
      areaId: 0,
      departmentId: 0,
      address: '',
    })
  }
  const handleMoreFilter = () => {
    try {
      // setting
      const source = sources.toString()
      if (!reportFilters?.subCategory && tat?.length < 1) {
        if (from === to) dispatch(setFromToDate({ from: '', to: to }))
        else dispatch(setFromToDate({ from: from, to: to }))
      }
      dispatch(setMoreFilter({
        source,
        locationId: selectedLocationIds && selectedLocationIds.length && selectedLocationIds.toString(),
        areaId: selectedAreaIds && selectedAreaIds.length && selectedAreaIds.toString(),
        departmentId: selectedDeptIds && selectedDeptIds.length && selectedDeptIds.toString(),
        isArchived: parms?.isArchived,
        subCategory: reportFilters?.subCategory
      }))
      // call api
      if (parms.title === 'Archive') {
        dispatch(fetchArchiveFeedback())
      } else {
        dispatch(fetchFeedback())
      }
      dispatch(setActiveFilterForm(false))
    } catch (err) { }
  }
  const handleOnClose = () => {
    // console.log(`handleOnClose.....`)
    dispatch(setActiveFilterForm(false))
  }
  const handleReset = () => {
    try {
      // console.log(`handleReset.....`)
      initialSetup()

      dispatch(setReset())
      if (parms.title === 'Archive') {
        dispatch(fetchArchiveFeedback())
      } else {
        dispatch(fetchFeedback())
      }
      dispatch(setActiveFilterForm(false))
    } catch (err) { }
  }

  return (
    <Dialog onClose={handleOnClose} open={true}>
      <div className='w-[600px] mx-auto h-auto '>
        <div className='relative bg-white rounded-lg shadow-2xl border border-lg'>
          <button
            type='button'
            className='absolute top-5 right-2.5
                    text-gray-400 bg-transparent
                    hover:bg-gray-200 hover:text-gray-900 rounded-lg
                    text-sm p-1.5 ml-auto inline-flex items-center'
            data-modal-toggle='location-modal'
            onClick={() => {
              dispatch(setActiveFilterForm(false))
            }}
          >
            <svg
              aria-hidden='true'
              className='w-5 h-5'
              fill='currentColor'
              viewBox='0 0 20 20'
              xmlns='http://www.w3.org/2000/svg'
            >
              <path
                fillRule='evenodd'
                d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
                clipRule='evenodd'
              ></path>
            </svg>
            <span className='sr-only'>Close modal</span>
          </button>
          <div className='py-6 '>
            <span className='px-6 font-bold'>More Filters</span>
            <div className='border border-b-0 mt-4 '></div>

            {/* Form */}
            <form className='space-y-6 px-7'>
              {reportFilters?.subCategory && <>
                <div className='mt-4 ml-[-12px] mb-[-12px] flex items-center'>
                  <Checkbox
                    checked={parms?.isArchived}
                    onClick={() => parms?.setIsArchived(!parms?.isArchived)}
                  />
                  <label
                    className='block text-sm
                             font-medium text-gray-900
                             dark:text-gray-300 '
                  >
                    Include Archived
                  </label>
                </div>
                <div className='mt-0'>{SubCategoriesComp}</div>
              </>
              }
              <div className='mt-4'>{SourceComp}</div>
              <div>
                <LocationDetailCustom/>
              </div>
              <div className='mt-4'>{TATComp}</div>
            </form>
            <div className='border border-b-0 mt-8 '></div>
            <div className='flex justify-end mt-5 mx-5'>
              <button
                className='bg-red-600 p-3 text-white rounded-md mr-3
                 disabled:opacity50 text-sm'
                onClick={() => {
                  handleReset()
                }}
              >
                Reset
              </button>
              <button
                // type='submit'
                className='bg-[#2BA579] p-3 text-white rounded-md ml-3
                            disabled:opacity-50 text-sm'
                onClick={() => {
                  handleMoreFilter()
                }}
              >
                Apply Filter
              </button>
            </div>
          </div>
        </div>
      </div>
    </Dialog>
  )
}

export default MoreFilterFormModal
