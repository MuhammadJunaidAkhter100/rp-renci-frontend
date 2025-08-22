import { MODULES } from 'app/constants/module-permission'
import { fetchFeedback } from 'app/http/feedbacks/feedBackSlice'
import { useAppDispatch, useAppSelector } from 'app/redux/store'
import { useEffect } from 'react'

import WithLocationDropdown from './hooks/WithLocationDropdown'
import WithFeedbackReceivedChart from './hooks/WithFeedbackReceivedChart'
import { Box } from '@mui/material'
import WithTimeFrame from './hooks/WithTimeFrame'
import ModuleHeader from 'app/components/ModuleHeader'
import { fetchFeedbackFormReceivedComparison } from '../../http/report/comparisonSlice'


const ReportComparison = () => {
    const dispatch = useAppDispatch();
    const reloadChartData = (date: any, type: string, selectedLocationIds: number[], selectedAreaIds: number[], selectedDeptIds: number[]) => {
        dispatch(
            fetchFeedbackFormReceivedComparison({
                submittedDateFrom: date.fromDate,
                submittedDateTo: date.toDate,
                type: 'monthly',
                locationId: selectedLocationIds.join(),
                areaId: selectedAreaIds.join(),
                departmentId: selectedDeptIds.join(),
                locationType: type
            })
        )
    }
    return (
        <div className='max-w-[1120px] w-full mx-auto pt-3'>
            <ModuleHeader header='Comparison' />
            <div className='flex flex-col text-[#3F4254] font-bold mb-3'>Compare by locations</div>
            <WithLocationDropdown reloadChartData={reloadChartData} />
            <Box>
                <WithTimeFrame reloadChartData={reloadChartData} />
            </Box>

            <WithFeedbackReceivedChart />
        </div>
    )
}

export default ReportComparison
