import { categories } from './reviewFields';
import PropTypes from 'prop-types';
import { useState } from 'react';
import { Avatar, Box, Button, Card, Chip, Collapse, Divider, Rating, Stack, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import PATHS from '@constants/routes/paths';

const date = (value) =>
    new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export default function ReviewCard({ review, children }) {
    const [expanded, setExpanded] = useState(false);
    const { company, rating, createdAt, reviewTitle, reviewContent, responses, salaryRange } = review;
    const detailId = 'review-' + review._id;
    return (
        <Card component="article" sx={{ p: { xs: 2, sm: 3 }, overflowWrap: 'anywhere' }}>
            <Stack spacing={2}>
                <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Avatar variant="rounded" sx={{ bgcolor: 'primary.lightest', color: 'primary.main' }}>
                        {company?.name[0]}
                    </Avatar>
                    <Box flex={1}>
                        <Typography variant="h6">{company?.name || 'Company unavailable'}</Typography>
                        <Stack direction="row" alignItems="center" spacing={1}>
                            <Rating size="small" value={rating} readOnly />
                            <Typography variant="body2">{rating} / 5</Typography>
                        </Stack>
                    </Box>
                    <Typography color="text.secondary" variant="caption">
                        {date(createdAt)}
                    </Typography>
                </Stack>
                <Box>
                    <Typography variant="subtitle1">{reviewTitle}</Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                            whiteSpace: 'pre-wrap',
                            ...(!expanded && {
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                            }),
                        }}
                    >
                        {reviewContent}
                    </Typography>
                </Box>
                <Collapse in={expanded} id={detailId}>
                    <Stack spacing={2}>
                        <Box display="grid" gap={1.5} gridTemplateColumns="repeat(auto-fit, minmax(140px, 1fr))">
                            {categories
                                .filter(([field]) => review[field] != null)
                                .map(([field, label]) => (
                                    <Stack key={field}>
                                        <Typography variant="caption">{label}</Typography>
                                        <Rating size="small" value={review[field]} readOnly />
                                    </Stack>
                                ))}
                        </Box>
                        {(review.jobTitle || review.employmentType) && (
                            <Typography variant="body2">
                                {[review.jobTitle, review.employmentType].filter(Boolean).join(' · ')}
                            </Typography>
                        )}
                        {salaryRange && <Typography variant="body2">Salary range · {salaryRange}</Typography>}
                        {responses.map((reply) => (
                            <Box key={reply._id} sx={{ borderLeft: 3, borderColor: 'primary.main', pl: 2 }}>
                                <Typography variant="subtitle2">Official response · {date(reply.createdAt)}</Typography>
                                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                    {reply.responseContent}
                                </Typography>
                            </Box>
                        ))}
                    </Stack>
                </Collapse>
                <Divider />
                <Stack direction="row" alignItems="center" useFlexGap flexWrap="wrap" gap={1}>
                    {company && !children && (
                        <Button size="small" component={Link} to={PATHS.REVIEWS + '?companyId=' + company._id}>
                            Company reviews
                        </Button>
                    )}
                    {responses.length > 0 && (
                        <Chip
                            size="small"
                            color="success"
                            variant="outlined"
                            label={'Official replies · ' + responses.length}
                        />
                    )}
                    <Box flex={1} />
                    <Button
                        size="small"
                        aria-expanded={expanded}
                        aria-controls={detailId}
                        onClick={() => setExpanded(!expanded)}
                    >
                        {expanded ? 'Show less' : 'View full review'}
                    </Button>
                    {children}
                </Stack>
            </Stack>
        </Card>
    );
}

ReviewCard.propTypes = { review: PropTypes.object.isRequired, children: PropTypes.node };
