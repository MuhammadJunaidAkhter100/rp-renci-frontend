import http from '../../helpers/http-common'

// Query

const getFeedbackFormReceived = (
  submittedDateFrom: string,
  submittedDateTo: string,
  type: string,
  locationId: string,
  areaId: string,
  departmentId: string
) => {
  const data = {
    // path
    url: 'feedbackReports/formReceived',
    // query
    params: {
      submittedDateFrom,
      submittedDateTo,
      type,
      locationId,
      areaId,
      departmentId
    },
  }
  return http.GET(data)
}

const ComparisonService = {
  getFeedbackFormReceived,
}

export default ComparisonService
