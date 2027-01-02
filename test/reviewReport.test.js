import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reportDetails, trendPoints } from '../src/pages/review/reportData.js';
import { reportCsv } from '../src/pages/review/reportCsv.js';

const report = {
    start: '2026-11-30T16:00:00Z',
    generatedAt: '2026-12-31T16:01:00Z',
    companyName: 'A, "B"',
    employees: 10,
    industries: ['finance', 'technical'],
    monthly: [
        { month: '2026-12', count: 0 },
        { month: '2027-01', count: 3 },
    ],
    distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: stars % 2 })),
    averageRating: 3,
    totalReviews: 3,
    sentiment: { positive: 1, neutral: 1, negative: 1 },
    averageSalaryRating: 3.5,
    averageWorkCultureRating: 4.5,
    averageManagementRating: 4,
    averageCareerGrowthRating: 2,
    averageWorkLifeBalanceRating: 5,
};

test('reports use the Malaysian date, separate category scores and include months without reviews', () => {
    const info = reportDetails(report);
    assert.match(info.period, /01 Dec 2026.*01 Jan 2027/);
    assert.equal(info.industry, 'Finance, Technical');
    assert.deepEqual(info.months, [
        ['Dec 26', 0],
        ['Jan 27', 3],
    ]);
    assert.deepEqual(
        info.categories.map(([, value]) => value),
        [4.5, 3.5, 4, 2, 5],
    );
    assert.deepEqual(
        info.summary.map(([, value]) => value),
        ['3.00 / 5', 3, 1, 1, 1],
    );
});

test('CSV exports only the current aggregate fields and handles quoted company names', () => {
    const csv = reportCsv({ ...report, reviewContent: 'private comment', applicant: 'private ID' });
    assert.ok(csv.startsWith('\uFEFF'));
    assert.ok(csv.includes('"Company","A, ""B"""'));
    assert.ok(csv.includes('"2026-12","0"'));
    assert.ok(csv.includes('"Salary satisfaction","3.50"'));
    assert.equal(csv.includes('private'), false);
});

test('CSV neutralizes formula-like employer names and marks missing legacy scores', () => {
    const csv = reportCsv({ ...report, companyName: ' =123', averageSalaryRating: null });
    assert.ok(csv.includes('"Company","\' =123"'));
    assert.ok(csv.includes('"Salary satisfaction","N/A"'));
});

test('the chart handles one month and draws zero months on the baseline', () => {
    assert.equal(trendPoints([['Jun 26', 3]])[0].x, 260);
    assert.deepEqual(
        trendPoints([
            ['Dec 26', 0],
            ['Jan 27', 3],
        ]).map((p) => p.y),
        [132, 26],
    );
});
