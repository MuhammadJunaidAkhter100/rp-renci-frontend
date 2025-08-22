import { Button } from '@mui/material'
import CustomSelectWithSearch from 'app/components/CustomSelectWithSearch'
import BackIconButton from 'app/components/button/BackIconButton'
import NAVIGATE_LINKS from 'app/constants/router-links'
import { Area } from 'app/http/areas/area.model'
import {
  clearArea,
  defParams,
  fetchAreaByLocationId,
  fetchAreaByLocationIdWithSearch,
  fetchAreas,
  setAreaStateClear
} from 'app/http/areas/areaSlice'
import { Department } from 'app/http/departments/department.model'
import { defParamsDep, fetchDepartmentByAreaId, fetchDepartments, setDepartmentStateClear } from 'app/http/departments/departmentSlice'
import {
  nextStep,
  setArea,
  setDepartment,
  setLocation,
  setSelectedLocations,
  setSelectedAreas,
  setSelectedDepartments
} from 'app/http/feedback-form/feedBackFormCreationSlice'
import { Location, LocationMultiple } from 'app/http/locations/location.model'
import { defParamsLoc, fetchLocations, setLocationStateClear } from 'app/http/locations/locationSlice'
import { useAppSelector } from 'app/redux/store'
import { useHistory } from 'app/routing/AppRoutes'
import React, { FC, useCallback, useEffect, useState } from 'react'
import { IoCloseOutline } from 'react-icons/io5'
import { useDispatch } from 'react-redux'
import CustomSelectWithSearchMultiple from '../../../../components/CustomSelectWithSearchMultiple'

interface Props {
  formId?: number
}

const AssignLocation: FC<Props> = ({ formId }) => {
  const { selectedLocations } = useAppSelector((state) => state.feedbackFormCreation)

  const dispatch = useDispatch()

  const { dataTable } = useAppSelector((state) => state.location)
  const locationData = dataTable?.map(({ id, name }) => ({ id, name }))
  const { dataTableArea } = useAppSelector((state) => state.area)
  const areaData = dataTableArea?.map(({ id, name }) => ({ id, name }))
  const { dataTableDep } = useAppSelector((state) => state.department)
  const depData = dataTableDep?.map(({ id, name }) => ({ id, name }))
  const [selectedLocation, setSelectedLocation] = React.useState<Location[]>([])
  const [selectedArea, setSelectedArea] = React.useState<Location[]>([])
  const [selectedDepartment, setSelectedDepartment] = React.useState<Location[]>([])

  const initialFetch = useCallback(async () => {
    await dispatch(fetchLocations(defParamsLoc) as any)
  }, [])

  useEffect(() => {
    // console.log('location initialFetch ...')
    initialFetch()
  }, [])

  const handleLocationChange = (value: any) => {
    setSelectedLocation(value);
    const lastItem = (value && value.length ) ? value[value.length -1] : 0;
    if(value && lastItem){
      dispatch(setSelectedLocations(value));
      dispatch(fetchAreaByLocationId(lastItem.id) as any)
    }else{
      dispatch(clearArea([]));
      handleAreaChange([]);
    }
  }
  const handleAreaChange = (value: any) => {
    setSelectedArea(value);
    const lastLocationItem = (selectedLocation && selectedLocation.length ) ? selectedLocation[selectedLocation.length -1] : 0;
    const lastItem = (value && value.length ) ? value[value.length -1] : 0;
    if(value && lastItem && lastLocationItem){
      const locId = lastLocationItem.id;
      const areaId = lastItem.id;
      dispatch(setSelectedAreas(value));
      dispatch(fetchDepartmentByAreaId({locId , areaId}) as any)
    }
  }
  const handleDepartmentChange = (value: any) => {
    setSelectedDepartment(value);
    dispatch(setSelectedDepartments(value));
  }

  useEffect(()=> {
    dispatch(setLocationStateClear())
    dispatch(setAreaStateClear())
    dispatch(setDepartmentStateClear())
  }, [])

  const locationSelected = (selectedLocation && selectedLocations?.length) || false;

  return (
    <div>
      <div>
        <BackIconButton
          onClick={() => useHistory.replace(NAVIGATE_LINKS.FORMS.OVERVIEW)}
          iconSize={'22px'}
          iconColor={'#1BC5BD'}
          textSize={'20px'}
        />
      </div>
      <div className='w-full h-auto bg-white mt-4 rounded-xl'>
        <div className='flex items-center justify-between pt-[33px] max-md:pt-[20px] px-[65px] max-md:px-[20px] pb-[16px] border-b-[1px]'>
          <span className='text-[20px] font-semibold'>Assign location details to form</span>
          <IoCloseOutline
            size={'30px'}
            color='#0000008a'
            onClick={() => useHistory.replace(NAVIGATE_LINKS.FORMS.OVERVIEW)}
          />
        </div>
        <div className='px-[65px] max-md:px-[20px] py-[50px] max-md:py-[20px]'>
          <div>
            <p className='mb-3 text-lg font-medium'>
              Location<span className='text-[#FD3D00]'>*</span>{' '}
            </p>
            <CustomSelectWithSearchMultiple
              items={locationData}
              selectedLocation={selectedLocation}
              handleLocationChange={handleLocationChange}
            />
          </div>
          <div>
            <p className='mb-3 text-lg font-medium mt-5'> Area </p>
            <CustomSelectWithSearchMultiple
              items={areaData}
              selectedLocation={selectedArea}
              handleLocationChange={handleAreaChange}
            />
          </div>
        </div>
        <div className='px-[65px] max-md:px-[20px] py-[32px] max-md:py-[20px] border-t-[1px] flex justify-end'>
          <Button
            variant='contained'
            className='bg-skin-navbar hover:bg-skin-navbar focus:bg-skin-navbar'
            disabled={!locationSelected}
            onClick={() => dispatch(nextStep())}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}

export default AssignLocation
