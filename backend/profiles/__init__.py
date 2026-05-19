from flask import Blueprint
from flask_restx import Api, Resource, Namespace, fields

profiles = Blueprint("profiles", __name__)

api = Api(
    profiles,
    doc="/docs",
    title="User Profile API",
    description="API for managing user profiles",
    authorizations={
        "Bearer Auth": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "Add a jwt with ** Bearer token",
        }
    },
)
upload_model = api.model(
    "UploadAvatar",
    {"file": fields.Raw(description="Avatar file to upload", type="file")},
)
updateprofile_model = api.model(
    "updateprofile",
    {
        "username": fields.String(required=True, description="The name of the user"),
        "skill_summary": fields.String(
            required=True, description="The summary of the skills"
        ),
        "privacy": fields.String(required=True, description="Privacy:public or hidden"),
        "image": fields.String(required=True, description="a image string"),
    },
)

profile_ns = Namespace("", description="Profile related operations")
api.add_namespace(profile_ns)

from . import showProfile, viewProfile, updateProfile
