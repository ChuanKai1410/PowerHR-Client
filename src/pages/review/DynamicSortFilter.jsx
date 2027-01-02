import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Card, MenuItem, TextField } from '@mui/material';

export default function DynamicSortFilter({ filters, onChange, salaryRanges, industries, scoped }) {
    const [search, setSearch] = useState(filters.search || '');
    useEffect(() => {
        if (search.trim() === (filters.search || '')) return;
        const timer = setTimeout(() => onChange({ ...filters, search: search.trim() || undefined }), 300);
        return () => clearTimeout(timer);
    }, [filters, onChange, search]);

    const field = (name, label, choices) => (
        <TextField
            select
            SelectProps={{ displayEmpty: true }}
            InputLabelProps={{ shrink: true }}
            size="small"
            label={label}
            value={filters[name] || ''}
            onChange={(e) => onChange({ ...filters, [name]: e.target.value || undefined })}
        >
            {choices.map(([value, title]) => (
                <MenuItem value={value} key={value}>
                    {title}
                </MenuItem>
            ))}
        </TextField>
    );
    return (
        <Card sx={{ p: 2 }}>
            <Box
                display="grid"
                alignItems="center"
                gap={1.5}
                gridTemplateColumns="repeat(auto-fit,minmax(min(100%,155px),1fr))"
            >
                {!scoped && (
                    <TextField
                        size="small"
                        label="Search companies"
                        value={search}
                        inputProps={{ maxLength: 100 }}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                )}
                {field('rating', 'Overall rating', [
                    ['', 'All ratings'],
                    ...[5, 4, 3, 2, 1].map((stars) => [String(stars), stars + ' ★']),
                ])}
                {field('salaryRange', 'Salary range', [
                    ['', 'All ranges'],
                    ...salaryRanges.map((value) => [value, value]),
                ])}
                {field('industry', 'Industry', [
                    ['', 'All industries'],
                    ...industries.map((value) => [value, value[0].toUpperCase() + value.slice(1)]),
                ])}
                {field('sort', 'Sort by', [
                    ['', 'Latest review'],
                    ['oldest', 'Oldest review'],
                    ['highest', 'Highest rating'],
                    ['lowest', 'Lowest rating'],
                ])}
                <Button
                    size="small"
                    onClick={() => {
                        setSearch('');
                        onChange({});
                    }}
                >
                    Clear filters
                </Button>
            </Box>
        </Card>
    );
}
DynamicSortFilter.propTypes = {
    filters: PropTypes.object.isRequired,
    onChange: PropTypes.func.isRequired,
    industries: PropTypes.array.isRequired,
    salaryRanges: PropTypes.array.isRequired,
    scoped: PropTypes.bool.isRequired,
};
