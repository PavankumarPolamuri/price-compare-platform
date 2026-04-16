from pydantic import BaseModel, EmailStr
from typing import Optional

class SignupRequest(BaseModel):
    fullname: str
    gender: str
    dob: str
    address: str
    email: EmailStr
    password: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class ResetRequest(BaseModel):
    email: EmailStr

class OTPVerifyRequest(BaseModel):
    email: EmailStr
    otp: str

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str
