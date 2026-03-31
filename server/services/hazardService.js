const xlsx = require('xlsx');
const _ = require('lodash');
const { formatDistricts, mapEffect } = require('../utils/format');

function normalizeRow(r) {
  return {
    Day: String(r.Day).trim(),
    District: String(r.District || '').trim(),
    HazardType: String(r.HazardType || '').trim(),
    Severity: String(r.Severity || '').trim(),
    WindRange: String(r.WindRange || '').trim(),
    Hail: String(r.Hail || '').trim(),
    EffectType: String(r.EffectType || '').trim(),
    ForecastText: r.ForecastText ? String(r.ForecastText).trim() : ''
  };
}

exports.parseExcel = async (filePath) => {
  const wb = xlsx.readFile(filePath, { cellDates: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw = xlsx.utils.sheet_to_json(ws, { defval: '' });
  const rows = raw.map(normalizeRow);

  // Basic validation of expected columns
  if (rows.length === 0) return [];
  const sample = rows[0];
  const expected = ['Day', 'District', 'HazardType', 'Severity', 'WindRange', 'Hail', 'EffectType'];
  const missing = expected.filter(k => !(k in sample));
  if (missing.length) throw new Error('Missing columns in Excel: ' + missing.join(', '));

  return rows;
};

// Validate rows for expected value types and ranges. Returns array of error messages (empty = ok)
exports.validateRows = (rows) => {
  const errors = [];
  if (!Array.isArray(rows) || rows.length === 0) {
    errors.push('No rows found in the Excel sheet');
    return errors;
  }

  // Count rows with actual data (not just district name)
  const dataRows = rows.filter(r => {
    const hazard = String(r.HazardType || '').trim();
    const dist = String(r.District || '').trim();
    return hazard || dist;
  });

  if (dataRows.length === 0) {
    // If no data rows, just return - it's okay to have empty data
    // (will result in NIL forecasts)
    return [];
  }

  dataRows.forEach((r, idx) => {
    const line = idx + 2;
    
    // Day must be integer 1-7 if present
    if (r.Day) {
      const dayNum = Number(r.Day);
      if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 7) {
        errors.push(`Row ${line}: 'Day' must be an integer between 1 and 7`);
      }
    }

    // EffectType mapping if present
    if (r.EffectType) {
      const e = String(r.EffectType).toLowerCase();
      const allowed = ['isolated', 'spread', 'widely spread', 'widely', 'many', 'most'];
      if (!allowed.some(a => e.includes(a) || a.includes(e))) {
        errors.push(`Row ${line}: 'EffectType' value '${r.EffectType}' is unexpected. Use Isolated/Spread/Widely Spread`);
      }
    }

    // Hail must be yes/no or blank if present
    if (r.Hail) {
      const h = String(r.Hail).toLowerCase();
      if (!['yes', 'no', 'y', 'n', 'true', 'false', ''].includes(h)) {
        errors.push(`Row ${line}: 'Hail' should be Yes or No`);
      }
    }

    // WindRange allow blank or numeric/range
    if (r.WindRange) {
      const w = String(r.WindRange).trim();
      if (!/^\d+(?:-\d+)?$/.test(w)) {
        if (!/^\d+\s*kmph$/.test(w.toLowerCase())) {
          errors.push(`Row ${line}: 'WindRange' value '${r.WindRange}' looks invalid (use number, range like '30-40', or '40 kmph')`);
        }
      }
    }
  });

  return errors;
};

function buildGroupKey(r) {
  return [r.HazardType, r.Severity, r.WindRange, r.Hail, r.EffectType].join('|');
}

function generateSentence(group, day, isForecastOnly) {
  const hazard = group.keyParts[0] || '';
  const severity = group.keyParts[1] || '';
  const wind = group.keyParts[2] || '';
  const hail = (group.keyParts[3] || '').toLowerCase();
  const effect = mapEffect(group.keyParts[4]);
  const districts = formatDistricts(group.districts);

  // If user provided ForecastText for the group (first non-empty), use it
  const forecastOverride = (group.rows.find(r => r.ForecastText) || {}).ForecastText;

  // Decide template
  const h = hazard.toLowerCase();
  if (h.includes('thunder')) {
    if (hail === 'yes' || hail === 'y' || hail === 'true') {
      return `Thunderstorm accompanied with Lightning, gusty winds (${wind} kmph) and Hailstorm very likely to occur at ${effect} places in ${districts} districts of Telangana.`;
    }
    return `Thunderstorm accompanied with Lightning and gusty winds (${wind} kmph) very likely to occur at ${effect} places in ${districts} districts of Telangana.`;
  }

  if (h.includes('rain') || h.includes('heavy')) {
    return `Heavy Rain very likely to occur at ${effect} places in ${districts} districts of Telangana.`;
  }

  if (h.includes('heat')) {
    return `Heat wave conditions very likely to prevail at ${effect} places in ${districts} districts of Telangana.`;
  }

  if (h.includes('cold')) {
    return `Cold wave conditions very likely to occur at ${effect} places in ${districts} districts of Telangana.`;
  }

  if (h.includes('wind')) {
    return `Strong winds (${wind} kmph) very likely to occur at ${effect} places in ${districts} districts of Telangana.`;
  }

  if (h.includes('fog')) {
    return `Fog likely to occur at ${effect} places in ${districts} districts of Telangana.`;
  }

  if (h === 'nil' || h === '') return 'NIL';

  // Fallback to using hazard type in sentence
  return `${hazard} likely to occur at ${effect} places in ${districts} districts of Telangana.`;
}

exports.generateBulletin = (rows) => {
  // Group rows by Day
  const byDay = _.groupBy(rows, r => r.Day);
  const bulletin = {};

  for (const dayKey of Object.keys(byDay).sort((a,b) => Number(a)-Number(b))) {
    const dayRows = byDay[dayKey];
    const dayNum = Number(dayKey);

    if (dayNum <= 5) {
      // group according to HazardType, Severity, WindRange, Hail, EffectType
      const grouped = _.groupBy(dayRows, buildGroupKey);
      const groups = Object.keys(grouped).map(k => {
        const rowsInGroup = grouped[k];
        const keyParts = k.split('|');
        const districts = _.uniq(rowsInGroup.map(r => r.District).filter(Boolean));
        return { key: k, keyParts, rows: rowsInGroup, districts };
      });

      const warnings = groups.map(g => generateSentence(g, dayNum, false));
      const forecasts = groups.map(g => {
        // prefer ForecastText if present for forecast else same sentence
        const override = (g.rows.find(r => r.ForecastText) || {}).ForecastText;
        return override && override.length ? override : generateSentence(g, dayNum, true);
      });

      bulletin[`Day ${dayNum}`] = { warnings: warnings.length ? warnings : ['NIL'], forecasts: forecasts.length ? forecasts : ['NIL'] };

    } else {
      // Day 6 & 7: forecast only (warning = NIL unless data exists)
      if (dayNum === 6 || dayNum === 7) {
        const grouped = _.groupBy(dayRows, buildGroupKey);
        const groups = Object.keys(grouped).map(k => {
          const rowsInGroup = grouped[k];
          const keyParts = k.split('|');
          const districts = _.uniq(rowsInGroup.map(r => r.District).filter(Boolean));
          return { key: k, keyParts, rows: rowsInGroup, districts };
        });

        const forecasts = groups.length ? groups.map(g => {
          const override = (g.rows.find(r => r.ForecastText) || {}).ForecastText;
          return override && override.length ? override : generateSentence(g, dayNum, true);
        }) : ['NIL'];

        const warnings = groups.length ? groups.map(g => generateSentence(g, dayNum, false)) : ['NIL'];

        bulletin[`Day ${dayNum}`] = { warnings, forecasts };
      }
    }
  }

  return bulletin;
};
