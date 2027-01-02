import ExportReport from './ExportReport';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import PropTypes from 'prop-types';
import { Alert, Box, Button, Card, LinearProgress, MenuItem, Stack, TextField, Typography } from '@mui/material';
import PATHS from '@constants/routes/paths';
import { useGenerateReviewReportMutation } from '@features/review/companyReviewApiSlice';
import { reportDetails, reportTitle, trendPoints } from './reportData';

function Chart({ title, rows, score = false }) {
    const max = score ? 5 : Math.max(1, ...rows.map(([, n]) => n));
    return (
        <Card sx={{ p: 2.5 }}>
            <Typography variant="h6" mb={2}>
                {title}
            </Typography>
            <Stack spacing={1.5}>
                {rows.map(([label, n]) => (
                    <Box
                        key={label}
                        display="grid"
                        alignItems="center"
                        gap={1.5}
                        gridTemplateColumns={score ? 'minmax(95px, 30%) 1fr 52px' : '68px 1fr 45px'}
                    >
                        <Typography variant="body2">{label}</Typography>
                        <LinearProgress
                            aria-label={label}
                            variant="determinate"
                            value={((n ?? 0) * 100) / max}
                            sx={{ height: 9, borderRadius: 5 }}
                            color={score ? 'success' : 'primary'}
                        />
                        <Typography textAlign="right" variant="subtitle2">
                            {n == null ? 'N/A' : score ? n.toFixed(2) : n}
                        </Typography>
                    </Box>
                ))}
            </Stack>
        </Card>
    );
}
Chart.propTypes = { title: PropTypes.string.isRequired, rows: PropTypes.array.isRequired, score: PropTypes.bool };

function Report({ report }) {
    const info = reportDetails(report);
    const trend = trendPoints(info.months);
    return (
        <Stack spacing={2}>
            <Card sx={{ px: 3, py: 2.5, overflowWrap: 'anywhere' }}>
                <Typography variant="overline" color="primary.main">
                    Company information
                </Typography>
                <Typography variant="h5">{report.companyName}</Typography>
                <Typography variant="body2" color="text.secondary">
                    {info.industry} · {report.employees} current employees
                </Typography>
                <Typography mt={2} variant="body2">
                    {info.period} · Generated {info.generated}
                </Typography>
            </Card>
            <Box
                display="grid"
                gap={1.5}
                gridTemplateColumns={{ xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(5,minmax(0,1fr))' }}
            >
                {info.summary.map(([name, value], i) => (
                    <Card
                        key={name}
                        sx={{
                            p: 2,
                            borderTop: 3,
                            borderColor: [
                                'warning.main',
                                'primary.main',
                                'success.main',
                                'text.secondary',
                                'error.main',
                            ][i],
                        }}
                    >
                        <Typography variant="body2" color="text.secondary">
                            {name}
                        </Typography>
                        <Typography variant="h5">{value}</Typography>
                    </Card>
                ))}
            </Box>
            <Box display="grid" gap={2} gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}>
                <Chart title="Rating distribution" rows={info.stars} />
                <Chart title="Category averages out of 5" rows={info.categories} score />
            </Box>
            <Card sx={{ p: 2.5, minWidth: 0 }}>
                <Typography variant="h6">Reviews per month</Typography>
                <Box sx={{ overflowX: 'auto', color: 'primary.main' }}>
                    <svg
                        role="img"
                        aria-label={trend.map((p) => p.label + ' — ' + p.count).join(', ')}
                        viewBox="0 0 520 162"
                        style={{ width: '100%', minWidth: trend.length * 58, maxHeight: 265, display: 'block' }}
                    >
                        {[26, 79, 132].map((y) => (
                            <line key={y} x1={15} x2={505} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.18" />
                        ))}
                        {trend.length > 1 && (
                            <polyline
                                points={trend.map((p) => p.x + ',' + p.y).join(' ')}
                                stroke="currentColor"
                                fill="none"
                                strokeWidth="2"
                            />
                        )}
                        {trend.map(({ label, count, x, y }) => (
                            <Box key={label} component="g" sx={{ fill: (theme) => theme.palette.text.primary }}>
                                <circle cx={x} cy={y} r="3" fill="currentColor" />
                                <text x={x} y={y - 9} fontSize={10} textAnchor="middle">
                                    {count}
                                </text>
                                <text x={x} y={152} fontSize={9} textAnchor="middle">
                                    {label}
                                </text>
                            </Box>
                        ))}
                    </svg>
                </Box>
            </Card>
            <Typography variant="caption" color="text.secondary">
                Sentiment uses overall stars only. Categories are scored separately. Counts include all published
                reviews, including repeat reviews.
            </Typography>
        </Stack>
    );
}
Report.propTypes = { report: PropTypes.object.isRequired };

export default function ReviewAnalytics() {
    const user = useSelector((state) => state.auth.user);
    if (user.role !== 'HR') return <Alert severity="warning">HR access required.</Alert>;
    return <ReportPage key={user._id} />;
}

function ReportPage() {
    const [months, setMonths] = useState(6);
    const [generate, { data, isLoading, isSuccess, error, reset }] = useGenerateReviewReportMutation();
    return (
        <Stack spacing={2.5} pb={4}>
            <Helmet>
                <title>{reportTitle} | PowerHR</title>
            </Helmet>
            <Button component={Link} sx={{ alignSelf: 'start' }} to={PATHS.REVIEWS}>
                Back to reviews
            </Button>
            <Typography component="h1" variant="h4">
                {reportTitle}
            </Typography>
            <Card sx={{ p: 2.5 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'center' }} flexWrap="wrap">
                    <TextField
                        label="Report period"
                        select
                        size="small"
                        disabled={isLoading}
                        value={months}
                        sx={{ minWidth: 200 }}
                        onChange={(e) => {
                            reset();
                            setMonths(e.target.value);
                        }}
                    >
                        {[1, 3, 6, 12].map((n) => (
                            <MenuItem key={n} value={n}>
                                {n === 1 ? 'This month' : 'Last ' + n + ' months'}
                            </MenuItem>
                        ))}
                    </TextField>
                    <Button disabled={isLoading} variant="contained" onClick={() => generate(months)}>
                        Generate report
                    </Button>
                    {isSuccess && <ExportReport report={data} />}
                </Stack>
                <Typography mt={1.5} variant="body2" color="text.secondary">
                    Includes the current month to date in Malaysia. At least two published reviews are required.
                </Typography>
            </Card>
            {isLoading && <LinearProgress aria-label="Generating report" />}
            {error && (
                <Alert severity={error.status === 422 ? 'info' : 'error'}>
                    {error.status === 422
                        ? 'Insufficient Review Data. Try a longer period.'
                        : 'Report generation failed. Please try again.'}
                </Alert>
            )}
            {isSuccess && <Report report={data} />}
        </Stack>
    );
}
