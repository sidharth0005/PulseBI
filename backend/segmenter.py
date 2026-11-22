"""
Customer Segmentation Module using RFM Analysis and K-Means Clustering
Includes RFM Scoring, K-Means Unsupervised Clustering, Elbow & Silhouette Analysis,
PCA 2D projection, Centroid profiling, and Actionable Marketing Retention Strategies.
"""

import numpy as np
import pandas as pd
from datetime import datetime
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import silhouette_score

class CustomerSegmenter:
    def __init__(self, data_path="backend/data/enterprise_sales_data.csv"):
        self.data_path = data_path
        self.customer_df = None
        self.rfm_df = None
        self.kmeans_model = None
        self.scaler = None
        self.pca_model = None
        self.cluster_profiles = []
        self.elbow_silhouette_metrics = []
        self.optimal_k = 4

    def compute_rfm(self, df=None):
        """Compute Recency, Frequency, and Monetary metrics for each customer."""
        if df is None:
            df = pd.read_csv(self.data_path)

        df['order_date'] = pd.to_datetime(df['order_date'])
        reference_date = df['order_date'].max() + pd.Timedelta(days=1)

        # Ensure required metadata columns exist
        if 'customer_name' not in df.columns:
            df['customer_name'] = df['customer_id'].astype(str)
        if 'customer_email' not in df.columns:
            df['customer_email'] = [f"{str(c).lower()}@enterprise.com" for c in df['customer_id']]
        if 'customer_segment' not in df.columns:
            df['customer_segment'] = 'Corporate'
        if 'region' not in df.columns:
            df['region'] = 'Domestic'
        if 'profit_amount' not in df.columns:
            df['profit_amount'] = df['sales_amount'] * 0.22

        # Aggregate at customer level
        rfm = df.groupby('customer_id').agg(
            customer_name=('customer_name', 'first'),
            customer_email=('customer_email', 'first'),
            customer_segment=('customer_segment', 'first'),
            region=('region', 'first'),
            recency=('order_date', lambda d: (reference_date - d.max()).days),
            frequency=('order_id', 'nunique'),
            monetary=('sales_amount', 'sum'),
            total_profit=('profit_amount', 'sum'),
            avg_order_value=('sales_amount', 'mean')
        ).reset_index()

        rfm['monetary'] = rfm['monetary'].round(2)
        rfm['total_profit'] = rfm['total_profit'].round(2)
        rfm['avg_order_value'] = rfm['avg_order_value'].round(2)

        # RFM Quantile scoring (1 to 5)
        # Using rank-based percentile scoring to guarantee uniqueness and zero crash
        q_count = min(5, len(rfm))
        if q_count > 1:
            rfm['r_score'] = pd.qcut(rfm['recency'].rank(method='first'), q=q_count, labels=list(range(q_count, 0, -1))).astype(int)
            rfm['f_score'] = pd.qcut(rfm['frequency'].rank(method='first'), q=q_count, labels=list(range(1, q_count + 1))).astype(int)
            rfm['m_score'] = pd.qcut(rfm['monetary'].rank(method='first'), q=q_count, labels=list(range(1, q_count + 1))).astype(int)
        else:
            rfm['r_score'] = 5
            rfm['f_score'] = 5
            rfm['m_score'] = 5

        rfm['rfm_score'] = (
            rfm['r_score'].astype(str) +
            rfm['f_score'].astype(str) +
            rfm['m_score'].astype(str)
        )

        # Rule-based Business Segments
        def label_rfm_segment(row):
            r, f, m = row['r_score'], row['f_score'], row['m_score']
            avg_fm = (f + m) / 2.0

            if r >= 4 and avg_fm >= 4:
                return "Champions"
            elif r >= 3 and avg_fm >= 3.5:
                return "Loyal Customers"
            elif r >= 4 and avg_fm < 3:
                return "Potential Loyalists"
            elif r == 3 and avg_fm < 3:
                return "Promising / Growing"
            elif r <= 2 and avg_fm >= 3.5:
                return "At Risk"
            elif r <= 2 and (2 <= avg_fm < 3.5):
                return "Hibernating"
            elif r <= 2 and avg_fm < 2:
                return "Lost / Inactive"
            else:
                return "Needs Attention"

        rfm['rfm_segment'] = rfm.apply(label_rfm_segment, axis=1)
        self.rfm_df = rfm
        return rfm

    def run_kmeans(self, n_clusters=4):
        """Fit K-Means clustering on scaled log-transformed RFM features, compute PCA & evaluation."""
        if self.rfm_df is None:
            self.compute_rfm()

        df = self.rfm_df.copy()

        # Features to cluster: recency, frequency, monetary
        # Log1p transform to stabilize variance of skewed financial distributions
        features = ['recency', 'frequency', 'monetary']
        X = np.log1p(df[features])

        # Evaluate Elbow Method and Silhouette Scores for K = 2 to min(7, len(df)-1)
        elbow_data = []
        max_k = min(8, len(df))
        if max_k > 2:
            for k in range(2, max_k):
                km_temp = KMeans(n_clusters=k, random_state=42, n_init=10)
                scaler_temp = StandardScaler()
                X_scaled_temp = scaler_temp.fit_transform(X)
                km_temp.fit(X_scaled_temp)
                sil_score = silhouette_score(X_scaled_temp, km_temp.labels_) if len(df) > k else 0.5
                elbow_data.append({
                    "k": k,
                    "inertia": round(float(km_temp.inertia_), 2),
                    "silhouette_score": round(float(sil_score), 4)
                })
        self.elbow_silhouette_metrics = elbow_data
        eff_k = min(n_clusters, max(2, len(df) - 1)) if len(df) > 2 else 2
        self.optimal_k = eff_k

        # Fit final K-Means model
        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X)

        self.kmeans_model = KMeans(n_clusters=eff_k, random_state=42, n_init=15)
        df['cluster'] = self.kmeans_model.fit_predict(X_scaled)

        # PCA 2D dimensionality reduction for visualization
        self.pca_model = PCA(n_components=2, random_state=42)
        pca_coords = self.pca_model.fit_transform(X_scaled)
        df['pca_x'] = np.round(pca_coords[:, 0], 3)
        df['pca_y'] = np.round(pca_coords[:, 1], 3)

        explained_variance = [round(float(v) * 100, 2) for v in self.pca_model.explained_variance_ratio_]

        # Name and profile each cluster based on centroid RFM
        profiles = []
        total_revenue = df['monetary'].sum()
        total_customers = len(df)

        cluster_name_map = {
            0: "High-Value VIPs",
            1: "Steady Frequent Buyers",
            2: "Occasional / Low Spend",
            3: "Churn-Risk High Spenders",
            4: "New Explorers"
        }

        # Dynamic cluster naming based on centroid ranking
        cluster_summary = df.groupby('cluster').agg(
            recency_mean=('recency', 'mean'),
            frequency_mean=('frequency', 'mean'),
            monetary_mean=('monetary', 'mean'),
            profit_mean=('total_profit', 'mean'),
            customer_count=('customer_id', 'count'),
            total_spend=('monetary', 'sum')
        ).reset_index()

        # Sort clusters by monetary_mean descending to assign intuitive labels
        cluster_summary = cluster_summary.sort_values('monetary_mean', ascending=False).reset_index(drop=True)
        assigned_names = [
            "Tier 1: High-Value Champions",
            "Tier 2: Loyal Regulars",
            "Tier 3: Moderate Potential",
            "Tier 4: Inactive / At-Risk",
            "Tier 5: One-Time Explorers"
        ]

        cluster_label_lookup = {}
        for idx, row in cluster_summary.iterrows():
            cluster_id = int(row['cluster'])
            cname = assigned_names[idx] if idx < len(assigned_names) else f"Cluster {cluster_id}"
            cluster_label_lookup[cluster_id] = cname

        df['cluster_name'] = df['cluster'].map(cluster_label_lookup)

        # Strategy playbook definitions
        playbook_strategies = {
            "Tier 1: High-Value Champions": {
                "action": "VIP Loyalty & Exclusive Concierge",
                "strategy": "Reward with early access to flagship products, dedicated account support, and zero shipping fees.",
                "campaign_channel": "Direct Call / Dedicated WhatsApp & VIP Email",
                "urgency": "High Value Retention"
            },
            "Tier 2: Loyal Regulars": {
                "action": "Upselling & Cross-Category Expansion",
                "strategy": "Recommend complementary high-margin accessories and introduce tiered membership rewards.",
                "campaign_channel": "Personalized Email & In-App Banners",
                "urgency": "Revenue Expansion"
            },
            "Tier 3: Moderate Potential": {
                "action": "Nurturing & Frequency Boost",
                "strategy": "Deploy time-sensitive threshold coupons ($20 off on orders over $150) to increase purchase frequency.",
                "campaign_channel": "Automated Trigger Notifications & SMS",
                "urgency": "Conversion Growth"
            },
            "Tier 4: Inactive / At-Risk": {
                "action": "Win-back Re-engagement Campaign",
                "strategy": "Offer a steep personalized discount (15-20% off) with feedback surveys to understand churn causes.",
                "campaign_channel": "Reactivation Email & Retargeting Ads",
                "urgency": "Immediate Intervention Required"
            },
            "Tier 5: One-Time Explorers": {
                "action": "Onboarding & Trust Building",
                "strategy": "Send customer satisfaction check, product usage guides, and a welcome back discount code.",
                "campaign_channel": "Automated Drip Email Sequence",
                "urgency": "Low - Automated"
            }
        }

        # Build comprehensive profiles
        for idx, row in cluster_summary.iterrows():
            cid = int(row['cluster'])
            cname = cluster_label_lookup[cid]
            strat = playbook_strategies.get(cname, {
                "action": "Targeted Retention",
                "strategy": "Engage with personalized recommendations.",
                "campaign_channel": "Email / Push",
                "urgency": "Medium"
            })

            profiles.append({
                "cluster_id": cid,
                "cluster_name": cname,
                "customer_count": int(row['customer_count']),
                "pct_of_customers": round((row['customer_count'] / total_customers) * 100, 2),
                "total_spend": round(float(row['total_spend']), 2),
                "pct_of_revenue": round((row['total_spend'] / total_revenue) * 100, 2),
                "avg_recency_days": round(float(row['recency_mean']), 1),
                "avg_frequency_orders": round(float(row['frequency_mean']), 1),
                "avg_monetary_spend": round(float(row['monetary_mean']), 2),
                "avg_profit": round(float(row['profit_mean']), 2),
                "playbook": strat
            })

        self.cluster_profiles = profiles
        self.rfm_df = df

        return {
            "n_clusters": n_clusters,
            "pca_explained_variance_pct": explained_variance,
            "elbow_silhouette_metrics": self.elbow_silhouette_metrics,
            "cluster_profiles": self.cluster_profiles,
            "total_customers_analyzed": len(df)
        }

    def get_customer_list(self, search="", segment=None, cluster=None, limit=50, offset=0):
        """Retrieve paginated and filtered customer records."""
        if self.rfm_df is None:
            self.run_kmeans()

        df = self.rfm_df.copy()

        if search:
            search = search.lower()
            df = df[
                df['customer_name'].str.lower().str.contains(search) |
                df['customer_id'].str.lower().str.contains(search) |
                df['customer_email'].str.lower().str.contains(search)
            ]

        if segment:
            df = df[df['rfm_segment'] == segment]

        if cluster is not None:
            df = df[df['cluster'] == int(cluster)]

        total_count = len(df)
        paginated = df.iloc[offset:offset + limit]

        records = paginated[[
            'customer_id', 'customer_name', 'customer_email', 'customer_segment', 'region',
            'recency', 'frequency', 'monetary', 'total_profit', 'avg_order_value',
            'rfm_score', 'rfm_segment', 'cluster', 'cluster_name', 'pca_x', 'pca_y'
        ]].to_dict(orient='records')

        return {
            "total_records": total_count,
            "offset": offset,
            "limit": limit,
            "customers": records
        }

    def get_scatter_data(self, sample_size=400):
        """Return sample of points for interactive 2D PCA cluster visualization."""
        if self.rfm_df is None:
            self.run_kmeans()

        df = self.rfm_df.copy()
        if len(df) > sample_size:
            sampled = df.sample(sample_size, random_state=42)
        else:
            sampled = df

        points = []
        for _, row in sampled.iterrows():
            points.append({
                "id": row['customer_id'],
                "name": row['customer_name'],
                "x": float(row['pca_x']),
                "y": float(row['pca_y']),
                "cluster": int(row['cluster']),
                "cluster_name": row['cluster_name'],
                "rfm_segment": row['rfm_segment'],
                "recency": int(row['recency']),
                "frequency": int(row['frequency']),
                "monetary": float(row['monetary'])
            })
        return points

if __name__ == "__main__":
    seg = CustomerSegmenter()
    res = seg.run_kmeans(n_clusters=4)
    print("Clusters computed:", len(res["cluster_profiles"]))
    for p in res["cluster_profiles"]:
        print(f"{p['cluster_name']}: {p['customer_count']} customers ({p['pct_of_customers']}%), Avg Spend: ${p['avg_monetary_spend']}")
    print("PCA Variance explained:", res["pca_explained_variance_pct"])
    print("Elbow data:", res["elbow_silhouette_metrics"])
