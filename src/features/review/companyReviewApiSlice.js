import { apiSlice } from '../../store/api/apiSlice';

export const companyReviewApiSlice = apiSlice.enhanceEndpoints({ addTagTypes: ['CompanyReview'] }).injectEndpoints({
    endpoints: (builder) => ({
        getCompanyReviews: builder.query({
            query: ({ params }) => ({ url: '/reviews', params }),
            providesTags: ['CompanyReview'],
            keepUnusedDataFor: 0,
        }),
    }),
});

export const { useGetCompanyReviewsQuery } = companyReviewApiSlice;
