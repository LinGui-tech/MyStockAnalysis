import fetch from 'node-fetch';
import prisma from '../utils/prismaClient.js';

const FMP_API_KEY = process.env.FMP_API_KEY;
const FMP_BASE_URL = process.env.FMP_BASE_URL;

/**
 * Get company basic information from FMP v4 API
 */
export const getCompanyProfile = async (symbol) => {
  try {
    const url = `${FMP_BASE_URL}/profile?symbol=${symbol}&apikey=${FMP_API_KEY}`;
    console.log('Fetching company profile from FMP:', url);
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`FMP API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error(`No company profile data found for ${symbol}`);
    }
    
    const profile = data[0];
    return {
      companyName: profile.companyName,
      industry: profile.industry,
      sector: profile.sector,
      description: profile.description || '',
      country: profile.country,
      website: profile.website,
      ceo: profile.ceo || 'Unknown',
      marketCap: profile.mktCap,
      price: profile.price,
      changes: profile.changes,
      fullTimeEmployees: profile.fullTimeEmployees,
      ...profile
    };
  } catch (error) {
    console.error('Get company profile error:', error);
    throw error;
  }
};

/**
 * Get income statement (financial statements) from FMP v4 API
 */
export const getFinancialStatements = async (symbol) => {
  try {
    const url = `${FMP_BASE_URL}/income-statement?symbol=${symbol}&limit=5&apikey=${FMP_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`FMP API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    return (data || []).map((item) => ({
      date: item.filingDate || item.date,
      revenue: item.revenue,
      grossProfit: item.grossProfit,
      operatingIncome: item.operatingIncome,
      netIncome: item.netIncome,
      eps: item.eps,
      ...item
    })) || [];
  } catch (error) {
    console.error('Get financial statements error:', error);
    throw error;
  }
};

/**
 * Get financial ratios from FMP v4 API
 */
export const getFinancialRatios = async (symbol) => {
  try {
    const url = `${FMP_BASE_URL}/ratios?symbol=${symbol}&limit=5&apikey=${FMP_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`FMP API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    return (data || []).map((item) => ({
      currentRatio: item.currentRatio,
      quickRatio: item.quickRatio,
      assetTurnover: item.assetTurnover,
      interestCoverage: item.interestCoverage,
      grossProfitMargin: item.grossProfitMargin,
      operatingProfitMargin: item.operatingProfitMargin,
      netProfitMargin: item.netProfitMargin,
      debtToEquity: item.debtToEquity,
      ...item
    })) || [];
  } catch (error) {
    console.error('Get financial ratios error:', error);
    throw error;
  }
};

/**
 * Get key metrics from FMP v4 API
 */
export const getKeyMetrics = async (symbol) => {
  try {
    const url = `${FMP_BASE_URL}/key-metrics?symbol=${symbol}&limit=5&apikey=${FMP_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`FMP API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    return (data || []).map((item) => ({
      peRatio: item.peRatio,
      pbRatio: item.pbRatio,
      returnOnEquity: item.roe,
      returnOnAssets: item.roa,
      debtToEquity: item.debtToEquity,
      operatingCashFlowPerShare: item.operatingCashFlowPerShare,
      freeCashFlowPerShare: item.freeCashFlowPerShare,
      ...item
    })) || [];
  } catch (error) {
    console.error('Get key metrics error:', error);
    throw error;
  }
};

/**
 * Get quarterly financial data from FMP v4 API
 */
export const getQuarterlyStatements = async (symbol) => {
  try {
    const url = `${FMP_BASE_URL}/income-statement?symbol=${symbol}&period=quarter&limit=8&apikey=${FMP_API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`FMP API error: ${response.statusText}`);
    }
    
    const data = await response.json();
    return (data || []).map((item) => ({
      date: item.filingDate || item.date,
      revenue: item.revenue,
      netIncome: item.netIncome,
      eps: item.eps,
      ...item
    })) || [];
  } catch (error) {
    console.error('Get quarterly statements error:', error);
    throw error;
  }
};

/**
 * Comprehensive data collection for company
 */
export const collectCompanyData = async (symbol) => {
  try {
    console.log(`Collecting data for ${symbol} from database...`);
    
    // Query data from 4 database tables
    const [stockProfile, incomeStatements, financialRatios, keyMetrics] = await Promise.all([
      prisma.stockProfile.findUnique({
        where: { symbol: symbol.toUpperCase() }
      }),
      prisma.stockIncomeStatement.findMany({
        where: { symbol: symbol.toUpperCase() },
        orderBy: { filingDate: 'desc' },
        take: 5
      }),
      prisma.stockRatio.findMany({
        where: { symbol: symbol.toUpperCase() },
        orderBy: { date: 'desc' },
        take: 5
      }),
      prisma.stockKeyMetrics.findMany({
        where: { symbol: symbol.toUpperCase() },
        orderBy: { date: 'desc' },
        take: 5
      })
    ]);

    // If no profile found, throw error
    if (!stockProfile) {
      throw new Error(`No company profile found for ${symbol} in database`);
    }

    const companyData = {
      symbol: symbol.toUpperCase(),
      profile: {
        companyName: stockProfile.companyName || 'Unknown',
        industry: stockProfile.industry || 'Unknown',
        sector: stockProfile.sector || 'Unknown',
        description: stockProfile.description || '',
        country: stockProfile.country || 'US',
        website: stockProfile.website || '',
        ceo: stockProfile.ceo || 'Unknown',
        ...stockProfile
      },
      financialStatements: incomeStatements.map(item => ({
        date: item.filingDate,
        revenue: item.revenue,
        grossProfit: item.grossProfit,
        operatingIncome: item.operatingIncome,
        netIncome: item.netIncome,
        eps: item.eps,
        ...item
      })),
      financialRatios: financialRatios.map(item => ({
        currentRatio: item.currentRatio,
        quickRatio: item.quickRatio,
        assetTurnover: item.assetTurnover,
        interestCoverage: item.interestCoverage,
        grossProfitMargin: item.grossProfitMargin,
        operatingProfitMargin: item.operatingProfitMargin,
        netProfitMargin: item.netProfitMargin,
        debtToEquity: item.debtToEquity,
        ...item
      })),
      keyMetrics: keyMetrics.map(item => ({
        marketCap: item.marketCap,
        peRatio: item.peRatio,
        pbRatio: item.pbRatio,
        dividendYield: item.dividendYield,
        debtToEquity: item.debtToEquity,
        ...item
      })),
      collectedAt: new Date().toISOString(),
      dataSource: 'database'
    };

    console.log(`Successfully collected data for ${symbol} from database`);
    return companyData;
  } catch (error) {
    console.error('Collect company data error:', error);
    throw error;
  }
};

/**
 * Format collected data to text
 */
export const formatCompanyDataToText = (companyData) => {
  const { symbol, profile, financialStatements, financialRatios, keyMetrics, quarterlyStatements } = companyData;
  
  let text = `
=== Analysis Data for Stock ${symbol} ===

## Company Basic Information
Company Name: ${profile?.companyName || 'Unknown'}
Industry: ${profile?.industry || 'Unknown'}
Sector: ${profile?.sector || 'Unknown'}
Description: ${profile?.description || ''}
Country: ${profile?.country || 'Unknown'}
Full-time Employees: ${profile?.fullTimeEmployees || 'Unknown'}
Website: ${profile?.website || 'Unknown'}
CEO: ${profile?.ceo || 'Unknown'}
Market Cap: ${profile?.marketCap ? (profile.marketCap / 1e9).toFixed(2) + ' Billion USD' : 'Unknown'}

## Latest Key Metrics (Annual Data)
`;
  
  if (keyMetrics && keyMetrics.length > 0) {
    const latest = keyMetrics[0];
    text += `
P/E Ratio: ${latest.peRatio?.toFixed(2) || 'Unknown'}
P/B Ratio: ${latest.pbRatio?.toFixed(2) || 'Unknown'}
ROE: ${latest.returnOnEquity ? (latest.returnOnEquity * 100).toFixed(2) + '%' : 'Unknown'}
ROA: ${latest.returnOnAssets ? (latest.returnOnAssets * 100).toFixed(2) + '%' : 'Unknown'}
Debt to Equity: ${latest.debtToEquity?.toFixed(2) || 'Unknown'}
Operating Cash Flow Per Share: ${latest.operatingCashFlowPerShare?.toFixed(2) || 'Unknown'} USD/share
`;
  }

  text += `\n## Latest Financial Statements (Annual Data)`;
  if (financialStatements && financialStatements.length > 0) {
    const latest = financialStatements[0];
    text += `
Report Date: ${latest.date || 'Unknown'}
Total Revenue: ${latest.revenue ? (latest.revenue / 1e9).toFixed(2) + ' Billion USD' : 'Unknown'}
Gross Profit: ${latest.grossProfit ? (latest.grossProfit / 1e9).toFixed(2) + ' Billion USD' : 'Unknown'}
Operating Income: ${latest.operatingIncome ? (latest.operatingIncome / 1e9).toFixed(2) + ' Billion USD' : 'Unknown'}
Net Income: ${latest.netIncome ? (latest.netIncome / 1e9).toFixed(2) + ' Billion USD' : 'Unknown'}
EPS: ${latest.eps?.toFixed(2) || 'Unknown'} USD
`;
  }

  text += `\n## Latest Financial Ratios`;
  if (financialRatios && financialRatios.length > 0) {
    const latest = financialRatios[0];
    text += `
Current Ratio: ${latest.currentRatio?.toFixed(2) || 'Unknown'}
Quick Ratio: ${latest.quickRatio?.toFixed(2) || 'Unknown'}
Asset Turnover: ${latest.assetTurnover?.toFixed(2) || 'Unknown'}
Interest Coverage: ${latest.interestCoverage?.toFixed(2) || 'Unknown'}
Gross Profit Margin: ${latest.grossProfitMargin ? (latest.grossProfitMargin * 100).toFixed(2) + '%' : 'Unknown'}
Operating Profit Margin: ${latest.operatingProfitMargin ? (latest.operatingProfitMargin * 100).toFixed(2) + '%' : 'Unknown'}
Net Profit Margin: ${latest.netProfitMargin ? (latest.netProfitMargin * 100).toFixed(2) + '%' : 'Unknown'}
`;
  }

  text += `\n## Latest Quarterly Data`;
  if (quarterlyStatements && quarterlyStatements.length > 0) {
    const latest = quarterlyStatements[0];
    text += `
Report Date: ${latest.date || 'Unknown'}
Quarterly Revenue: ${latest.revenue ? (latest.revenue / 1e9).toFixed(2) + ' Billion USD' : 'Unknown'}
Quarterly Net Income: ${latest.netIncome ? (latest.netIncome / 1e9).toFixed(2) + ' Billion USD' : 'Unknown'}
Quarterly EPS: ${latest.eps?.toFixed(2) || 'Unknown'} USD
`;
  }

  text += '\n=== Data Collection Completed ===';
  return text;
};
