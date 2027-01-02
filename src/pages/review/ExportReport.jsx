import { useState } from 'react';
import PropTypes from 'prop-types';
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    InputAdornment,
    Radio,
    RadioGroup,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { reportCsv } from './reportCsv';

export default function ExportReport({ report }) {
    const [open, setOpen] = useState(false);
    const [format, setFormat] = useState('pdf');
    const [filename, setFilename] = useState('company-reviews-report');
    const [busy, setBusy] = useState(false);
    const [failed, setFailed] = useState(false);
    const valid = !!filename.trim() && !/[<>:"/\\|?*]/.test(filename) && !filename.trim().endsWith('.');
    async function download() {
        setBusy(true);
        setFailed(false);
        try {
            const blob =
                format === 'csv'
                    ? new Blob([reportCsv(report)], { type: 'text/csv;charset=utf-8' })
                    : await (await import('./reportPdf')).reportPdf(report);
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = filename.trim() + '.' + format;
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 60000);
            setOpen(false);
        } catch {
            setFailed(true);
        } finally {
            setBusy(false);
        }
    }
    return (
        <>
            <Button
                disabled={busy}
                variant="outlined"
                onClick={() => {
                    setOpen(true);
                    setFailed(false);
                }}
            >
                Export report
            </Button>
            <Dialog
                open={open}
                fullWidth
                maxWidth="xs"
                onClose={busy ? undefined : () => setOpen(false)}
                aria-labelledby="export-title"
            >
                <DialogTitle id="export-title">Export report</DialogTitle>
                <DialogContent>
                    <Stack spacing={2}>
                        <RadioGroup
                            row
                            value={format}
                            onChange={(e) => setFormat(e.target.value)}
                            aria-label="File type"
                        >
                            {['pdf', 'csv'].map((type) => (
                                <FormControlLabel
                                    key={type}
                                    disabled={busy}
                                    value={type}
                                    control={<Radio />}
                                    label={type.toUpperCase()}
                                />
                            ))}
                        </RadioGroup>
                        <TextField
                            label="File name"
                            value={filename}
                            disabled={busy}
                            inputProps={{ maxLength: 100 }}
                            onChange={(e) => setFilename(e.target.value)}
                            error={!valid}
                            helperText={
                                valid
                                    ? 'Your browser controls the download location.'
                                    : 'Enter a valid file name without a folder path.'
                            }
                            InputProps={{ endAdornment: <InputAdornment position="end">.{format}</InputAdornment> }}
                        />
                        <Typography variant="body2">
                            Exports the displayed report for {report.companyName}. Individual comments and account
                            details are excluded.
                        </Typography>
                        {failed && <Alert severity="error">Export failed. Try again or choose another format.</Alert>}
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button disabled={busy} onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button variant="contained" disabled={!valid || busy} onClick={download}>
                        {busy ? 'Preparing…' : 'Export ' + format.toUpperCase()}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
ExportReport.propTypes = { report: PropTypes.object.isRequired };
