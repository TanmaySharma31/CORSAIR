const fs = require('fs');
const path = require('path');

// Read the original CSV file
const inputFile = 'forecast_output (1).csv';
const outputFile = 'forecast_output_no_location.csv';
const publicOutputFile = 'public/forecast_output.csv';

try {
  // Read the CSV content
  const csvContent = fs.readFileSync(inputFile, 'utf8');
  const lines = csvContent.trim().split('\n');
  
  // Process each line to remove latitude (column 2) and longitude (column 3)
  const processedLines = lines.map(line => {
    const columns = line.split(',');
    // Remove columns at index 1 (latitude) and 2 (longitude)
    // Keep: 0=isobaricInhPa, 3=relative_humidity, 4=wind_u_component, etc.
    const filteredColumns = [
      columns[0], // isobaricInhPa
      ...columns.slice(3) // everything from relative_humidity onwards
    ];
    return filteredColumns.join(',');
  });
  
  const modifiedContent = processedLines.join('\n');
  
  // Save to both locations
  fs.writeFileSync(outputFile, modifiedContent);
  fs.writeFileSync(publicOutputFile, modifiedContent);
  
  console.log('✅ Successfully removed latitude and longitude columns!');
  console.log(`📄 Original file: ${inputFile}`);
  console.log(`📄 Modified file saved as: ${outputFile}`);
  console.log(`📄 Public file updated: ${publicOutputFile}`);
  console.log('');
  console.log('📊 New column structure:');
  
  // Show the new header structure
  const newHeader = processedLines[0].split(',');
  newHeader.forEach((header, index) => {
    console.log(`   ${index + 1}. ${header.trim()}`);
  });
  
  console.log('');
  console.log(`📈 Total records: ${processedLines.length - 1} (excluding header)`);
  
} catch (error) {
  console.error('❌ Error processing CSV file:', error.message);
}
