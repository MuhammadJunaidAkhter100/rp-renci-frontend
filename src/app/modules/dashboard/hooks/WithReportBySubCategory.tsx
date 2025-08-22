import { Box, Divider, Grid, Paper, Stack, Typography } from "@mui/material"
import { useAppDispatch, useAppSelector } from "app/redux/store"
import { useNavigate } from 'react-router-dom';
import moment from "moment"
import { useEffect, useMemo, useState } from "react"
import FusionCharts from 'fusioncharts';
import Charts from 'fusioncharts/fusioncharts.charts';
import ReactFC from 'react-fusioncharts';
import FusionTheme from 'fusioncharts/themes/fusioncharts.theme.fusion';
import FeedbackLabel from "app/components/FeedbackLabel"
import { ReportTypes } from "app/constants/report"
import { colors } from "../components/multiple-area-chart/MultipleAreaChart"
import CustomMultipleSelect2 from "app/common/MultipleSelect2"
import { truncateString } from "app/helpers/CommonFunction"

const subCatColor = ['#FFA621', '#8950FC', '#3699FF', '#FF0ED8', '#5E6278', '#2BA579', '#D7DB72', '#8D5F3D', '#4f056e', '#7af5ef', '#EBC85B', '#F1416C', '#fceec2', '#c2dafc', '#25056e']
interface PopupPosition {
  x: number,
  y: number,
  subCategory: string;
  htmlContent: string
  onModalClose?: () => void
}

const defaultPopupValues = { x: 0, y: 0, htmlContent: '', subCategory: '' }

const getDisplayValue = (feedbackBySubCategories: any, key: string, categoryKeys: string[]) => {
  if (!feedbackBySubCategories || !key) return

  let sum = 0;

  for (let i = 0; i < categoryKeys.length; i++) {
    sum += parseInt(feedbackBySubCategories[categoryKeys[i]]);
  }

  const percent = (feedbackBySubCategories[key] / sum * 100).toFixed(1);

  return key + ", " + feedbackBySubCategories[key] + " (" + percent + "%)";
}

ReactFC.fcRoot(FusionCharts, Charts, FusionTheme);

const Popup = ({
  x,
  y,
  htmlContent,
  subCategory,
  onModalClose,
  feedbackTypeList,
  fromDate,
  toDate,
  selectedLocationIds,
  selectedAreaIds,
  selectedDeptIds
}: any) => {
  const navigate = useNavigate();
  return (
    <>
      <Box
        bgcolor={'white'}
        border={'1px solid black'}
        borderRadius={5}
        fontSize={14}
        padding={1}
        position="absolute"
        left={x}
        top={y}
        zIndex={9}
      >
        <button
          type='button'
          className='absolute top-5 right-5
               text-gray-400 bg-transparent
               hover:bg-gray-200 hover:text-gray-900 rounded-lg
               text-sm p-1.5 ml-auto inline-flex items-center'
          data-modal-toggle='location-modal'
          onClick={onModalClose}
        >
          <svg
            aria-hidden='true'
            className='w-5 h-5'
            fill='currentColor'
            viewBox='0 0 20 20'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              fillRule='evenodd'
              d='M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z'
              clipRule='evenodd'
            ></path>
          </svg>
          <span className='sr-only'>Close modal</span>
        </button>
        <Box dangerouslySetInnerHTML={{ __html: htmlContent }} />
        <button
          style={{ float: 'right' }}
          className='mt-[12px] h-[40px] bg-[#F69B11] rounded text-white
                  hover:bg-orange-500 px-2 py-1 flex items-center justify-center font-semibold'
          onClick={() => {
            navigate('/feedback/overview', {
              state: {
                filters: {
                  subCategory,
                  feedbackTypeList,
                  fromDate,
                  toDate,
                  selectedLocationIds,
                  selectedAreaIds,
                  selectedDeptIds
                }
              }
            });
          }}
        > View All </button>
      </Box>
    </>
  );
};

interface Props {
  setCategory: (e: string[]) => void;
  category: string[]
}

const WithReportBySubCategory = (props: Props) => {
  const [feedbackTypes, setFeedbackTypes] = useState(ReportTypes)
  const [popupPosition, setPopupPosition] = useState<PopupPosition>(defaultPopupValues);
  const [category, setCategory] = useState<any>([])
  const [categoryOpt, setCategoryOpt] = useState<any>([])

  const dispatch = useAppDispatch()
  const {
    selectedLocationIds,
    selectedAreaIds,
    selectedDeptIds,
    feedbackBySubCategories,
    fromDate,
    toDate,
    timeFrame
  } = useAppSelector((state) => state.dashboard)
  const { feedbackTypeList } = useAppSelector(
    (state) => state.feedback
  )

  useEffect(() => {
    let tempArr: any = []
    const tempCategories: any = feedbackTypeList?.filter((item: any) => feedbackTypes.includes(item.name))
    for (let i = 0; i < tempCategories?.length; i++) {
      tempArr = tempArr.concat(tempCategories[i].subCategories)
    }
    const set: any = new Set(tempArr)
    setCategoryOpt([...set]?.map((a: any) => ({ id: a, label: a })))
    props.setCategory([])
  }, [feedbackTypes, feedbackTypeList])



  const myData: any = useMemo(() => {
    let categoryKeys = Object.keys(feedbackBySubCategories)?.filter(item => !item?.split("-")[1])
    if (props.category.length > 0) {
      categoryKeys = categoryKeys.filter((key) => props.category.includes(key))
    }
    return ([
      ...categoryKeys.sort().map((key: any, idx) => ({
        label: key,
        value: feedbackBySubCategories[key],
        displayValue: getDisplayValue(feedbackBySubCategories, key, categoryKeys),
        color: subCatColor[idx] || 'red'
      }))
    ])
  }, [feedbackBySubCategories])

  const totalFeedback = useMemo(() => {
    let sum = 0;
    let categoryKeys: any = Object.keys(feedbackBySubCategories)?.filter(item => !item?.split("-")[1])
    if (props.category.length > 0) {
      categoryKeys = categoryKeys.filter((key: string) => props.category.includes(key))
    }
    for (let i = 0; i < categoryKeys.length; i++) {
      sum += parseInt(feedbackBySubCategories[categoryKeys[i]]);
    }
    return sum
  }, [feedbackBySubCategories])

  const feedbackChangeHandler = (value: any) => {
    const newArr = [...feedbackTypes]
    const index = newArr.indexOf(value)
    if (index === -1) {
      newArr.push(value)
    } else {
      newArr.splice(index, 1)
    }
    setFeedbackTypes(newArr)
  }

  const handleCategoryChange = (e: any, options: any) => {
    const value = e.target.value
    if (value[value.length - 1] === 'ALL') {
      props.setCategory(props.category.length === options.length ? [] : options.map((item: any) => item.id))
      return
    }
    props.setCategory(typeof value === 'string' ? value.split(',') : value)
  }


  // Fusion chart

  const myDataSource = useMemo(() => {
    return ({
      chart: {
        // showValues: 1,
        // showPercentInTooltip : 1,
        showPercentValues: 1,
        decimals: 1,
        showLegend: 0,
        // numberPrefix : "$",
        enableMultiSlicing: 1,
        theme: "fusion",
        showToolTip: '0'
        // paletteColors: filteredSubCat?.sort((a: any, b: any) => b.name - a.name)?.map((b) => b.value),
      },
      data: myData
    })
  }, [myData])

  const chartConfigs = useMemo(() => {
    return (
      {
        type: 'Pie3D',
        width: '100%',
        height: 500,
        dataFormat: 'json',
        dataSource: myDataSource,
        events: {
          dataplotClick: (event: any, plotData: any) => {
            setPopupPosition({
              x: event?.data?.chartX || 0,
              y: event?.data?.chartY || 0,
              subCategory: plotData?.id,
              htmlContent: `<div style="padding: 8px 24px 8px 0px;">
                <b><h1 style="font-size: 18px; margin-bottom: 8px; padding-left:8px;width: 90%">Top 10 ${plotData?.id} Feedbacks:</h2></b>
                ${feedbackBySubCategories[`${plotData?.id}-feedbacks` as unknown as number]}
              <div>`
            })
          }
        }
        // events: {
        //   "rendered": function(evt: any, arg: any) {
        //     let sum = 0;

        //     for (let i = 0; i < myDataSource.data.length; i++) {
        //       sum += parseInt(myDataSource.data[i].value);
        //     }

        //     for (let i = 0; i < myDataSource.data.length; i++) {

        //       const percent = (Math.round((myDataSource.data[i].value / sum * 100) * 10) / 10);

        //       myDataSource.data[i].displayvalue = myDataSource.data[i].label + ", " + myDataSource.data[i].value + " (" + percent + "%)";
        //     }

        //     console.log(myDataSource);
        //     evt.sender.setJSONData(myDataSource);
        //   }
        // }
      }
    )
  }, [myDataSource])


  return (
    <Paper elevation={0} sx={{ mt: "30px", px: 2, py: 2 }} >
      <Stack direction="row" gap={3} flexWrap="wrap" >
        <Grid container spacing={2}>
          <Grid item sm={12} md={3} lg={3} className='w-full'>
            <Box minWidth="240px" >
              <div className="text-[#3F4254] text-[18px] font-[600]" >
                Report period
              </div>
              {
                timeFrame.includes('FY') ?
                  <div className="text-[#3F4254] text-[18px] font-[600]" >
                    {timeFrame}
                  </div>
                  :
                  <div className="text-[#3F4254] text-[18px] font-[600]" >
                    {moment(fromDate).format('DD MMM YYYY')}
                    {" to "}
                    {moment(toDate).format('DD MMM YYYY')}
                  </div>
              }
            </Box>
          </Grid>
          <Grid item sm={12} md={6} lg={6} className='w-full'>
            <CustomMultipleSelect2
              value={props.category}
              placeholderText={'By Category'}
              label='By Category'
              handleChange={handleCategoryChange}
              enableAllSelect
              options={categoryOpt}
            />
          </Grid>
        </Grid>
      </Stack>
      <Divider sx={{ mt: 2 }} />
      <Box mt={2}>
        <Grid container spacing={2} minHeight="500px">
          <Grid item xs={12} md={9} lg={9}>
            <Box position="relative" >
              <Box
                sx={{
                  width: "250px",
                  height: "30px",
                  background: "#ffffff",
                  position: "absolute",
                  left: 0,
                  bottom: 0,
                  zIndex: 1
                }}
              ></Box>
              <ReactFC {...chartConfigs} />
              {popupPosition?.x && popupPosition?.y && (
                <Popup
                  {...popupPosition}
                  feedbackTypeList={feedbackTypes}
                  fromDate={fromDate}
                  toDate={toDate}
                  selectedLocationIds={selectedLocationIds}
                  selectedAreaIds={selectedAreaIds}
                  selectedDeptIds={selectedDeptIds}
                  onModalClose={() => setPopupPosition(defaultPopupValues)}
                />
              )}
              <Box width={'152px'} height={'20px'} sx={{background: '#fff', position: 'absolute', bottom: 34, left: 0 }}></Box>
            </Box>
          </Grid>
          <Grid item xs={12} md={3} lg={3}>
            <Box className="rounded-lg bg-[#F3F6F9] w-full p-[2px] mb-4">
              {feedbackTypeList && (
                <Box sx={{ backgroundColor: '#F3F6F9', width: '100%', padding: '15px' }}>
                  {feedbackTypeList?.map((item: any, index: number) => {
                    return (
                      <FeedbackLabel
                        key={index + 'fdf'}
                        color={colors[index]}
                        label={item.name}
                        selected={feedbackTypes.includes(item.name)}
                        onClick={() => feedbackChangeHandler(item.name)}
                      />
                    )
                  })}
                </Box>
              )}
            </Box>
            {
              myData?.map((item: any, index: number) => {
                return (
                  <Stack direction="row" justifyContent="space-between" alignItems="center" pt={1} key={index + 'colr'}>
                    <Typography>{item.label}</Typography>
                    <Box
                      p="15px"
                      minWidth="100px"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                      sx={{ background: item.color || 'red', borderRadius: "5px", color: "#ffffff", fontSize: "20px", fontWeight: "500" }}
                    >
                      {((feedbackBySubCategories[item.label] * 100) / totalFeedback).toFixed(1) + '%'}
                    </Box>
                  </Stack>
                )
              })
            }
          </Grid>
        </Grid>
      </Box>
    </Paper>
  )
}

export default WithReportBySubCategory
