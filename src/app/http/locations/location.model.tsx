// Location
export interface Location {
  id: number
  name: string
  address?: string | null
  all?: boolean
}
export interface AreaList {
  id: number
  label: string | null
}
export interface DepartmentList {
  id: number
  label: string | null
}

export interface LocationList {
  count: number
  rows: Location[] | []
}

export interface SortingType {
  sortDir: 'asc' | 'desc'
  sortBy: string | null
}
export interface params {
  page: number
  limit: number
  locationId: number | null
  text: string | ''
  order: SortingType
}
export interface LocationMultiple {
  id: number
  name: string | null
  address?: string | null
}
