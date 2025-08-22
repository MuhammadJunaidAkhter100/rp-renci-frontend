import Loading from 'app/components/Loading'
import { useAppDispatch, useAppSelector } from 'app/redux/store'
import { useHistory } from 'app/routing/AppRoutes'
import React, { useEffect, useRef, useState } from 'react'
import { IoIosArrowRoundBack } from 'react-icons/io'
import { useParams } from 'react-router-dom'
import {
  defParamsFeedback,
  fetchFeedbackEmailGroup,
} from '../../../http/feedback-email/feedBackEmailSlice'
import FeedbackEmailDetailMessage from './FeedbackEmailDetailMessage'
import { TablePagination } from '@mui/material'

const FeedbackEmailDetail = () => {
  const params = useParams()
  const { emailId, feedbackId }: any = params
  const dispatch = useAppDispatch()
  const { groupData, loadingGroupData, groupDataCount } = useAppSelector(
    (state) => state.feedbackEmail
  )
  const [showReply, setShowReply] = useState(undefined);

  const [reload, setReload] = useState(false)
  const scrollRef: any = useRef(null)
  const [page, setPage] = useState(1)

  useEffect(() => {
    if(emailId && feedbackId) {
      dispatch(fetchFeedbackEmailGroup({...defParamsFeedback, page, feedbackId}))
    }
  }, [emailId, feedbackId, page, reload])

  // useEffect(()=> {
  //   if(scrollRef.current && groupData) {
  //     scrollRef.current.scrollTo({
  //       top: scrollRef.current.scrollHeight
  //     });
  //   }
  // }, [groupData])

  const handleChangePage = async (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage + 1)
  }

  return (
    <div className=''>
      {/* header */}
      <div className='flex justify-between items-center h-[70px] border-b-2 border-gray-100'>
        {/* icons */}
        <div className='flex gap-4 items-center ml-5  text-gray-500'>
          <IoIosArrowRoundBack
            size={40}
            className='hover:text-[#2BA579] cursor-pointer'
            onClick={() => {
              useHistory.back()
            }}
          />
        </div>
        <div className='flex items-center mr-4 '>
          <TablePagination
            component='div'
            count={groupDataCount}
            page={page - 1}
            onPageChange={handleChangePage}
            rowsPerPage={10}
            className='pagination-pointer'
          />
        </div>
      </div>
      {
        loadingGroupData && <Loading />
      }
      {
        !loadingGroupData && groupData &&
        <div className='max-h-[75vh] overflow-y-auto' ref={scrollRef}>
          {
            groupData?.map((data: any, index: number)=> {
              return(
                <FeedbackEmailDetailMessage data={data} key={index} showReply={showReply} setShowReply={setShowReply} setReload={setReload} />
              )
            })
          }
        </div>
      }
    </div>
  )
}

export default FeedbackEmailDetail
