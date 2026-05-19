from flask import Blueprint, request
from flask_restx import Api, Resource, Namespace, fields

jobs = Blueprint("jobs", __name__)
api = Api(
    jobs,
    doc="/docs",
    title="Jobs API",
    description="API for jobs operations",
    authorizations={
        "Bearer Auth": {
            "type": "apiKey",
            "in": "header",
            "name": "Authorization",
            "description": "Add a JWT with ** Bearer token",
        }
    },
)

job_ns = Namespace("", description="Jobs related operations")
api.add_namespace(job_ns)

from . import (
    getJob,
    addJob,
    editJob,
    deleteJob,
    saveJob,
    getSavedJob,
    deleteSavedJob,
    searchJob,
    jobRecommend,
)
