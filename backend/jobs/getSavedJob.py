from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from bson import ObjectId


# Get a saved job
@job_ns.route("/save/get")
class GetSavedJob(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth")
    def get(self):
        collection = db["UserProfile"]
        jobs_collection = db["Jobs"]
        user_info = get_jwt_identity()
        user_mail = user_info.get("mail")

        user_profile = collection.find_one({"mail": user_mail})
        saved_job = user_profile.get("saved_job", [])
        jobs = []
        for job_id in saved_job:
            document = jobs_collection.find_one({"job_id": job_id})
            if document:
                job = {
                    "company_name": document.get("company_name"),
                    "title": document["title"],
                    "description": document["description"],
                    "location": document["location"],
                    "application_url": document["application_url"],
                    "formatted_experience_level": document[
                        "formatted_experience_level"
                    ],
                    "work_type": document["work_type"],
                    "salary": document["salary"],
                    "skills": document["skills"],
                    "time": document["time"],
                    "job_id": document["job_id"],
                    "created_by": document["created_by"],
                }
                jobs.append(job)
        return {"saved_job_list": jobs}, 200
