# Product Requirements Document (PRD)

**Project Name:** AI-Powered Maker-Checker System (Automated Underwriting)

**Role:** Product Manager (Assignment)

**Version:** 3.0 (MVP Focus)

**Status:** Draft

## 1. Executive Summary

**Objective:**
To build an automated "Maker" tool for bank underwriting that analyzes bank statements (1-6 months) to assess creditworthiness. The system aims to replace the manual "Maker" role in the traditional Maker-Checker workflow, standardizing decisions, reducing human bias, and providing explainable AI outputs.

**Problem Statement:**
Manual analysis of bank statements is time-consuming, prone to human error, and inconsistent. Underwriters often miss subtle red flags or apply subjective bias across different applicants.

**Proposed Solution:**
An AI-driven Credit Risk Underwriting Assistant that ingests financial documents, categorizes transactions, calculates financial health metrics, labels risks, and generates a structured risk assessment report to assist the human "Checker" in loan or credit card approval decisions.

## 2. Target Audience & Scope

* **Primary User:** Credit Underwriters / Loan Officers (The "Checker").
* **System Inputs (Mandatory & Optional):**
  1. Bank statement PDF (1-6 months)
  2. CIBIL Score (if available)
  3. Loan/Credit Card Type
  4. Loan Amount Requested (if applicable)
  5. Existing EMI obligations (if available)

## 3. Functional Requirements

### 3.1 Data Ingestion & Parsing

* **File Upload:** System must accept PDF bank statements directly via the web interface.
* **Data Extraction:** Extract transaction date, description, amount, and running balance natively using Multimodal LLM capabilities.

### 3.2 Transaction Classification Engine

The system shall extract, classify, and identify patterns and monthly averages for all transactions into the following core categories:

* **Income:** Salary credits, Business income, Rental income, Interest income, Freelance income.
* **Deposits/Transfers:** Cash deposits, Transfers from individuals.
* **Investments:** SIP investments, Mutual fund investments, Stock trading transactions.
* **Disbursements/Liabilities:** Loan disbursals, EMI payments, Credit card bill payments, BNPL usage, Overdraft usage.
* **Expenses:** Utility bills, Rent payments, Grocery expenses, Fuel expenses, Travel expenses, Dining/entertainment, Insurance premium payments.
* **Discretionary/High-Risk:** E-commerce spending, Luxury spending, Gambling/betting transactions, Crypto transactions.
* **Penalties & Fees:** ATM withdrawals, Cheque bounces, Penalty charges, Minimum balance charges, Late payment fees.

### 3.3 Configurable Risk Labeling Framework

*Strategic Note: The system will use a Dynamic Rule Engine configurable by the Bank's Risk/Policy Team.*

Each category/behavior must be classified into one of the following bands based on the guidelines below:

**RED (High Risk) Indicators:**

* Frequent gambling/betting transactions
* Crypto speculation-heavy activity
* Multiple cheque bounces
* Frequent penalty charges
* Irregular income pattern
* Cash-heavy unexplained deposits
* High BNPL usage
* High credit card revolver behavior
* Debt-to-income ratio > 50%
* Overdraft dependency
* CIBIL score < 650

**ORANGE (Moderate Risk) Indicators:**

* Income variability month to month
* High discretionary spending (>40% of income)
* Multiple existing EMIs
* High credit utilization
* Occasional late payments
* CIBIL score 650-700
* Large transfers to individuals
* High ATM withdrawals

**GREEN (Low Risk / Positive Signal) Indicators:**

* Stable salary credits
* Increasing income trend
* Regular SIP investments
* Insurance coverage payments
* Low EMI burden (<30% income)
* Consistent savings surplus
* CIBIL score > 750
* Low credit utilization (<30%)

### 3.4 Financial Metrics Calculation

The system must compute the following derived metrics:

1. Average Monthly Income
2. Average Monthly Fixed Expenses
3. Average Monthly Discretionary Expenses
4. Net Monthly Surplus
5. EMI to Income Ratio
6. Fixed Obligation to Income Ratio (FOIR)
7. Debt-to-Income Ratio
8. Savings Rate
9. Income Stability Score
10. Spending Volatility Score
11. Risk Score (0-100 composite)

### 3.5 Decision Logic & Scoring

* **Risk Score Calculation (0-100):** Weighted as follows:
  * Income stability: 30%
  * Expense behavior: 30%
  * Existing liabilities: 20%
  * CIBIL score: 10%
  * Behavioral red flags: 10%
* **Risk Band Assignment:**
  * **0-30:** Low Risk
  * **31-60:** Medium Risk
  * **61-100:** High Risk
* **Final Recommendation Output:**
  * *Approve*
  * *Approve with lower limit*
  * *Refer to human checker*
  * *Reject*

## 4. Output Format (The Underwriting Report)

The system must generate a structured report in the exact format below:

$$
1$$ Applicant Overview

* Avg Monthly Income:
* Net Surplus:
* CIBIL Score:
* FOIR:
* Risk Score:

$$2$$ Transaction Risk Summary

* *Table containing:* Category | Monthly Avg | Risk Label | Observation

$$3$$ Red Flags Identified

* *(List clearly based on RED indicators)*

$$4$$ Positive Signals

* *(List clearly based on GREEN indicators)*

$$5$$ Behavioral Analysis

* *(Natural language summary of income consistency, spending habits, financial discipline)*

$$6$$ Recommendation

* *(Approve / Conditional / Reject + Justification)*

$$7$$ Suggested Credit Limit / Loan Amount

* *(Based on surplus & risk band)*

## 5. Compliance, Bias Control & Trust

* **Strict Non-Discrimination:** Do NOT infer gender, caste, religion, or demographic background. Base decisions strictly on financial behavior.
* **Anomaly Handling:** Flag incomplete data. If anomalies are detected (e.g., password-protected PDFs, missing months), explicitly recommend manual checker review.
* **Explainable AI:** All flagged risks in the output report must be traceable back to the specific transactions in the uploaded statement.

## 6. Success Metrics (KPIs)

1. **Maker Replacement Rate:** % of manual maker tasks successfully automated.
1. **Standardization Rate:** Reduction in variance of underwriting decisions for similar financial profiles.
1. **Accuracy:** Classification accuracy against historical human-reviewed data (>95%).


$$
