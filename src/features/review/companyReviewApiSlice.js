import { apiSlice } from '../../store/api/apiSlice';

export const companyReviewApiSlice = apiSlice.enhanceEndpoints({ addTagTypes: ['CompanyReview'] }).injectEndpoints({
    endpoints: (builder) => ({
        generateReviewReport: builder.mutation({
            query: (months) => ({ url: '/reviews/hr/analytics', method: 'GET', params: { months } }),
        }),
        eligibleCompanies: builder.query({
            query: () => '/reviews/companies',
            keepUnusedDataFor: 0,
        }),
        submitReview: builder.mutation({
            query: (body) => ({ url: '/reviews', method: 'POST', body }),
            invalidatesTags: (result) => (result ? ['CompanyReview'] : []),
        }),
        postReviewResponse: builder.mutation({
            query: ({ id, responseContent }) => ({
                url: '/reviews/hr/' + id + '/responses',
                method: 'POST',
                body: { responseContent },
            }),
            invalidatesTags: (result) => (result ? ['CompanyReview'] : []),
        }),
        getCompanyReviews: builder.query({
            query: ({ params, hr }) => ({ url: hr ? '/reviews/hr' : '/reviews', params }),
            providesTags: ['CompanyReview'],
            keepUnusedDataFor: 0,
        }),
    }),
});

export const {
    useGenerateReviewReportMutation,
    useEligibleCompaniesQuery,
    useSubmitReviewMutation,
    usePostReviewResponseMutation,
    useGetCompanyReviewsQuery,
} = companyReviewApiSlice;
