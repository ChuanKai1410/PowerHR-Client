import { useState } from 'react';
import PropTypes from 'prop-types';
import {
    Alert,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stack,
    Rating,
    Typography,
    TextField,
} from '@mui/material';
import { usePostReviewResponseMutation } from '@features/review/companyReviewApiSlice';

export default function ManageReviewResponse({ review, onPosted }) {
    const [open, setOpen] = useState(false);
    const [text, setText] = useState('');
    const [warning, setWarning] = useState('');
    const [post, { isLoading }] = usePostReviewResponseMutation();
    function close() {
        setOpen(false);
        setText('');
        setWarning('');
    }
    async function submit(event) {
        event.preventDefault();
        if (!text.trim()) return setWarning('Enter a response before posting.');
        try {
            await post({ id: review._id, responseContent: text.trim() }).unwrap();
            close();
            onPosted();
        } catch {
            setWarning('Could not post your response. Check your connection and try again.');
        }
    }
    return (
        <>
            <Button variant="contained" size="small" onClick={() => setOpen(true)}>
                Respond
            </Button>
            <Dialog open={open} onClose={isLoading ? undefined : close} fullWidth aria-labelledby="response-title">
                <form onSubmit={submit}>
                    <DialogTitle id="response-title">Respond to review</DialogTitle>
                    <DialogContent>
                        <Stack spacing={2} sx={{ pt: 1, overflowWrap: 'anywhere' }}>
                            <Typography variant="subtitle1">{review.reviewTitle}</Typography>
                            <Rating value={review.rating} readOnly size="small" />
                            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                                {review.reviewContent}
                            </Typography>
                            <TextField
                                multiline
                                minRows={4}
                                label="Your public response"
                                helperText="Everyone who can view this review will see your response."
                                autoFocus
                                value={text}
                                inputProps={{ maxLength: 2000 }}
                                disabled={isLoading}
                                onChange={(e) => {
                                    setText(e.target.value);
                                    setWarning('');
                                }}
                            />
                            {warning && <Alert severity="error">{warning}</Alert>}
                        </Stack>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={close} disabled={isLoading}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isLoading} variant="contained">
                            Post response
                        </Button>
                    </DialogActions>
                </form>
            </Dialog>
        </>
    );
}
ManageReviewResponse.propTypes = { review: PropTypes.object.isRequired, onPosted: PropTypes.func.isRequired };
