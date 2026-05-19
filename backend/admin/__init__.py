from flask import Blueprint
from flask_restx import Api, Resource, Namespace, fields

admin = Blueprint("admin", __name__)

api = Api(
    admin,
    doc="/docs",
    title="Admin API",
    description="API for admin operations",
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
admin_ns = Namespace("", description="Admin related operations")

# Define the nested model for `application`
application_model = api.model(
    "Application",
    {
        "name": fields.String(required=True, description="Applicant name"),
        "email": fields.String(required=True, description="Applicant email"),
        "reason": fields.String(required=True, description="Reason for application"),
        "status": fields.String(required=True, description="Application status"),
        "apply_time": fields.String(required=True, description="Application timestamp"),
    },
)


role_model = api.model(
    "RolechangeConfirm",
    {
        "reply": fields.String(required=True, description="Approval status"),
        "message": fields.String(required=True, description="Message"),
        "applicator": fields.String(required=True, description="Applicator name"),
    },
)

api.add_namespace(admin_ns)

from . import listRoleChange, RoleChange
