// Fetches real CVE data from NVD (National Vulnerability Database) - free, no API key needed
// Also fetches CISA KEV (Known Exploited Vulnerabilities) data

export interface CVEItem {
  id: string;
  description: string;
  published: string;
  severity: string;
  score: number;
  attackVector?: string;
}

export interface ThreatStats {
  totalCVEs: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  recentVulnerabilities: CVEItem[];
  trendData: { month: string; critical: number; high: number; medium: number; low: number }[];
  attackVectorDistribution: { name: string; value: number; color: string }[];
}

function getLastMonths(n: number): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleString('en', { month: 'short', year: '2-digit' }));
  }
  return months;
}

export async function fetchNVDData(): Promise<ThreatStats> {
  const now = new Date();
  const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);
  const pubStartDate = threeMonthsAgo.toISOString().split('.')[0] + '.000';
  const pubEndDate = now.toISOString().split('.')[0] + '.000';

  try {
    const res = await fetch(
      `https://services.nvd.nist.gov/rest/json/cves/2.0?pubStartDate=${pubStartDate}&pubEndDate=${pubEndDate}&resultsPerPage=200`
    );

    if (!res.ok) throw new Error(`NVD API error: ${res.status}`);

    const data = await res.json();
    const vulnerabilities = data.vulnerabilities || [];

    const recentVulnerabilities: CVEItem[] = [];
    let criticalCount = 0, highCount = 0, mediumCount = 0, lowCount = 0;
    const vectorCounts: Record<string, number> = {};
    const monthBuckets: Record<string, { critical: number; high: number; medium: number; low: number }> = {};

    for (const item of vulnerabilities) {
      const cve = item.cve;
      const id = cve.id;
      const desc = cve.descriptions?.find((d: any) => d.lang === 'en')?.value || 'No description';
      const published = cve.published;

      // Get CVSS score
      let severity = 'LOW';
      let score = 0;
      let attackVector = 'UNKNOWN';

      const metrics = cve.metrics;
      if (metrics?.cvssMetricV31?.[0]) {
        const cvss = metrics.cvssMetricV31[0].cvssData;
        score = cvss.baseScore;
        severity = cvss.baseSeverity;
        attackVector = cvss.attackVector || 'UNKNOWN';
      } else if (metrics?.cvssMetricV2?.[0]) {
        score = metrics.cvssMetricV2[0].cvssData.baseScore;
        severity = score >= 9 ? 'CRITICAL' : score >= 7 ? 'HIGH' : score >= 4 ? 'MEDIUM' : 'LOW';
        attackVector = metrics.cvssMetricV2[0].cvssData.accessVector || 'UNKNOWN';
      }

      // Count severities
      if (severity === 'CRITICAL') criticalCount++;
      else if (severity === 'HIGH') highCount++;
      else if (severity === 'MEDIUM') mediumCount++;
      else lowCount++;

      // Count attack vectors
      vectorCounts[attackVector] = (vectorCounts[attackVector] || 0) + 1;

      // Monthly buckets
      const pubDate = new Date(published);
      const monthKey = pubDate.toLocaleString('en', { month: 'short', year: '2-digit' });
      if (!monthBuckets[monthKey]) monthBuckets[monthKey] = { critical: 0, high: 0, medium: 0, low: 0 };
      if (severity === 'CRITICAL') monthBuckets[monthKey].critical++;
      else if (severity === 'HIGH') monthBuckets[monthKey].high++;
      else if (severity === 'MEDIUM') monthBuckets[monthKey].medium++;
      else monthBuckets[monthKey].low++;

      if (recentVulnerabilities.length < 20) {
        recentVulnerabilities.push({ id, description: desc.slice(0, 200), published, severity, score, attackVector });
      }
    }

    const vectorColors: Record<string, string> = {
      NETWORK: 'hsl(185, 100%, 50%)',
      ADJACENT_NETWORK: 'hsl(30, 100%, 55%)',
      LOCAL: 'hsl(270, 80%, 60%)',
      PHYSICAL: 'hsl(220, 20%, 55%)',
      UNKNOWN: 'hsl(0, 80%, 55%)',
    };

    const attackVectorDistribution = Object.entries(vectorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value, color: vectorColors[name] || 'hsl(220, 20%, 55%)' }));

    const months = getLastMonths(4);
    const trendData = months.map(month => ({
      month,
      ...(monthBuckets[month] || { critical: 0, high: 0, medium: 0, low: 0 }),
    }));

    return {
      totalCVEs: vulnerabilities.length,
      criticalCount,
      highCount,
      mediumCount,
      lowCount,
      recentVulnerabilities,
      trendData,
      attackVectorDistribution,
    };
  } catch (error) {
    console.error('Failed to fetch NVD data:', error);
    throw error;
  }
}
