function formatDistricts(districts) {
  if (!districts || districts.length === 0) return '';
  const normalized = districts.map(d => d.trim()).filter(Boolean);
  if (normalized.length === 1 && /all/i.test(normalized[0])) return 'ALL districts of Telangana';
  if (normalized.length === 0) return '';
  if (normalized.length === 1) return normalized[0];
  if (normalized.length === 2) return `${normalized[0]} and ${normalized[1]}`;
  const last = normalized.pop();
  return `${normalized.join(', ')} and ${last}`;
}

function mapEffect(effect) {
  if (!effect) return 'isolated';
  const e = effect.toLowerCase();
  if (e.includes('isol')) return 'isolated';
  if (e.includes('widely')) return 'most';
  if (e.includes('spread')) return 'many';
  if (e.includes('many')) return 'many';
  return effect;
}

module.exports = { formatDistricts, mapEffect };
