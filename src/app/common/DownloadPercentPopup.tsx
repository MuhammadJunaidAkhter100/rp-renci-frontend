import { Box, Dialog, LinearProgress, Typography } from "@mui/material"
import { FC } from "react"


interface IProps {
  open: boolean
  onClose: () => void
  progress: number
}

const DownloadPercentPopup:FC<IProps> = ({open, onClose, progress}) => {
  return(
    <Dialog
      open={open}
      onClose={onClose}
    >
      <Box width="250px" p={3}>
          <Typography variant='h6' align='center'>Downloading...</Typography>
          <Box display="flex" alignItems="center">
            <Box width="100%" mr={1}>
              <LinearProgress variant="determinate" value={progress} />
            </Box>
            <Box minWidth={35}>
              <Typography variant="body2" color="textSecondary">{`${Math.round(
                progress,
              )}%`}</Typography>
            </Box>
          </Box>
      </Box>
    </Dialog>
  )
}

export default DownloadPercentPopup