import { apiSlice } from '../../store/api/apiSlice';

export const companyReviewApiSlice = apiSlice.enhanceEndpoints({ addTagTypes: ['CompanyReview'] }).injectEndpoints({
    endpoints: (builder) => ({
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

export const { usePostReviewResponseMutation, useGetCompanyReviewsQuery } = companyReviewApiSlice;
