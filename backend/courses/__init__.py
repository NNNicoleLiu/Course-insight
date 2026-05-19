from flask import Blueprint
from flask_restx import Api, Resource, Namespace, fields

courses = Blueprint("courses", __name__)
api = Api(
    courses,
    doc="/docs",
    title="Auth API",
    description="API for courses operations",
    authorizations={
        "Bearer Auth": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "Add a jwt with ** Bearer token",
        }
    },
)
addcourse_model = api.model(
    "addcourse",
    {
        "year": fields.String(required=True, description="The year of the course"),
        "course_code": fields.String(required=True, description="The course code"),
        "course_numbers": fields.List(
            fields.String, required=True, description="List of course numbers"
        ),
    },
)
addcourse_model2 = api.model(
    "addcourse2",
    {"course_name": fields.String(required=True, description="The course code")},
)
addcourse_model3 = api.model(
    "addcourse3",
    {
        "course_id": fields.List(
            fields.String, required=True, description="List of courses"
        )
    },
)
addcourse_model4 = api.model(
    "addcourse4",
    {
        "course_id": fields.List(
            fields.String, required=True, description="List of courses"
        )
    },
)
transcript_model = api.model(
    "uploadtranscript", {"file": fields.Raw(required=True, description="file upload")}
)
course_ns = Namespace("", description="Courses related operations")
api.add_namespace(course_ns)

from . import (
    academicCourses,
    getCourses,
    studentCourses,
    uploadtranscript,
    returnSummary,
    deleteCourses,
)  # ,getCourses,
