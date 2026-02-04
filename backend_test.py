import requests
import sys
import json
from datetime import datetime

class NeuronSparkAPITester:
    def __init__(self, base_url="https://neuron-spark.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.profile_id = None
        self.task_id = None
        self.room_code = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        default_headers = {'Content-Type': 'application/json'}
        if headers:
            default_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        if data:
            print(f"   Data: {json.dumps(data, indent=2)}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=default_headers)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=default_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=default_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=default_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)}")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {json.dumps(error_data, indent=2)}")
                except:
                    print(f"   Error: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "",
            200
        )
        return success

    def test_create_profile(self):
        """Test profile creation"""
        test_name = f"test_user_{datetime.now().strftime('%H%M%S')}"
        success, response = self.run_test(
            "Create Profile",
            "POST",
            "profiles",
            200,
            data={"name": test_name, "field": "Sayısal"}
        )
        if success and 'id' in response:
            self.profile_id = response['id']
            print(f"   Profile ID: {self.profile_id}")
        return success

    def test_create_profile_empty_name(self):
        """Test profile creation with empty name (should fail)"""
        success, response = self.run_test(
            "Create Profile - Empty Name (Should Fail)",
            "POST",
            "profiles",
            400,
            data={"name": "", "field": "Sayısal"}
        )
        return success

    def test_get_profile(self):
        """Test getting profile by ID"""
        if not self.profile_id:
            print("❌ Skipped - No profile ID available")
            return False
        
        success, response = self.run_test(
            "Get Profile",
            "GET",
            f"profiles/{self.profile_id}",
            200
        )
        return success

    def test_update_profile(self):
        """Test updating profile"""
        if not self.profile_id:
            print("❌ Skipped - No profile ID available")
            return False
        
        success, response = self.run_test(
            "Update Profile",
            "PUT",
            f"profiles/{self.profile_id}",
            200,
            data={"name": "Updated Test User", "field": "EA"}
        )
        return success

    def test_generate_program(self):
        """Test program generation"""
        if not self.profile_id:
            print("❌ Skipped - No profile ID available")
            return False
        
        success, response = self.run_test(
            "Generate Program",
            "POST",
            "programs/generate",
            200,
            data={
                "profile_id": self.profile_id,
                "goal": "TYT + AYT",
                "daily_hours": "2-4",
                "weekly_days": 5
            }
        )
        return success

    def test_get_program(self):
        """Test getting program tasks"""
        if not self.profile_id:
            print("❌ Skipped - No profile ID available")
            return False
        
        success, response = self.run_test(
            "Get Program Tasks",
            "GET",
            f"programs/{self.profile_id}",
            200
        )
        return success

    def test_create_task(self):
        """Test creating a manual task"""
        if not self.profile_id:
            print("❌ Skipped - No profile ID available")
            return False
        
        success, response = self.run_test(
            "Create Manual Task",
            "POST",
            "programs/tasks",
            200,
            data={
                "profile_id": self.profile_id,
                "subject": "Test Matematik",
                "topic": "Test Konu",
                "duration_minutes": 45,
                "day": 0
            }
        )
        if success and 'id' in response:
            self.task_id = response['id']
            print(f"   Task ID: {self.task_id}")
        return success

    def test_update_task(self):
        """Test updating a task"""
        if not self.task_id:
            print("❌ Skipped - No task ID available")
            return False
        
        success, response = self.run_test(
            "Update Task",
            "PUT",
            f"programs/tasks/{self.task_id}",
            200,
            data={"completed": True}
        )
        return success

    def test_delete_task(self):
        """Test deleting a task"""
        if not self.task_id:
            print("❌ Skipped - No task ID available")
            return False
        
        success, response = self.run_test(
            "Delete Task",
            "DELETE",
            f"programs/tasks/{self.task_id}",
            200
        )
        return success

    def test_create_room(self):
        """Test room creation"""
        success, response = self.run_test(
            "Create Room",
            "POST",
            "rooms",
            200,
            data={
                "room_name": "Test Çalışma Odası",
                "owner_name": "Test User",
                "owner_profile_id": self.profile_id
            }
        )
        if success and 'room_code' in response:
            self.room_code = response['room_code']
            print(f"   Room Code: {self.room_code}")
        return success

    def test_create_room_empty_name(self):
        """Test room creation with empty name (should fail)"""
        success, response = self.run_test(
            "Create Room - Empty Name (Should Fail)",
            "POST",
            "rooms",
            400,
            data={
                "room_name": "",
                "owner_name": "Test User"
            }
        )
        return success

    def test_get_rooms(self):
        """Test getting all rooms"""
        success, response = self.run_test(
            "Get All Rooms",
            "GET",
            "rooms",
            200
        )
        return success

    def test_get_room_by_code(self):
        """Test getting room by code"""
        if not self.room_code:
            print("❌ Skipped - No room code available")
            return False
        
        success, response = self.run_test(
            "Get Room by Code",
            "GET",
            f"rooms/{self.room_code}",
            200
        )
        return success

    def test_get_nonexistent_room(self):
        """Test getting non-existent room (should fail)"""
        success, response = self.run_test(
            "Get Non-existent Room (Should Fail)",
            "GET",
            "rooms/INVALID",
            404
        )
        return success

def main():
    print("🚀 Starting Neuron Spark API Tests")
    print("=" * 50)
    
    tester = NeuronSparkAPITester()
    
    # Test sequence
    tests = [
        tester.test_root_endpoint,
        tester.test_create_profile,
        tester.test_create_profile_empty_name,
        tester.test_get_profile,
        tester.test_update_profile,
        tester.test_generate_program,
        tester.test_get_program,
        tester.test_create_task,
        tester.test_update_task,
        tester.test_delete_task,
        tester.test_create_room,
        tester.test_create_room_empty_name,
        tester.test_get_rooms,
        tester.test_get_room_by_code,
        tester.test_get_nonexistent_room
    ]
    
    # Run all tests
    for test in tests:
        try:
            test()
        except Exception as e:
            print(f"❌ Test {test.__name__} failed with exception: {str(e)}")
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())