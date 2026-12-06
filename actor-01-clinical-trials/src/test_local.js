import { writeFileSync } from 'node:fs';
import { fetchClinicalTrials } from './clinical_trials.js';

const sampleInput = {
  condition: 'obesity',
  sponsorClass: 'INDUSTRY',
  statuses: ['RECRUITING', 'ACTIVE_NOT_RECRUITING'],
  phases: ['PHASE3'],
  maxResults: 5,
  includePrimaryOutcomes: true,
};

console.log('Testing live NIH ClinicalTrials.gov v2 API with input:', sampleInput);
const start = Date.now();
const trials = await fetchClinicalTrials(sampleInput);
const elapsedMs = Date.now() - start;

console.log(`SUCCESS: Fetched ${trials.length} Phase 3 industry obesity trials in ${elapsedMs}ms.\n`);
for (const t of trials) {
  console.log(`- [${t.nctId}] ${t.briefTitle}`);
  console.log(`  Sponsor: ${t.leadSponsor} (${t.sponsorClass}) | Status: ${t.overallStatus} | Enrollment: ${t.enrollmentCount}`);
  console.log(`  Updated: ${t.lastUpdatePostDate} | Completion: ${t.primaryCompletionDate} | Countries: ${(t.countries ?? []).slice(0, 5).join(', ')}`);
}

writeFileSync('./sample_output.json', JSON.stringify(trials, null, 2), 'utf8');
console.log('\nSaved full JSON output to sample_output.json');
