import requests
import json

# Configuration
BASE_URL = "http://127.0.0.1:8000/api"
EMAIL = "admin@school.com"
PASSWORD = "password"

def run_test():
    print(f"🔄 Testing Backend at: {BASE_URL}")
    print("-" * 40)

    # 1. TEST LOGIN
    print(f"1. Attempting Login as {EMAIL}...")
    try:
        login_response = requests.post(f"{BASE_URL}/auth/login", json={
            "email": EMAIL,
            "password": PASSWORD
        })
        
        print(f"   Status Code: {login_response.status_code}")
        
        if login_response.status_code == 200:
            data = login_response.json()
            token = data.get('access_token')
            print(f"   ✅ SUCCESS! Login worked.")
            print(f"   🔑 Token: {token[:20]}...")
        elif login_response.status_code == 500:
            print(f"   ❌ SERVER ERROR (500).")
            # Print the first 200 chars of error to see if it's a missing class
            print(f"   Error Preview: {login_response.text[:300]}")
        else:
            print(f"   ❌ FAILED ({login_response.status_code}).")
            print(f"   Response: {login_response.text}")

    except Exception as e:
        print(f"   ❌ CONNECTION ERROR: Is 'php artisan serve' running?")
        print(f"   Error: {e}")

if __name__ == "__main__":
    run_test()