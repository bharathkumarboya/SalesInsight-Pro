import { SalesAnalyzer, SalesRecord } from './analyzer';

const testData: SalesRecord[] = [
  { id: '1', date: '2023-01-01', product: 'A', category: 'X', amount: 100, quantity: 1, customer: 'C1' },
  { id: '2', date: '2023-01-15', product: 'A', category: 'X', amount: 200, quantity: 2, customer: 'C2' },
  { id: '3', date: '2023-02-01', product: 'B', category: 'Y', amount: 500, quantity: 1, customer: 'C3' },
];

export function runTests() {
  console.log('--- Running SalesAnalyzer Unit Tests ---');
  const analyzer = new SalesAnalyzer(testData);

  // Test Monthly KPIs
  const kpis = analyzer.calculateMonthlyKPIs();
  const jan = kpis.find(k => k.month === 'Jan 2023');
  const feb = kpis.find(k => k.month === 'Feb 2023');

  console.assert(jan?.revenue === 300, 'Jan revenue should be 300');
  console.assert(jan?.orders === 2, 'Jan orders should be 2');
  console.assert(feb?.revenue === 500, 'Feb revenue should be 500');

  // Test Top Products
  const top = analyzer.getTopProducts();
  console.assert(top[0].name === 'B', 'Top product should be B');
  console.assert(top[0].revenue === 500, 'Top product revenue should be 500');

  console.log('--- Tests Completed Successfully ---');
}
