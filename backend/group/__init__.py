from flask import Blueprint
from flask_restx import Api, Resource, Namespace, fields
from flask_cors import CORS

group = Blueprint("group", __name__)

api = Api(
    group,
    doc="/docs",
    title="group API",
    description="API for group operations",
    authorizations={
        "Bearer Auth": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "Add a jwt with ** Bearer token",
        }
    },
)
group_model = api.model(
    "group_init",
    {
        "name": fields.String(required=True, description="name"),
        "description": fields.String(
            required=True, description="Description of this group"
        ),
        "pid": fields.String(
            required=True, description="id of the project this group for"
        ),
    },
)
search_model = api.model(
    "join", {"gid": fields.String(required=True, description="group id")}
)
privacy_model = api.model(
    "privacy",
    {"privacy": fields.String(required=True, description="privacy you want to set")},
)
invite_model = api.model(
    "privacy",
    {
        "gid": fields.String(required=True, description="group id"),
        "user": fields.String(required=True, description="mail of invited user"),
        "message": fields.String(
            required=True, description="message you want to say to the invited user"
        ),
    },
)
leader_model = api.model(
    "leader",
    {
        "gid": fields.String(required=True, description="name"),
        "new": fields.String(required=True, description="mail of new leader"),
    },
)
# namespace
group_ns = Namespace("", description="group related operations")

api.add_namespace(group_ns)

from . import createGroup, joinGroup, getGroup, userRecommend, withdraw
