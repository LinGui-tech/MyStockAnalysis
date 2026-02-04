import { syncIncomeStatements } from './src/services/incomeStatementService.js';

// Test with just a couple symbols that had issues
const testSymbols = ['BLNE', 'AAPL'];

try {
  console.log('Testing income statements sync with Math.floor() fix...');
  console.log(`Testing symbols: ${testSymbols.join(', ')}`);
  
  const result = await syncIncomeStatements(testSymbols);
  console.log('✓ Test completed:', result);
} catch (error) {
  console.error('✗ Test failed:', error.message);
  process.exit(1);
}
