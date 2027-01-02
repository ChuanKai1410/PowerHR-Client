import PATHS from '@constants/routes/paths';
import PropTypes from 'prop-types';
import SubmitStructuredReview from './SubmitStructuredReview';
import ManageReviewResponse from './ManageReviewResponse';
import DynamicSortFilter from './DynamicSortFilter';
import { useState, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Alert, Box, Button, Card, LinearProgress, Pagination, Stack, Typography } from '@mui/material';
import { useGetCompanyReviewsQuery } from '@features/review/companyReviewApiSlice';
import ReviewCard from './ReviewCard';

export default function CompanyReviews() {
    const location = useLocation();
    const user = useSelector((state) => state.auth.user);
    const [published, setPublished] = useState(false);
    return (
        <>
            {published && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setPublished(false)}>
                    Review published anonymously.
                </Alert>
            )}
            <Dashboard key={user._id + location.search} onPublished={() => setPublished(true)} />
        </>
    );
}

function Dashboard({ onPublished }) {
    const [writing, setWriting] = useState(false);
    const [filters, setFilters] = useState({});
    const filter = useCallback((values) => {
        setPage(1);
        setFilters(values);
    }, []);
    const [posted, setPosted] = useState(false);
    const filtered = Boolean(filters.industry || filters.rating || filters.salaryRange || filters.search);
    const user = useSelector((state) => state.auth.user);
    const [search, setSearch] = useSearchParams();
    const hr = user.role === 'HR';
    const companyId = hr ? undefined : search.get('companyId') || undefined;
    const [page, setPage] = useState(1);
    const allowed = hr || user.role === 'Applicant';
    const {
        currentData: data,
        data: previous,
        isFetching,
        isError,
        refetch,
    } = useGetCompanyReviewsQuery(
        { account: user._id, hr, params: { ...filters, companyId, page } },
        { skip: !allowed, refetchOnMountOrArgChange: true, pollingInterval: hr ? 0 : 4000 },
    );
    if (!allowed) return <Alert severity="warning">Applicant or HR access required.</Alert>;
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
                {hr && (
                    <Button component={Link} variant="contained" to={PATHS.REVIEW_ANALYTICS}>
                        Review analytics
                    </Button>
                )}
                {!hr && (
                    <Button variant="contained" onClick={() => setWriting(true)}>
                        Submit review
                    </Button>
                )}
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
            {writing && !hr && (
                <SubmitStructuredReview
                    account={user._id}
                    companyId={companyId}
                    onClose={() => setWriting(false)}
                    onPublished={(id) => {
                        setWriting(false);
                        filter({});
                        setSearch({ companyId: id });
                        onPublished();
                    }}
                />
            )}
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
            <DynamicSortFilter
                filters={filters}
                onChange={filter}
                industries={previous?.industries || []}
                salaryRanges={previous?.salaryRanges || []}
                scoped={hr || Boolean(companyId)}
            />
            {posted && (
                <Alert severity="success" onClose={() => setPosted(false)}>
                    Response published.
                </Alert>
            )}
            {isFetching && !data && <LinearProgress aria-label="Loading reviews" />}
            {isError && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" onClick={refetch}>
                            Retry
                        </Button>
                    }
                >
                    {filtered ? 'Could not filter reviews.' : 'Could not load reviews.'}
                </Alert>
            )}
            {data && (
                <>
                    {data.total === 0 && (
                        <Alert severity="info">{filtered ? 'No matching results.' : 'No Reviews Available.'}</Alert>
                    )}
                    {data.items.map((review) => (
                        <ReviewCard key={review._id} review={review}>
                            {hr && <ManageReviewResponse review={review} onPosted={() => setPosted(true)} />}
                        </ReviewCard>
                    ))}
                    {data.total > data.pageSize && (
                        <Pagination
                            count={Math.ceil(data.total / data.pageSize)}
                            page={page}
                            onChange={(_, value) => setPage(value)}
                        />
                    )}
                </>
            )}
        </Stack>
    );
}

Dashboard.propTypes = { onPublished: PropTypes.func.isRequired };
