from flask import Blueprint
from flask_restx import Api, Resource, Namespace, fields

projects = Blueprint("projects", __name__)

api = Api(
    projects,
    doc="/docs",
    title="User Project API",
    description="API for managing user projects",
    authorizations={
        "Bearer Auth": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "Add a jwt with ** Bearer token",
        }
    },
)


project_model = api.model(
    "project_init",
    {
        "title": fields.String(required=True, description="name of this project"),
        "background": fields.String(
            required=True, description="Background of this project"
        ),
        "scope": fields.String(required=True, description="scope of this project"),
        "required_knowledge": fields.List(
            fields.String,
            required=True,
            description="required knowledge of this project",
        ),
        "outcome": fields.String(required=True, description="outcome of this project"),
        "team_formation": fields.String(
            required=True, description="group or individual"
        ),
        "Required Knowledge and skills": fields.String(
            required=True, description="Required Knowledge and skills"
        ),
        "limit": fields.Integer(required=True, description="limit of join"),
        "min": fields.Integer(required=True, description="minimum member of a group"),
        "max": fields.Integer(required=True, description="maximum member of a group"),
        "deadline": fields.String(
            required=True, description="deadline of a group application"
        ),
        "relevant_courses": fields.List(
            fields.String,
            required=False,
            description="relevant_courses of this project",
        ),
    },
)
edit_model = api.model(
    "edit project",
    {
        "pid": fields.String(required=True, description="name of this project"),
        "title": fields.String(required=True, description="name of this project"),
        "background": fields.String(
            required=True, description="Background of this project"
        ),
        "scope": fields.String(required=True, description="scope of this project"),
        "required_knowledge": fields.List(
            fields.String,
            required=True,
            description="required knowledge of this project",
        ),
        "outcome": fields.String(required=True, description="outcome of this project"),
        "limit": fields.Integer(required=True, description="limit of join"),
        "deadline": fields.String(
            required=True, description="deadline of a group application"
        ),
        "min": fields.Integer(required=True, description="minimum member of a group"),
        "max": fields.Integer(required=True, description="maximum member of a group"),
        "Required Knowledge and skills": fields.String(
            required=True, description="Required Knowledge and skills"
        ),
        "relevant_courses": fields.List(
            fields.String,
            required=False,
            description="relevant_courses of this project",
        ),
    },
)
apply_model = api.model(
    "apply", {"pid": fields.String(required=True, description="id of this project")}
)
group_apply_model = api.model(
    "group apply",
    {
        "pid": fields.String(required=True, description="id of this project"),
        "gid": fields.String(required=True, description="id of this group"),
    },
)
search_model = api.model(
    "search",
    {
        "keyword": fields.String(
            required=True,
            description="keywords of this project,it can be required_knowledge,pid,background,title,or team formation",
        )
    },
)
summary_model = api.model(
    "summary",
    {
        "course_id": fields.List(
            fields.String, required=True, description="List of courses id"
        ),
        "pid": fields.String(required=True, description="id of this project"),
    },
)
approve_model = api.model(
    "approve",
    {
        "student_mail": fields.String(required=True, description="student mail"),
        "pid": fields.String(required=True, description="id of this project"),
    },
)

project_ns = Namespace("", description="Project related operations")
api.add_namespace(project_ns)

from . import (
    addProjects,
    projectAddSummary,
    recommendProject,
    academicProject,
    userProject,
    groupProject,
)
