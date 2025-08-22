import React, { useEffect } from 'react'
import { TextField } from '@mui/material'
import Autocomplete, {
  createFilterOptions,
} from '@mui/material/Autocomplete'
import { Location } from '../http/locations/location.model'
import { Area } from '../http/areas/area.model'

interface IProps {
  items: Location[] | Area[]
  selectedLocation: Location[]
  handleLocationChange: (e: any) => void;
  label?: string
}

const CustomSelectWithSearchMultiple: React.FC<IProps> = ({
    items,
    selectedLocation,
    handleLocationChange,
    label,
  }) => {

  return (
    <div className="w-full relative">
      <Autocomplete
        multiple
        value={selectedLocation}
        sx={{ backgroundColor: '#ecf0f3', borderRadius: '5px' }}
        filterOptions={(options: any, params: any) => { // <<<--- inject the Select All option
          const filter = createFilterOptions()
          const filtered = filter(options, params)
          return [{ name: 'Select All.', all: true }, ...filtered]
        }}
        onChange={(event, newValue: any) => {
          if (newValue.find((option: any) => option.all))
            return handleLocationChange(selectedLocation.length === items.length ? [] : items)
          handleLocationChange(newValue)
        }}
        options={items}
        disableCloseOnSelect
        getOptionLabel={(option) => option.name}
        renderOption={(props, option, { selected }) => {
          if (!selectedLocation.find((item: any) => item.id === option.id)) {
            return (
              <li {...props}>
                {option.name}
              </li>
            )
          }
        }}
        renderInput={(params) => {
          return <TextField {...params} label={label} />
        }}
      />
    </div>
  )
}

export default CustomSelectWithSearchMultiple
