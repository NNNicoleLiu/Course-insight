from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required
from database import db

# Get All Jobs
@job_ns.route("/get")
class getJobs(Resource):
    @jwt_required()
    @job_ns.doc(
        security="Bearer Auth",
        params={
            "page": "Page number",
            "per_page": "Items per page",
            "bytime": "sort by time",
            "bytitle": "sort by title",
        },
    )
    def get(self):
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", 10))
        bytime = int(request.args.get("bytime", -1))
        bytitle = int(request.args.get("bytitle", 1))
        collection = db["Jobs"]
        total_jobs = collection.count_documents({})
        skip_count = (page - 1) * per_page
        cursor = (
            collection.find()
            .sort([("time", bytime), ("title", bytitle)])
            .skip(skip_count)
            .limit(per_page)
        )

        jobs = []
        for document in cursor:
            job = {
                "company_name": document.get("company_name"),
                "title": document["title"],
                "description": document["description"],
                "location": document["location"],
                "application_url": document["application_url"],
                "formatted_experience_level": document["formatted_experience_level"],
                "work_type": document["work_type"],
                "salary": document["salary"],
                "skills": document["skills"],
                "time": document["time"],
                "job_id": document["job_id"],
                "created_by": document["created_by"],
            }
            jobs.append(job)

        return {"job_list": jobs, "total": total_jobs}, 200
