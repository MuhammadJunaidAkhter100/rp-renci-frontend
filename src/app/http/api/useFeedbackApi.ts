import { QueryKeys } from "app/helpers/types"
import { useQuery } from "react-query"
import FeedbackTypeService from "../feedback-types/feedbacktypes.service"
import { FeedbackTypes } from "../feedback-types/feedbacktypes.model"
import { toast } from "react-toastify"

export const useGetFeedbackTypes = ({
  page,
  limit,
  sortBy = 'name',
  sortDir = 'asc',
  text,
  name
}: {page: number, limit: number, sortBy?: keyof FeedbackTypes, sortDir?: 'asc' | 'desc', text?: string, name?: string}) => {

  return useQuery(
    [QueryKeys.FEEDBACK_TYPES, page, limit, sortBy, sortDir, text, name],
    () =>
    FeedbackTypeService.getFeedbackTypesByFilter(
      page,
      limit,
      sortBy,
      sortDir,
      text,
      name
    ),
    {
      onError: (err: any) => {
        toast.error(`Error ${err?.status}! ${err?.data?.message}`, {
          position: toast.POSITION.TOP_RIGHT,
        })
      },
    }
  )
}