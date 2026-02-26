#!/usr/bin/env python3
import requests
import sys
import json
from datetime import datetime

class BambuCatalogAPITester:
    def __init__(self, base_url="https://bambu-3d-printer.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_base = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status=200, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_base}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - Status: {response.status_code}")
                if response.headers.get('content-type', '').startswith('application/json'):
                    return True, response.json()
                else:
                    return True, response.content
            else:
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200] if response.text else "No response body"
                })
                print(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                return False, {}

        except requests.exceptions.RequestException as e:
            self.failed_tests.append({
                "test": name,
                "error": str(e),
                "type": "connection_error"
            })
            print(f"❌ FAILED - Connection Error: {str(e)}")
            return False, {}
        except Exception as e:
            self.failed_tests.append({
                "test": name,
                "error": str(e),
                "type": "unexpected_error"
            })
            print(f"❌ FAILED - Unexpected Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "")

    def test_get_themes(self):
        """Test getting all themes"""
        success, response = self.run_test("Get Themes", "GET", "themes")
        if success:
            themes = response
            print(f"   Found {len(themes)} themes")
            # Verify expected themes are present
            theme_ids = [theme.get('id') for theme in themes]
            expected_themes = ['manga', 'dragons', 'japanese', 'cartoons', 'scifi', 'all']
            missing_themes = [t for t in expected_themes if t not in theme_ids]
            if missing_themes:
                print(f"   ⚠️ Missing expected themes: {missing_themes}")
            else:
                print(f"   ✅ All expected themes present")
        return success

    def test_get_categories(self):
        """Test getting all categories"""
        success, response = self.run_test("Get Categories", "GET", "categories")
        if success:
            categories = response
            print(f"   Found {len(categories)} categories")
            # Verify expected categories
            category_ids = [cat.get('id') for cat in categories]
            expected_categories = ['keychain', 'miniature', 'mechanical', 'decoration', 'tools', 'qrcode']
            missing_categories = [c for c in expected_categories if c not in category_ids]
            if missing_categories:
                print(f"   ⚠️ Missing expected categories: {missing_categories}")
            else:
                print(f"   ✅ All expected categories present")
        return success

    def test_get_models_all(self):
        """Test getting all models without filters"""
        success, response = self.run_test("Get All Models", "GET", "models")
        if success:
            models = response
            print(f"   Found {len(models)} models")
            if len(models) > 0:
                # Check first model structure
                first_model = models[0]
                required_fields = ['id', 'name', 'description', 'theme', 'category']
                missing_fields = [field for field in required_fields if field not in first_model]
                if missing_fields:
                    print(f"   ⚠️ Model missing required fields: {missing_fields}")
                else:
                    print(f"   ✅ Model structure is correct")
        return success

    def test_get_models_filtered(self):
        """Test getting models with filters"""
        # Test theme filter
        success1, response1 = self.run_test("Get Models by Theme", "GET", "models", params={"theme": "manga"})
        if success1:
            print(f"   Found {len(response1)} manga models")
        
        # Test category filter
        success2, response2 = self.run_test("Get Models by Category", "GET", "models", params={"category": "keychain"})
        if success2:
            print(f"   Found {len(response2)} keychain models")
        
        # Test search
        success3, response3 = self.run_test("Search Models", "GET", "models", params={"search": "dragon"})
        if success3:
            print(f"   Found {len(response3)} models matching 'dragon'")
        
        return success1 and success2 and success3

    def test_get_model_by_id(self):
        """Test getting a specific model by ID"""
        # First get models to get a valid ID
        success, models = self.run_test("Get Models for ID Test", "GET", "models")
        if success and len(models) > 0:
            model_id = models[0]['id']
            return self.run_test("Get Model by ID", "GET", f"models/{model_id}")
        else:
            print("   ⚠️ Skipping - no models available to test")
            return False

    def test_download_model(self):
        """Test downloading a model STL"""
        # First get models to get a valid ID
        success, models = self.run_test("Get Models for Download Test", "GET", "models")
        if success and len(models) > 0:
            model_id = models[0]['id']
            success, content = self.run_test("Download Model STL", "GET", f"download/{model_id}")
            if success:
                print(f"   Downloaded {len(content)} bytes")
                # Check if it's STL content
                if isinstance(content, bytes) and len(content) > 80:
                    print("   ✅ STL file format appears correct")
                else:
                    print("   ⚠️ Downloaded content may not be a valid STL file")
            return success
        else:
            print("   ⚠️ Skipping - no models available to test")
            return False

    def test_generate_qrcode(self):
        """Test QR code generation"""
        qr_data = {
            "text": "https://www.example.com",
            "size": 50.0,
            "depth": 2.0,
            "base_height": 2.0
        }
        success, content = self.run_test("Generate QR Code STL", "POST", "generate/qrcode", data=qr_data)
        if success:
            print(f"   Generated QR code STL: {len(content)} bytes")
            if isinstance(content, bytes) and len(content) > 80:
                print("   ✅ QR code STL generated successfully")
            else:
                print("   ⚠️ QR code content may not be a valid STL file")
        return success

    def test_generate_keychain(self):
        """Test keychain generation"""
        keychain_data = {
            "text": "BAMBU",
            "width": 60.0,
            "height": 25.0,
            "depth": 3.0,
            "hole_diameter": 4.0
        }
        success, content = self.run_test("Generate Keychain STL", "POST", "generate/keychain", data=keychain_data)
        if success:
            print(f"   Generated keychain STL: {len(content)} bytes")
            if isinstance(content, bytes) and len(content) > 80:
                print("   ✅ Keychain STL generated successfully")
            else:
                print("   ⚠️ Keychain content may not be a valid STL file")
        return success

    def test_search_thingiverse(self):
        """Test Thingiverse search (mocked)"""
        success, response = self.run_test("Search Thingiverse", "GET", "search/thingiverse", params={"query": "robot"})
        if success:
            if 'results' in response:
                print(f"   Found {len(response['results'])} Thingiverse results")
                print("   ✅ Thingiverse search working (mocked data)")
            else:
                print("   ⚠️ Response missing 'results' field")
        return success

    def test_like_model(self):
        """Test liking a model"""
        # First get models to get a valid ID
        success, models = self.run_test("Get Models for Like Test", "GET", "models")
        if success and len(models) > 0:
            model_id = models[0]['id']
            return self.run_test("Like Model", "POST", f"models/{model_id}/like")
        else:
            print("   ⚠️ Skipping - no models available to test")
            return False

    def test_get_stats(self):
        """Test getting catalog statistics"""
        success, response = self.run_test("Get Statistics", "GET", "stats")
        if success:
            expected_fields = ['total_models', 'total_downloads', 'themes_count', 'categories_count']
            missing_fields = [field for field in expected_fields if field not in response]
            if missing_fields:
                print(f"   ⚠️ Missing stats fields: {missing_fields}")
            else:
                print(f"   ✅ Statistics complete: {response}")
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Bambu 3D Catalog API Tests")
        print(f"   Base URL: {self.base_url}")
        print("=" * 60)
        
        # Core API tests
        self.test_root_endpoint()
        self.test_get_themes()
        self.test_get_categories()
        self.test_get_models_all()
        self.test_get_models_filtered()
        self.test_get_model_by_id()
        self.test_download_model()
        
        # Generator tests
        self.test_generate_qrcode()
        self.test_generate_keychain()
        
        # Additional features
        self.test_search_thingiverse()
        self.test_like_model()
        self.test_get_stats()
        
        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print(f"   Total tests: {self.tests_run}")
        print(f"   Passed: {self.tests_passed}")
        print(f"   Failed: {len(self.failed_tests)}")
        print(f"   Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ FAILED TESTS:")
            for failure in self.failed_tests:
                print(f"   • {failure['test']}")
                if 'expected' in failure:
                    print(f"     Expected: {failure['expected']}, Got: {failure['actual']}")
                if 'error' in failure:
                    print(f"     Error: {failure['error']}")
                if 'response' in failure:
                    print(f"     Response: {failure['response']}")
        
        return len(self.failed_tests) == 0

def main():
    """Main test execution"""
    tester = BambuCatalogAPITester()
    success = tester.run_all_tests()
    
    # Save test results
    results = {
        "timestamp": datetime.now().isoformat(),
        "total_tests": tester.tests_run,
        "passed_tests": tester.tests_passed,
        "failed_tests": len(tester.failed_tests),
        "success_rate": (tester.tests_passed/tester.tests_run)*100 if tester.tests_run > 0 else 0,
        "failures": tester.failed_tests
    }
    
    try:
        with open('/app/backend_test_results.json', 'w') as f:
            json.dump(results, f, indent=2)
        print(f"\n💾 Test results saved to /app/backend_test_results.json")
    except Exception as e:
        print(f"\n⚠️ Could not save test results: {e}")
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())