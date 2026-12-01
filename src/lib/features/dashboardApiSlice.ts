import {
  DashboardOverviewQueryParams,
  DashboardOverviewResponse,
} from "@/type/dashboard";
import { apiSlice } from "./apiSlice";

const dashboardApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    fetchDashboard: builder.query<
      DashboardOverviewResponse,
      DashboardOverviewQueryParams
    >({
      query: ({ endDate = "", startDate = "", paymentFilter = "selectedMonth", month = "" }) => ({
        url: `/api/dashboard/overview?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}&payment-filter=${encodeURIComponent(paymentFilter)}&month=${encodeURIComponent(month)}&year=2025`,
        method: "GET",
      }),
    }),
  }),
});

export const { useFetchDashboardQuery } = dashboardApiSlice;
