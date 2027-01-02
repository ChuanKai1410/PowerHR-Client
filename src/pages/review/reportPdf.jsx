import { Document, Page, Text, View, pdf } from '@react-pdf/renderer';
import { reportDetails, reportTitle } from './reportData';

const ink = '#142847',
    blue = '#3159ce',
    muted = '#465874',
    green = '#047c69';
const bold = { fontFamily: 'Helvetica-Bold' };
const section = { ...bold, fontSize: 12, marginTop: 18, marginBottom: 9 };
const row = { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' };

function bars(title, values, score = false) {
    const max = score ? 5 : Math.max(1, ...values.map(([, n]) => n));
    return (
        <View>
            <Text style={section}>{title}</Text>
            {values.map(([name, n]) => (
                <View key={name} style={{ ...row, height: 17 }}>
                    <Text style={{ width: 110 }}>{name}</Text>
                    <View style={{ flexGrow: 1, height: 7, backgroundColor: '#e8edf7', borderRadius: 3 }}>
                        <View
                            style={{
                                width: ((n ?? 0) * 100) / max + '%',
                                height: 7,
                                borderRadius: 3,
                                backgroundColor: score ? green : blue,
                            }}
                        />
                    </View>
                    <Text style={{ ...bold, width: 50, textAlign: 'right' }}>
                        {n == null ? 'N/A' : score ? n.toFixed(2) : String(n)}
                    </Text>
                </View>
            ))}
        </View>
    );
}

export async function reportPdf(report) {
    const info = reportDetails(report);
    const doc = (
        <Document title={reportTitle} author="PowerHR">
            <Page size="A4" style={{ padding: 34, fontSize: 9, color: ink, fontFamily: 'Helvetica' }}>
                <View style={{ padding: 18, backgroundColor: ink, color: '#ffffff', borderRadius: 7 }}>
                    <Text style={{ ...bold, fontSize: 10, color: '#b6d5ff' }}>POWERHR / HR MANAGER</Text>
                    <Text style={{ ...bold, fontSize: 21, marginTop: 9, marginBottom: 7 }}>{reportTitle}</Text>
                    <Text>
                        {info.period} | Generated {info.generated}
                    </Text>
                </View>
                <Text style={section}>{report.companyName}</Text>
                <Text style={{ color: muted }}>
                    {info.industry} / {report.employees} current employees
                </Text>
                <View style={{ ...row, marginTop: 16 }}>
                    {info.summary.map(([name, value], i) => (
                        <View
                            key={name}
                            style={{
                                width: '19%',
                                backgroundColor: '#f3f6fc',
                                padding: 8,
                                borderTopWidth: 2,
                                borderTopColor: ['#d69012', blue, green, muted, '#cb453e'][i],
                            }}
                        >
                            <Text style={{ fontSize: 8, color: muted }}>{name}</Text>
                            <Text style={{ ...bold, fontSize: 14, marginTop: 6 }}>{value}</Text>
                        </View>
                    ))}
                </View>
                {bars('Rating distribution', info.stars)}
                {bars('Reviews per month', info.months)}
                {bars('Category averages out of 5', info.categories, true)}
                <Text style={{ color: muted, marginTop: 15, lineHeight: 1.4 }}>
                    Sentiment uses overall stars only. Categories are rated separately. Counts include repeat reviews.
                </Text>
                <Text fixed style={{ position: 'absolute', bottom: 17, left: 34, color: muted, fontSize: 8 }}>
                    PowerHR / Internal HR report
                </Text>
            </Page>
        </Document>
    );
    return pdf(doc).toBlob();
}
