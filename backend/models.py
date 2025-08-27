# backend/models.py

from pydantic import BaseModel, Field
from pydantic_core import core_schema
from typing import Optional, Any
from bson import ObjectId

# --- Pydantic V2 Compliant ObjectId Field ---
# This is the updated class that fixes the error.
class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(
        cls, source_type: Any, handler: Any
    ) -> core_schema.CoreSchema:
        """
        Return a Pydantic CoreSchema that validates incoming data as an ObjectId.
        """
        return core_schema.json_or_python_schema(
            json_schema=core_schema.str_schema(),
            python_schema=core_schema.union_schema(
                [
                    core_schema.is_instance_schema(ObjectId),
                    core_schema.chain_schema(
                        [
                            core_schema.str_schema(),
                            core_schema.no_info_plain_validator_function(cls.validate),
                        ]
                    ),
                ]
            ),
            serialization=core_schema.plain_serializer_function_ser_schema(
                lambda x: str(x)
            ),
        )

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return v

# --- Patient Model ---
class PatientModel(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    username: str = Field(...)
    hashed_password: str = Field(...)
    full_name: Optional[str] = None
    age: Optional[int] = None
    address: Optional[str] = None
    blood_group: Optional[str] = None
    allergies: Optional[str] = None
    family_health_conditions: Optional[str] = None

    class Config:
        # Pydantic V2 Change: Renamed from allow_population_by_field_name
        populate_by_name = True
        arbitrary_types_allowed = True
        # Pydantic V2 Change: Renamed from schema_extra
        json_schema_extra = {
            "example": {
                "username": "john.doe",
                "full_name": "John Doe",
                "age": 30
            }
        }

# --- Doctor Model ---
class DoctorModel(BaseModel):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    username: str = Field(...)
    hashed_password: str = Field(...)
    full_name: Optional[str] = None
    qualifications: Optional[str] = None
    work_history: Optional[str] = None
    expertise: Optional[str] = None
    current_hospital_id: Optional[str] = None
    hospital_name: Optional[str] = None
    designation: Optional[str] = None

    class Config:
        # Pydantic V2 Change: Renamed from allow_population_by_field_name
        populate_by_name = True
        arbitrary_types_allowed = True
        # Pydantic V2 Change: Renamed from schema_extra
        json_schema_extra = {
            "example": {
                "username": "dr.jane",
                "full_name": "Jane Smith",
                "expertise": "Cardiology"
            }
        }