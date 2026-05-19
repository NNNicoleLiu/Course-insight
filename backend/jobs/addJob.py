from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from database import db
from pymongo import ReturnDocument

# Add a Job
# Admin and Academic ONLY
@job_ns.route("/add")
class addJob(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth")
    def post(self):
        current_user = get_jwt_identity()
        if current_user["role"] == "student":
            return {"message": "Unauthorized. Student user cannot add job."}, 401

        collection = db["Jobs"]
        collection_users = db["UserProfile"]

        user_mail = current_user.get("mail")

        data = request.get_json()
        job_data = data

        required_fields = [
            "company_name",
            "title",
            "description",
            "location",
            "application_url",
            "formatted_experience_level",
            "work_type",
            "salary",
            "skills",
        ]
        for field in required_fields:
            if field not in job_data:
                return {"message": f"{field} is required."}, 400

        updated_id_count = db["id_count"].find_one_and_update(
            {"name": "job"}, {"$inc": {"id": 1}}, return_document=ReturnDocument.AFTER
        )

        current_time = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
        new_job_id = "j" + str(updated_id_count["id"]).zfill(6)

        if isinstance(job_data["skills"], str):
            job_data["skills"] = [
                skill.strip() for skill in job_data["skills"].split(", ")
            ]

        new_job = {
            "company_name": job_data["company_name"],
            "title": job_data["title"],
            "description": job_data["description"],
            "location": job_data["location"],
            "application_url": job_data["application_url"],
            "formatted_experience_level": job_data["formatted_experience_level"],
            "work_type": job_data["work_type"],
            "salary": job_data["salary"],
            "skills": job_data["skills"],
            "time": current_time,
            "job_id": new_job_id,
            "created_by": user_mail,
        }

        result = collection.update_one(
            {"job_id": new_job_id}, {"$set": new_job}, upsert=True
        )

        collection_users.update_one(
            {"mail": user_mail}, {"$addToSet": {"saved_job": new_job_id}}
        )

        return {"message": "Job added successfully.", "job_id": new_job_id}, 200
