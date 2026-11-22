import sys
import os
sys.path.insert(0, os.path.abspath("."))
from fastapi.testclient import TestClient
from backend.main import app

def run_tests():
    print("Initializing TestClient...")
    client = TestClient(app)

    print("1. Testing GET /api/health...")
    h = client.get('/api/health')
    assert h.status_code == 200, f"Health check failed: {h.text}"
    print("   -> OK:", h.json().get('status'))

    print("2. Testing GET /api/dashboard/overview...")
    ov = client.get('/api/dashboard/overview')
    assert ov.status_code == 200
    ov_data = ov.json()
    print(f"   -> OK: Total Revenue = ${ov_data.get('total_revenue'):,.2f}, Orders = {ov_data.get('total_orders')}")

    print("3. Testing GET /api/dashboard/charts...")
    ch = client.get('/api/dashboard/charts')
    assert ch.status_code == 200
    ch_data = ch.json()
    print(f"   -> OK: Monthly trend points = {len(ch_data.get('monthly_trend', []))}, Categories = {len(ch_data.get('category_performance', []))}")

    print("4. Testing GET /api/forecasting/predict?horizon=14...")
    fc = client.get('/api/forecasting/predict?horizon=14')
    assert fc.status_code == 200
    fc_data = fc.json()
    print(f"   -> OK: 14-day Projected Revenue = ${fc_data.get('total_projected_sales'):,.2f}")

    print("5. Testing POST /api/forecasting/what-if...")
    wi = client.post('/api/forecasting/what-if', json={
        'horizon_days': 14,
        'discount_pct': 10,
        'marketing_multiplier': 1.5,
        'holiday_surge': True
    })
    assert wi.status_code == 200
    wi_data = wi.json()
    print(f"   -> OK: Simulated Revenue = ${wi_data.get('simulated_total'):,.2f} ({wi_data.get('delta_pct')}%)")

    print("6. Testing GET /api/segmentation/rfm-kmeans...")
    seg = client.get('/api/segmentation/rfm-kmeans')
    assert seg.status_code == 200
    seg_data = seg.json()
    print(f"   -> OK: Clusters = {len(seg_data.get('cluster_profiles', []))}, Total Customers = {seg_data.get('total_customers')}")

    print("7. Testing GET /api/segmentation/scatter...")
    sc = client.get('/api/segmentation/scatter?sample=50')
    assert sc.status_code == 200
    print(f"   -> OK: Scatter points returned = {len(sc.json())}")

    print("8. Testing POST /api/ai-assistant/query...")
    ai = client.post('/api/ai-assistant/query', json={'prompt': 'What is our 30-day forecast?'})
    assert ai.status_code == 200
    ai_data = ai.json()
    print(f"   -> OK: AI Response: {ai_data.get('answer')[:75]}...")

    print("9. Testing GET / (Static SPA HTML)...")
    spa = client.get('/')
    assert spa.status_code == 200
    assert '<!doctype html>' in spa.text.lower()
    print("   -> OK: Frontend SPA served with index.html")

    print("\n=======================================================")
    print(" ALL 9 SUITE TESTS PASSED WITH 100% SUCCESS!")
    print("=======================================================")

if __name__ == "__main__":
    run_tests()
