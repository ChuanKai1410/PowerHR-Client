import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Alert, Box, Button, Card, LinearProgress, Pagination, Stack, Typography } from '@mui/material';
import { useGetCompanyReviewsQuery } from '@features/review/companyReviewApiSlice';
import ReviewCard from './ReviewCard';

export default function CompanyReviews() {
    const user = useSelector((state) => state.auth.user);
    const [search, setSearch] = useSearchParams();
    const companyId = search.get('companyId') || undefined;
    const [page, setPage] = useState(1);
    const allowed = user.role === 'Applicant';
    const {
        currentData: data,
        isFetching,
        isError,
        refetch,
    } = useGetCompanyReviewsQuery(
        { account: user._id, params: { companyId, page } },
        { skip: !allowed, refetchOnMountOrArgChange: true },
    );
    if (!allowed) return <Alert severity="warning">Applicant access required.</Alert>;
    return (
        <Stack spacing={2.5} sx={{ pb: 5 }}>
            <Helmet>
                <title>Company Reviews | PowerHR</title>
            </Helmet>
            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                useFlexGap
                flexWrap="wrap"
                gap={1}
            >
                <Typography variant="h4" component="h1">
                    {data?.company?.name || 'Company Reviews'}
                </Typography>
                {companyId && (
                    <Button
                        onClick={() => {
                            setSearch({});
                            setPage(1);
                        }}
                    >
                        All companies
                    </Button>
                )}
            </Stack>
            {data && (
                <Box display="grid" gap={2} gridTemplateColumns={{ xs: '1fr', sm: 'repeat(3,minmax(0,1fr))' }}>
                    {[
                        ['Average rating', data.averageRating == null ? '—' : data.averageRating.toFixed(1) + ' ★'],
                        ['Total reviews', data.total.toLocaleString()],
                        ['Most reviewed', data.mostReviewed || '—'],
                    ].map(([label, value]) => (
                        <Card key={label} sx={{ p: 2.5 }}>
                            <Typography variant="overline" color="text.secondary">
                                {label}
                            </Typography>
                            <Typography variant="h5" sx={{ overflowWrap: 'anywhere' }}>
                                {value}
                            </Typography>
                        </Card>
                    ))}
                </Box>
            )}
            {isFetching && <LinearProgress aria-label="Loading reviews" />}
            {isError ? (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" onClick={refetch}>
                            Retry
                        </Button>
                    }
                >
                    Could not load reviews.
                </Alert>
            ) : (
                data && (
                    <>
                        {data.total === 0 && <Alert severity="info">No Reviews Available.</Alert>}
                        {data.items.map((review) => (
                            <ReviewCard key={review._id} review={review} />
                        ))}
                        {data.total > data.pageSize && (
                            <Pagination
                                count={Math.ceil(data.total / data.pageSize)}
                                page={page}
                                onChange={(_, value) => setPage(value)}
                            />
                        )}
                    </>
                )
            )}
        </Stack>
    );
}
