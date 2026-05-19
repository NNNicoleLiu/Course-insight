from flask import Blueprint
from flask_restx import Api, Resource, Namespace, fields
from flask_cors import CORS

auth = Blueprint("auth", __name__)

api = Api(
    auth,
    doc="/docs",
    title="Auth API",
    description="API for authentication operations",
    authorizations={
        "Bearer Auth": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "Add a jwt with ** Bearer token",
        }
    },
)

# namespace
auth_ns = Namespace("", description="Authentication related operations")

# model
captcha_model = api.model(
    "Captcha",
    {
        "mail": fields.String(required=True, description="The mail"),
        "password": fields.String(required=True, description="The password"),
        # 'passwordConfirm': fields.String(required=True, description='The password confirm'),
        "username": fields.String(required=True, description="The username"),
    },
)
register_model = api.model(
    "Register",
    {
        "mail": fields.String(required=True, description="The mail"),
        "password": fields.String(required=True, description="The password"),
        # 'passwordConfirm': fields.String(required=True, description='The password confirm'),
        "username": fields.String(required=True, description="The username"),
    },
)
login_model = api.model(
    "Login",
    {
        "mail": fields.String(required=True, description="The mail"),
        "password": fields.String(required=True, description="The password"),
    },
)
restpassword_model = api.model(
    "ResetRequest", {"mail": fields.String(required=True, description="The mail")}
)
captchaconfirm_model = api.model(
    "captchaConfirm",
    {
        "mail": fields.String(required=True, description="The mail"),
        "code": fields.String(required=True, description="The captcha"),
    },
)
resetconfirm_model = api.model(
    "ResetConfirm",
    {
        "mail": fields.String(required=True, description="The mail"),
        "password": fields.String(required=True, description="The password"),
        # 'passwordConfirm': fields.String(required=True, description='The password confirm'),
    },
)
rolechange_model = api.model(
    "Rolechange",
    {
        "reason": fields.String(
            required=True, description="The reason why you want to change role "
        )
    },
)

api.add_namespace(auth_ns)

from . import (
    login,
    register,
    sendCaptcha,
    logout,
    resetConfirm,
    resetpassword,
    rolechange,
    testregister,
)
