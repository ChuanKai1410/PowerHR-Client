import { categories } from './reviewFields.js';

export const reportTitle = 'Company Review Analytics Report';
export function reportDetails(report) {
    const format = (options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', ...options });
    const date = format({ day: '2-digit', month: 'short', year: 'numeric' });
    const generated = new Date(report.generatedAt);
    const start = new Date(report.start);
    const months = report.monthly.map(({ month, count }) => [
        format({ month: 'short', year: '2-digit' }).format(new Date(month + '-01T00:00:00Z')),
        count,
    ]);
    return {
        period: date.format(start) + ' – ' + date.format(generated),
        generated: format({ dateStyle: 'medium', timeStyle: 'short' }).format(generated) + ' MYT',
        industry: report.industries.map((name) => name[0].toUpperCase() + name.slice(1)).join(', ') || 'Not listed',
        summary: [
            ['Overall rating', report.averageRating.toFixed(2) + ' / 5'],
            ['Total reviews', report.totalReviews],
            ['Positive (4–5)', report.sentiment.positive],
            ['Neutral (3)', report.sentiment.neutral],
            ['Negative (1–2)', report.sentiment.negative],
        ],
        stars: report.distribution.map(({ stars, count }) => [stars + (stars === 1 ? ' star' : ' stars'), count]),
        months,
        categories: categories.map(([key, label]) => [
            label,
            report['average' + key[0].toUpperCase() + key.slice(1)] ?? null,
        ]),
    };
}

// Plot one point per calendar month, including empty months. The PDF and web page share the same scale.
export function trendPoints(months) {
    const maximum = Math.max(1, ...months.map(([, count]) => count));
    return months.map(([label, count], i) => ({
        label,
        count,
        x: months.length === 1 ? 260 : 22 + (476 * i) / (months.length - 1),
        y: 132 - (106 * count) / maximum,
    }));
}
