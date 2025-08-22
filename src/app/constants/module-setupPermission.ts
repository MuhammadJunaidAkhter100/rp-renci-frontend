import { MODULES } from './module-permission'

// This file is used for UI map iteration in Setup - Roles and moudules
// The objective is to be able to control the order of the items 
// in case we need to decide which items come first in UI

export type Permissions = Permission[]

export interface Permission {
  module: string
  items: any[]
  subModule: SubModule[]
}

export interface SubModule {
  name: string
  items: any[]
}

export const PERMISSIONS: Permissions = [
  {
    module: 'Dashboard',
    items: [
      MODULES.DashboardPage,
      MODULES.DashboardViewFeedbackFunc,
      MODULES.DashboardCaseTaggingFunc,
      MODULES.DashboardArchiveFunc,
    ],
    subModule: [],
  },
  {
    module: 'Feedback',
    items: [],
    subModule: [
      {
        name: 'Overview',
        items: [
          MODULES.FeedbackOverviewPage,
          MODULES.FeedbackOverviewCaseTaggingFunc,
          MODULES.FeedbackOverviewArchiveFunc,
          MODULES.FeedbackOverviewEditFeedbackFunc,
          MODULES.FeedbackOverviewEditCloseDate
        ],
      },
      {
        name: 'Archive',
        items: [MODULES.FeedbackArchivePage],
      },
      {
        name: 'Inbox',
        items: [
          MODULES.FeedbackInboxPage,
          MODULES.FeedbackInboxSendReplyEmailFunc,
          MODULES.FeedbackAlertSystem,
          MODULES.FeedbackAlertHardcopyAndQr
        ],
      },
    ],
  },
  {
    module: 'Forms',
    items: [MODULES.FormsPage, MODULES.FormsEditFunc, MODULES.FormsDeleteFunc],
    subModule: [],
  },
  {
    module: 'Setup',
    items: [],
    subModule: [
      {
        name: 'Users',
        items: [
          MODULES.SetupUsersPage,
          MODULES.SetupUsersEditFunc,
          MODULES.SetupUsersDeleteFunc,
        ],
      },
      {
        name: 'Roles and Modules',
        items: [MODULES.SetupRolesAndModulesPage, MODULES.SetupRolesAndModulesEditFunc],
      },
      {
        name: 'Location Data',
        items: [
          MODULES.SetupLocationPage,
          MODULES.SetupLocationEditFunc,
          MODULES.SetupLocationDeleteFunc,
        ],
      },
      {
        name: 'Categories',
        items: [
          MODULES.SetupCategoriesPage,
          MODULES.SetupCategoriesEditFunc,
          MODULES.SetupCategoriesDeleteFunc,
        ],
      },
    ],
  },
  {
    module: 'Reports',
    items: [
      MODULES.ReportsOverviewPage,
      MODULES.ReportsTatPage,
      MODULES.ReportsSummaryPage,
      MODULES.ReportsFeedbackLogPage,
      MODULES.ReportsDataUsagePage,
    ],
    subModule: [],
  },
]
