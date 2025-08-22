import { DropdownOptions } from 'app/common/MultipleSelect3'
import {
  setSelectedAreaIds,
  setSelectedDeptIds,
  setSelectedLocationIds,
} from 'app/http/dashboard/dashboardSlice'
import {
  fetchLocations,
  setAreaList,
  setDepartmentList,
  setType,
} from 'app/http/locations/locationSlice'
import { fetchUserById } from 'app/http/users/userSlice'
import { useAppDispatch, useAppSelector } from 'app/redux/store'
import { useCallback, useEffect, useState } from 'react'

import LocationDropdown from '../components/location-dropdown/LocationDropdown'
import DashboardConst from '../constants/dashboard.const'
import { defLocationDetailsApi } from '../model/feedback.model'
import useLocationDetails from './useLocationDetails'
interface IProps {
  reloadChartData: (date: {
    fromDate: string
    toDate: string
  }, type: string, selectedLocationIds: number[], selectedAreaIds: number[], selectedDeptIds: number[]) => void
}

const WithLocationDropdown = (props: IProps ) => {
  const dispatch = useAppDispatch()

  const { fromDate, toDate } = useAppSelector((state) => state.comparison)
  const { dataTable: dataTableLocation } = useAppSelector((state) => state.location)
  const userId = useAppSelector((state) => state.user.currentUser?.userInfo.id)
  const locationDetailIds = useAppSelector((state) => state.user.locationDetailIds)

  // current options to display
  const [locationDropdown, setLocationDropdown] = useState<DropdownOptions[]>([])
  const [areaDropdown, setAreaDropdown] = useState<DropdownOptions[]>([])
  const [deptDropdown, setDeptDropdown] = useState<DropdownOptions[]>([])

  const [locationPlaceholder, setLocationPlaceholder] = useState(DashboardConst.LOCATION_DEFAULT)
  const [areaPlaceholder, setAreaPlaceholder] = useState(DashboardConst.LOCATION_FIRST)
  const [deptPlaceholder, setDeptPlaceholder] = useState(DashboardConst.LOCATION_FIRST)

  // last saved selected option
  const [selectedLoc, setSelectedLoc] = useState<number[]>([])
  const [selectedArea, setSelectedArea] = useState<number[]>([])
  const [selectedDepartment, setSelectedDepartment] = useState<number[]>([])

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
    dispatch(setSelectedLocationIds(ids))
    setSelectedLoc(ids)
    dispatch(setType('location'))

    if (ids.length === 0) {
      // reset selection
      setAreaPlaceholder(DashboardConst.LOCATION_FIRST)
      setAreaDropdown([])
      setDeptPlaceholder(DashboardConst.LOCATION_FIRST)
      setDeptDropdown([])
      return
    }

    if (ids.length > 0) {
      setAreaPlaceholder(DashboardConst.AREA_DEFAULT)
      setDeptPlaceholder(DashboardConst.AREA_FIRST)
      // set area dropdown
      const temp: DropdownOptions[] = await useLocationDetails.getAreas(locationDetailIds, ids)
      dispatch(setAreaList(temp))
      setAreaDropdown(temp)
      props.reloadChartData( {
        fromDate,
        toDate
      },"location", ids, selectedArea, selectedDepartment);
      return
    }
  }

  // on Area change
  const handleAreaChange = async (ids: any[]) => {
    dispatch(setSelectedAreaIds(ids))

    if (ids.length === 0) {
      setDeptPlaceholder(DashboardConst.AREA_FIRST)
      setDeptDropdown([])
      return
    }

    if (ids.length > 0) {
      setDeptPlaceholder(DashboardConst.DEPT_DEFAULT)
      dispatch(setType('area'))
      // set dept dropdown
      const temp: DropdownOptions[] = await useLocationDetails.getDepts(
          locationDetailIds,
          selectedLoc,
          ids
      )
      dispatch(setDepartmentList(temp))
      setDeptDropdown(temp)
      props.reloadChartData({
        fromDate,
        toDate
      },"area", selectedLoc, ids, selectedDepartment);
      return
    }
  }

  // on Department change
  const handleDeptChange = (ids: any[]) => {
    // console.log('handleDeptChange: ', ids)
    dispatch(setSelectedDeptIds(ids))
    if (ids.length > 0) {
      dispatch(setType('department'))
      props.reloadChartData({
        fromDate,
        toDate
      },"department", selectedLoc, selectedArea, ids);
    }
  }

  // STEP 4: If location is multiple, then call Dashboard API
  return (
      <LocationDropdown
          // location
          handleLocationChange={handleLocationChange}
          locationData={locationDropdown}
          locationPlaceholder={locationPlaceholder}
          // area
          handleAreaChange={handleAreaChange}
          areaData={areaDropdown}
          areaPlaceholder={areaPlaceholder}
          // department
          handleDeptChange={handleDeptChange}
          deptData={deptDropdown}
          deptPlaceholder={deptPlaceholder}
      />
  )
}

export default WithLocationDropdown
