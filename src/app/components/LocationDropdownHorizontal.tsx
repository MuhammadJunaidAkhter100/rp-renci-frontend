import { Box, Grid } from '@mui/material'
import CustomMultipleSelect4, { DropdownOptions } from 'app/common/MultipleSelect4'
import { FC, memo } from 'react'

interface Props {
  // location
  handleLocationChange: (ids: any[]) => void
  locationData: DropdownOptions[]
  locationPlaceholder: string
  selectedLocation?: number[]

  // area
  handleAreaChange: (ids: any[]) => void
  areaData: DropdownOptions[]
  areaPlaceholder: string
  selectedArea?: number[]

  // department
  handleDeptChange: (ids: any[]) => void
  deptData: DropdownOptions[]
  deptPlaceholder: string
  selectedDept?: number[]
}

const LocationDropdownHorizontal: FC<Props> = (props: Props) => {
  return (
    <>
      <div className="mt-4">
        <CustomMultipleSelect4
          label="Location"
          handleChange={props.handleLocationChange}
          placeholderText={props.locationPlaceholder}
          enableAllSelect
          multiple={true}
          options={props.locationData}
          margin={'none'}
          initialValue={props.selectedLocation || []}
        />

      </div>

      <div className="mt-4">
        <CustomMultipleSelect4
          label="Area"
          handleChange={props.handleAreaChange}
          placeholderText={props.areaPlaceholder}
          enableAllSelect
          multiple={true}
          options={props.areaData}
          margin={'none'}
          initialValue={props.selectedArea || []}
        />

      </div>

      <div className="mt-4">
        <CustomMultipleSelect4
          label="Department"
          placeholderText={props.deptPlaceholder}
          handleChange={props.handleDeptChange}
          enableAllSelect
          multiple={true}
          options={props.deptData}
          margin={'none'}
          initialValue={props.selectedDept || []}
        />

      </div>
    </>
  )
}

export default memo(LocationDropdownHorizontal)
