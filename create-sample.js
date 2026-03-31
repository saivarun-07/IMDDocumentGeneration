const xlsx = require('xlsx');

// Create proper sample data with correct column headers
const data = [
  // Header row with exact column names expected by hazardService
  ["Day", "District", "HazardType", "Severity", "WindRange", "Hail", "EffectType", "ForecastText"],
  
  // Day 1 data
  ["1", "Adilabad", "Heavy Rain", "Moderate", "", "No", "Spread", "Heavy Rain very likely to occur at many places in Adilabad district of Telangana."],
  ["1", "Komaram Bheem", "Thunderstorm", "Moderate", "40", "No", "Isolated", "Thunderstorm accompanied with Lightning and gusty winds (40 kmph) very likely to occur at isolated places in Komaram Bheem district of Telangana."],
  ["1", "Mancherial", "Fog", "Mild", "", "No", "Isolated", ""],
  
  // Day 2 data
  ["2", "Nizamabad", "Heavy Rain", "Moderate", "", "No", "Spread", "Heavy Rain very likely to occur at many places in Nizamabad district of Telangana."],
  ["2", "Adilabad", "Thunderstorm", "Moderate", "35", "Yes", "Isolated", ""],
  
  // Day 3 data
  ["3", "Komaram Bheem", "Heat Wave", "Moderate", "", "No", "Spread", ""],
  ["3", "Jagtial", "Heavy Rain", "Moderate", "", "No", "Isolated", ""],
  
  // Day 4 data
  ["4", "Kamareddy", "Cold Wave", "Mild", "", "No", "Isolated", ""],
  ["4", "Suryapet", "Strong Winds", "Moderate", "50", "No", "Spread", ""],
  
  // Day 5 data
  ["5", "Khammam", "Heavy Rain", "Moderate", "", "No", "Isolated", ""],
  
  // Day 6 data (forecast only)
  ["6", "Hyderabad", "Fog", "Mild", "", "No", "Isolated", ""],
  
  // Day 7 data (forecast only)
  ["7", "Medchal", "NIL", "", "", "No", "Isolated", ""],
];

const wb = xlsx.utils.book_new();
const ws = xlsx.utils.aoa_to_sheet(data);

// Set column widths for readability
ws['!cols'] = [
  {wch: 6},   // Day
  {wch: 20},  // District
  {wch: 18},  // HazardType
  {wch: 12},  // Severity
  {wch: 10},  // WindRange
  {wch: 6},   // Hail
  {wch: 15},  // EffectType
  {wch: 50},  // ForecastText
];

xlsx.utils.book_append_sheet(wb, ws, "Sheet1");
xlsx.writeFile(wb, "SAMPLE_DATA.xlsx");

console.log("✓ Sample Excel file created with proper column headers.");
console.log("  Columns: Day, District, HazardType, Severity, WindRange, Hail, EffectType, ForecastText");
