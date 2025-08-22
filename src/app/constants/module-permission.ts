// This constants file must match API from
// {{ApiUrl}}permissions/:page/:limit/:sortBy/:sortDir?text=
// module-permission.json contains the data loaded to DB

export const SUPERADMIN_ID = 1

export const MODULES = {
  DashboardPage: {
    code: 'dashboard - view dashboard page',
  },
  DashboardViewFeedbackFunc: {
    code: 'dashboard - view feedback table',
    parentCode: 'dashboard - view dashboard page',
  },
  DashboardCaseTaggingFunc: {
    code: 'dashboard - case tagging',
    parentCode: 'dashboard - view dashboard page',
  },
  DashboardArchiveFunc: {
    code: 'dashboard - archive feedback',
    parentCode: 'dashboard - view dashboard page',
  },
  FeedbackOverviewPage: {
    code: 'feedback (overview) - view',
  },
  FeedbackOverviewCaseTaggingFunc: {
    code: 'feedback (overview) - case tagging',
    parentCode: 'feedback (overview) - view',
  },
  FeedbackOverviewArchiveFunc: {
    code: 'feedback (overview) - archive feedback',
    parentCode: 'feedback (overview) - view',
  },
  FeedbackOverviewEditFeedbackFunc: {
    code: 'feedback (overview) - edit',
    parentCode: 'feedback (overview) - view',
  },
  FeedbackOverviewEditCloseDate: {
    code: 'feedback (overview) - edit closing date',
    parentCode: 'feedback (overview) - view',
  },
  FeedbackArchivePage: {
    code: 'feedback (archive) - view',
  },
  FeedbackInboxPage: {
    code: 'feedback (inbox) - view',
  },
  FeedbackInboxSendReplyEmailFunc: {
    code: 'feedback (inbox) - edit',
    parentCode: 'feedback (inbox) - view',
  },
  FeedbackAlertSystem: {
    code: "Receive email notifications (newly created, assigned feedback, overdue, all status)",
    parentCode: 'feedback (inbox) - view',
  },
  FeedbackAlertHardcopyAndQr: {
    code: "Receive email notification for add feedback(Hard copy + QR code)",
    parentCode: 'feedback (inbox) - view',
  },
  FormsPage: {
    code: 'forms - view',
  },
  FormsEditFunc: {
    code: 'forms - edit',
    parentCode: 'forms - view',
  },
  FormsDeleteFunc: {
    code: 'forms - delete',
    parentCode: 'forms - view',
  },
  ReportsOverviewPage: {
    code: 'reports (overview)',
  },
  ReportsTatPage: {
    code: 'reports (turn around time)',
  },
  ReportsSummaryPage: {
    code: 'reports (feedback summary)',
  },
  ReportsFeedbackLogPage: {
    code: 'reports (feedback log)',
  },
  ReportsDataUsagePage: {
    code: 'reports (data usage)',
  },
  ReportsComparisonPage: {
    code: 'reports (comparison)',
  },
  SetupCategoriesPage: {
    code: 'setup (categories) - view',
  },
  SetupCategoriesEditFunc: {
    code: 'setup (categories) - edit',
    parentCode: 'setup (categories) - view',
  },
  SetupCategoriesDeleteFunc: {
    code: 'setup (categories) - delete',
    parentCode: 'setup (categories) - view',
  },
  SetupLocationPage: {
    code: 'setup (location data) - view',
  },
  SetupLocationEditFunc: {
    code: 'setup (location data) - edit',
    parentCode: 'setup (location data) - view',
  },
  SetupLocationDeleteFunc: {
    code: 'setup (location data) - delete',
    parentCode: 'setup (location data) - view',
  },
  SetupRolesAndModulesPage: {
    code: 'setup (roles and modules) - view',
  },
  SetupRolesAndModulesEditFunc: {
    code: 'setup (roles and modules) - edit',
    parentCode: 'setup (roles and modules) - view',
  },
  SetupUsersPage: {
    code: 'setup (users) - view',
  },
  SetupUsersEditFunc: {
    code: 'setup (users) - edit',
    parentCode: 'setup (users) - view',
  },
  SetupUsersDeleteFunc: {
    code: 'setup (users) - delete',
    parentCode: 'setup (users) - view',
  },
}
