import requests
import sys
import json
from datetime import datetime

class LabFlowAPITester:
    def __init__(self, base_url="https://bloodtest-system.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_entities = {
            'patients': [],
            'tests': [],
            'doctors': [],
            'orders': [],
            'results': []
        }

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        if data:
            print(f"   Data: {json.dumps(data, indent=2)}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict) and 'id' in response_data:
                        print(f"   Created ID: {response_data['id']}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        return self.run_test("Root API Endpoint", "GET", "", 200)

    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        success, data = self.run_test("Dashboard Stats", "GET", "dashboard/stats", 200)
        if success:
            expected_keys = ['total_patients', 'total_orders', 'pending_orders', 'completed_orders', 'total_tests']
            for key in expected_keys:
                if key not in data:
                    print(f"⚠️  Warning: Missing key '{key}' in dashboard stats")
        return success, data

    def test_create_patient(self, name="John Doe", age=35, gender="male", contact="9876543210"):
        """Test creating a patient"""
        patient_data = {
            "name": name,
            "age": age,
            "gender": gender,
            "contact": contact,
            "email": f"{name.lower().replace(' ', '.')}@example.com",
            "address": "123 Test Street, Test City"
        }
        success, data = self.run_test("Create Patient", "POST", "patients", 200, patient_data)
        if success and 'id' in data:
            self.created_entities['patients'].append(data)
        return success, data

    def test_get_patients(self):
        """Test getting all patients"""
        return self.run_test("Get All Patients", "GET", "patients", 200)

    def test_get_patient_by_id(self, patient_id):
        """Test getting a specific patient"""
        return self.run_test(f"Get Patient {patient_id}", "GET", f"patients/{patient_id}", 200)

    def test_create_test(self, name="Complete Blood Count", code="CBC", price=500.0):
        """Test creating a test"""
        test_data = {
            "name": name,
            "code": code,
            "description": f"Standard {name} test",
            "price": price,
            "reference_ranges": [
                {
                    "min_value": 10.0,
                    "max_value": 15.0,
                    "unit": "g/dL",
                    "gender": None,
                    "min_age": None,
                    "max_age": None
                }
            ]
        }
        success, data = self.run_test("Create Test", "POST", "tests", 200, test_data)
        if success and 'id' in data:
            self.created_entities['tests'].append(data)
        return success, data

    def test_get_tests(self):
        """Test getting all tests"""
        return self.run_test("Get All Tests", "GET", "tests", 200)

    def test_get_test_by_id(self, test_id):
        """Test getting a specific test"""
        return self.run_test(f"Get Test {test_id}", "GET", f"tests/{test_id}", 200)

    def test_create_doctor(self, name="Dr. Smith", specialization="General Medicine", contact="1234567890"):
        """Test creating a doctor"""
        doctor_data = {
            "name": name,
            "specialization": specialization,
            "contact": contact,
            "email": f"{name.lower().replace(' ', '.').replace('dr.', '')}@hospital.com",
            "registration_number": f"REG{datetime.now().strftime('%Y%m%d%H%M%S')}"
        }
        success, data = self.run_test("Create Doctor", "POST", "doctors", 200, doctor_data)
        if success and 'id' in data:
            self.created_entities['doctors'].append(data)
        return success, data

    def test_get_doctors(self):
        """Test getting all doctors"""
        return self.run_test("Get All Doctors", "GET", "doctors", 200)

    def test_create_order(self, patient_id, doctor_id, test_ids):
        """Test creating a test order"""
        order_data = {
            "patient_id": patient_id,
            "doctor_id": doctor_id,
            "test_ids": test_ids,
            "notes": "Routine checkup order"
        }
        success, data = self.run_test("Create Test Order", "POST", "orders", 200, order_data)
        if success and 'id' in data:
            self.created_entities['orders'].append(data)
        return success, data

    def test_get_orders(self):
        """Test getting all orders"""
        return self.run_test("Get All Orders", "GET", "orders", 200)

    def test_get_order_by_id(self, order_id):
        """Test getting a specific order"""
        return self.run_test(f"Get Order {order_id}", "GET", f"orders/{order_id}", 200)

    def test_create_result(self, order_id, test_id, value=12.5, unit="g/dL"):
        """Test creating a test result"""
        result_data = {
            "order_id": order_id,
            "test_id": test_id,
            "value": value,
            "unit": unit,
            "remarks": "Normal test result"
        }
        success, data = self.run_test("Create Test Result", "POST", "results", 200, result_data)
        if success and 'id' in data:
            self.created_entities['results'].append(data)
        return success, data

    def test_get_results(self):
        """Test getting all results"""
        return self.run_test("Get All Results", "GET", "results", 200)

    def test_get_results_by_order(self, order_id):
        """Test getting results by order ID"""
        return self.run_test(f"Get Results for Order {order_id}", "GET", f"results/order/{order_id}", 200)

    def test_error_cases(self):
        """Test various error cases"""
        print("\n🔍 Testing Error Cases...")
        
        # Test invalid patient ID
        self.run_test("Invalid Patient ID", "GET", "patients/invalid-id", 404)
        
        # Test invalid test ID
        self.run_test("Invalid Test ID", "GET", "tests/invalid-id", 404)
        
        # Test creating order with invalid patient
        invalid_order_data = {
            "patient_id": "invalid-patient-id",
            "doctor_id": "invalid-doctor-id",
            "test_ids": ["invalid-test-id"]
        }
        self.run_test("Order with Invalid Patient", "POST", "orders", 404, invalid_order_data)

    def run_complete_workflow_test(self):
        """Test the complete workflow as described in the requirements"""
        print("\n" + "="*60)
        print("🚀 RUNNING COMPLETE WORKFLOW TEST")
        print("="*60)

        # Step 1: Create a patient
        print("\n📋 Step 1: Creating Patient...")
        patient_success, patient_data = self.test_create_patient("John Doe", 35, "male", "9876543210")
        if not patient_success:
            print("❌ Workflow failed at patient creation")
            return False

        # Step 2: Create a test
        print("\n🧪 Step 2: Creating Test...")
        test_success, test_data = self.test_create_test("Complete Blood Count", "CBC", 500.0)
        if not test_success:
            print("❌ Workflow failed at test creation")
            return False

        # Step 3: Create a doctor
        print("\n👨‍⚕️ Step 3: Creating Doctor...")
        doctor_success, doctor_data = self.test_create_doctor("Dr. Smith", "General Medicine", "1234567890")
        if not doctor_success:
            print("❌ Workflow failed at doctor creation")
            return False

        # Step 4: Create a test order
        print("\n📝 Step 4: Creating Test Order...")
        order_success, order_data = self.test_create_order(
            patient_data['id'], 
            doctor_data['id'], 
            [test_data['id']]
        )
        if not order_success:
            print("❌ Workflow failed at order creation")
            return False

        # Step 5: Add test results
        print("\n📊 Step 5: Adding Test Results...")
        result_success, result_data = self.test_create_result(
            order_data['id'], 
            test_data['id'], 
            12.5, 
            "g/dL"
        )
        if not result_success:
            print("❌ Workflow failed at result creation")
            return False

        # Step 6: Verify dashboard updates
        print("\n📈 Step 6: Verifying Dashboard Updates...")
        dashboard_success, dashboard_data = self.test_dashboard_stats()
        if dashboard_success:
            print(f"   Total Patients: {dashboard_data.get('total_patients', 0)}")
            print(f"   Total Orders: {dashboard_data.get('total_orders', 0)}")
            print(f"   Total Tests: {dashboard_data.get('total_tests', 0)}")

        print("\n✅ Complete workflow test passed!")
        return True

def main():
    print("🧪 LabFlow API Testing Suite")
    print("="*50)
    
    tester = LabFlowAPITester()
    
    # Test basic endpoints
    print("\n📡 Testing Basic Endpoints...")
    tester.test_root_endpoint()
    tester.test_dashboard_stats()
    
    # Test CRUD operations
    print("\n👥 Testing Patient Management...")
    tester.test_create_patient()
    tester.test_get_patients()
    
    print("\n🧪 Testing Test Management...")
    tester.test_create_test()
    tester.test_get_tests()
    
    print("\n👨‍⚕️ Testing Doctor Management...")
    tester.test_create_doctor()
    tester.test_get_doctors()
    
    # Test relationships
    if tester.created_entities['patients'] and tester.created_entities['tests'] and tester.created_entities['doctors']:
        print("\n📝 Testing Order Management...")
        patient_id = tester.created_entities['patients'][0]['id']
        doctor_id = tester.created_entities['doctors'][0]['id']
        test_id = tester.created_entities['tests'][0]['id']
        
        tester.test_create_order(patient_id, doctor_id, [test_id])
        tester.test_get_orders()
        
        if tester.created_entities['orders']:
            print("\n📊 Testing Result Management...")
            order_id = tester.created_entities['orders'][0]['id']
            tester.test_create_result(order_id, test_id, 12.5, "g/dL")
            tester.test_get_results()
            tester.test_get_results_by_order(order_id)
    
    # Test error cases
    tester.test_error_cases()
    
    # Run complete workflow test
    tester.run_complete_workflow_test()
    
    # Print final results
    print("\n" + "="*60)
    print("📊 FINAL TEST RESULTS")
    print("="*60)
    print(f"Tests Run: {tester.tests_run}")
    print(f"Tests Passed: {tester.tests_passed}")
    print(f"Tests Failed: {tester.tests_run - tester.tests_passed}")
    print(f"Success Rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("\n🎉 All tests passed! Backend API is working correctly.")
        return 0
    else:
        print(f"\n⚠️  {tester.tests_run - tester.tests_passed} tests failed. Please check the issues above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())