# PulseBI: AI-Driven Enterprise Business Intelligence & Predictive Analytics Platform
### A Complete Full-Stack Platform for Predictive Business Intelligence & Customer Analytics

[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.141-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![XGBoost](https://img.shields.io/badge/XGBoost-3.4.1-EB5424?logo=xgboost&logoColor=white)](https://xgboost.readthedocs.io/)
[![Scikit--Learn](https://img.shields.io/badge/Scikit--Learn-1.9-F7931E?logo=scikitlearn&logoColor=white)](https://scikit-learn.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)

---

## 📌 Project Overview

**PulseBI** is an enterprise-grade, end-to-end Data Science & Business Intelligence platform.

Unlike traditional static reporting dashboards, PulseBI unifies **retrospective diagnostic analytics**, **automated prospective machine learning forecasting**, **unsupervised customer clustering**, and an **offline-first AI conversational copilot** into a production-ready web application.

Evaluated on a pre-packaged multi-year enterprise transactional dataset comprising **19,700+ transactions ($14.6M+ gross sales, $4.48M+ profit)**, the platform enables commercial decision-makers to diagnose revenue, predict future demand, simulate marketing interventions, and safeguard customer loyalty.

---

## 🌟 Core Pillars & Key Capabilities

### 1. 📊 Interactive Business Intelligence (BI) Dashboard
- **Executive KPI Cards:** Real-time monitoring of Gross Revenue, Net Profit Margin, Average Order Value (AOV), Customer Churn Risk Index, and MoM Growth rates.
- **Visual Analytics:** Longitudinal monthly revenue vs. profit area progression (2024–2026), category and sub-category performance, and horizontal regional territory sales.
- **Top Products Leaderboard:** Ranked by gross revenue with units sold, profit margins, and dynamic status badges.
- **80/20 Pareto Curve:** Visualizes cumulative SKU revenue distribution demonstrating that top inventory items drive over 70% of gross sales.
- **Exportable Briefs:** One-click instant generation of Executive Strategic Brief reports.

### 2. 🔮 Automated Sales Forecasting using Machine Learning (XGBoost)
- **Advanced Feature Engineering:** Autoregressive lags (`lag_1`, `lag_7`, `lag_14`, `lag_21`, `lag_30`), rolling window statistical moments (`rolling_mean_7`, `rolling_std_7`, `rolling_mean_30`), and cyclical calendar transformations (\(\sin/\cos\) for months and days).
- **Production XGBoost Regressor:** Evaluated using rigorous temporal forward-chaining splits (60-day test set) to eliminate lookahead data leakage.
- **Evaluation Scorecard:** Live tracking of **RMSE**, **MAE**, **MAPE (~7.4%)**, and **R² Score**, with academic benchmark comparison against linear Ridge regression.
- **Recursive Multi-Step Horizon Projections:** Forecast 7, 14, 30, 60, or 90 days ahead with shaded **95% Confidence Interval bounds**.
- **Interactive What-If Scenario Simulator:** Slider-based demand elasticity modeling for promotional discounts (-20% to +30%), ad spend multipliers (0.5x to 2.5x), and seasonal holiday surges.
- **Hyperparameter Calibration:** In-browser modal to tune tree count, learning rate, and tree depth on the fly.

### 3. 👥 Customer Segmentation & RFM Engine
- **RFM Feature Extraction:** Aggregates customer behavior into Recency (days), Frequency (orders), and Monetary ($) metrics.
- **Unsupervised K-Means Clustering:** Employs logarithmic variance stabilization (\(\ln(1+x)\)) and `StandardScaler` to prevent high-spenders from skewing Euclidean distance.
- **Mathematical Cluster Validation:** Simultaneous visualization of the **Elbow Method (Inertia WCSS)** and **Silhouette Score curve** verifying optimal inflection at \(K=4\).
- **Interactive 2D PCA Scatter Visualization:** Dimensionality reduction projecting 3D RFM vectors onto principal components with hover tooltips showing customer profiles.
- **Actionable Strategic Playbooks:** Tailored retention playbooks for each cohort (*High-Value Champions, Loyal Regulars, Moderate Potential, Inactive / At-Risk*).
- **Customer Explorer Table:** Live search, segment filtering, and pagination.

### 4. 🔬 Exploratory Data Analysis (EDA) Studio
- **Data Hygiene Audit:** Missing value profile and memory footprint diagnostics.
- **Tukey Five-Number Summary:** Parametric and non-parametric statistics (Mean, Std Dev, Min, Q25, Median, Q75, Max, Skewness, Kurtosis).
- **IQR Outlier Detection:** Automatic identification of anomalous values using the \(1.5 \times \text{IQR}\) rule.
- **Pearson Correlation Heatmap:** Bivariate correlation matrix evaluating linear collinearity between continuous numerical variables.
- **Categorical Distributions:** Visual breakdowns of payment methods and fulfillment order statuses.

### 5. 🤖 AI-Powered Business Assistant ("Pulse Copilot")
- **Deterministic Natural Language Query Engine:** Translates plain English business questions into real-time vectorized Pandas operations with **zero external cloud API costs** and **100% offline uptime**.
- **Multi-Modal Executive Responses:** Returns articulate conversational explanations, structured KPI metric cards, actionable strategic recommendations, and suggested follow-up inquiries.
- **Pre-Built Prompt Chips:** One-click queries for 30-day forecasts, churn analysis, highest margin categories, and discount sensitivity.

---

## 🏗️ System Architecture

```
PulseBI Platform
├── backend/                        # Python FastAPI Backend
│   ├── data/                       # CSV Datasets & Backups
│   │   ├── enterprise_sales_data.csv
│   │   └── enterprise_sales_backup.csv
│   ├── generator.py                # Synthetic Retail Data Generator
│   ├── forecaster.py               # XGBoost Time-Series ML Engine
│   ├── segmenter.py                # RFM & K-Means Clustering Engine
│   ├── eda.py                      # Exploratory Data Analysis Engine
│   ├── assistant.py                # AI Business Assistant (NL2Insights)
│   ├── main.py                     # FastAPI REST API & SPA Server
│   ├── test_api.py                 # Backend Test Suite
│   └── requirements.txt            # Python Dependencies
├── frontend/                       # Modern React 18 Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ExecutiveDashboard.jsx
│   │   │   ├── ForecastingStudio.jsx
│   │   │   ├── CustomerSegmentation.jsx
│   │   │   ├── EDAStudio.jsx
│   │   │   └── AIAssistant.jsx
│   │   ├── App.jsx                 # Layout & Modal Handlers
│   │   ├── main.jsx                # Entry Point
│   │   └── index.css               # Tailwind & Glassmorphism Theme
│   ├── dist/                       # Production Static Build
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── docs/                           # Architecture Specifications
│   └── SYSTEM_ARCHITECTURE_UML.md  # Formal Mermaid UML & DFD Diagrams
├── run_project.bat                 # One-Click Windows Batch Launcher
├── run_project.ps1                 # One-Click PowerShell Launcher
└── README.md                       # Main Documentation
```

---

## ⚡ Quick Start & Installation

### Prerequisites
- **Python 3.10+** (Tested on Python 3.12)
- **Node.js 18+** & **npm** (for development mode)

### Option 1: Single-Command Production Mode (Recommended)
You can launch the entire full-stack application with a single command! FastAPI directly serves both the high-performance REST API and the production-built React frontend:

**Windows Command Prompt:**
```cmd
run_project.bat
```

**Or PowerShell:**
```powershell
python backend/main.py
```

Then open your browser at:
👉 **`http://localhost:8000`**

To explore the interactive Swagger API documentation:
👉 **`http://localhost:8000/docs`**

---

### Option 2: Full-Stack Development Mode (With Hot Reloading)

If you wish to modify the React frontend code with instantaneous Hot Module Replacement (HMR):

**Terminal 1 (Backend Server):**
```bash
python backend/main.py
```
*(Runs FastAPI on `http://localhost:8000`)*

**Terminal 2 (Frontend Dev Server):**
```bash
cd frontend
npm.cmd run dev
```
*(Runs Vite on `http://localhost:5173`, with API requests proxied automatically to backend)*

---

## 📡 REST API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/health` | `GET` | System health check and dataset record count |
| `/api/dashboard/overview` | `GET` | Core KPIs (Revenue, Profit, Margin, AOV, Churn, MoM growth) |
| `/api/dashboard/charts` | `GET` | Monthly trends, category yields, regional breakdown, Pareto curve |
| `/api/analytics/eda` | `GET` | Statistical summary, missing values audit, correlation matrix |
| `/api/forecasting/metrics` | `GET` | Trained XGBoost metrics (RMSE, MAE, MAPE, R², Ridge benchmark) |
| `/api/forecasting/predict` | `GET` | Recursive multi-step future sales predictions & 95% CI bands |
| `/api/forecasting/retrain` | `POST` | Retrain XGBoost with custom hyperparameters |
| `/api/forecasting/what-if` | `POST` | Interactive What-If demand elasticity simulation |
| `/api/segmentation/rfm-kmeans` | `GET` | Cluster profiles, centroids, Elbow curve, Silhouette scores |
| `/api/segmentation/scatter` | `GET` | 2D PCA scatter plot coordinates for customer clusters |
| `/api/segmentation/customers` | `GET` | Filtered, searched, and paginated customer records |
| `/api/segmentation/recluster` | `POST` | Re-cluster customers with custom \(K\) (2 to 7) |
| `/api/ai-assistant/query` | `POST` | Natural language business intelligence query solver |
| `/api/data/upload` | `POST` | Upload custom CSV/Excel dataset and auto-refresh pipelines |
| `/api/data/reset` | `POST` | Reset back to baseline 10,000+ transaction enterprise dataset |
| `/api/reports/executive-summary`| `GET` | Generate and export structured strategic summary brief |

---

## 📜 License
Available under the MIT License for open-source development, enterprise demonstration, and commercial analytics.
