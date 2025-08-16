import requests
import sys
import json
from datetime import datetime, date
from typing import Dict, Any

class PersonelTakipAPITester:
    def __init__(self, base_url="https://teamtravel.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.created_items = {
            'personel': [],
            'firmalar': [],
            'servis_noktalari': []
        }

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, data: Dict[Any, Any] = None) -> tuple:
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and 'id' in response_data:
                        print(f"   Response ID: {response_data['id']}")
                    elif isinstance(response_data, list) and len(response_data) > 0:
                        print(f"   Response count: {len(response_data)}")
                except:
                    pass
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response text: {response.text[:200]}")

            return success, response.json() if response.content else {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout")
            return False, {}
        except requests.exceptions.ConnectionError:
            print(f"❌ Failed - Connection error")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        success, response = self.run_test(
            "Health Check",
            "GET",
            "api/health",
            200
        )
        return success

    def test_servis_noktalari_crud(self):
        """Test servis noktalari CRUD operations"""
        print("\n📍 Testing Servis Noktalari CRUD Operations")
        
        # Test GET empty list
        success, response = self.run_test(
            "Get Servis Noktalari (empty)",
            "GET",
            "api/servis-noktalari",
            200
        )
        
        # Test CREATE
        test_data = {
            "ad": "Test Servis Noktası",
            "koordinat": "40.7831, 29.4285"
        }
        
        success, response = self.run_test(
            "Create Servis Noktasi",
            "POST",
            "api/servis-noktalari",
            200,
            data=test_data
        )
        
        if success and 'id' in response:
            servis_id = response['id']
            self.created_items['servis_noktalari'].append(servis_id)
            
            # Test GET with data
            success, response = self.run_test(
                "Get Servis Noktalari (with data)",
                "GET",
                "api/servis-noktalari",
                200
            )
            
            # Test DELETE
            success, response = self.run_test(
                "Delete Servis Noktasi",
                "DELETE",
                f"api/servis-noktalari/{servis_id}",
                200
            )
            
            if success:
                self.created_items['servis_noktalari'].remove(servis_id)
        
        return True

    def test_firmalar_crud(self):
        """Test firmalar CRUD operations"""
        print("\n🏢 Testing Firmalar CRUD Operations")
        
        # Test GET empty list
        success, response = self.run_test(
            "Get Firmalar (empty)",
            "GET",
            "api/firmalar",
            200
        )
        
        # Test CREATE
        test_data = {
            "ad": "Test Firma",
            "gunluk_personel_talebi": 5,
            "atama_tarihi": "2024-01-15"
        }
        
        success, response = self.run_test(
            "Create Firma",
            "POST",
            "api/firmalar",
            200,
            data=test_data
        )
        
        if success and 'id' in response:
            firma_id = response['id']
            self.created_items['firmalar'].append(firma_id)
            
            # Test GET with data
            success, response = self.run_test(
                "Get Firmalar (with data)",
                "GET",
                "api/firmalar",
                200
            )
            
            # Test UPDATE
            update_data = {
                "ad": "Updated Test Firma",
                "gunluk_personel_talebi": 10,
                "atama_tarihi": "2024-02-15"
            }
            
            success, response = self.run_test(
                "Update Firma",
                "PUT",
                f"api/firmalar/{firma_id}",
                200,
                data=update_data
            )
            
            # Test DELETE
            success, response = self.run_test(
                "Delete Firma",
                "DELETE",
                f"api/firmalar/{firma_id}",
                200
            )
            
            if success:
                self.created_items['firmalar'].remove(firma_id)
        
        return True

    def test_personel_crud(self):
        """Test personel CRUD operations"""
        print("\n👥 Testing Personel CRUD Operations")
        
        # First create a servis noktasi and firma for testing
        servis_data = {
            "ad": "Test Servis for Personel",
            "koordinat": "40.7831, 29.4285"
        }
        
        success, servis_response = self.run_test(
            "Create Servis Noktasi for Personel Test",
            "POST",
            "api/servis-noktalari",
            200,
            data=servis_data
        )
        
        firma_data = {
            "ad": "Test Firma for Personel",
            "gunluk_personel_talebi": 3,
            "atama_tarihi": "2024-01-15"
        }
        
        success, firma_response = self.run_test(
            "Create Firma for Personel Test",
            "POST",
            "api/firmalar",
            200,
            data=firma_data
        )
        
        servis_id = servis_response.get('id') if servis_response else None
        firma_id = firma_response.get('id') if firma_response else None
        
        if servis_id:
            self.created_items['servis_noktalari'].append(servis_id)
        if firma_id:
            self.created_items['firmalar'].append(firma_id)
        
        # Test GET empty list
        success, response = self.run_test(
            "Get Personel (empty)",
            "GET",
            "api/personel",
            200
        )
        
        # Test CREATE
        test_data = {
            "ad": "Test",
            "soyad": "Personel",
            "telefon": "555-1234567",
            "yas": 30,
            "servis_noktasi_id": servis_id,
            "firma_id": firma_id,
            "tarih": "2024-01-15"
        }
        
        success, response = self.run_test(
            "Create Personel",
            "POST",
            "api/personel",
            200,
            data=test_data
        )
        
        if success and 'id' in response:
            personel_id = response['id']
            self.created_items['personel'].append(personel_id)
            
            # Test GET with data
            success, response = self.run_test(
                "Get Personel (with data)",
                "GET",
                "api/personel",
                200
            )
            
            # Test UPDATE
            update_data = {
                "ad": "Updated Test",
                "soyad": "Updated Personel",
                "telefon": "555-7654321",
                "yas": 35
            }
            
            success, response = self.run_test(
                "Update Personel",
                "PUT",
                f"api/personel/{personel_id}",
                200,
                data=update_data
            )
            
            # Test DELETE
            success, response = self.run_test(
                "Delete Personel",
                "DELETE",
                f"api/personel/{personel_id}",
                200
            )
            
            if success:
                self.created_items['personel'].remove(personel_id)
        
        return True

    def test_servis_endpoints(self):
        """Test servis endpoints"""
        print("\n🚌 Testing Servis Endpoints")
        
        # Test GET empty list
        success, response = self.run_test(
            "Get Servis (empty)",
            "GET",
            "api/servis",
            200
        )
        
        # Test CREATE
        test_data = {
            "guzergah": "Test Güzergah",
            "tarih": "2024-01-15",
            "personel_listesi": ["test-id-1", "test-id-2"]
        }
        
        success, response = self.run_test(
            "Create Servis",
            "POST",
            "api/servis",
            200,
            data=test_data
        )
        
        return True

    def cleanup_created_items(self):
        """Clean up any items created during testing"""
        print("\n🧹 Cleaning up created test data...")
        
        # Delete personel
        for personel_id in self.created_items['personel']:
            self.run_test(
                f"Cleanup Personel {personel_id}",
                "DELETE",
                f"api/personel/{personel_id}",
                200
            )
        
        # Delete firmalar
        for firma_id in self.created_items['firmalar']:
            self.run_test(
                f"Cleanup Firma {firma_id}",
                "DELETE",
                f"api/firmalar/{firma_id}",
                200
            )
        
        # Delete servis noktalari
        for servis_id in self.created_items['servis_noktalari']:
            self.run_test(
                f"Cleanup Servis Noktasi {servis_id}",
                "DELETE",
                f"api/servis-noktalari/{servis_id}",
                200
            )

def main():
    print("🚀 Starting Personel Takip API Tests")
    print("=" * 50)
    
    # Setup
    tester = PersonelTakipAPITester()
    
    try:
        # Run tests
        tester.test_health_check()
        tester.test_servis_noktalari_crud()
        tester.test_firmalar_crud()
        tester.test_personel_crud()
        tester.test_servis_endpoints()
        
    except KeyboardInterrupt:
        print("\n⚠️ Tests interrupted by user")
    except Exception as e:
        print(f"\n💥 Unexpected error: {str(e)}")
    finally:
        # Cleanup
        tester.cleanup_created_items()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️ {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())