import requests
import json

# Configuration
BASE_URL = "http://127.0.0.1:8000/api"
EMAIL = "admin@school.com"
PASSWORD = "password"

def run_test():
    print(f"Testing Backend at: {BASE_URL}")
    print("-" * 40)

    # 1. TEST LOGIN
    print(f"1. Attempting Login as {EMAIL}...")
    token = None
    try:
        login_response = requests.post(f"{BASE_URL}/auth/login", json={
            "email": EMAIL,
            "password": PASSWORD
        })
        
        print(f"   Status Code: {login_response.status_code}")
        
        if login_response.status_code == 200:
            data = login_response.json()
            token = data.get('access_token')
            print(f"   SUCCESS! Login worked.")
            print(f"   Token: {token[:20]}...")
        elif login_response.status_code == 500:
            print(f"   SERVER ERROR (500).")
            print(f"   Error Preview: {login_response.text[:300]}")
        else:
            print(f"   FAILED ({login_response.status_code}).")
            print(f"   Response: {login_response.text}")

    except Exception as e:
        print(f"   CONNECTION ERROR: Is 'php artisan serve' running?")
        print(f"   Error: {e}")

    # 2. TEST DASHBOARD ENDPOINT
    if token:
        print("\n2. Testing Admin Dashboard Endpoint...")
        try:
            headers = {"Authorization": f"Bearer {token}"}
            dashboard_response = requests.get(f"{BASE_URL}/admin/dashboard", headers=headers)
            
            print(f"   Status Code: {dashboard_response.status_code}")
            
            if dashboard_response.status_code == 200:
                data = dashboard_response.json()
                print(f"   SUCCESS! Dashboard data retrieved.")
                print(f"\n   Dashboard Data Structure:")
                print(f"   - Stats: {data.get('stats', {})}")
                print(f"   - Revenue Chart Points: {len(data.get('revenue_chart', []))} months")
                print(f"   - Fee Status: {data.get('fee_status', {})}")
                print(f"   - Attendance Data Points: {len(data.get('attendance_chart', []))} days")
                print(f"   - Recent Activities: {len(data.get('recent_activities', []))} items")
                print(f"\n   Full Response:")
                print(json.dumps(data, indent=2))
            else:
                print(f"   FAILED ({dashboard_response.status_code}).")
                print(f"   Response: {dashboard_response.text[:500]}")
                
        except Exception as e:
            print(f"   ERROR: {e}")

if __name__ == "__main__":
    run_test()