import { useState } from 'react';
import PropTypes from 'prop-types';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    LinearProgress,
    MenuItem,
    Rating,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useEligibleCompaniesQuery, useSubmitReviewMutation } from '@features/review/companyReviewApiSlice';
import { salaryBands, scores } from './reviewFields';

export default function SubmitStructuredReview({ account, companyId, onClose, onPublished }) {
    const { currentData, isFetching, isError, refetch } = useEligibleCompaniesQuery(account, {
        refetchOnMountOrArgChange: true,
    });
    const [publish, { isLoading }] = useSubmitReviewMutation();
    const [selected, setSelected] = useState('');
    const [values, setValues] = useState({});
    const [message, setMessage] = useState('');
    const items = currentData?.items || [];
    const company =
        items.find((c) => c._id === (selected || companyId)) || (items.length === 1 && !companyId ? items[0] : null);
    const update = (name, value) => {
        setValues((old) => ({ ...old, [name]: value }));
        setMessage('');
    };
    const input = (name) => ({
        value: values[name] || '',
        onChange: (e) => update(name, e.target.value),
        disabled: isLoading,
    });
    const submit = async (event) => {
        event.preventDefault();
        if (isLoading || !company?.remaining) return;
        if (scores.some(([name]) => !values[name]))
            return setMessage('Rate your overall experience and all five categories.');
        if (!values.reviewTitle?.trim() || !values.reviewContent?.trim())
            return setMessage('Enter a review title and comment.');
        const body = Object.fromEntries(Object.entries(values).filter(([, v]) => typeof v !== 'string' || v.trim()));
        try {
            await publish({ ...body, companyId: company._id }).unwrap();
            onPublished(company._id);
        } catch (error) {
            if ([409, 403].includes(error.status)) refetch();
            setMessage(error.data?.error || 'Could not publish your review. Check your connection and try again.');
        }
    };
    return (
        <Dialog
            open
            fullWidth
            maxWidth="md"
            onClose={isLoading ? undefined : onClose}
            aria-labelledby="submit-review-title"
        >
            <DialogTitle id="submit-review-title">Submit your review</DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2.5}>
                    {isFetching && <LinearProgress />}
                    {isError ? (
                        <Alert severity="error" action={<Button onClick={refetch}>Retry</Button>}>
                            Could not retrieve your accepted applications.
                        </Alert>
                    ) : currentData && !items.length ? (
                        <Alert severity="info">
                            You need an accepted application at a company before you can review it.
                        </Alert>
                    ) : (
                        currentData && (
                            <>
                                <Alert severity="info">
                                    Your name and account details stay private. Your review and any optional details you
                                    enter are public. Avoid names, contact information and details that identify you or
                                    others.
                                </Alert>
                                {companyId && !selected && !company && (
                                    <Alert severity="warning">
                                        You have no accepted application at this company. Choose another eligible
                                        company.
                                    </Alert>
                                )}
                                <TextField
                                    select
                                    required
                                    label="Company"
                                    disabled={isLoading}
                                    value={company?._id || ''}
                                    onChange={(e) => {
                                        setSelected(e.target.value);
                                        setMessage('');
                                    }}
                                    helperText="Up to three reviews per company across all accepted jobs."
                                >
                                    {items.map((c) => (
                                        <MenuItem value={c._id} key={c._id}>
                                            {[c.name, c.address?.city, c.address?.state].filter(Boolean).join(' · ')} ·{' '}
                                            {c.remaining} left
                                        </MenuItem>
                                    ))}
                                </TextField>
                                {company?.remaining === 0 && (
                                    <Alert severity="warning">
                                        You have reached the limit of three reviews for this company.
                                    </Alert>
                                )}
                                {!!company?.remaining && (
                                    <>
                                        <Box
                                            display="grid"
                                            gap={2}
                                            gridTemplateColumns={{ xs: '1fr', md: 'repeat(3,1fr)' }}
                                        >
                                            <TextField
                                                label="Role (optional)"
                                                {...input('jobTitle')}
                                                inputProps={{ maxLength: 100 }}
                                            />
                                            <TextField
                                                label="Employment type (optional)"
                                                select
                                                {...input('employmentType')}
                                            >
                                                <MenuItem value="">Not shared</MenuItem>
                                                {['full-time', 'part-time', 'contract', 'internship', 'freelance'].map(
                                                    (v) => (
                                                        <MenuItem value={v} key={v}>
                                                            {v}
                                                        </MenuItem>
                                                    ),
                                                )}
                                            </TextField>
                                            <TextField
                                                label="Monthly salary (optional)"
                                                select
                                                {...input('salaryRange')}
                                            >
                                                <MenuItem value="">Not shared</MenuItem>
                                                {salaryBands.map((v) => (
                                                    <MenuItem key={v} value={v}>
                                                        {v}
                                                    </MenuItem>
                                                ))}
                                            </TextField>
                                        </Box>
                                        <Typography variant="subtitle2">
                                            Rate each area from 1 to 5 stars. Choose your overall score separately.
                                        </Typography>
                                        <Box display="grid" gap={2} gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }}>
                                            {scores.map(([name, label]) => (
                                                <Stack key={name} spacing={0.5} role="group" aria-label={label}>
                                                    <Typography variant="body2">{label}</Typography>
                                                    <Rating
                                                        name={name}
                                                        disabled={isLoading}
                                                        value={values[name] || 0}
                                                        onChange={(_, v) => update(name, v)}
                                                    />
                                                </Stack>
                                            ))}
                                        </Box>
                                        <TextField
                                            required
                                            label="Review title"
                                            inputProps={{ maxLength: 140 }}
                                            {...input('reviewTitle')}
                                        />
                                        <TextField
                                            required
                                            multiline
                                            minRows={3}
                                            label="Review comment"
                                            inputProps={{ maxLength: 4000 }}
                                            {...input('reviewContent')}
                                        />
                                    </>
                                )}
                            </>
                        )
                    )}
                    {message && <Alert severity="error">{message}</Alert>}
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button disabled={isLoading} onClick={onClose}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    disabled={!company?.remaining || isLoading || isFetching || isError}
                    onClick={submit}
                >
                    {isLoading ? 'Publishing…' : 'Publish anonymously'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
SubmitStructuredReview.propTypes = {
    account: PropTypes.string.isRequired,
    companyId: PropTypes.string,
    onClose: PropTypes.func.isRequired,
    onPublished: PropTypes.func.isRequired,
};
