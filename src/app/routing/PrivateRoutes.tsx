import { MODULES } from 'app/constants/module-permission'
import NAVIGATE_LINKS from 'app/constants/router-links'
import { useAppSelector } from 'app/redux/store'
import { FC, lazy } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'

import DashboardMasterLayout from '../layout/DashboardMasterLayout'
import RequireAuth from './RequireAuth'
import SuspensedView from 'app/common/SuspensedView'
import LogoutWrapper from 'app/pages/auth/LogoutWrapper'
import ErrorLayout from 'app/pages/errors/ErrorLayout'
import Error403 from 'app/pages/errors/components/Error403'
import Error404 from 'app/pages/errors/components/Error404'
import Error500 from 'app/pages/errors/components/Error500'
import PublicFormWrapper from 'app/pages/feedback/PublicFormWrapper'

const DashboardWrapper = lazy(
  () => import(/* webpackChunkName: "dashboard */ 'app/pages/dashboard/DashboardWrapper')
)
const NotificationWrapper = lazy(
  () => import(/* webpackChunkName: "notification */ 'app/pages/dashboard/NotificationWrapper')
)
const FeedbackWrapper = lazy(
  () => import(/* webpackChunkName: "feedback */ 'app/pages/setup/FeedbackWrapper')
)
const ArchiveWrapper = lazy(
  () => import(/* webpackChunkName: "feedback-archive */ 'app/pages/feedback/ArchiveWrapper')
)
const OverviewWrapper = lazy(
  () => import(/* webpackChunkName: "feedback-overview */ 'app/pages/feedback/OverviewWrapper')
)
const InboxWrapper = lazy(
  () => import(/* webpackChunkName: "inbox */ 'app/pages/feedback/InboxWrapper')
)
const FeedbackInbox = lazy(
  () => import(/* webpackChunkName: "feedback-inbox */ 'app/modules/feedback/FeedbackInbox')
)
const FeedbackInboxEmail = lazy(
  () => import(/* webpackChunkName: "feedback-inbox-email */ 'app/modules/feedback/table/FeedbackInboxEmail')
)
const FeedbackInboxEmailLabel = lazy(
  () => import(/* webpackChunkName: "feedback-inbox-email-label */ 'app/modules/feedback/table/FeedbackInboxEmailLabel')
)
const FeedbackEmailDetail = lazy(
  () => import(/* webpackChunkName: "feedback-email-detail */ 'app/modules/feedback/form/FeedbackEmailDetail')
)
const FeedbackStarred = lazy(
  () => import(/* webpackChunkName: "feedback-stared */ 'app/modules/feedback/table/FeedbackStarred')
)
const FeedbackSent = lazy(
  () => import(/* webpackChunkName: "feedback-sent */ 'app/modules/feedback/table/FeedbackSent')
)
const FeedbackEmailArchive = lazy(
  () => import(/* webpackChunkName: "feedback-email-archive */ 'app/modules/feedback/table/FeedbackEmailArchive')
)
const FeedbackEmailLabelSetting = lazy(
  () => import(/* webpackChunkName: "feedback-email-label-setting */ 'app/modules/feedback/table/FeedbackEmailLabelSetting')
)
const FormWrapper = lazy(
  () => import(/* webpackChunkName: "form */ 'app/pages/forms/FormWrapper')
)
const CreateFormWrapper = lazy(
  () => import(/* webpackChunkName: "create-form */ 'app/pages/forms/CreateFormWrapper')
)
const EditFormWrapper = lazy(
  () => import(/* webpackChunkName: "edit-form */ 'app/pages/forms/EditFormWrapper')
)
const UserWrapper = lazy(
  () => import(/* webpackChunkName: "setup-user */ 'app/pages/setup/UserWrapper')
)
const LocationWrapper = lazy(
  () => import(/* webpackChunkName: "location */ 'app/pages/setup/location/LocationWrapper')
)
const LocationLocWrapper = lazy(
  () => import(/* webpackChunkName: "flocation-loc */ 'app/pages/setup/location/LocationLocWrapper')
)
const LocationDeptWrapper = lazy(
  () => import(/* webpackChunkName: "location-dept */ 'app/pages/setup/location/LocationDeptWrapper')
)
const LocationAreaWrapper = lazy(
  () => import(/* webpackChunkName: "location-area */ 'app/pages/setup/location/LocationAreaWrapper')
)
const RoleWrapper = lazy(
  () => import(/* webpackChunkName: "role */ 'app/pages/setup/RoleWrapper')
)
const ReportOverviewWrapper = lazy(
  () => import(/* webpackChunkName: "report-overview */ 'app/pages/reports/ReportOverviewWrapper')
)
const ReportDataUsageWrapper = lazy(
  () => import(/* webpackChunkName: "report-data-usage */ 'app/pages/reports/ReportDataUsageWrapper')
)
const ReportComparisonWrapper = lazy(
  () => import(/* webpackChunkName: "report-data-usage */ 'app/pages/reports/ReportComparisonWrapper')
)
const ReportTATWrapper = lazy(
  () => import(/* webpackChunkName: "report-tat */ 'app/pages/reports/ReportTATWrapper')
)
const ReportSummaryWrapper = lazy(
  () => import(/* webpackChunkName: "report-summary */ 'app/pages/reports/ReportSummaryWrapper')
)
const ReportLogsWrapper = lazy(
  () => import(/* webpackChunkName: "report-logs */ 'app/pages/reports/ReportLogsWrapper')
)
const UserProfileWrapper = lazy(
  () => import(/* webpackChunkName: "user-profile */ 'app/pages/user-profile/UserProfileWrapper')
)
const FeedbackDetailWrapper = lazy(
  () => import(/* webpackChunkName: "user-profile */ 'app/pages/feedback/DetailWrapper')
)

const PrivateRoute: FC = () => {
  const defaultRoute = useAppSelector((state) => state.app.defaultRoute)
  const location = useLocation()
  const { state: locationState } = useLocation()
  const publicUrls = Object.values(NAVIGATE_LINKS.AUTH)
    .concat(Object.values(NAVIGATE_LINKS.ERRORS))
    .concat(NAVIGATE_LINKS.FEEDBACK.FORM_VIEW.split(':')[0])
  
  console.log(locationState)
  console.log(publicUrls)

  return (
    <>
      <Routes>
        <Route path={NAVIGATE_LINKS.FEEDBACK.FORM_VIEW} element={<PublicFormWrapper />} />
        <Route element={<DashboardMasterLayout />}>
          {/* default route: If unspecified, navigate to dashboard */}
          <Route index element={<Navigate to={defaultRoute || NAVIGATE_LINKS.DASHBOARD.ROOT_PATH} replace={true} />} />

          {/* default route: If you came from login page auth */}
          {
            (locationState?.from?.pathname &&
            !publicUrls.some((substr) => locationState?.from?.pathname.startsWith(substr))) ? (
              // navigate to previous URL
              <Route
                path={NAVIGATE_LINKS.AUTH.ROOT_PATH}
                element={
                  <Navigate
                    to={`${locationState.from.pathname}${locationState.from.search}`}
                    replace={true}
                  />
                }
              />
            )
            :  locationState ?
              (
                <Route
                  path={NAVIGATE_LINKS.AUTH.ROOT_PATH}
                  element={<Navigate to={locationState} replace={true} />}
                />
              )
            : (
              // navigate to dashboard
              <Route
                path={NAVIGATE_LINKS.AUTH.ROOT_PATH}
                element={<Navigate to={defaultRoute} replace={true} />}
              />
            )}

          {/* Register all private urls with Role Guards below */}
          {/* Dashboard Module */}
          <Route
            path={NAVIGATE_LINKS.DASHBOARD.ROOT_PATH}
            element={
              <RequireAuth
                allowedModules={[MODULES.DashboardPage]}
                component={<SuspensedView><DashboardWrapper /></SuspensedView>}
              />
            }
          />
          {/* FeedbackArchive Module */}
          <Route
            path={NAVIGATE_LINKS.FEEDBACK.ARCHIVE}
            element={
              <RequireAuth
                allowedModules={[MODULES.FeedbackArchivePage]}
                component={<SuspensedView><ArchiveWrapper /></SuspensedView>}
              />
            }
          />
          {/* FeedbackInbox Module */}
          <Route
            path={NAVIGATE_LINKS.FEEDBACK.INBOX}
            element={
              <RequireAuth
                allowedModules={[MODULES.FeedbackInboxPage]}
                component={<SuspensedView><InboxWrapper /></SuspensedView>}
              />
            }
          />
          
          {/* Feedback Overview Module */}
          <Route
            path={NAVIGATE_LINKS.FEEDBACK.OVERVIEW}
            element={
              <RequireAuth
                allowedModules={[MODULES.FeedbackOverviewPage]}
                component={<SuspensedView><OverviewWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.FEEDBACK.DETAIL}
            element={<SuspensedView><FeedbackDetailWrapper /></SuspensedView>}
          />
          {/* Forms Module */}
          <Route
            path={NAVIGATE_LINKS.FORMS.OVERVIEW}
            element={
              <RequireAuth allowedModules={[MODULES.FormsPage]} component={<SuspensedView><FormWrapper /></SuspensedView>} />
            }
          />
          <Route
            path={NAVIGATE_LINKS.FORMS.CREATE}
            element={
              <RequireAuth
                allowedModules={[MODULES.FormsEditFunc]}
                component={<SuspensedView><CreateFormWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.FORMS.EDIT}
            element={
              <RequireAuth
                allowedModules={[MODULES.FormsEditFunc]}
                component={<SuspensedView><EditFormWrapper /></SuspensedView>}
              />
            }
          />
          {/* Setup - users module */}
          <Route
            path={NAVIGATE_LINKS.SETUP.USERS}
            element={
              <RequireAuth allowedModules={[MODULES.SetupUsersPage]} component={<SuspensedView><UserWrapper /></SuspensedView>} />
            }
          />
          {/* Setup - locations module */}
          <Route
            path={NAVIGATE_LINKS.SETUP.LOCATION}
            element={
              <RequireAuth
                allowedModules={[MODULES.SetupLocationPage]}
                component={<SuspensedView><LocationWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.SETUP.LOCATION_LOC}
            element={
              <RequireAuth
                allowedModules={[MODULES.SetupLocationPage]}
                component={<SuspensedView><LocationLocWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.SETUP.LOCATION_DEPT}
            element={
              <RequireAuth
                allowedModules={[MODULES.SetupLocationPage]}
                component={<SuspensedView><LocationDeptWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.SETUP.LOCATION_AREA}
            element={
              <RequireAuth
                allowedModules={[MODULES.SetupLocationPage]}
                component={<SuspensedView><LocationAreaWrapper /></SuspensedView>}
              />
            }
          />
          {/* Setup - roles module */}
          <Route
            path={NAVIGATE_LINKS.SETUP.ROLES_AND_MODULES}
            element={
              <RequireAuth
                allowedModules={[MODULES.SetupRolesAndModulesPage]}
                component={<SuspensedView><RoleWrapper /></SuspensedView>}
              />
            }
          />
          {/* Setup - Feedback module */}
          <Route
            path={NAVIGATE_LINKS.SETUP.FEEDBACK_CATEGORIES}
            element={
              <RequireAuth
                allowedModules={[MODULES.SetupCategoriesPage]}
                component={<SuspensedView><FeedbackWrapper /></SuspensedView>}
              />
            }
          />
          {/* Report module */}
          <Route
            path={NAVIGATE_LINKS.REPORTS.OVERVIEW}
            element={
              <RequireAuth
                allowedModules={[MODULES.ReportsOverviewPage]}
                component={<SuspensedView><ReportOverviewWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.REPORTS.DATA_USAGE}
            element={
              <RequireAuth
                allowedModules={[MODULES.ReportsDataUsagePage]}
                component={<SuspensedView><ReportDataUsageWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.REPORTS.COMPARISON}
            element={
              <RequireAuth
                allowedModules={[MODULES.ReportsComparisonPage]}
                component={<SuspensedView><ReportComparisonWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.REPORTS.TAT}
            element={
              <RequireAuth
                allowedModules={[MODULES.ReportsTatPage]}
                component={<SuspensedView><ReportTATWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.REPORTS.SUMMARY}
            element={
              <RequireAuth
                allowedModules={[MODULES.ReportsSummaryPage]}
                component={<SuspensedView><ReportSummaryWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            path={NAVIGATE_LINKS.REPORTS.LOGS}
            element={
              <RequireAuth
                allowedModules={[MODULES.ReportsFeedbackLogPage]}
                component={<SuspensedView><ReportLogsWrapper /></SuspensedView>}
              />
            }
          />
          <Route
            element={
              <RequireAuth
                allowedModules={[MODULES.FeedbackInboxPage]}
                component={<SuspensedView><FeedbackInbox /></SuspensedView>}
              />
            }
          >
            <Route path={NAVIGATE_LINKS.FEEDBACK.INBOX_EMAIL} element={<SuspensedView><FeedbackInboxEmail /></SuspensedView>} />
            <Route
              path={NAVIGATE_LINKS.FEEDBACK.INBOX_EMAIL_DETAIL}
              element={<SuspensedView><FeedbackEmailDetail /></SuspensedView>}
            />
            <Route
              path={NAVIGATE_LINKS.FEEDBACK.INBOX_EMAIL_LABEL}
              element={<SuspensedView><FeedbackInboxEmailLabel /></SuspensedView>}
            />
            <Route path={NAVIGATE_LINKS.FEEDBACK.STARRED_EMAIL} element={<SuspensedView><FeedbackStarred /></SuspensedView>} />
            <Route path={NAVIGATE_LINKS.FEEDBACK.SENT_EMAIL} element={<SuspensedView><FeedbackSent /></SuspensedView>} />
            <Route
              path={NAVIGATE_LINKS.FEEDBACK.ARCHIVE_EMAIL}
              element={<SuspensedView><FeedbackEmailArchive /></SuspensedView>}
            />
            <Route
              path={NAVIGATE_LINKS.FEEDBACK.LABEL_SETTING}
              element={<SuspensedView><FeedbackEmailLabelSetting /></SuspensedView>}
            />
          </Route>
          {/* Register all private urls below without role restrictions */}
          <Route path={NAVIGATE_LINKS.DASHBOARD.NOTIFICATIONS} element={<SuspensedView><NotificationWrapper /></SuspensedView>} />
          <Route path={NAVIGATE_LINKS.UserDetails.ROOT_PATH} element={<SuspensedView><UserProfileWrapper /></SuspensedView>} />
          <Route path={NAVIGATE_LINKS.AUTH.LOGOUT} element={<LogoutWrapper />} />

          <Route element={<ErrorLayout />}>
            <Route path={NAVIGATE_LINKS.ERRORS.ERROR403} element={<Error403 />} />
            <Route path={NAVIGATE_LINKS.ERRORS.ERROR404} element={<Error404 />} />
            <Route path={NAVIGATE_LINKS.ERRORS.ERROR500} element={<Error500 />} />
          </Route>
          {/* <Route element={<FeedbackInbox />}>
            <Route path={NAVIGATE_LINKS.FEEDBACK.INBOX_EMAIL} element={<FeedbackInboxEmail />} />
            <Route
              path={NAVIGATE_LINKS.FEEDBACK.INBOX_EMAIL_LABEL}
              element={<FeedbackInboxEmailLabel />}
            />
            <Route
              path={NAVIGATE_LINKS.FEEDBACK.INBOX_EMAIL_DETAIL}
              element={<FeedbackEmailDetail />}
            />
            <Route path={NAVIGATE_LINKS.FEEDBACK.STARRED_EMAIL} element={<FeedbackStarred />} />
            <Route path={NAVIGATE_LINKS.FEEDBACK.SENT_EMAIL} element={<FeedbackSent />} />
            <Route path={NAVIGATE_LINKS.FEEDBACK.DRAFT} element={<FeedbackDraft />} />
            <Route path={NAVIGATE_LINKS.FEEDBACK.JUNK} element={<FeedbackJunk />} />
            <Route
              path={NAVIGATE_LINKS.FEEDBACK.LABEL_SETTING}
              element={<FeedbackEmailLabelSetting />}
            />
          </Route> */}
          {/* <Route path={NAVIGATE_LINKS.FEEDBACK.OVERVIEW} element={<OverviewWrapper />} />
          <Route path={NAVIGATE_LINKS.FORMS.OVERVIEW} element={<FormWrapper />} />
          <Route path={NAVIGATE_LINKS.FORMS.CREATE} element={<CreateFormWrapper />} />
          <Route path={NAVIGATE_LINKS.FORMS.EDIT} element={<EditFormWrapper />} />
          <Route path={NAVIGATE_LINKS.SETUP.USERS} element={<UserWrapper />} />
          <Route path={NAVIGATE_LINKS.SETUP.LOCATION} element={<LocationWrapper />} />
          <Route path={NAVIGATE_LINKS.SETUP.ROLES_AND_MODULES} element={<RoleWrapper />} />
          <Route path={NAVIGATE_LINKS.AUTH.LOGOUT} element={<LogoutWrapper />} />*/}

          {/* 404 not found */}
          <Route
            path='*'
            element={
              <Navigate
                to={NAVIGATE_LINKS.ERRORS.ERROR404}
                replace={true}
                state={{ from: location }}
              />
            }
          />
        </Route>
      </Routes>
    </>
  )
}

export { PrivateRoute }
