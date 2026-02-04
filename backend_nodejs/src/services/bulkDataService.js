import fetch from 'node-fetch';
import prisma from '../utils/prismaClient.js';

const FMP_API_KEY = process.env.FMP_API_KEY;
const FMP_BASE_URL = process.env.FMP_BASE_URL;

/**
 * Sync stock list from FMP /stock-list endpoint -> stock_list table
 * API: https://financialmodelingprep.com/stable/stock-list
 * Returns: [{ symbol: "6898.HK", companyName: "China Aluminum Cans Holdings Limited" }]
 */
export const syncStockList = async () => {
  const startTime = Date.now();
  const log = await prisma.dataSyncLog.create({
    data: {
      dataType: 'stock_list',
      status: 'processing'
    }
  });

  try {
    console.log('Fetching stock list from FMP stable endpoint...');
    const url = `${FMP_BASE_URL}/stock-list?apikey=${FMP_API_KEY}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`FMP API error: ${response.status}`);
    }

    const stocks = await response.json();

    if (!Array.isArray(stocks) || stocks.length === 0) {
      throw new Error('No stock data received from FMP API');
    }

    console.log(`Received ${stocks.length} stocks from FMP`);

    let successCount = 0;
    let failCount = 0;

    // Process in batches of 100
    const batchSize = 100;
    for (let i = 0; i < stocks.length; i += batchSize) {
      const batch = stocks.slice(i, i + batchSize);

      for (const stock of batch) {
        try {
          await prisma.stockList.upsert({
            where: { symbol: stock.symbol },
            update: {
              companyName: stock.companyName,
              updatedAt: new Date()
            },
            create: {
              symbol: stock.symbol,
              companyName: stock.companyName
            }
          });
          successCount++;
        } catch (error) {
          console.error(`Failed to upsert ${stock.symbol}:`, error.message);
          failCount++;
        }
      }

      console.log(`Processed ${Math.min(i + batchSize, stocks.length)}/${stocks.length} stocks`);
    }

    const duration = Date.now() - startTime;
    await prisma.dataSyncLog.update({
      where: { id: log.id },
      data: {
        status: 'completed',
        totalRecords: stocks.length,
        successRecords: successCount,
        failedRecords: failCount,
        completedAt: new Date(),
        duration
      }
    });

    console.log(`Stock list sync completed: ${successCount} success, ${failCount} failed`);
    return {
      success: true,
      total: stocks.length,
      successCount,
      failCount,
      duration
    };
  } catch (error) {
    await prisma.dataSyncLog.update({
      where: { id: log.id },
      data: {
        status: 'failed',
        errorMessage: error.message,
        completedAt: new Date()
      }
    });
    throw error;
  }
};

/**
 * Sync stock profiles from FMP /profile endpoint -> stock_profiles table
 * Automatically fetches all symbols from stock_list table
 */
export const syncStockProfiles = async () => {
  const startTime = Date.now();

  try {
    // Query all symbols from stock_list table
    console.log('Fetching symbols from stock_list table...');
    const stockList = await prisma.stockList.findMany({
      select: { symbol: true }
    });

    const symbols = stockList.map(stock => stock.symbol);
    console.log(`Found ${symbols.length} symbols to sync profiles`);

    if (symbols.length === 0) {
      throw new Error('No symbols found in stock_list table. Please sync stock list first.');
    }

    const log = await prisma.dataSyncLog.create({
      data: {
        dataType: 'stock_profile',
        status: 'processing',
        totalRecords: symbols.length
      }
    });

    let successCount = 0;
    let failCount = 0;

    // Process in batches to avoid overwhelming the API
    const batchSize = 100;
    for (let i = 0; i < symbols.length; i += batchSize) {
      const batch = symbols.slice(i, i + batchSize);

      for (const symbol of batch) {
        try {
          const url = `${FMP_BASE_URL}/sec-profile?symbol=${symbol}&apikey=${FMP_API_KEY}`;
          const response = await fetch(url);

          if (!response.ok) {
            console.log(`API error for ${symbol}: ${response.status}`);
            failCount++;
            continue;
          }

          const data = await response.json();
          if (!Array.isArray(data) || data.length === 0) {
            console.log(`No data returned for ${symbol}`);
            failCount++;
            continue;
          }

          const profile = data[0];
          console.log(`Processing ${symbol}: ${profile.registrantName}`);

          await prisma.stockProfile.upsert({
            where: { symbol },
            update: {
              companyName: profile.registrantName,
              ceo: profile.ceo,
              sector: profile.marketSector,
              industry: profile.sicDescription,
              website: profile.website,
              description: profile.description,
              country: profile.country,
              fullTimeEmployees: profile.employees ? parseInt(profile.employees) : null,
              phone: profile.phoneNumber,
              address: profile.businessAddress,
              city: profile.city,
              state: profile.state,
              zip: profile.postalCode,
              ipoDate: profile.ipoDate ? new Date(profile.ipoDate) : null,
              isEtf: profile.isEtf || false,
              isActivelyTrading: profile.isActive !== undefined ? profile.isActive : true,
              updatedAt: new Date()
            },
            create: {
              symbol,
              companyName: profile.registrantName,
              ceo: profile.ceo,
              sector: profile.marketSector,
              industry: profile.sicDescription,
              website: profile.website,
              description: profile.description,
              country: profile.country,
              fullTimeEmployees: profile.employees ? parseInt(profile.employees) : null,
              phone: profile.phoneNumber,
              address: profile.businessAddress,
              city: profile.city,
              state: profile.state,
              zip: profile.postalCode,
              ipoDate: profile.ipoDate ? new Date(profile.ipoDate) : null,
              isEtf: profile.isEtf || false,
              isActivelyTrading: profile.isActive !== undefined ? profile.isActive : true
            }
          });

          successCount++;
          
          if (successCount % 10 === 0) {
            console.log(`✓ Successfully saved ${successCount} profiles`);
          }
        } catch (error) {
          console.error(`Failed to sync profile for ${symbol}:`, error.message);
          failCount++;
        }

        // Rate limiting: 300 calls/min = 5 calls/sec, pause 250ms after each call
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
    await prisma.dataSyncLog.update({
      where: { id: log.id },
      data: {
        status: 'failed',
        errorMessage: error.message,
        completedAt: new Date()
      }
    });
    throw error;
  }
};

/**
 * Sync stock quotes from FMP /stable/quote endpoint -> stock_quotes table
 * Automatically fetches all symbols from stock_list table
 */
export const syncStockQuotes = async () => {
  const startTime = Date.now();
  let log;

  try {
    console.log('Fetching symbols from stock_list table for quotes sync...');
    const stockList = await prisma.stockList.findMany({
      select: { symbol: true }
    });

    const symbols = stockList.map(stock => stock.symbol);
    console.log(`Found ${symbols.length} symbols to sync quotes`);

    if (symbols.length === 0) {
      throw new Error('No symbols found in stock_list table');
    }

    log = await prisma.dataSyncLog.create({
      data: {
        dataType: 'stock_quote',
        status: 'processing',
        totalRecords: symbols.length
      }
    });

    let successCount = 0;
    let failCount = 0;

    for (const symbol of symbols) {
      try {
        const url = `${FMP_BASE_URL}/quote?symbol=${symbol}&apikey=${FMP_API_KEY}`;
        const response = await fetch(url);

        if (!response.ok) {
          console.log(`✗ API error for ${symbol}: ${response.status}`);
          failCount++;
          continue;
        }

        const quotes = await response.json();
        if (!Array.isArray(quotes) || quotes.length === 0) {
          console.log(`✗ No quote data returned for ${symbol}`);
          failCount++;
          continue;
        }

        const quote = quotes[0];

        await prisma.stockQuote.upsert({
          where: { symbol: quote.symbol },
          update: {
            name: quote.name,
            price: quote.price,
            changesPercentage: quote.changePercentage,
            change: quote.change,
            dayLow: quote.dayLow,
            dayHigh: quote.dayHigh,
            yearHigh: quote.yearHigh,
            yearLow: quote.yearLow,
            marketCap: quote.marketCap ? BigInt(Math.floor(quote.marketCap)) : null,
            priceAvg50: quote.priceAvg50,
            priceAvg200: quote.priceAvg200,
            volume: quote.volume ? BigInt(Math.floor(quote.volume)) : null,
            exchange: quote.exchange,
            open: quote.open,
            previousClose: quote.previousClose,
            timestamp: quote.timestamp ? BigInt(quote.timestamp) : null,
            updatedAt: new Date()
          },
          create: {
            symbol: quote.symbol,
            name: quote.name,
            price: quote.price,
            changesPercentage: quote.changePercentage,
            change: quote.change,
            dayLow: quote.dayLow,
            dayHigh: quote.dayHigh,
            yearHigh: quote.yearHigh,
            yearLow: quote.yearLow,
            marketCap: quote.marketCap ? BigInt(Math.floor(quote.marketCap)) : null,
            priceAvg50: quote.priceAvg50,
            priceAvg200: quote.priceAvg200,
            volume: quote.volume ? BigInt(Math.floor(quote.volume)) : null,
            exchange: quote.exchange,
            open: quote.open,
            previousClose: quote.previousClose,
            timestamp: quote.timestamp ? BigInt(quote.timestamp) : null
          }
        });

        successCount++;
        if (successCount % 100 === 0) {
          console.log(`✓ Processed ${successCount} symbols`);
        }
      } catch (error) {
        console.error(`Failed to sync quote for ${symbol}:`, error.message);
        failCount++;
      }

      // Rate limiting: 300 calls/min = 5 calls/sec, pause 250ms after each call
      await new Promise(resolve => setTimeout(resolve, 250));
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

    console.log(`✓ Quotes sync completed: ${successCount} success, ${failCount} failed in ${(duration / 1000).toFixed(2)}s`);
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

/**
 * Sync stock key metrics from FMP /stable/key-metrics-ttm endpoint -> stock_key_metrics table
 * Automatically fetches all symbols from stock_list table
 */
export const syncStockKeyMetrics = async () => {
  const startTime = Date.now();
  let log;

  try {
    console.log('Fetching symbols from stock_list table for key metrics sync...');
    const stockList = await prisma.stockList.findMany({
      select: { symbol: true }
    });

    const symbols = stockList.map(stock => stock.symbol);
    console.log(`Found ${symbols.length} symbols to sync key metrics`);

    if (symbols.length === 0) {
      throw new Error('No symbols found in stock_list table');
    }

    log = await prisma.dataSyncLog.create({
      data: {
        dataType: 'stock_key_metrics',
        status: 'processing',
        totalRecords: symbols.length
      }
    });

    let successCount = 0;
    let failCount = 0;

    for (const symbol of symbols) {
      try {
        const url = `${FMP_BASE_URL}/key-metrics?symbol=${symbol}&apikey=${FMP_API_KEY}`;
        console.log(`Fetching key metrics url: ${url} `);
        const response = await fetch(url);

        if (!response.ok) {
          console.log(`✗ API error for ${symbol}: ${response.status}`);
          failCount++;
          continue;
        }

        const metrics = await response.json();
        if (!Array.isArray(metrics) || metrics.length === 0) {
          console.log(`✗ No key metrics data returned for ${symbol}`);
          failCount++;
          continue;
        }

        const metric = metrics[0];
        const today = new Date();

        await prisma.stockKeyMetrics.upsert({
          where: {
            symbol_date: {
              symbol,
              date: today
            }
          },
          update: {
            marketCap: metric.marketCap ? BigInt(Math.floor(metric.marketCap)) : null,
            enterpriseValue: metric.enterpriseValueTTM ? BigInt(Math.floor(metric.enterpriseValueTTM)) : null,
            peRatio: metric.peRatio,
            priceToSalesRatio: metric.priceToSalesRatio,
            pocfratio: metric.pocfratio,
            pfcfRatio: metric.pfcfRatio,
            pbRatio: metric.pbRatio,
            ptbRatio: metric.ptbRatio,
            evToSales: metric.evToSalesTTM,
            enterpriseValueOverEBITDA: metric.evToEBITDATTM,
            evToOperatingCashFlow: metric.evToOperatingCashFlowTTM,
            evToFreeCashFlow: metric.evToFreeCashFlowTTM,
            earningsYield: metric.earningsYieldTTM,
            freeCashFlowYield: metric.freeCashFlowYieldTTM,
            debtToEquity: metric.debtToEquity,
            debtToAssets: metric.debtToAssets,
            netDebtToEBITDA: metric.netDebtToEBITDATTM,
            currentRatio: metric.currentRatioTTM,
            interestCoverage: metric.interestCoverage,
            incomeQuality: metric.incomeQualityTTM,
            grahamNumber: metric.grahamNumberTTM,
            roic: metric.returnOnCapitalEmployedTTM,
            returnOnTangibleAssets: metric.returnOnTangibleAssetsTTM,
            grahamNetNet: metric.grahamNetNetTTM,
            workingCapital: metric.workingCapitalTTM ? BigInt(Math.floor(metric.workingCapitalTTM)) : null,
            tangibleAssetValue: metric.tangibleAssetValueTTM ? BigInt(Math.floor(metric.tangibleAssetValueTTM)) : null,
            netCurrentAssetValue: metric.netCurrentAssetValueTTM ? BigInt(Math.floor(metric.netCurrentAssetValueTTM)) : null,
            investedCapital: metric.investedCapitalTTM ? BigInt(Math.floor(metric.investedCapitalTTM)) : null,
            averageReceivables: metric.averageReceivablesTTM ? BigInt(Math.floor(metric.averageReceivablesTTM)) : null,
            averagePayables: metric.averagePayablesTTM ? BigInt(Math.floor(metric.averagePayablesTTM)) : null,
            averageInventory: metric.averageInventoryTTM ? BigInt(Math.floor(metric.averageInventoryTTM)) : null,
            daysSalesOutstanding: metric.daysOfSalesOutstandingTTM,
            daysPayablesOutstanding: metric.daysOfPayablesOutstandingTTM,
            daysOfInventoryOnHand: metric.daysOfInventoryOutstandingTTM,
            capexToOperatingCashFlow: metric.capexToOperatingCashFlowTTM,
            capexToRevenue: metric.capexToRevenueTTM,
            capexToDepreciation: metric.capexToDepreciationTTM,
            stockBasedCompensationToRevenue: metric.stockBasedCompensationToRevenueTTM,
            salesGeneralAndAdministrativeToRevenue: metric.salesGeneralAndAdministrativeToRevenueTTM,
            researchAndDdevelopementToRevenue: metric.researchAndDevelopementToRevenueTTM,
            intangiblesToTotalAssets: metric.intangiblesToTotalAssetsTTM,
            roe: metric.returnOnEquityTTM,
            updatedAt: new Date()
          },
          create: {
            symbol,
            date: today,
            marketCap: metric.marketCap ? BigInt(Math.floor(metric.marketCap)) : null,
            enterpriseValue: metric.enterpriseValueTTM ? BigInt(Math.floor(metric.enterpriseValueTTM)) : null,
            peRatio: metric.peRatio,
            priceToSalesRatio: metric.priceToSalesRatio,
            pocfratio: metric.pocfratio,
            pfcfRatio: metric.pfcfRatio,
            pbRatio: metric.pbRatio,
            ptbRatio: metric.ptbRatio,
            evToSales: metric.evToSalesTTM,
            enterpriseValueOverEBITDA: metric.evToEBITDATTM,
            evToOperatingCashFlow: metric.evToOperatingCashFlowTTM,
            evToFreeCashFlow: metric.evToFreeCashFlowTTM,
            earningsYield: metric.earningsYieldTTM,
            freeCashFlowYield: metric.freeCashFlowYieldTTM,
            debtToEquity: metric.debtToEquity,
            debtToAssets: metric.debtToAssets,
            netDebtToEBITDA: metric.netDebtToEBITDATTM,
            currentRatio: metric.currentRatioTTM,
            interestCoverage: metric.interestCoverage,
            incomeQuality: metric.incomeQualityTTM,
            grahamNumber: metric.grahamNumberTTM,
            roic: metric.returnOnCapitalEmployedTTM,
            returnOnTangibleAssets: metric.returnOnTangibleAssetsTTM,
            grahamNetNet: metric.grahamNetNetTTM,
            workingCapital: metric.workingCapitalTTM ? BigInt(Math.floor(metric.workingCapitalTTM)) : null,
            tangibleAssetValue: metric.tangibleAssetValueTTM ? BigInt(Math.floor(metric.tangibleAssetValueTTM)) : null,
            netCurrentAssetValue: metric.netCurrentAssetValueTTM ? BigInt(Math.floor(metric.netCurrentAssetValueTTM)) : null,
            investedCapital: metric.investedCapitalTTM ? BigInt(Math.floor(metric.investedCapitalTTM)) : null,
            averageReceivables: metric.averageReceivablesTTM ? BigInt(Math.floor(metric.averageReceivablesTTM)) : null,
            averagePayables: metric.averagePayablesTTM ? BigInt(Math.floor(metric.averagePayablesTTM)) : null,
            averageInventory: metric.averageInventoryTTM ? BigInt(Math.floor(metric.averageInventoryTTM)) : null,
            daysSalesOutstanding: metric.daysOfSalesOutstandingTTM,
            daysPayablesOutstanding: metric.daysOfPayablesOutstandingTTM,
            daysOfInventoryOnHand: metric.daysOfInventoryOutstandingTTM,
            capexToOperatingCashFlow: metric.capexToOperatingCashFlowTTM,
            capexToRevenue: metric.capexToRevenueTTM,
            capexToDepreciation: metric.capexToDepreciationTTM,
            stockBasedCompensationToRevenue: metric.stockBasedCompensationToRevenueTTM,
            salesGeneralAndAdministrativeToRevenue: metric.salesGeneralAndAdministrativeToRevenueTTM,
            researchAndDdevelopementToRevenue: metric.researchAndDevelopementToRevenueTTM,
            intangiblesToTotalAssets: metric.intangiblesToTotalAssetsTTM,
            roe: metric.returnOnEquityTTM
          }
        });

        successCount++;
        if (successCount % 50 === 0) {
          console.log(`✓ Processed ${successCount} symbols`);
        }
      } catch (error) {
        console.error(`Failed to sync key metrics for ${symbol}:`, error.message);
        failCount++;
      }

      // Rate limiting: 300 calls/min = 5 calls/sec, pause 250ms after each call
      await new Promise(resolve => setTimeout(resolve, 250));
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

    console.log(`✓ Key metrics sync completed: ${successCount} success, ${failCount} failed in ${(duration / 1000).toFixed(2)}s`);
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
}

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
                  weightedAverageShsOutDil: statement.weightedAverageShsOutDil ? BigInt(statement.weightedAverageShsOutDil) : null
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

/**
 * Sync stock financial ratios from FMP /financial-ratios endpoint -> stock_ratios table
 * Automatically fetches all symbols from stock_list table
 */
export const syncStockRatios = async () => {
  const startTime = Date.now();
  let log;

  try {
    console.log('Fetching symbols from stock_list table...');
    const stockList = await prisma.stockList.findMany({
      select: { symbol: true }
    });

    const symbols = stockList.map(stock => stock.symbol);
    console.log(`Found ${symbols.length} symbols to sync ratios`);

    if (symbols.length === 0) {
      throw new Error('No symbols found in stock_list table');
    }

    log = await prisma.dataSyncLog.create({
      data: {
        dataType: 'stock_ratio',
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
          const url = `${FMP_BASE_URL}/ratios?symbol=${symbol}&apikey=${FMP_API_KEY}`;
          console.log(`Fetching ratios url: ${url}`);
          const response = await fetch(url);

          if (!response.ok) {
            console.log(`API error for ${symbol}: ${response.status}`);
            failCount++;
            continue;
          }

          const data = await response.json();
          if (!Array.isArray(data) || data.length === 0) {
            console.log(`No ratio data returned for ${symbol}`);
            failCount++;
            continue;
          }

          for (const ratio of data) {
            try {
              await prisma.stockRatio.upsert({
                where: {
                  symbol_date_period: {
                    symbol: ratio.symbol,
                    date: new Date(ratio.date),
                    period: ratio.period || 'FY'
                  }
                },
                update: {
                  fiscalYear: ratio.fiscalYear,
                  reportedCurrency: ratio.reportedCurrency,
                  grossProfitMargin: ratio.grossProfitMargin,
                  ebitMargin: ratio.ebitMargin,
                  ebitdaMargin: ratio.ebitdaMargin,
                  operatingProfitMargin: ratio.operatingProfitMargin,
                  pretaxProfitMargin: ratio.pretaxProfitMargin,
                  continuousOperationsProfitMargin: ratio.continuousOperationsProfitMargin,
                  netProfitMargin: ratio.netProfitMargin,
                  bottomLineProfitMargin: ratio.bottomLineProfitMargin,
                  receivablesTurnover: ratio.receivablesTurnover,
                  payablesTurnover: ratio.payablesTurnover,
                  inventoryTurnover: ratio.inventoryTurnover,
                  fixedAssetTurnover: ratio.fixedAssetTurnover,
                  assetTurnover: ratio.assetTurnover,
                  currentRatio: ratio.currentRatio,
                  quickRatio: ratio.quickRatio,
                  solvencyRatio: ratio.solvencyRatio,
                  cashRatio: ratio.cashRatio,
                  priceToEarningsRatio: ratio.priceToEarningsRatio,
                  priceToEarningsGrowthRatio: ratio.priceToEarningsGrowthRatio,
                  forwardPriceToEarningsGrowthRatio: ratio.forwardPriceToEarningsGrowthRatio,
                  priceToBookRatio: ratio.priceToBookRatio,
                  priceToSalesRatio: ratio.priceToSalesRatio,
                  priceToFreeCashFlowRatio: ratio.priceToFreeCashFlowRatio,
                  priceToOperatingCashFlowRatio: ratio.priceToOperatingCashFlowRatio,
                  debtToAssetsRatio: ratio.debtToAssetsRatio,
                  debtToEquityRatio: ratio.debtToEquityRatio,
                  debtToCapitalRatio: ratio.debtToCapitalRatio,
                  longTermDebtToCapitalRatio: ratio.longTermDebtToCapitalRatio,
                  financialLeverageRatio: ratio.financialLeverageRatio,
                  workingCapitalTurnoverRatio: ratio.workingCapitalTurnoverRatio,
                  operatingCashFlowRatio: ratio.operatingCashFlowRatio,
                  operatingCashFlowSalesRatio: ratio.operatingCashFlowSalesRatio,
                  freeCashFlowOperatingCashFlowRatio: ratio.freeCashFlowOperatingCashFlowRatio,
                  debtServiceCoverageRatio: ratio.debtServiceCoverageRatio,
                  interestCoverageRatio: ratio.interestCoverageRatio,
                  shortTermOperatingCashFlowCoverageRatio: ratio.shortTermOperatingCashFlowCoverageRatio,
                  operatingCashFlowCoverageRatio: ratio.operatingCashFlowCoverageRatio,
                  capitalExpenditureCoverageRatio: ratio.capitalExpenditureCoverageRatio,
                  dividendPaidAndCapexCoverageRatio: ratio.dividendPaidAndCapexCoverageRatio,
                  dividendPayoutRatio: ratio.dividendPayoutRatio,
                  dividendYield: ratio.dividendYield,
                  dividendYieldPercentage: ratio.dividendYieldPercentage,
                  revenuePerShare: ratio.revenuePerShare,
                  netIncomePerShare: ratio.netIncomePerShare,
                  interestDebtPerShare: ratio.interestDebtPerShare,
                  cashPerShare: ratio.cashPerShare,
                  bookValuePerShare: ratio.bookValuePerShare,
                  tangibleBookValuePerShare: ratio.tangibleBookValuePerShare,
                  shareholdersEquityPerShare: ratio.shareholdersEquityPerShare,
                  operatingCashFlowPerShare: ratio.operatingCashFlowPerShare,
                  capexPerShare: ratio.capexPerShare,
                  freeCashFlowPerShare: ratio.freeCashFlowPerShare,
                  netIncomePerEBT: ratio.netIncomePerEBT,
                  ebtPerEbit: ratio.ebtPerEbit,
                  priceToFairValue: ratio.priceToFairValue,
                  debtToMarketCap: ratio.debtToMarketCap,
                  effectiveTaxRate: ratio.effectiveTaxRate,
                  enterpriseValueMultiple: ratio.enterpriseValueMultiple,
                  updatedAt: new Date()
                },
                create: {
                  symbol: ratio.symbol,
                  date: new Date(ratio.date),
                  period: ratio.period || 'FY',
                  fiscalYear: ratio.fiscalYear,
                  reportedCurrency: ratio.reportedCurrency,
                  grossProfitMargin: ratio.grossProfitMargin,
                  ebitMargin: ratio.ebitMargin,
                  ebitdaMargin: ratio.ebitdaMargin,
                  operatingProfitMargin: ratio.operatingProfitMargin,
                  pretaxProfitMargin: ratio.pretaxProfitMargin,
                  continuousOperationsProfitMargin: ratio.continuousOperationsProfitMargin,
                  netProfitMargin: ratio.netProfitMargin,
                  bottomLineProfitMargin: ratio.bottomLineProfitMargin,
                  receivablesTurnover: ratio.receivablesTurnover,
                  payablesTurnover: ratio.payablesTurnover,
                  inventoryTurnover: ratio.inventoryTurnover,
                  fixedAssetTurnover: ratio.fixedAssetTurnover,
                  assetTurnover: ratio.assetTurnover,
                  currentRatio: ratio.currentRatio,
                  quickRatio: ratio.quickRatio,
                  solvencyRatio: ratio.solvencyRatio,
                  cashRatio: ratio.cashRatio,
                  priceToEarningsRatio: ratio.priceToEarningsRatio,
                  priceToEarningsGrowthRatio: ratio.priceToEarningsGrowthRatio,
                  forwardPriceToEarningsGrowthRatio: ratio.forwardPriceToEarningsGrowthRatio,
                  priceToBookRatio: ratio.priceToBookRatio,
                  priceToSalesRatio: ratio.priceToSalesRatio,
                  priceToFreeCashFlowRatio: ratio.priceToFreeCashFlowRatio,
                  priceToOperatingCashFlowRatio: ratio.priceToOperatingCashFlowRatio,
                  debtToAssetsRatio: ratio.debtToAssetsRatio,
                  debtToEquityRatio: ratio.debtToEquityRatio,
                  debtToCapitalRatio: ratio.debtToCapitalRatio,
                  longTermDebtToCapitalRatio: ratio.longTermDebtToCapitalRatio,
                  financialLeverageRatio: ratio.financialLeverageRatio,
                  workingCapitalTurnoverRatio: ratio.workingCapitalTurnoverRatio,
                  operatingCashFlowRatio: ratio.operatingCashFlowRatio,
                  operatingCashFlowSalesRatio: ratio.operatingCashFlowSalesRatio,
                  freeCashFlowOperatingCashFlowRatio: ratio.freeCashFlowOperatingCashFlowRatio,
                  debtServiceCoverageRatio: ratio.debtServiceCoverageRatio,
                  interestCoverageRatio: ratio.interestCoverageRatio,
                  shortTermOperatingCashFlowCoverageRatio: ratio.shortTermOperatingCashFlowCoverageRatio,
                  operatingCashFlowCoverageRatio: ratio.operatingCashFlowCoverageRatio,
                  capitalExpenditureCoverageRatio: ratio.capitalExpenditureCoverageRatio,
                  dividendPaidAndCapexCoverageRatio: ratio.dividendPaidAndCapexCoverageRatio,
                  dividendPayoutRatio: ratio.dividendPayoutRatio,
                  dividendYield: ratio.dividendYield,
                  dividendYieldPercentage: ratio.dividendYieldPercentage,
                  revenuePerShare: ratio.revenuePerShare,
                  netIncomePerShare: ratio.netIncomePerShare,
                  interestDebtPerShare: ratio.interestDebtPerShare,
                  cashPerShare: ratio.cashPerShare,
                  bookValuePerShare: ratio.bookValuePerShare,
                  tangibleBookValuePerShare: ratio.tangibleBookValuePerShare,
                  shareholdersEquityPerShare: ratio.shareholdersEquityPerShare,
                  operatingCashFlowPerShare: ratio.operatingCashFlowPerShare,
                  capexPerShare: ratio.capexPerShare,
                  freeCashFlowPerShare: ratio.freeCashFlowPerShare,
                  netIncomePerEBT: ratio.netIncomePerEBT,
                  ebtPerEbit: ratio.ebtPerEbit,
                  priceToFairValue: ratio.priceToFairValue,
                  debtToMarketCap: ratio.debtToMarketCap,
                  effectiveTaxRate: ratio.effectiveTaxRate,
                  enterpriseValueMultiple: ratio.enterpriseValueMultiple
                }
              });
            } catch (err) {
              console.error(`Failed to save ratio for ${symbol}:`, err.message);
            }
          }

          successCount++;
          if (successCount % 10 === 0) {
            console.log(`✓ Successfully processed ${successCount} symbols`);
          }
        } catch (err) {
          failCount++;
        }

        // Rate limiting: 300 calls/min = 5 calls/sec, pause 250ms after each call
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
