from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="Blood Test Result Entry System")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Enums
class Gender(str, Enum):
    MALE = "male"
    FEMALE = "female"
    OTHER = "other"

class TestResultStatus(str, Enum):
    NORMAL = "normal"
    HIGH = "high"
    LOW = "low"
    CRITICAL = "critical"

class OrderStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

# Pydantic Models
class Patient(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    age: int
    gender: Gender
    contact: str
    email: Optional[str] = None
    address: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PatientCreate(BaseModel):
    name: str
    age: int
    gender: Gender
    contact: str
    email: Optional[str] = None
    address: Optional[str] = None

class ReferenceRange(BaseModel):
    min_value: Optional[float] = None
    max_value: Optional[float] = None
    unit: str
    gender: Optional[Gender] = None
    min_age: Optional[int] = None
    max_age: Optional[int] = None
    range_name: Optional[str] = None  # e.g., "Adult Male", "Child Female"
    notes: Optional[str] = None

class Test(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    code: str
    description: Optional[str] = None
    reference_ranges: List[ReferenceRange] = []
    parent_test_id: Optional[str] = None  # For hierarchical tests
    price: float = 0.0
    is_active: bool = True
    is_parent: bool = False  # True if this is a main test with sub-tests
    sub_tests: List[str] = []  # List of sub-test IDs
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TestCreate(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    reference_ranges: List[ReferenceRange] = []
    parent_test_id: Optional[str] = None
    price: float = 0.0
    is_parent: bool = False

class ReferringDoctor(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    specialization: str
    contact: str
    email: Optional[str] = None
    registration_number: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ReferringDoctorCreate(BaseModel):
    name: str
    specialization: str
    contact: str
    email: Optional[str] = None
    registration_number: Optional[str] = None

class TestOrder(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    patient_id: str
    doctor_id: str
    test_ids: List[str]
    status: OrderStatus = OrderStatus.PENDING
    order_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    notes: Optional[str] = None

class TestOrderCreate(BaseModel):
    patient_id: str
    doctor_id: str
    test_ids: List[str]
    notes: Optional[str] = None

class TestResult(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    order_id: str
    test_id: str
    value: float
    unit: str
    status: TestResultStatus
    remarks: Optional[str] = None
    result_date: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TestResultCreate(BaseModel):
    order_id: str
    test_id: str
    value: float
    unit: str
    remarks: Optional[str] = None

# Helper functions
def determine_result_status(value: float, reference_ranges: List[ReferenceRange], patient_age: int, patient_gender: Gender) -> TestResultStatus:
    """Determine if test result is normal, high, low, or critical"""
    applicable_range = None
    
    # Find the most specific applicable reference range
    for ref_range in reference_ranges:
        age_match = (ref_range.min_age is None or patient_age >= ref_range.min_age) and \
                   (ref_range.max_age is None or patient_age <= ref_range.max_age)
        gender_match = ref_range.gender is None or ref_range.gender == patient_gender
        
        if age_match and gender_match:
            applicable_range = ref_range
            break
    
    if not applicable_range:
        return TestResultStatus.NORMAL
    
    if applicable_range.min_value is not None and value < applicable_range.min_value:
        return TestResultStatus.LOW if value >= applicable_range.min_value * 0.5 else TestResultStatus.CRITICAL
    elif applicable_range.max_value is not None and value > applicable_range.max_value:
        return TestResultStatus.HIGH if value <= applicable_range.max_value * 1.5 else TestResultStatus.CRITICAL
    else:
        return TestResultStatus.NORMAL

# API Routes
@api_router.get("/")
async def root():
    return {"message": "Blood Test Result Entry System API"}

# Patient Management Routes
@api_router.post("/patients", response_model=Patient)
async def create_patient(patient: PatientCreate):
    patient_dict = patient.dict()
    patient_obj = Patient(**patient_dict)
    await db.patients.insert_one(patient_obj.dict())
    return patient_obj

@api_router.get("/patients", response_model=List[Patient])
async def get_patients():
    patients = await db.patients.find().to_list(1000)
    return [Patient(**patient) for patient in patients]

@api_router.get("/patients/{patient_id}", response_model=Patient)
async def get_patient(patient_id: str):
    patient = await db.patients.find_one({"id": patient_id})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return Patient(**patient)

# Test Management Routes
@api_router.post("/tests", response_model=Test)
async def create_test(test: TestCreate):
    test_dict = test.dict()
    test_obj = Test(**test_dict)
    await db.tests.insert_one(test_obj.dict())
    
    # If this is a sub-test, update parent's sub_tests list
    if test_obj.parent_test_id:
        await db.tests.update_one(
            {"id": test_obj.parent_test_id},
            {"$addToSet": {"sub_tests": test_obj.id}}
        )
    
    return test_obj

@api_router.get("/tests", response_model=List[Test])
async def get_tests():
    tests = await db.tests.find({"is_active": True}).to_list(1000)
    return [Test(**test) for test in tests]

@api_router.get("/tests/hierarchy")
async def get_tests_hierarchy():
    """Get tests organized in hierarchical structure"""
    tests = await db.tests.find({"is_active": True}).to_list(1000)
    test_dict = {test["id"]: Test(**test) for test in tests}
    
    # Organize into parent-child structure
    hierarchy = []
    for test in test_dict.values():
        if not test.parent_test_id:  # This is a parent test or standalone test
            test_data = test.dict()
            if test.is_parent:
                test_data["children"] = []
                for sub_test_id in test.sub_tests:
                    if sub_test_id in test_dict:
                        test_data["children"].append(test_dict[sub_test_id].dict())
            hierarchy.append(test_data)
    
    return hierarchy

@api_router.get("/tests/{test_id}", response_model=Test)
async def get_test(test_id: str):
    test = await db.tests.find_one({"id": test_id})
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    return Test(**test)

@api_router.get("/tests/{test_id}/sub-tests")
async def get_sub_tests(test_id: str):
    """Get all sub-tests for a parent test"""
    parent_test = await db.tests.find_one({"id": test_id})
    if not parent_test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    if not parent_test.get("is_parent", False):
        return []
    
    sub_test_ids = parent_test.get("sub_tests", [])
    sub_tests = await db.tests.find({"id": {"$in": sub_test_ids}}).to_list(1000)
    return [Test(**test) for test in sub_tests]

# Referring Doctor Routes
@api_router.post("/doctors", response_model=ReferringDoctor)
async def create_doctor(doctor: ReferringDoctorCreate):
    doctor_dict = doctor.dict()
    doctor_obj = ReferringDoctor(**doctor_dict)
    await db.doctors.insert_one(doctor_obj.dict())
    return doctor_obj

@api_router.get("/doctors", response_model=List[ReferringDoctor])
async def get_doctors():
    doctors = await db.doctors.find().to_list(1000)
    return [ReferringDoctor(**doctor) for doctor in doctors]

# Test Order Routes
@api_router.post("/orders", response_model=TestOrder)
async def create_order(order: TestOrderCreate):
    # Validate patient and doctor exist
    patient = await db.patients.find_one({"id": order.patient_id})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    doctor = await db.doctors.find_one({"id": order.doctor_id})
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    
    # Validate tests exist
    for test_id in order.test_ids:
        test = await db.tests.find_one({"id": test_id})
        if not test:
            raise HTTPException(status_code=404, detail=f"Test {test_id} not found")
    
    order_dict = order.dict()
    order_obj = TestOrder(**order_dict)
    await db.orders.insert_one(order_obj.dict())
    return order_obj

@api_router.get("/orders", response_model=List[TestOrder])
async def get_orders():
    orders = await db.orders.find().to_list(1000)
    return [TestOrder(**order) for order in orders]

@api_router.get("/orders/{order_id}", response_model=TestOrder)
async def get_order(order_id: str):
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return TestOrder(**order)

# Test Results Routes
@api_router.post("/results", response_model=TestResult)
async def create_result(result: TestResultCreate):
    # Get order and test details for validation
    order = await db.orders.find_one({"id": result.order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    test = await db.tests.find_one({"id": result.test_id})
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    patient = await db.patients.find_one({"id": order["patient_id"]})
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Determine result status based on reference ranges
    test_obj = Test(**test)
    patient_obj = Patient(**patient)
    status = determine_result_status(
        result.value, 
        test_obj.reference_ranges, 
        patient_obj.age, 
        patient_obj.gender
    )
    
    result_dict = result.dict()
    result_obj = TestResult(**result_dict, status=status)
    await db.results.insert_one(result_obj.dict())
    return result_obj

@api_router.get("/results", response_model=List[TestResult])
async def get_results():
    results = await db.results.find().to_list(1000)
    return [TestResult(**result) for result in results]

@api_router.get("/results/order/{order_id}")
async def get_results_by_order(order_id: str):
    """Get all results for an order, organized by test hierarchy"""
    results = await db.results.find({"order_id": order_id}).to_list(1000)
    
    if not results:
        return {"results": [], "pending_tests": []}
    
    # Get order details to find all ordered tests
    order = await db.orders.find_one({"id": order_id})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Get all tests that were ordered
    ordered_tests = await db.tests.find({"id": {"$in": order["test_ids"]}}).to_list(1000)
    
    # Organize results
    result_data = []
    pending_tests = []
    
    for test in ordered_tests:
        test_obj = Test(**test)
        if test_obj.is_parent:
            # For parent tests, get results for all sub-tests
            sub_test_results = []
            for sub_test_id in test_obj.sub_tests:
                sub_test_result = next((r for r in results if r["test_id"] == sub_test_id), None)
                if sub_test_result:
                    sub_test_results.append(TestResult(**sub_test_result))
                else:
                    # Find pending sub-test
                    sub_test = await db.tests.find_one({"id": sub_test_id})
                    if sub_test:
                        pending_tests.append(Test(**sub_test))
            
            if sub_test_results:
                result_data.append({
                    "parent_test": test_obj,
                    "sub_test_results": sub_test_results
                })
        else:
            # For individual tests
            test_result = next((r for r in results if r["test_id"] == test_obj.id), None)
            if test_result:
                result_data.append({
                    "test": test_obj,
                    "result": TestResult(**test_result)
                })
            else:
                pending_tests.append(test_obj)
    
    return {
        "results": result_data,
        "pending_tests": pending_tests
    }

# Dashboard Statistics
@api_router.get("/dashboard/stats")
async def get_dashboard_stats():
    total_patients = await db.patients.count_documents({})
    total_orders = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "pending"})
    completed_orders = await db.orders.count_documents({"status": "completed"})
    total_tests = await db.tests.count_documents({"is_active": True})
    
    return {
        "total_patients": total_patients,
        "total_orders": total_orders,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
        "total_tests": total_tests
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()