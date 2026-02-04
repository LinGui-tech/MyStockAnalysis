import fetch from 'node-fetch';
import prisma from '../utils/prismaClient.js';

const FMP_API_KEY = process.env.FMP_API_KEY;
const FMP_BASE_URL = process.env.FMP_BASE_URL;

/**
 * Sync income statements from FMP /income-statement endpoint -> stock_income_statements table
 * Automatically fetches all symbols from stock_list table
 */
export const syncIncomeStatements = async () => {
  const startTime = Date.now();
  let log;

  try {
    console.log('Fetching symbols from stock_list table...');
    const stockList = await prisma.stockList.findMany({
      select: { symbol: true }
    });

    const symbols = stockList.map(stock => stock.symbol);
    console.log(`Found ${symbols.length} symbols to sync income statements`);

    if (symbols.length === 0) {
      throw new Error('No symbols found in stock_list table');
    }

    log = await prisma.dataSyncLog.create({
      data: {
        dataType: 'income_statement',
        status: 'processing',
        totalRecords: symbols.length
      }
    });

    let successCount = 0;
    let failCount = 0;

    const batchSize = 100;
    for (let i = 0; i < symbols.length; i += batchSize) {
      const batch = symbols.slice(i, i + batchSize);

      for (const symbol of batch) {
        try {
          const url = `${FMP_BASE_URL}/income-statement?symbol=${symbol}&apikey=${FMP_API_KEY}`;
          const response = await fetch(url);

          if (!response.ok) {
            failCount++;
            continue;
          }

          const data = await response.json();
          if (!Array.isArray(data) || data.length === 0) {
            failCount++;
            continue;
          }

          for (const statement of data) {
            try {
              await prisma.stockIncomeStatement.upsert({
                where: {
                  symbol_date_period: {
                    symbol: statement.symbol,
                    date: new Date(statement.date),
                    period: statement.period || 'FY'
                  }
                },
                update: {
                  reportedCurrency: statement.reportedCurrency,
                  cik: statement.cik,
                  filingDate: statement.filingDate ? new Date(statement.filingDate) : null,
                  acceptedDate: statement.acceptedDate ? new Date(statement.acceptedDate) : null,
                  fiscalYear: statement.fiscalYear,
                  revenue: statement.revenue ? BigInt(Math.floor(statement.revenue)) : null,
                  costOfRevenue: statement.costOfRevenue ? BigInt(Math.floor(statement.costOfRevenue)) : null,
                  grossProfit: statement.grossProfit ? BigInt(Math.floor(statement.grossProfit)) : null,
                  researchAndDevelopmentExpenses: statement.researchAndDevelopmentExpenses ? BigInt(Math.floor(statement.researchAndDevelopmentExpenses)) : null,
                  generalAndAdministrativeExpenses: statement.generalAndAdministrativeExpenses ? BigInt(Math.floor(statement.generalAndAdministrativeExpenses)) : null,
                  sellingAndMarketingExpenses: statement.sellingAndMarketingExpenses ? BigInt(Math.floor(statement.sellingAndMarketingExpenses)) : null,
                  sellingGeneralAndAdministrativeExpenses: statement.sellingGeneralAndAdministrativeExpenses ? BigInt(Math.floor(statement.sellingGeneralAndAdministrativeExpenses)) : null,
                  otherExpenses: statement.otherExpenses ? BigInt(Math.floor(statement.otherExpenses)) : null,
                  operatingExpenses: statement.operatingExpenses ? BigInt(Math.floor(statement.operatingExpenses)) : null,
                  costAndExpenses: statement.costAndExpenses ? BigInt(Math.floor(statement.costAndExpenses)) : null,
                  netInterestIncome: statement.netInterestIncome ? BigInt(Math.floor(statement.netInterestIncome)) : null,
                  interestIncome: statement.interestIncome ? BigInt(Math.floor(statement.interestIncome)) : null,
                  interestExpense: statement.interestExpense ? BigInt(Math.floor(statement.interestExpense)) : null,
                  depreciationAndAmortization: statement.depreciationAndAmortization ? BigInt(Math.floor(statement.depreciationAndAmortization)) : null,
                  ebitda: statement.ebitda ? BigInt(Math.floor(statement.ebitda)) : null,
                  ebit: statement.ebit ? BigInt(Math.floor(statement.ebit)) : null,
                  nonOperatingIncomeExcludingInterest: statement.nonOperatingIncomeExcludingInterest ? BigInt(Math.floor(statement.nonOperatingIncomeExcludingInterest)) : null,
                  operatingIncome: statement.operatingIncome ? BigInt(Math.floor(statement.operatingIncome)) : null,
                  totalOtherIncomeExpensesNet: statement.totalOtherIncomeExpensesNet ? BigInt(Math.floor(statement.totalOtherIncomeExpensesNet)) : null,
                  incomeBeforeTax: statement.incomeBeforeTax ? BigInt(Math.floor(statement.incomeBeforeTax)) : null,
                  incomeTaxExpense: statement.incomeTaxExpense ? BigInt(Math.floor(statement.incomeTaxExpense)) : null,
                  netIncomeFromContinuingOperations: statement.netIncomeFromContinuingOperations ? BigInt(Math.floor(statement.netIncomeFromContinuingOperations)) : null,
                  netIncomeFromDiscontinuedOperations: statement.netIncomeFromDiscontinuedOperations ? BigInt(Math.floor(statement.netIncomeFromDiscontinuedOperations)) : null,
                  otherAdjustmentsToNetIncome: statement.otherAdjustmentsToNetIncome ? BigInt(Math.floor(statement.otherAdjustmentsToNetIncome)) : null,
                  netIncome: statement.netIncome ? BigInt(Math.floor(statement.netIncome)) : null,
                  netIncomeDeductions: statement.netIncomeDeductions ? BigInt(Math.floor(statement.netIncomeDeductions)) : null,
                  bottomLineNetIncome: statement.bottomLineNetIncome ? BigInt(Math.floor(statement.bottomLineNetIncome)) : null,
                  eps: statement.eps,
                  epsDiluted: statement.epsDiluted,
                  weightedAverageShsOut: statement.weightedAverageShsOut ? BigInt(Math.floor(statement.weightedAverageShsOut)) : null,
                  weightedAverageShsOutDil: statement.weightedAverageShsOutDil ? BigInt(Math.floor(statement.weightedAverageShsOutDil)) : null,
                  updatedAt: new Date()
                },
                create: {
                  symbol: statement.symbol,
                  date: new Date(statement.date),
                  period: statement.period || 'FY',
                  reportedCurrency: statement.reportedCurrency,
                  cik: statement.cik,
                  filingDate: statement.filingDate ? new Date(statement.filingDate) : null,
                  acceptedDate: statement.acceptedDate ? new Date(statement.acceptedDate) : null,
                  fiscalYear: statement.fiscalYear,
                  revenue: statement.revenue ? BigInt(Math.floor(statement.revenue)) : null,
                  costOfRevenue: statement.costOfRevenue ? BigInt(Math.floor(statement.costOfRevenue)) : null,
                  grossProfit: statement.grossProfit ? BigInt(Math.floor(statement.grossProfit)) : null,
                  researchAndDevelopmentExpenses: statement.researchAndDevelopmentExpenses ? BigInt(Math.floor(statement.researchAndDevelopmentExpenses)) : null,
                  generalAndAdministrativeExpenses: statement.generalAndAdministrativeExpenses ? BigInt(Math.floor(statement.generalAndAdministrativeExpenses)) : null,
                  sellingAndMarketingExpenses: statement.sellingAndMarketingExpenses ? BigInt(Math.floor(statement.sellingAndMarketingExpenses)) : null,
                  sellingGeneralAndAdministrativeExpenses: statement.sellingGeneralAndAdministrativeExpenses ? BigInt(Math.floor(statement.sellingGeneralAndAdministrativeExpenses)) : null,
                  otherExpenses: statement.otherExpenses ? BigInt(Math.floor(statement.otherExpenses)) : null,
                  operatingExpenses: statement.operatingExpenses ? BigInt(Math.floor(statement.operatingExpenses)) : null,
                  costAndExpenses: statement.costAndExpenses ? BigInt(Math.floor(statement.costAndExpenses)) : null,
                  netInterestIncome: statement.netInterestIncome ? BigInt(Math.floor(statement.netInterestIncome)) : null,
                  interestIncome: statement.interestIncome ? BigInt(Math.floor(statement.interestIncome)) : null,
                  interestExpense: statement.interestExpense ? BigInt(Math.floor(statement.interestExpense)) : null,
                  depreciationAndAmortization: statement.depreciationAndAmortization ? BigInt(Math.floor(statement.depreciationAndAmortization)) : null,
                  ebitda: statement.ebitda ? BigInt(Math.floor(statement.ebitda)) : null,
                  ebit: statement.ebit ? BigInt(Math.floor(statement.ebit)) : null,
                  nonOperatingIncomeExcludingInterest: statement.nonOperatingIncomeExcludingInterest ? BigInt(Math.floor(statement.nonOperatingIncomeExcludingInterest)) : null,
                  operatingIncome: statement.operatingIncome ? BigInt(Math.floor(statement.operatingIncome)) : null,
                  totalOtherIncomeExpensesNet: statement.totalOtherIncomeExpensesNet ? BigInt(Math.floor(statement.totalOtherIncomeExpensesNet)) : null,
                  incomeBeforeTax: statement.incomeBeforeTax ? BigInt(Math.floor(statement.incomeBeforeTax)) : null,
                  incomeTaxExpense: statement.incomeTaxExpense ? BigInt(Math.floor(statement.incomeTaxExpense)) : null,
                  netIncomeFromContinuingOperations: statement.netIncomeFromContinuingOperations ? BigInt(Math.floor(statement.netIncomeFromContinuingOperations)) : null,
                  netIncomeFromDiscontinuedOperations: statement.netIncomeFromDiscontinuedOperations ? BigInt(Math.floor(statement.netIncomeFromDiscontinuedOperations)) : null,
                  otherAdjustmentsToNetIncome: statement.otherAdjustmentsToNetIncome ? BigInt(Math.floor(statement.otherAdjustmentsToNetIncome)) : null,
                  netIncome: statement.netIncome ? BigInt(Math.floor(statement.netIncome)) : null,
                  netIncomeDeductions: statement.netIncomeDeductions ? BigInt(Math.floor(statement.netIncomeDeductions)) : null,
                  bottomLineNetIncome: statement.bottomLineNetIncome ? BigInt(Math.floor(statement.bottomLineNetIncome)) : null,
                  eps: statement.eps,
                  epsDiluted: statement.epsDiluted,
                  weightedAverageShsOut: statement.weightedAverageShsOut ? BigInt(Math.floor(statement.weightedAverageShsOut)) : null,
                  weightedAverageShsOutDil: statement.weightedAverageShsOutDil ? BigInt(Math.floor(statement.weightedAverageShsOutDil)) : null
                }
              });
            } catch (err) {
              console.error(`Failed to save statement for ${symbol}:`, err.message);
            }
          }

          successCount++;
          if (successCount % 10 === 0) {
            console.log(`✓ Processed ${successCount} symbols`);
          }
        } catch (err) {
          failCount++;
        }

        await new Promise(resolve => setTimeout(resolve, 250));
      }

      console.log(`Batch ${Math.floor(i / batchSize) + 1} completed - Success: ${successCount}, Failed: ${failCount}`);
    }

    const duration = Date.now() - startTime;
    await prisma.dataSyncLog.update({
      where: { id: log.id },
      data: {
        status: 'completed',
        successRecords: successCount,
        failedRecords: failCount,
        completedAt: new Date(),
        duration
      }
    });

    return { success: true, total: symbols.length, successCount, failCount, duration };
  } catch (error) {
    if (log) {
      await prisma.dataSyncLog.update({
        where: { id: log.id },
        data: {
          status: 'failed',
          errorMessage: error.message,
          completedAt: new Date()
        }
      });
    }
    throw error;
  }
};
