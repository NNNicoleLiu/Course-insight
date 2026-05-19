from flask import Blueprint
from flask_restx import Api, Namespace, fields
from flask_cors import CORS

mailbox = Blueprint("mailbox", __name__)

api = Api(
    mailbox,
    doc="/docs",
    title="mailbox API",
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
mailbox_ns = Namespace("", description="mailbox related operations")

# model
mail_model = api.model(
    "Captcha",
    {
        "title": fields.String(required=True, description="Title"),
        "address": fields.String(required=True, description="The mail"),
        "message": fields.String(required=True, description="Message you want to send"),
    },
)

api.add_namespace(mailbox_ns)

from . import sendmail
