"""
Enterprise Dataset Generator for PulseBI Platform
Generates realistic e-commerce and retail transactions spanning 2024 to 2026.
Uses target daily macroeconomic retail curves (Trend, Weekly Seasonality, Q4 Surge, Payday Lift)
and distributes them into realistic multi-item customer shopping orders.
"""

import os
import random
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

def generate_enterprise_data(output_path="backend/data/enterprise_sales_data.csv"):
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    random.seed(42)
    np.random.seed(42)

    start_date = datetime(2024, 1, 1)
    end_date = datetime(2026, 11, 15)
    total_days = (end_date - start_date).days

    n_customers = 550
    customer_types = ["Consumer", "Corporate", "Small Business"]
    type_weights = [0.65, 0.23, 0.12]

    first_names = [
        "Aarav", "Aditi", "Rohan", "Priya", "Rahul", "Ananya", "Vikram", "Sneha",
        "Amit", "Pooja", "Arjun", "Neha", "Karan", "Tanvi", "Siddharth", "Meera",
        "Kunal", "Divya", "Rajesh", "Kavita", "Sanjay", "Ritu", "Deepak", "Shweta",
        "Vivek", "Isha", "Manish", "Preeti", "Gaurav", "Nisha", "Alok", "Simran",
        "Sunil", "Rhea", "Harish", "Swati", "Naveen", "Aarti", "Ashish", "Bhavna"
    ]
    last_names = [
        "Sharma", "Verma", "Patel", "Gupta", "Mehta", "Singh", "Reddy", "Nair",
        "Chopra", "Joshi", "Bhatia", "Malhotra", "Kapoor", "Saxena", "Deshmukh",
        "Iyer", "Mukherjee", "Agarwal", "Bansal", "Shah", "Kumar", "Rao", "Mishra",
        "Das", "Choudhury", "Pillai", "Menon", "Bose", "Ghosh", "Trivedi"
    ]

    customers = []
    for i in range(1, n_customers + 1):
        cid = f"CUST-{i:04d}"
        cname = f"{random.choice(first_names)} {random.choice(last_names)}"
        email = f"{cname.lower().replace(' ', '.')}@example.com"
        ctype = np.random.choice(customer_types, p=type_weights)
        customers.append((cid, cname, email, ctype))

    # Product taxonomy with realistic unit costs and retail prices
    products_catalog = [
        # Electronics
        ("PROD-EL-01", "MacBook Pro 16-inch M3", "Electronics", "Laptops", 1850.0, 2200.0),
        ("PROD-EL-02", "Dell XPS 15 InfinityEdge", "Electronics", "Laptops", 1250.0, 1600.0),
        ("PROD-EL-03", "Sony WH-1000XM5 Headphones", "Electronics", "Audio", 260.0, 399.0),
        ("PROD-EL-04", "Apple iPhone 15 Pro Max", "Electronics", "Smartphones", 850.0, 1199.0),
        ("PROD-EL-05", "Samsung Galaxy S24 Ultra", "Electronics", "Smartphones", 800.0, 1149.0),
        ("PROD-EL-06", "Logitech MX Master 3S Mouse", "Electronics", "Accessories", 60.0, 99.0),
        ("PROD-EL-07", "LG UltraWide 34-inch Monitor", "Electronics", "Displays", 450.0, 699.0),
        ("PROD-EL-08", "Keychron K2 Mechanical Keyboard", "Electronics", "Accessories", 65.0, 110.0),

        # Furniture
        ("PROD-FN-01", "Herman Miller Aeron Chair", "Furniture", "Chairs", 750.0, 1150.0),
        ("PROD-FN-02", "Steelcase Gesture Ergonomic Chair", "Furniture", "Chairs", 680.0, 1050.0),
        ("PROD-FN-03", "Solid Oak Standing Desk 60x30", "Furniture", "Desks", 420.0, 720.0),
        ("PROD-FN-04", "Modern Velvet 3-Seater Sofa", "Furniture", "Sofas", 600.0, 980.0),
        ("PROD-FN-05", "Minimalist Bookshelf Tower", "Furniture", "Storage", 140.0, 260.0),
        ("PROD-FN-06", "Adjustable Dual Monitor Arm", "Furniture", "Accessories", 50.0, 95.0),

        # Office Supplies
        ("PROD-OS-01", "HP Laser Multi-function Printer", "Office Supplies", "Machines", 210.0, 340.0),
        ("PROD-OS-02", "Moleskine Executive Hardcover Notebook", "Office Supplies", "Paper", 12.0, 28.0),
        ("PROD-OS-03", "Parker Sonnet Fountain Pen", "Office Supplies", "Writing", 45.0, 85.0),
        ("PROD-OS-04", "Fellowes Heavy-Duty Paper Shredder", "Office Supplies", "Machines", 85.0, 150.0),
        ("PROD-OS-05", "Post-it Notes Super Sticky Value Pack", "Office Supplies", "Paper", 8.0, 22.0),
        ("PROD-OS-06", "Heavy Duty Desktop Organizer Mesh", "Office Supplies", "Organization", 15.0, 35.0),

        # Apparel
        ("PROD-AP-01", "Premium Merino Wool Sweater", "Apparel", "Men", 45.0, 95.0),
        ("PROD-AP-02", "Tailored Italian Blazer", "Apparel", "Men", 110.0, 230.0),
        ("PROD-AP-03", "Cashmere Blend Cardigan", "Apparel", "Women", 65.0, 140.0),
        ("PROD-AP-04", "Organic Cotton Classic Trench Coat", "Apparel", "Women", 120.0, 260.0),
        ("PROD-AP-05", "Waterproof All-Weather Parka", "Apparel", "Outerwear", 85.0, 190.0),

        # Home Appliances
        ("PROD-HA-01", "Dyson V15 Detect Cordless Vacuum", "Home Appliances", "Cleaning", 450.0, 749.0),
        ("PROD-HA-02", "Breville Barista Touch Espresso Maker", "Home Appliances", "Kitchen", 580.0, 999.0),
        ("PROD-HA-03", "Philips Smart Air Purifier 3000i", "Home Appliances", "Air Quality", 180.0, 320.0),
        ("PROD-HA-04", "Instant Pot Pro Plus Smart Cooker", "Home Appliances", "Kitchen", 80.0, 170.0),
    ]

    regions = [
        ("North", "Delhi", "Delhi NCR"),
        ("North", "Haryana", "Gurugram"),
        ("North", "Punjab", "Chandigarh"),
        ("West", "Maharashtra", "Mumbai"),
        ("West", "Maharashtra", "Pune"),
        ("West", "Gujarat", "Ahmedabad"),
        ("South", "Karnataka", "Bengaluru"),
        ("South", "Tamil Nadu", "Chennai"),
        ("South", "Telangana", "Hyderabad"),
        ("East", "West Bengal", "Kolkata"),
        ("East", "Odisha", "Bhubaneswar"),
        ("Central", "Madhya Pradesh", "Indore"),
        ("Central", "Madhya Pradesh", "Bhopal")
    ]

    payment_methods = ["UPI", "Credit Card", "Net Banking", "Debit Card", "COD"]
    payment_weights = [0.45, 0.30, 0.12, 0.08, 0.05]

    order_statuses = ["Completed", "Shipped", "Processing", "Cancelled", "Returned"]
    order_weights = [0.85, 0.07, 0.04, 0.02, 0.02]

    customer_weights = np.random.pareto(a=1.5, size=n_customers)
    customer_weights /= customer_weights.sum()

    rows = []
    order_counter = 1

    # Precompute macro trajectory
    all_dates = [start_date + timedelta(days=i) for i in range(total_days + 1)]
    
    # 1. Base trend (10k to 14.5k across 2024-2026)
    trend_curve = np.linspace(9500, 13800, len(all_dates))

    for day_idx, curr_date in enumerate(all_dates):
        dow = curr_date.weekday()
        dom = curr_date.day
        month = curr_date.month

        # Day of week component (Fri=1000, Sat=1800, Sun=1600, Mon=-400, Tue=-700, Wed=-300, Thu=100)
        dow_effects = [-400, -700, -300, 100, 1100, 1850, 1600]
        dow_boost = dow_effects[dow]

        # Monthly / Seasonal curve (Oct=+1200, Nov=+2800, Dec=+3100, Jul=+600, Aug=+700, Feb=-800)
        month_effects = {
            1: 200, 2: -800, 3: -200, 4: 0, 5: 200, 6: 400,
            7: 650, 8: 750, 9: 300, 10: 1300, 11: 2850, 12: 3200
        }
        month_boost = month_effects.get(month, 0)

        # Payday lift
        payday_boost = 750 if (dom <= 4 or dom >= 27) else 0

        # Small stochastic Gaussian noise
        noise = float(np.random.normal(0, 220))

        target_daily_sales = max(5000.0, trend_curve[day_idx] + dow_boost + month_boost + payday_boost + noise)

        # Break down target daily sales into individual customer orders
        accumulated_sales = 0.0
        while accumulated_sales < target_daily_sales:
            order_id = f"ORD-{20240000 + order_counter}"
            order_counter += 1

            c_idx = np.random.choice(n_customers, p=customer_weights)
            cid, cname, email, ctype = customers[c_idx]

            prod = random.choice(products_catalog)
            pid, pname, category, subcategory, base_cost, unit_price = prod

            if ctype == "Corporate":
                quantity = int(np.random.choice([2, 3, 4], p=[0.5, 0.35, 0.15]))
            elif ctype == "Small Business":
                quantity = int(np.random.choice([1, 2, 3], p=[0.6, 0.3, 0.1]))
            else:
                quantity = 1

            discount_rate = float(random.choice([0.05, 0.10, 0.15]) if month in [10, 11, 12] else random.choice([0.0, 0.0, 0.05]))
            gross = round(unit_price * quantity, 2)
            disc = round(gross * discount_rate, 2)
            sales_amount = round(gross - disc, 2)

            shipping_cost = round(random.uniform(5.0, 15.0) if sales_amount < 250 else 0.0, 2)
            total_cost = round((base_cost * quantity) + (shipping_cost * 0.3), 2)
            profit_amount = round(sales_amount - total_cost, 2)
            profit_margin_pct = round((profit_amount / sales_amount) * 100, 2) if sales_amount > 0 else 0.0

            region, state, city = random.choice(regions)
            pmt = np.random.choice(payment_methods, p=payment_weights)
            status = np.random.choice(order_statuses, p=order_weights)

            rows.append({
                "order_id": order_id,
                "order_date": curr_date.strftime("%Y-%m-%d"),
                "customer_id": cid,
                "customer_name": cname,
                "customer_email": email,
                "customer_segment": ctype,
                "region": region,
                "state": state,
                "city": city,
                "product_id": pid,
                "product_name": pname,
                "category": category,
                "sub_category": subcategory,
                "unit_cost": base_cost,
                "unit_price": unit_price,
                "quantity": quantity,
                "discount_rate": discount_rate,
                "shipping_cost": shipping_cost,
                "sales_amount": sales_amount,
                "profit_amount": profit_amount,
                "profit_margin_pct": profit_margin_pct,
                "payment_method": pmt,
                "order_status": status
            })

            accumulated_sales += sales_amount

    df = pd.DataFrame(rows)
    df['order_date'] = pd.to_datetime(df['order_date'])
    df = df.sort_values(by="order_date").reset_index(drop=True)
    df['order_date'] = df['order_date'].dt.strftime("%Y-%m-%d")

    df.to_csv(output_path, index=False)
    df.to_csv("backend/data/enterprise_sales_backup.csv", index=False)

    print(f"Generated {len(df)} transactions -> {output_path}")
    print(f"Total Sales: ${df['sales_amount'].sum():,.2f}")
    print(f"Total Profit: ${df['profit_amount'].sum():,.2f}")
    print(f"Unique Customers: {df['customer_id'].nunique()}")
    print(f"Date range: {df['order_date'].min()} to {df['order_date'].max()}")
    return df

if __name__ == "__main__":
    generate_enterprise_data()
