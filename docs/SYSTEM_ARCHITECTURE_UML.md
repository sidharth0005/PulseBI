# PulseBI: System Architecture & UML Specification
## Comprehensive Architectural Models and System Workflows

This document contains formal UML and Data Flow Diagrams (DFD) rendered in standard **Mermaid** notation, modeling all architectural layers of the PulseBI platform.

---

### 1. High-Level System Architecture Diagram

```mermaid
graph TD
    subgraph Client_Layer["Presentation Layer (Client Browser)"]
        UI["React 18 SPA (Vite + Tailwind CSS)"]
        Tabs["Interactive Dashboards: BI, XGBoost, RFM, EDA, AI Copilot"]
        State["State Hooks & Asynchronous API Client"]
        UI --> Tabs
        Tabs --> State
    end

    subgraph API_Gateway["Application & Routing Layer"]
        FastAPI["FastAPI High-Performance Async ASGI Server"]
        CORS["CORS & Request Validation Middleware"]
        Static["SPA Static File Distribution"]
        Docs["OpenAPI / Swagger Engine (/docs)"]
        FastAPI --> CORS
        FastAPI --> Static
        FastAPI --> Docs
    end

    subgraph Analytical_Engine["Data Science & Machine Learning Core"]
        EDA["Automated EDA Analyzer (Tukey, IQR, Pearson r)"]
        XGB["Sales Forecaster (XGBoost Regressor + Multi-Lags)"]
        RFM["Customer Segmenter (RFM Quantiles + K-Means + PCA 2D)"]
        AI["AI Business Assistant (Deterministic NL2Insights)"]
    end

    subgraph Persistence_Layer["Storage & Data Source"]
        CSV["Enterprise Sales Transaction Buffer (10,000+ Records)"]
        Backup["Baseline Transaction Snapshot"]
    end

    State <==>|"REST / JSON"| FastAPI
    FastAPI --> EDA
    FastAPI --> XGB
    FastAPI --> RFM
    FastAPI --> AI
    EDA --> CSV
    XGB --> CSV
    RFM --> CSV
    AI --> CSV
```

---

### 2. Data Flow Diagram (DFD) Level 0: Context Diagram

```mermaid
flowchart LR
    User(["Business Executive / Analyst / Examiner"])
    System["PulseBI Platform Core"]
    DataStore[("Enterprise Retail Transactions")]

    User -->|"1. Natural Language Queries & What-If Parameters"| System
    User -->|"2. Custom Dataset Upload (CSV/Excel)"| System
    System -->|"3. Interactive Visual BI Dashboards & KPIs"| User
    System -->|"4. XGBoost Demand Forecasts & 95% CI Bounds"| User
    System -->|"5. K-Means Customer Cohorts & Retention Playbooks"| User
    System <-->|"Read Historical Records / Write Ingested Data"| DataStore
```

---

### 3. Data Flow Diagram (DFD) Level 1: Functional Subsystems

```mermaid
flowchart TD
    RawCSV[("Raw Transaction Records")]
    
    subgraph P1["Process 1: Ingestion & EDA"]
        Ingest["Schema Validation & Type Casting"]
        EDAProc["Summary Statistics, Skewness, Correlation Matrix"]
    end

    subgraph P2["Process 2: XGBoost Forecasting Pipeline"]
        LagEngine["Temporal Resampling & Autoregressive Lags (lag_1..30)"]
        RollingStats["Rolling Moments (mean_7, std_7, mean_30)"]
        CalendarEnc["Cyclical Encodings (sin/cos Month, Day)"]
        ModelTrain["XGBoost 2nd-order Taylor Tree Fitting"]
        MultiStep["Recursive Multi-Step Horizon Projections"]
    end

    subgraph P3["Process 3: RFM Customer Segmentation"]
        RFMCalc["Recency, Frequency, Monetary Grouping"]
        LogNorm["Log1p Transform & StandardScaler Normalization"]
        KMeansFit["K-Means Clustering (Elbow & Silhouette Evaluation)"]
        PCAProj["PCA 2D Dimensionality Reduction"]
        Playbook["Strategic Retention Rule Assignment"]
    end

    subgraph P4["Process 4: AI Business Assistant"]
        IntentParser["Natural Language Semantic Intent Classifier"]
        DataQuery["Vectorized Pandas In-Memory Aggregations"]
        Synthesis["JSON Response Synthesis with KPI Metrics & Plays"]
    end

    RawCSV --> Ingest --> EDAProc
    Ingest --> LagEngine --> RollingStats --> CalendarEnc --> ModelTrain --> MultiStep
    Ingest --> RFMCalc --> LogNorm --> KMeansFit --> PCAProj --> Playbook
    Ingest --> DataQuery
    IntentParser --> DataQuery --> Synthesis
```

---

### 4. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    CUSTOMER {
        string customer_id PK
        string customer_name
        string customer_email
        string customer_segment
        string region
    }

    PRODUCT ||--o{ ORDER : contained_in
    PRODUCT {
        string product_id PK
        string product_name
        string category
        string sub_category
        float unit_cost
        float unit_price
    }

    ORDER {
        string order_id PK
        date order_date
        string customer_id FK
        string product_id FK
        int quantity
        float discount_rate
        float shipping_cost
        float sales_amount
        float profit_amount
        string payment_method
        string order_status
    }

    CUSTOMER ||--|| RFM_ANALYTICS : evaluated_as
    RFM_ANALYTICS {
        string customer_id PK, FK
        int recency_days
        int frequency_orders
        float monetary_spend
        string rfm_score
        string rfm_segment
        int kmeans_cluster
        float pca_x
        float pca_y
    }
```

---

### 5. Sequence Diagram: AI Business Assistant Query Resolution

```mermaid
sequenceDiagram
    autonumber
    actor User as Executive / Examiner
    participant UI as React Client (AIAssistant.jsx)
    participant API as FastAPI Router (/api/ai-assistant/query)
    participant NLP as BusinessAssistant Engine
    participant DB as In-Memory Pandas Engine
    participant ML as XGBoost / Segmentation Models

    User->>UI: Enters "Forecast sales for the next 30 days"
    UI->>API: HTTP POST { prompt: "..." }
    API->>NLP: query(prompt)
    NLP->>NLP: Classify intent (Forecasting Query)
    NLP->>ML: predict_future(horizon_days=30)
    ML-->>NLP: { total_projected_sales, avg_daily, metrics }
    NLP->>NLP: Generate natural language response, metric tiles & strategic play
    NLP-->>API: Formatted JSON Response Object
    API-->>UI: HTTP 200 OK (answer, metrics, playbook, followups)
    UI->>User: Renders conversational message, metric tiles & action buttons
```
