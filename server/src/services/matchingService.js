/**
 * Clinical Eligibility Scoring Engine
 * Evaluates candidate EHR profiles against multi-variable protocol criteria.
 */
export const evaluatePatientEligibility = (patient, study) => {
  const criteria = study.criteria;
  const auditLog = {
    ageCheck: { passed: false, details: '' },
    genderCheck: { passed: false, details: '' },
    inclusionCriteria: [],
    exclusionCriteria: [],
    biomarkerChecks: [],
    excludedMedications: [],
  };

  let earnedScore = 0;
  const MAX_SCORE = 100;
  let isDisqualified = false;
  const disqualificationReasons = [];

  // 1. Age Evaluation (Weight: 15%)
  const patientAge = patient.demographics.age;
  if (patientAge >= criteria.minAge && patientAge <= criteria.maxAge) {
    earnedScore += 15;
    auditLog.ageCheck = {
      passed: true,
      details: `Age ${patientAge} is within required protocol bounds [${criteria.minAge} - ${criteria.maxAge}].`,
    };
  } else {
    isDisqualified = true;
    const msg = `Patient age ${patientAge} falls outside permitted range [${criteria.minAge} - ${criteria.maxAge}].`;
    disqualificationReasons.push(msg);
    auditLog.ageCheck = { passed: false, details: msg };
  }

  // 2. Gender Evaluation (Weight: 10%)
  const allowedGenders = criteria.allowedGenders || ['All'];
  if (allowedGenders.includes('All') || allowedGenders.includes(patient.demographics.gender)) {
    earnedScore += 10;
    auditLog.genderCheck = {
      passed: true,
      details: `Gender ${patient.demographics.gender} matches cohort eligibility criteria.`,
    };
  } else {
    isDisqualified = true;
    const msg = `Gender ${patient.demographics.gender} is ineligible for this protocol.`;
    disqualificationReasons.push(msg);
    auditLog.genderCheck = { passed: false, details: msg };
  }

  // 3. Inclusion Conditions Matching (Weight: 45%)
  const patientConditions = patient.diagnoses
    .filter((d) => d.isActive)
    .map((d) => d.condition.toLowerCase());

  const totalInclusions = criteria.inclusionConditions.length;
  let matchedInclusions = 0;

  criteria.inclusionConditions.forEach((incCondition) => {
    const isMatched = patientConditions.some((cond) =>
      cond.includes(incCondition.toLowerCase()) || incCondition.toLowerCase().includes(cond)
    );

    if (isMatched) {
      matchedInclusions += 1;
      auditLog.inclusionCriteria.push({ condition: incCondition, matched: true });
    } else {
      auditLog.inclusionCriteria.push({ condition: incCondition, matched: false });
    }
  });

  if (totalInclusions > 0) {
    earnedScore += Math.round((matchedInclusions / totalInclusions) * 45);
  } else {
    earnedScore += 45;
  }

  // 4. Exclusion Conditions Check (Immediate Disqualification)
  criteria.exclusionConditions.forEach((excCondition) => {
    const hasExclusion = patientConditions.some((cond) =>
      cond.includes(excCondition.toLowerCase()) || excCondition.toLowerCase().includes(cond)
    );

    if (hasExclusion) {
      isDisqualified = true;
      const msg = `Contraindicated condition identified: ${excCondition}`;
      disqualificationReasons.push(msg);
      auditLog.exclusionCriteria.push({ condition: excCondition, triggered: true });
    } else {
      auditLog.exclusionCriteria.push({ condition: excCondition, triggered: false });
    }
  });

  // 5. Biomarker & Laboratory Thresholds Evaluation (Weight: 20%)
  const totalLabChecks = criteria.labThresholds.length;
  let passedLabChecks = 0;

  criteria.labThresholds.forEach((threshold) => {
    const patientLab = patient.labObservations.find(
      (l) => l.biomarker.toLowerCase() === threshold.biomarker.toLowerCase()
    );

    if (!patientLab) {
      auditLog.biomarkerChecks.push({
        biomarker: threshold.biomarker,
        passed: false,
        details: 'Biomarker value not recorded in patient EHR.',
      });
      return;
    }

    let checkPassed = false;
    const val = patientLab.value;

    switch (threshold.operator) {
      case 'gte':
        checkPassed = val >= threshold.value;
        break;
      case 'gt':
        checkPassed = val > threshold.value;
        break;
      case 'lte':
        checkPassed = val <= threshold.value;
        break;
      case 'lt':
        checkPassed = val < threshold.value;
        break;
      case 'range':
        checkPassed = val >= threshold.minValue && val <= threshold.maxValue;
        break;
      default:
        checkPassed = false;
    }

    if (checkPassed) {
      passedLabChecks += 1;
      auditLog.biomarkerChecks.push({
        biomarker: threshold.biomarker,
        observedValue: val,
        requiredThreshold: `${threshold.operator} ${threshold.value || `${threshold.minValue}-${threshold.maxValue}`}`,
        passed: true,
      });
    } else {
      const msg = `Biomarker ${threshold.biomarker} value ${val} failed protocol threshold.`;
      disqualificationReasons.push(msg);
      auditLog.biomarkerChecks.push({
        biomarker: threshold.biomarker,
        observedValue: val,
        requiredThreshold: `${threshold.operator} ${threshold.value || `${threshold.minValue}-${threshold.maxValue}`}`,
        passed: false,
      });
    }
  });

  if (totalLabChecks > 0) {
    earnedScore += Math.round((passedLabChecks / totalLabChecks) * 20);
  } else {
    earnedScore += 20;
  }

  // 6. Prohibited Medications Check (Weight: 10%)
  const activeMedications = patient.medications
    .filter((m) => m.isOngoing)
    .map((m) => m.name.toLowerCase());

  let hasProhibitedMed = false;
  criteria.excludedMedications.forEach((med) => {
    const isTaking = activeMedications.some((m) => m.includes(med.toLowerCase()));
    if (isTaking) {
      hasProhibitedMed = true;
      isDisqualified = true;
      const msg = `Prohibited concomitant medication detected: ${med}`;
      disqualificationReasons.push(msg);
      auditLog.excludedMedications.push({ medication: med, detected: true });
    } else {
      auditLog.excludedMedications.push({ medication: med, detected: false });
    }
  });

  if (!hasProhibitedMed) {
    earnedScore += 10;
  }

  // Determine Final Match Classification
  let matchStatus = 'High Compatibility';
  if (isDisqualified || earnedScore < 60) {
    matchStatus = 'Ineligible / Contraindicated';
  } else if (earnedScore < 85) {
    matchStatus = 'Moderate Compatibility (Requires Review)';
  }

  return {
    patientId: patient._id,
    candidateToken: patient.candidateToken,
    demographics: patient.demographics,
    clinicalNotes: patient.clinicalNotes,
    eligibilityScore: isDisqualified ? Math.min(earnedScore, 45) : earnedScore,
    isEligible: !isDisqualified && earnedScore >= 70,
    matchStatus,
    disqualificationReasons,
    auditLog,
  };
};